"""Check that apex and www variants redirect cleanly and agree on rel=canonical.

Why this belongs in a backlink audit: the checker-spam cohort links to
`https://trailblazeprep.com/` (apex) and reaches `https://www.trailblazeprep.com/`
through a redirect. Harmless in itself, but if a *genuine* link ever points at the
apex, the redirect type decides whether it is treated as permanent. A 301 states
the canonical host permanently; a 307 is explicitly temporary and says the apex may
serve its own content later. Cloudflare Pages/Workers commonly emit 307/308 for
rules configured as temporary, so this is worth measuring rather than assuming.

Read-only: issues GETs against the public site and reports. It changes nothing.
"""

from __future__ import annotations

import argparse
import json
import re
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass, asdict

CANONICAL_RE = re.compile(
    r"""<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']""", re.IGNORECASE
)
CANONICAL_RE_ALT = re.compile(
    r"""<link[^>]+href=["']([^"']+)["'][^>]*rel=["']canonical["']""", re.IGNORECASE
)
PERMANENT = {301, 308}


@dataclass
class HopResult:
    url: str
    status: int | None
    location: str | None
    error: str | None = None


@dataclass
class VariantResult:
    start_url: str
    hops: list[dict]
    final_url: str | None
    final_status: int | None
    canonical: str | None
    canonical_matches_final: bool | None
    all_redirects_permanent: bool | None
    notes: list[str]


def _request(url: str, method: str = "GET", timeout: float = 30.0):
    request = urllib.request.Request(url, method=method, headers={"User-Agent": "backlink-audit/1.0"})
    return urllib.request.urlopen(request, timeout=timeout)


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):  # noqa: D102
        return None


def _single_hop(url: str) -> HopResult:
    opener = urllib.request.build_opener(_NoRedirect)
    request = urllib.request.Request(url, method="GET", headers={"User-Agent": "backlink-audit/1.0"})
    try:
        with opener.open(request, timeout=30) as response:
            return HopResult(url=url, status=response.status, location=response.headers.get("Location"))
    except urllib.error.HTTPError as exc:
        return HopResult(url=url, status=exc.code, location=exc.headers.get("Location"))
    except Exception as exc:  # network-level failure
        return HopResult(url=url, status=None, location=None, error=f"{type(exc).__name__}: {exc}")


def extract_canonical(html: str) -> str | None:
    match = CANONICAL_RE.search(html) or CANONICAL_RE_ALT.search(html)
    return match.group(1) if match else None


def check_variant(start_url: str) -> VariantResult:
    hops: list[HopResult] = []
    current = start_url
    for _ in range(6):
        hop = _single_hop(current)
        hops.append(hop)
        if hop.status is None or not (300 <= hop.status < 400) or not hop.location:
            break
        current = urllib.parse.urljoin(current, hop.location)

    notes: list[str] = []
    final_hop = hops[-1]
    canonical = None
    if final_hop.status == 200:
        try:
            with _request(current) as response:
                canonical = extract_canonical(response.read().decode("utf-8", errors="replace"))
        except Exception as exc:
            notes.append(f"could not read final page: {type(exc).__name__}")
    elif final_hop.error:
        notes.append(final_hop.error)

    redirect_codes = [h.status for h in hops if h.status and 300 <= h.status < 400]
    all_permanent = all(code in PERMANENT for code in redirect_codes) if redirect_codes else None
    if redirect_codes and not all_permanent:
        temporary = sorted({c for c in redirect_codes if c not in PERMANENT})
        notes.append(
            f"temporary redirect(s) {temporary}: a permanent 301/308 states the canonical host "
            f"more strongly for link equity"
        )

    canonical_ok = None
    if canonical is not None:
        canonical_ok = canonical.rstrip("/") == current.rstrip("/")
        if not canonical_ok:
            notes.append(f"final URL {current} but canonical says {canonical}")

    return VariantResult(
        start_url=start_url,
        hops=[asdict(h) for h in hops],
        final_url=current,
        final_status=final_hop.status,
        canonical=canonical,
        canonical_matches_final=canonical_ok,
        all_redirects_permanent=all_permanent,
        notes=notes,
    )


