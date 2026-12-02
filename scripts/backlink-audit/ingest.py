"""Read and normalize Ahrefs "Backlinks" exports.

Ahrefs exports from this account are UTF-16, tab-separated (see the project notes
on reading Ahrefs exports), so that is the primary format. UTF-8 CSV and .xlsx are
also accepted because the Ahrefs UI offers them and the format is chosen at export
time, not by us.

Multi-value cells in Ahrefs exports are newline-separated inside a single quoted
field; `csv` handles that correctly, and `clean_cell` collapses them to " | ".
"""

from __future__ import annotations

import csv
import io
import re
from dataclasses import dataclass, field, asdict
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

# Query parameters that identify a visitor or campaign rather than a document.
# `?utm_source=chatgpt.com` is a real example seen on a referring page for this site.
TRACKING_PARAMS = {
    "gclid", "fbclid", "msclkid", "mc_cid", "mc_eid", "igshid", "ref", "referrer",
    "source", "utm_campaign", "utm_content", "utm_id", "utm_medium", "utm_name",
    "utm_source", "utm_term", "yclid", "_hsenc", "_hsmi",
}

# Ahrefs renames columns between export versions and locales. Map a normalized
# header (lowercased, non-alphanumerics collapsed) onto our canonical field name.
COLUMN_ALIASES = {
    # A "Referring Domains" export has a Domain column and no per-link page URL,
    # target or anchor. It is a different shape, not a sparse Backlinks export.
    "referring_domain_name": {"domain", "referringdomain", "refdomain", "rootdomain"},
    "referring_page_url": {"referringpageurl", "referringpage", "sourceurl", "pageurl", "referrer", "url"},
    "referring_page_title": {"referringpagetitle", "pagetitle", "title", "sourcetitle"},
    "target_url": {"targeturl", "target", "linkurl", "destinationurl"},
    "anchor": {"anchor", "anchortext", "anchorandtargeturl", "link anchor"},
    "dr": {"dr", "domainrating", "domainratingdr"},
    "ur": {"ur", "urlrating", "urlratingur"},
    "domain_traffic": {"domaintraffic", "estdomaintraffic", "estimateddomaintraffic", "traffic domain"},
    "page_traffic": {"pagetraffic", "estpagetraffic", "estimatedpagetraffic", "traffic"},
    "linked_domains": {"linkeddomains", "externallinks", "linksexternal", "outgoingdomains"},
    "referring_domains": {"referringdomains", "refdomains"},
    "first_seen": {"firstseen", "firstseenat", "first seen"},
    "last_seen": {"lastseen", "lastseenat", "lastcheck", "last seen"},
    "redirect_chain": {"redirectchain", "redirect", "redirects", "httpcode", "redirectcode"},
    "link_type": {"type", "linktype"},
    "nofollow": {"nofollow", "isnofollow", "rel"},
    "language": {"language", "lang"},
    "platform": {"platform"},
}

_HEADER_CLEAN = re.compile(r"[^a-z0-9]+")


def normalize_header(header: str) -> str:
    return _HEADER_CLEAN.sub("", (header or "").strip().lower())


def build_header_map(headers: list[str]) -> dict[int, str]:
    """Map column index -> canonical field name. Unknown columns are dropped."""
    lookup: dict[str, str] = {}
    for canonical, aliases in COLUMN_ALIASES.items():
        for alias in aliases:
            lookup[normalize_header(alias)] = canonical
    mapping: dict[int, str] = {}
    for index, raw in enumerate(headers):
        canonical = lookup.get(normalize_header(raw))
        # Never let a later ambiguous column ("url") overwrite a precise earlier one.
        if canonical and canonical not in mapping.values():
            mapping[index] = canonical
    return mapping


def clean_cell(value: object) -> str:
    if value is None:
        return ""
    text = str(value).replace("\r\n", "\n").strip()
    if "\n" in text:
        parts = [p.strip() for p in text.split("\n") if p.strip()]
        return " | ".join(parts)
    return text


def to_int(value: object) -> int:
    """Ahrefs writes numbers as '1,034', '1.4M', '20', '' or '-'."""
    text = clean_cell(value).replace(",", "").replace("%", "")
    if not text or text in {"-", "n/a", "N/A"}:
        return 0
    match = re.match(r"^(-?\d+(?:\.\d+)?)\s*([KMB])?$", text, re.IGNORECASE)
    if not match:
        digits = re.sub(r"[^0-9.-]", "", text)
        try:
            return int(float(digits))
        except (TypeError, ValueError):
            return 0
    number = float(match.group(1))
    suffix = (match.group(2) or "").upper()
    number *= {"": 1, "K": 1_000, "M": 1_000_000, "B": 1_000_000_000}[suffix]
    return int(round(number))


