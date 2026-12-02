#!/usr/bin/env python3
"""CLI for the backlink audit.

    python3 scripts/backlink-audit/audit.py ~/Downloads/www.trailblazeprep.com-backlinks-*.tsv
    python3 scripts/backlink-audit/audit.py exports/*.tsv --out scripts/backlink-audit/reports
    python3 scripts/backlink-audit/audit.py exports/*.tsv --verify-site

The directory name contains a hyphen, so these modules are not an importable
package; the sys.path insert below is what lets `audit.py` import its siblings.
That matches the other hyphenated scripts in this repo.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from classify import TIER_1, TIER_2, TIER_3, TIER_4, UNREVIEWED, classify_all  # noqa: E402
from ingest import load_backlinks  # noqa: E402
from report import build_summary, write_all  # noqa: E402

TIER_LABELS = {
    TIER_1: "niche relevant",
    TIER_2: "high-DR listing",
    TIER_3: "checker spam",
    TIER_4: "PBN spam",
    UNREVIEWED: "unreviewed",
}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Classify an Ahrefs backlinks export.")
    parser.add_argument("exports", nargs="+", type=Path,
                        help="Ahrefs backlinks exports (UTF-16 TSV, CSV or XLSX)")
    parser.add_argument("--out", type=Path,
                        default=Path(__file__).resolve().parent / "reports",
                        help="directory for the generated reports")
    parser.add_argument("--verify-site", action="store_true",
                        help="also check apex/www redirects and canonicals (makes live requests)")
    parser.add_argument("--domain", default="trailblazeprep.com",
                        help="domain for --verify-site")
    args = parser.parse_args(argv)

    missing = [str(p) for p in args.exports if not p.exists()]
    if missing:
        parser.error("missing export file(s): " + ", ".join(missing))

    links = load_backlinks(args.exports)
    if not links:
        print("No backlink rows found. Check that these are Ahrefs *Backlinks* exports.")
        return 1

    rows = classify_all(links)
    written = write_all(rows, args.out)
    summary = build_summary(rows)

    print(f"{summary['total_backlinks_after_dedup']} backlinks after dedup, "
          f"{summary['referring_domains_total']} referring domains")
    for tier, count in summary["counts_by_tier"].items():
        print(f"  {TIER_LABELS[tier]:18} {count:>5}  {tier}")
    if summary["tier1_referring_domain_count"]:
        print(f"  tier 1 domains: {', '.join(summary['tier1_referring_domains'])}")
    if summary["counts_by_tier"][UNREVIEWED]:
        print(f"  {summary['counts_by_tier'][UNREVIEWED]} rows need human review "
              f"— see {args.out / 'outreach_targets.md'}")
    print("\nwrote:")
    for path in written:
        print(f"  {path}")

    if args.verify_site:
        import verify_site
        print()
        verify_site.main(["--domain", args.domain])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
