"""Write the four audit outputs from classified backlinks."""

from __future__ import annotations

import csv
import json
from collections import Counter, defaultdict
from pathlib import Path

from classify import TIER_1, TIER_2, TIER_3, TIER_4, UNREVIEWED, Classification
from ingest import BACKLINK_ROW, DOMAIN_ROW, Backlink, normalize_url

TIER_ORDER = (TIER_1, TIER_2, TIER_3, TIER_4, UNREVIEWED)

TIER1_COLUMNS = [
    "referring_root_domain", "referring_page_url", "referring_page_title", "anchor",
    "target_url", "target_path", "target_is_deep_page", "dr", "ur",
    "domain_traffic", "page_traffic", "linked_domains",
    "first_seen", "last_seen", "hygiene_flags", "reasons",
]

TIER2_COLUMNS = [
    "referring_root_domain", "referring_page_url", "referring_page_title",
    "target_url", "dr", "domain_traffic", "linked_domains",
    "redirect_chain", "hygiene_flags", "reasons",
]


def hygiene_flags(link: Backlink) -> str:
    """Things worth a human glance: protocol mismatch, redirect chains, root targets."""
    flags = []
    if link.protocol_note:
        flags.append(link.protocol_note)
    if link.has_redirect_chain:
        flags.append(f"redirect chain: {link.redirect_chain or 'reported'}")
    if not link.target_is_deep_page:
        flags.append("links to site root, not a deep page")
    if link.nofollow and link.nofollow.lower() not in ("", "false", "no", "0", "dofollow"):
        flags.append(f"rel reported as {link.nofollow}")
    return "; ".join(flags)


def _tier1_sort_key(pair: tuple[Backlink, Classification]):
    link, _ = pair
    # Deep-page links first, then authority, then page-level strength.
    return (not link.target_is_deep_page, -link.dr, -link.ur, -link.domain_traffic)


def write_tier1(rows: list[tuple[Backlink, Classification]], out_dir: Path) -> Path:
    path = out_dir / "tier1_niche_links.csv"
    selected = sorted([p for p in rows if p[1].tier == TIER_1], key=_tier1_sort_key)
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=TIER1_COLUMNS)
        writer.writeheader()
        for link, classification in selected:
            writer.writerow({
                "referring_root_domain": link.referring_root_domain,
                "referring_page_url": link.referring_page_url,
                "referring_page_title": link.referring_page_title,
                "anchor": link.anchor,
                "target_url": link.target_url,
                "target_path": link.target_path,
                "target_is_deep_page": "yes" if link.target_is_deep_page else "no",
                "dr": f"{link.dr:g}",
                "ur": f"{link.ur:g}",
                "domain_traffic": link.domain_traffic,
                "page_traffic": link.page_traffic,
                "linked_domains": link.linked_domains,
                "first_seen": link.first_seen,
                "last_seen": link.last_seen,
                "hygiene_flags": hygiene_flags(link),
                "reasons": "; ".join(classification.reasons),
            })
    return path


def write_tier2(rows: list[tuple[Backlink, Classification]], out_dir: Path) -> Path:
    path = out_dir / "tier2_high_dr_listings.csv"
    selected = sorted([p for p in rows if p[1].tier == TIER_2], key=lambda p: -p[0].dr)
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=TIER2_COLUMNS)
        writer.writeheader()
        for link, classification in selected:
            writer.writerow({
                "referring_root_domain": link.referring_root_domain,
                "referring_page_url": link.referring_page_url,
                "referring_page_title": link.referring_page_title,
                "target_url": link.target_url,
                "dr": f"{link.dr:g}",
                "domain_traffic": link.domain_traffic,
                "linked_domains": link.linked_domains,
                "redirect_chain": link.redirect_chain,
                "hygiene_flags": hygiene_flags(link),
                "reasons": "; ".join(classification.reasons),
            })
    return path


def _target_bucket(link: Backlink) -> str:
    url = normalize_url(link.target_url)
    if not url:
        return "unknown"
    host_is_www = "//www." in url
    if not link.target_is_deep_page:
        return "root (www)" if host_is_www else "root (apex)"
    return f"deep: {link.target_path}"


