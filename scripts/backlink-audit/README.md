# Backlink audit

Classifies an Ahrefs **Backlinks** export into four tiers, writes prioritized
reports, and (optionally) checks that the apex and `www` hosts redirect cleanly.
No paid APIs: it reads files you export from Ahrefs yourself.

## Export format

Ahrefs exports from this account are **UTF-16, tab-separated**, with multi-value
cells newline-separated inside a single quoted field. `ingest.py` detects that
from the byte-order mark and also accepts UTF-8 CSV and `.xlsx`, because the
format is chosen in the Ahrefs UI at export time. Column names drift between
Ahrefs versions, so headers are matched through an alias table rather than by
exact string.

Both the **Backlinks** and **Referring Domains** exports are accepted, and they
are different shapes rather than one being a sparser version of the other. A
Referring Domains row has a `Domain` column and no page URL, anchor or target, so
such rows are tagged `record_kind: domain`, counted separately from backlinks in
the summary, and **never promoted to Tier 1** — a domain name can convict (the
spam rules still run against it) but it cannot acquit, because `planetcert.com`
and a scraper farm are indistinguishable at that level. They go to the human
review queue with the niche hints attached.

Export all pages of the Backlinks view, not just page 1. A view showing "340
backlinks" across 4 pages renders only the current page in the DOM, so anything
read off the screen is a sample, not the set.

## Usage

```sh
python3 scripts/backlink-audit/audit.py ~/Downloads/www.trailblazeprep.com-backlinks-*.tsv
```

```sh
python3 scripts/backlink-audit/audit.py ~/Downloads/*.tsv --out scripts/backlink-audit/reports --verify-site
```

Several exports can be passed at once; identical links are merged, including the
`http://` and `https://` variants of the same referring page, so one link
reported under both protocols is counted once. The protocol difference is kept
as a hygiene flag instead of being discarded.

Outputs, written to `--out` (default `scripts/backlink-audit/reports/`):

| file | contents |
|---|---|
| `tier1_niche_links.csv` | genuine niche links, deep-page targets first, then by DR/UR, with hygiene flags |
| `tier2_high_dr_listings.csv` | high-authority trust and listing pages to monitor |
| `spam_summary.json` | counts per tier, top spam domains and patterns, outbound-link distribution, target-URL breakdown |
| `outreach_targets.md` | domains to nurture, pages earning links, and the human-review queue |

## Tiers

| tier | rule |
|---|---|
| `TIER_1_NICHE_RELEVANT` | certification/exam/CRM/IT-career vocabulary in the referring URL, title or anchor **and** fewer than 50 linked domains on the referring page |
| `TIER_2_HIGH_DR_LISTING` | DR ≥ 60 or domain traffic ≥ 100k **and** a directory/review/trust footprint rather than an editorial article |
| `TIER_3_CHECKER_SPAM` | checker/directory footprints such as `/dir/domain-authority-backlinks-`, or the templated "Premium SEO Authority Links for … Websites and Businesses" anchor with ≥ 500 linked domains |
| `TIER_4_PBN_SPAM` | link-selling vocabulary (`PBN`, `Buy Backlinks`, `DA 50 PA 40`, `Citation Flow`, `Safe Link Velocity`), or ≥ 200 linked domains alongside link-building terms |
| `UNREVIEWED` | anything no rule placed confidently — surfaced for a human, never hidden |

Two design decisions worth knowing before you trust the numbers:

**Spam rules run before niche rules.** PBN pages are keyword-stuffed, so a page
selling backlinks can easily contain "salesforce" or "certification". Testing
niche relevance first would promote such a page to Tier 1 on a coincidence. The
reverse mistake is not possible, because the spam rules need either a very
specific URL footprint or a high outbound-link count, and an editorial article
has neither. There is a test for exactly this case.

**Terms match whole tokens, not substrings.** `exam` is a substring of
`news.example`; naive matching promoted an unrelated news domain to Tier 1 during
development. Both the term and the text are tokenized on every non-alphanumeric
run, which also makes `app-builder` match `app builder` and `app_builder`.

## Host canonicalization check

```sh
python3 scripts/backlink-audit/verify_site.py --domain trailblazeprep.com
```

Read-only. It follows each of the four host/scheme variants one hop at a time and
reports the chain, the final status, and whether `rel="canonical"` agrees with the
final URL. It then canonical-checks a sample of the page shapes a backlink
actually lands on — a cert guide, a role hub, a topic page, a comparison and a
tool — which `--sample-path` overrides and `--no-samples` skips. This matters for backlinks because spam links tend to point at the
apex; if a *genuine* link ever does, the redirect type decides whether the hop is
treated as permanent.

Measured on 2026-12-02:

```
http://trailblazeprep.com/       308 -> 301 -> 200
https://trailblazeprep.com/             301 -> 200
http://www.trailblazeprep.com/          308 -> 200
https://www.trailblazeprep.com/                200
canonical on all four: https://www.trailblazeprep.com   single canonical host: yes
```

Every hop is permanent (301/308) and all four variants land on one host with a
matching canonical. All six sample pages returned 200 with zero redirects and a
self-referencing canonical. The `307` seen in Ahrefs rows for apex links is Ahrefs'
own recorded crawl, not what the site serves today — so there is nothing to fix
here. Re-run the check rather than trusting this block if the Cloudflare rules
change.

## Disavow: deliberately not generated

This tool does **not** write a Google Search Console disavow file, and that is a
considered default rather than a missing feature.

Scraper directories, DA/DR checker farms and PBN link-sellers generate pages for
every domain they encounter; receiving them says nothing about the site and
requires no action. Google discounts this class of link automatically, and has
said for years that most sites should never use the disavow tool. Uploading a
disavow file has real downside: it is site-wide, easy to over-apply, and
disavowing a domain that in fact sends useful signals costs you those signals
with no warning and no diff to review.

Disavow only with a specific reason:

- a manual action in Search Console naming unnatural links, or
- a ranking or indexing anomaly you can tie to a specific link cohort, after
  ruling out the ordinary explanations.

If one of those happens, `spam_summary.json` already lists the spam domains, so
building a file is a filter over data you have — not a reason to generate one
pre-emptively.

## Tests

```sh
python3 scripts/test_backlink_audit.py
```

36 tests with fixtures for all four tiers plus the edge cases that actually bite:
a DR 30 checker page that must not be read as high-authority, a PBN page that
mentions "salesforce", a niche page with heavy outbound dilution, the
`http`/`https` duplicate pair, `1.4M`-style abbreviated numbers, tracking
parameters on a target URL, an empty export, a file whose header Ahrefs would
never produce, a Referring Domains export mixed with a Backlinks one, and a
niche-relevant domain row that must still land in the review queue.