def to_float(value: object) -> float:
    text = clean_cell(value).replace(",", "")
    if not text or text in {"-", "n/a", "N/A"}:
        return 0.0
    try:
        return float(re.sub(r"[^0-9.-]", "", text) or 0)
    except (TypeError, ValueError):
        return 0.0


def strip_tracking(url: str) -> str:
    """Drop tracking parameters but keep parameters that select content."""
    parts = urlsplit(url)
    if not parts.query:
        return urlunsplit((parts.scheme, parts.netloc, parts.path, "", ""))
    kept = [(k, v) for k, v in parse_qsl(parts.query, keep_blank_values=True)
            if k.lower() not in TRACKING_PARAMS]
    return urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(kept), ""))


def normalize_url(url: str) -> str:
    """Canonical form for comparison: no tracking, no fragment, no trailing slash."""
    text = clean_cell(url)
    if not text:
        return ""
    if "://" not in text:
        text = "http://" + text.lstrip("/")
    text = strip_tracking(text)
    parts = urlsplit(text)
    path = parts.path or "/"
    if len(path) > 1:
        path = path.rstrip("/") or "/"
    return urlunsplit((parts.scheme.lower(), parts.netloc.lower(), path, parts.query, ""))


def grouping_key(url: str) -> str:
    """Normalized URL with scheme and leading www removed, for cross-protocol grouping."""
    parts = urlsplit(normalize_url(url))
    host = parts.netloc.removeprefix("www.")
    return f"{host}{parts.path if parts.path != '/' else ''}" + (f"?{parts.query}" if parts.query else "")


def root_domain(url: str) -> str:
    host = urlsplit(normalize_url(url)).netloc
    return host.removeprefix("www.")


def is_deep_page(url: str) -> bool:
    """True when the target is a real page rather than the site root."""
    path = urlsplit(normalize_url(url)).path
    return path not in ("", "/")


BACKLINK_ROW = "backlink"
DOMAIN_ROW = "domain"


@dataclass
class Backlink:
    record_kind: str = BACKLINK_ROW
    referring_page_url: str = ""
    referring_page_title: str = ""
    target_url: str = ""
    anchor: str = ""
    dr: float = 0.0
    ur: float = 0.0
    domain_traffic: int = 0
    page_traffic: int = 0
    linked_domains: int = 0
    referring_domains: int = 0
    first_seen: str = ""
    last_seen: str = ""
    redirect_chain: str = ""
    link_type: str = ""
    nofollow: str = ""
    language: str = ""
    platform: str = ""
    source_files: list[str] = field(default_factory=list)

    # Derived
    referring_root_domain: str = ""
    target_is_deep_page: bool = False
    target_path: str = ""
    has_redirect_chain: bool = False
    protocol_note: str = ""

    def as_dict(self) -> dict:
        return asdict(self)


def _derive(link: Backlink) -> Backlink:
    link.referring_root_domain = root_domain(link.referring_page_url)
    link.target_is_deep_page = is_deep_page(link.target_url)
    link.target_path = urlsplit(normalize_url(link.target_url)).path or "/"
    chain = link.redirect_chain
    codes = re.findall(r"\b(30[1278])\b", chain)
    link.has_redirect_chain = bool(codes) or "->" in chain
    if urlsplit(normalize_url(link.referring_page_url)).scheme == "http":
        link.protocol_note = "referring page served over http"
    return link