# Sample certification and guide pages, covering the shapes a backlink can land
# on: a cert guide, a role hub, a topic page, a comparison and a tool. These are
# the pages real editorial links point at, so they are the ones whose canonical
# and redirect behaviour matters.
DEFAULT_SAMPLE_PATHS = (
    "/certifications/administrator",
    "/certifications/business-analyst",
    "/certifications/role/developer",
    "/salesforce-certification-salary",
    "/adm-201-vs-app-builder",
    "/tools/score-calculator",
)


def check_page(url: str) -> dict:
    """One-hop-chain status plus canonical agreement for a single page URL."""
    result = check_variant(url)
    return {
        "url": url,
        "chain": [h["status"] for h in result.hops],
        "final_url": result.final_url,
        "final_status": result.final_status,
        "canonical": result.canonical,
        "canonical_matches_final": result.canonical_matches_final,
        "redirects": max(0, len(result.hops) - 1),
        "notes": result.notes,
    }


def check_sample_pages(domain: str, paths: tuple[str, ...] | list[str] = DEFAULT_SAMPLE_PATHS) -> dict:
    pages = [check_page(f"https://www.{domain}{path}") for path in paths]
    return {
        "pages": pages,
        "all_200_no_redirect": all(p["final_status"] == 200 and p["redirects"] == 0 for p in pages),
        "all_self_canonical": all(p["canonical_matches_final"] for p in pages),
    }


def check_host(domain: str, paths: list[str] | None = None) -> dict:
    paths = paths or ["/"]
    results = []
    for path in paths:
        for start in (
            f"http://{domain}{path}",
            f"https://{domain}{path}",
            f"http://www.{domain}{path}",
            f"https://www.{domain}{path}",
        ):
            results.append(asdict(check_variant(start)))
    canonical_hosts = {
        r["final_url"].split("/")[2] for r in results if r.get("final_url") and r.get("final_status") == 200
    }
    return {
        "domain": domain,
        "paths_checked": paths,
        "variants": results,
        "distinct_final_hosts": sorted(canonical_hosts),
        "single_canonical_host": len(canonical_hosts) == 1,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--domain", default="trailblazeprep.com")
    parser.add_argument("--path", action="append", dest="paths",
                        help="host-variant matrix paths; repeatable, defaults to /")
    parser.add_argument("--sample-path", action="append", dest="sample_paths",
                        help="page to canonical-check; repeatable, defaults to a cert/guide sample")
    parser.add_argument("--no-samples", action="store_true",
                        help="skip the per-page canonical check")
    parser.add_argument("--json", action="store_true", help="print raw JSON")
    args = parser.parse_args(argv)

    report = check_host(args.domain, args.paths)
    if not args.no_samples:
        report["sample_pages"] = check_sample_pages(
            args.domain, tuple(args.sample_paths) if args.sample_paths else DEFAULT_SAMPLE_PATHS
        )
    if args.json:
        print(json.dumps(report, indent=2))
        return 0

    print(f"host canonicalization for {report['domain']}")
    for variant in report["variants"]:
        chain = " -> ".join(
            f"{h['status'] or 'ERR'}" for h in variant["hops"]
        )
        print(f"  {variant['start_url']:48} {chain:>18}  final={variant['final_status']}")
        if variant["canonical"]:
            mark = "ok" if variant["canonical_matches_final"] else "MISMATCH"
            print(f"      canonical: {variant['canonical']}  [{mark}]")
        for note in variant["notes"]:
            print(f"      note: {note}")
    print(f"  distinct final hosts: {report['distinct_final_hosts']}")
    print(f"  single canonical host: {'yes' if report['single_canonical_host'] else 'NO'}")

    sample = report.get("sample_pages")
    if sample:
        print("\nsample certification and guide pages")
        for page in sample["pages"]:
            path = page["url"].split(report["domain"], 1)[-1] or "/"
            chain = " -> ".join(str(c or "ERR") for c in page["chain"])
            mark = "ok" if page["canonical_matches_final"] else "CHECK"
            print(f"  {path:42} {chain:>14}  canonical [{mark}]")
            for note in page["notes"]:
                print(f"      note: {note}")
        print(f"  all 200 with no redirect: {'yes' if sample['all_200_no_redirect'] else 'NO'}")
        print(f"  all self-canonical:       {'yes' if sample['all_self_canonical'] else 'NO'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