def build_summary(rows: list[tuple[Backlink, Classification]]) -> dict:
    by_tier = Counter(classification.tier for _, classification in rows)
    spam_domains = Counter(
        link.referring_root_domain for link, classification in rows if classification.is_spam
    )
    spam_patterns = Counter(
        reason for _, classification in rows if classification.is_spam
        for reason in classification.reasons
    )
    outbound = [link.linked_domains for link, _ in rows if link.linked_domains]
    outbound.sort()

    def percentile(values: list[int], fraction: float) -> int:
        if not values:
            return 0
        index = min(len(values) - 1, max(0, int(round(fraction * (len(values) - 1)))))
        return values[index]

    backlink_rows = [p for p in rows if p[0].record_kind == BACKLINK_ROW]
    domain_rows = [p for p in rows if p[0].record_kind == DOMAIN_ROW]
    targets = Counter(_target_bucket(link) for link, _ in backlink_rows)
    tier1_domains = sorted({
        link.referring_root_domain for link, classification in rows if classification.tier == TIER_1
    })
    return {
        # Counted separately: a Referring Domains row summarizes a domain and is
        # not one link, so folding it in here would inflate the backlink total.
        "total_backlinks_after_dedup": len(backlink_rows),
        "referring_domain_rows": len(domain_rows),
        "total_rows": len(rows),
        "counts_by_tier": {tier: by_tier.get(tier, 0) for tier in TIER_ORDER},
        "referring_domains_total": len({link.referring_root_domain for link, _ in rows}),
        "tier1_referring_domains": tier1_domains,
        "tier1_referring_domain_count": len(tier1_domains),
        "top_spam_domains": spam_domains.most_common(25),
        "top_spam_patterns": spam_patterns.most_common(15),
        "outbound_link_distribution": {
            "pages_reporting_linked_domains": len(outbound),
            "min": outbound[0] if outbound else 0,
            "p50": percentile(outbound, 0.50),
            "p90": percentile(outbound, 0.90),
            "max": outbound[-1] if outbound else 0,
        },
        "target_url_breakdown": targets.most_common(),
    }


def write_summary(rows: list[tuple[Backlink, Classification]], out_dir: Path) -> Path:
    path = out_dir / "spam_summary.json"
    path.write_text(json.dumps(build_summary(rows), indent=2) + "\n", encoding="utf-8")
    return path


def write_outreach(rows: list[tuple[Backlink, Classification]], out_dir: Path) -> Path:
    path = out_dir / "outreach_targets.md"
    tier1 = [p for p in rows if p[1].tier == TIER_1]
    unreviewed = [p for p in rows if p[1].tier == UNREVIEWED]

    by_domain: dict[str, list[Backlink]] = defaultdict(list)
    for link, _ in tier1:
        by_domain[link.referring_root_domain].append(link)

    earning: dict[str, list[str]] = defaultdict(list)
    for link, _ in tier1:
        earning[link.target_path].append(link.referring_root_domain)

    lines = ["# Outreach and nurture targets", ""]
    if not tier1:
        lines += ["No Tier 1 niche-relevant links were found in these exports.", ""]
    else:
        lines += [
            f"{len(tier1)} niche-relevant links across {len(by_domain)} referring domains.",
            "",
            "## Domains to nurture",
            "",
            "| domain | links | best DR | deep-page links | pages linked |",
            "|---|---:|---:|---:|---|",
        ]
        for domain, links in sorted(by_domain.items(), key=lambda kv: -max(l.dr for l in kv[1])):
            deep = sum(1 for l in links if l.target_is_deep_page)
            paths = sorted({l.target_path for l in links})
            lines.append(
                f"| {domain} | {len(links)} | {max(l.dr for l in links):g} | {deep} | "
                f"{', '.join(paths)} |"
            )
        lines += ["", "## Pages earning genuine links", "",
                  "| target page | referring domains |", "|---|---|"]
        for target_path, domains in sorted(earning.items(), key=lambda kv: -len(set(kv[1]))):
            lines.append(f"| {target_path} | {', '.join(sorted(set(domains)))} |")

        flagged = [(l, c) for l, c in tier1 if hygiene_flags(l)]
        if flagged:
            lines += ["", "## Hygiene to check on these links", ""]
            for link, _ in flagged:
                lines.append(f"- `{link.referring_page_url}` — {hygiene_flags(link)}")

    if unreviewed:
        lines += ["", f"## Needs human review ({len(unreviewed)})", "",
                  "Rows no rule could place confidently. Read these before trusting the tier counts.",
                  "", "| referring page | DR | linked domains | why |", "|---|---:|---:|---|"]
        for link, classification in sorted(unreviewed, key=lambda p: -p[0].dr)[:50]:
            lines.append(
                f"| {link.referring_page_url} | {link.dr:g} | {link.linked_domains} | "
                f"{'; '.join(classification.reasons)} |"
            )
    lines.append("")
    path.write_text("\n".join(lines), encoding="utf-8")
    return path


def write_all(rows: list[tuple[Backlink, Classification]], out_dir: Path) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    return [
        write_tier1(rows, out_dir),
        write_tier2(rows, out_dir),
        write_summary(rows, out_dir),
        write_outreach(rows, out_dir),
    ]