def _row_to_backlink(values: list, header_map: dict[int, str], source: str) -> Backlink | None:
    data: dict[str, object] = {}
    for index, canonical in header_map.items():
        if index < len(values):
            data[canonical] = values[index]

    # A Referring Domains export carries a bare domain and no page URL. Synthesize
    # a URL so downstream code has something consistent to read, and record the
    # row kind so nothing treats a domain summary as if it were one link.
    page_url = clean_cell(data.get("referring_page_url"))
    kind = BACKLINK_ROW
    domain_name = clean_cell(data.get("referring_domain_name"))
    if not page_url and domain_name:
        kind = DOMAIN_ROW
        page_url = domain_name if "://" in domain_name else f"https://{domain_name}/"

    link = Backlink(
        record_kind=kind,
        referring_page_url=page_url,
        referring_page_title=clean_cell(data.get("referring_page_title")),
        target_url=clean_cell(data.get("target_url")),
        anchor=clean_cell(data.get("anchor")),
        dr=to_float(data.get("dr")),
        ur=to_float(data.get("ur")),
        domain_traffic=to_int(data.get("domain_traffic")),
        page_traffic=to_int(data.get("page_traffic")),
        linked_domains=to_int(data.get("linked_domains")),
        referring_domains=to_int(data.get("referring_domains")),
        first_seen=clean_cell(data.get("first_seen")),
        last_seen=clean_cell(data.get("last_seen")),
        redirect_chain=clean_cell(data.get("redirect_chain")),
        link_type=clean_cell(data.get("link_type")),
        nofollow=clean_cell(data.get("nofollow")),
        language=clean_cell(data.get("language")),
        platform=clean_cell(data.get("platform")),
        source_files=[source],
    )
    if not link.referring_page_url:
        return None
    return _derive(link)


def _decode(path: Path) -> str:
    raw = path.read_bytes()
    if raw[:2] in (b"\xff\xfe", b"\xfe\xff"):
        return raw.decode("utf-16")
    for encoding in ("utf-8-sig", "utf-16", "latin-1"):
        try:
            return raw.decode(encoding)
        except UnicodeDecodeError:
            continue
    return raw.decode("utf-8", errors="replace")


def _sniff_delimiter(text: str) -> str:
    first = text.split("\n", 1)[0]
    return "\t" if first.count("\t") >= first.count(",") else ","


def read_table(path: Path) -> list[list]:
    """Return the sheet as rows of cells, for any supported export format."""
    if path.suffix.lower() in (".xlsx", ".xlsm"):
        try:
            from openpyxl import load_workbook
        except ImportError as exc:  # pragma: no cover - environment dependent
            raise SystemExit(
                f"{path.name} is a spreadsheet; install openpyxl or re-export as TSV/CSV"
            ) from exc
        workbook = load_workbook(path, read_only=True, data_only=True)
        return [list(row) for row in workbook[workbook.sheetnames[0]].iter_rows(values_only=True)]
    text = _decode(path)
    return [row for row in csv.reader(io.StringIO(text), delimiter=_sniff_delimiter(text))]


def _merge(existing: Backlink, new: Backlink) -> Backlink:
    """Keep the widest evidence when the same link appears in several exports."""
    for name in ("referring_page_title", "anchor", "redirect_chain", "link_type",
                 "nofollow", "language", "platform"):
        if not getattr(existing, name) and getattr(new, name):
            setattr(existing, name, getattr(new, name))
    for name in ("dr", "ur", "domain_traffic", "page_traffic", "linked_domains", "referring_domains"):
        setattr(existing, name, max(getattr(existing, name), getattr(new, name)))
    if new.first_seen and (not existing.first_seen or new.first_seen < existing.first_seen):
        existing.first_seen = new.first_seen
    if new.last_seen and new.last_seen > existing.last_seen:
        existing.last_seen = new.last_seen
    for source in new.source_files:
        if source not in existing.source_files:
            existing.source_files.append(source)
    if new.protocol_note and not existing.protocol_note:
        existing.protocol_note = new.protocol_note
    existing.has_redirect_chain = existing.has_redirect_chain or new.has_redirect_chain
    return existing


def load_backlinks(paths: list[Path]) -> list[Backlink]:
    """Read every export, normalize, and deduplicate across files.

    Dedup key groups http/https and www/non-www variants of the same referring
    page and target, so one link reported under both protocols counts once. The
    protocol difference is preserved in `protocol_note` rather than discarded.
    """
    merged: dict[tuple[str, str, str], Backlink] = {}
    for path in paths:
        rows = read_table(path)
        if not rows:
            continue
        header_map = build_header_map([clean_cell(cell) for cell in rows[0]])
        if not header_map:
            raise SystemExit(f"{path.name}: no recognizable Ahrefs columns in the header row")
        for values in rows[1:]:
            if not any(clean_cell(cell) for cell in values):
                continue
            link = _row_to_backlink(list(values), header_map, path.name)
            if link is None:
                continue
            key = (grouping_key(link.referring_page_url), grouping_key(link.target_url), link.anchor.lower())
            if key in merged:
                merged[key] = _merge(merged[key], link)
            else:
                merged[key] = link
    return list(merged.values())
