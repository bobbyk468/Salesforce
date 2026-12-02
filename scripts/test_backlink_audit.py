"""Tests for scripts/backlink-audit.

Fixtures are written at runtime as UTF-16 TSV, because that is what Ahrefs
actually exports for this account, and a committed binary fixture would be
harder to read in review than the code that produces it.
"""

import csv
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "backlink-audit"))

import classify  # noqa: E402
import ingest  # noqa: E402
import report  # noqa: E402
import verify_site  # noqa: E402

HEADERS = [
    "Referring page URL", "Referring page title", "Target URL", "Anchor",
    "Domain rating", "UR", "Est. domain traffic", "Est. page traffic",
    "Linked domains", "First seen", "Last seen", "Redirect chain",
]

# One row per cohort described in the audit brief, plus the edge cases.
ROWS = [
    # TIER 1: real certification article, deep target, few outbound domains.
    ["https://planetcert.com/resources/adm-201-practice-exam-turn-wrong-answers-into-a-pass-plan",
     "ADM-201 Practice Exam: Turn Wrong Answers Into a Pass Plan",
     "https://www.trailblazeprep.com/certifications/administrator",
     "Trailblaze Prep ADM-201 study guide",
     "25", "0", "0", "0", "4", "2026-10-01", "2026-11-28", ""],
    # TIER 1 with tracking params on the target and an http referring page.
    ["http://www.certificationplanner.com/course/Salesforce-Business-Analyst-Certification-Training",
     "Achieve Success: Salesforce Business Analyst Certification",
     "https://www.trailblazeprep.com/certifications/business-analyst?utm_source=chatgpt.com",
     "Trailblaze Prep",
     "18", "4.9", "20", "0", "6", "2026-09-14", "2026-11-20", ""],
    # Same link over https: must merge with the row above, not double-count.
    ["https://www.certificationplanner.com/course/Salesforce-Business-Analyst-Certification-Training",
     "Achieve Success: Salesforce Business Analyst Certification",
     "https://www.trailblazeprep.com/certifications/business-analyst",
     "Trailblaze Prep",
     "18", "4.9", "20", "0", "6", "2026-09-10", "2026-11-25", ""],
    # TIER 2: high DR trust/listing page reached through a redirect chain.
    ["https://www.scamadviser.com/check-website/trailblazeprep.com",
     "trailblazeprep.com Reviews | scam, legit or safe check | Scamadviser",
     "https://www.trailblazeprep.com/", "trailblazeprep.com",
     "80", "0", "1.4M", "0", "18", "2026-08-02", "2026-11-27", "308 -> 307"],
    # TIER 3: checker directory farm, apex target via 307.
    ["https://geobacklinks.link/dir/domain-authority-backlinks-216628",
     "Page 216,628 - Domain Authority Backlinks",
     "https://trailblazeprep.com/",
     "Premium SEO Authority Links for trailblazeprep.com Websites and Businesses",
     "4", "0", "0", "0", "1034", "2026-11-01", "2026-11-28", "307"],
    # TIER 3 edge case: DR 30 checker page is still checker spam, not Tier 2.
    ["https://freebacklink.site/dir/domain-authority-backlinks-216628",
     "Page 216,628 - Free Backlinks",
     "https://trailblazeprep.com/",
     "Premium SEO Authority Links for trailblazeprep.com Websites and Businesses",
     "30", "0", "0", "0", "1030", "2026-11-03", "2026-11-28", "307"],
    # TIER 4: PBN link-selling page.
    ["https://cgpa2percentag.com/all/2964/23.html",
     "Buy Backlinks",
     "https://www.trailblazeprep.com/",
     "High Quality Dofollow Backlinks DA 50 PA 40 Premium PBN Network Service",
     "12", "0", "0", "0", "5122", "2026-10-20", "2026-11-28", ""],
    # TIER 4 edge case: keyword-stuffed page that ALSO says "salesforce".
    # Must not be promoted to Tier 1 by the niche vocabulary.
    ["https://murvix.shop/backlink-network/advanced-dofollow-link-building-for-higher-da-and-dr-scores",
     "Advanced Dofollow Link Building for salesforce certification sites",
     "https://www.trailblazeprep.com/",
     "Advanced Manual Outreach Backlinks for salesforce certification",
     "0", "0", "0", "0", "2100", "2026-11-10", "2026-11-28", ""],
    # UNREVIEWED: niche topic but heavy outbound dilution — a human should look.
    ["https://someaggregator.example/salesforce-certification-roundup",
     "Salesforce certification roundup",
     "https://www.trailblazeprep.com/certifications/slack-developer",
     "slack developer guide",
     "15", "0", "500", "0", "320", "2026-11-05", "2026-11-28", ""],
    # UNREVIEWED: high authority, no niche match, not a recognizable listing.
    ["https://news.example/tech/weekly-roundup-482",
     "Weekly roundup 482",
     "https://www.trailblazeprep.com/", "study tools",
     "75", "0", "250000", "10", "40", "2026-11-07", "2026-11-28", ""],
]


def write_fixture(path: Path, rows=None, encoding="utf-16", delimiter="\t") -> Path:
    buffer = io.StringIO()
    writer = csv.writer(buffer, delimiter=delimiter, lineterminator="\n")
    writer.writerow(HEADERS)
    for row in (rows if rows is not None else ROWS):
        writer.writerow(row)
    path.write_bytes(buffer.getvalue().encode(encoding))
    return path


class IngestTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = Path(self.tmp.name)
        self.addCleanup(self.tmp.cleanup)

    def load(self, **kwargs):
        return ingest.load_backlinks([write_fixture(self.dir / "export.tsv", **kwargs)])

    def test_reads_utf16_tab_separated_export(self):
        links = self.load()
        self.assertTrue(links)
        self.assertIn("planetcert.com", {l.referring_root_domain for l in links})

    def test_reads_utf8_csv_export_too(self):
        links = ingest.load_backlinks(
            [write_fixture(self.dir / "export.csv", encoding="utf-8", delimiter=",")]
        )
        self.assertEqual(len(links), len(self.load()))

    def test_http_and_https_duplicates_of_one_link_merge(self):
        links = self.load()
        planner = [l for l in links if l.referring_root_domain == "certificationplanner.com"]
        self.assertEqual(len(planner), 1, "http:// and https:// rows should merge into one link")
        # Widest evidence is kept across the merged rows.
        self.assertEqual(planner[0].first_seen, "2026-09-10")
        self.assertEqual(planner[0].last_seen, "2026-11-25")

    def test_tracking_params_are_stripped_from_targets(self):
        links = self.load()
        planner = [l for l in links if l.referring_root_domain == "certificationplanner.com"][0]
        self.assertEqual(
            ingest.normalize_url(planner.target_url),
            "https://www.trailblazeprep.com/certifications/business-analyst",
        )

    def test_protocol_and_redirect_hygiene_is_recorded(self):
        links = self.load()
        planner = [l for l in links if l.referring_root_domain == "certificationplanner.com"][0]
        self.assertIn("http", planner.protocol_note)
        scam = [l for l in links if l.referring_root_domain == "scamadviser.com"][0]
        self.assertTrue(scam.has_redirect_chain)

    def test_abbreviated_and_comma_numbers_parse(self):
        self.assertEqual(ingest.to_int("1.4M"), 1_400_000)
        self.assertEqual(ingest.to_int("1,034"), 1034)
        self.assertEqual(ingest.to_int("-"), 0)
        self.assertEqual(ingest.to_int(""), 0)
        self.assertEqual(ingest.to_int("12K"), 12_000)

    def test_deep_page_detection(self):
        self.assertTrue(ingest.is_deep_page("https://www.trailblazeprep.com/certifications/administrator"))
        self.assertFalse(ingest.is_deep_page("https://trailblazeprep.com/"))
        self.assertFalse(ingest.is_deep_page("https://www.trailblazeprep.com"))

    def test_unrecognizable_header_is_rejected_loudly(self):
        path = self.dir / "junk.csv"
        path.write_text("alpha,beta\n1,2\n", encoding="utf-8")
        with self.assertRaises(SystemExit):
            ingest.load_backlinks([path])


class ClassifyTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        path = write_fixture(Path(self.tmp.name) / "export.tsv")
        self.rows = classify.classify_all(ingest.load_backlinks([path]))
        self.by_domain = {link.referring_root_domain: (link, c) for link, c in self.rows}

    def tier(self, domain):
        return self.by_domain[domain][1].tier

    def test_certification_article_is_tier_1(self):
        self.assertEqual(self.tier("planetcert.com"), classify.TIER_1)
        self.assertEqual(self.tier("certificationplanner.com"), classify.TIER_1)

    def test_high_dr_review_listing_is_tier_2(self):
        self.assertEqual(self.tier("scamadviser.com"), classify.TIER_2)

    def test_checker_directory_is_tier_3(self):
        self.assertEqual(self.tier("geobacklinks.link"), classify.TIER_3)

    def test_dr30_checker_page_is_still_tier_3_not_tier_2(self):
        # DR 30 is below the Tier 2 floor, but the point is that the checker
        # footprint decides the tier regardless of authority metrics.
        self.assertEqual(self.tier("freebacklink.site"), classify.TIER_3)

    def test_pbn_page_is_tier_4(self):
        self.assertEqual(self.tier("cgpa2percentag.com"), classify.TIER_4)

    def test_spam_page_mentioning_salesforce_is_not_promoted_to_tier_1(self):
        link, classification = self.by_domain["murvix.shop"]
        self.assertEqual(classification.tier, classify.TIER_4)
        # It genuinely matches niche vocabulary; precedence is what saves us.
        self.assertIn("salesforce", classification.niche_terms)

    def test_niche_page_with_heavy_outbound_dilution_is_unreviewed(self):
        self.assertEqual(self.tier("someaggregator.example"), classify.UNREVIEWED)

    def test_high_authority_without_niche_or_listing_signal_is_unreviewed(self):
        self.assertEqual(self.tier("news.example"), classify.UNREVIEWED)

    def test_niche_terms_match_whole_tokens_not_substrings(self):
        # Regression: 'exam' is a substring of 'news.example', and bare substring
        # matching promoted an unrelated news domain to Tier 1.
        tokens = classify._tokens("https://news.example/tech/weekly-roundup-482")
        self.assertFalse(classify._term_present("exam", tokens))
        self.assertTrue(classify._term_present("exam", classify._tokens("/pd1-exam-tips-2026")))
        # Hyphenated terms still match across any separator.
        for text in ("/app-builder-guide", "app builder guide", "app_builder_guide"):
            self.assertTrue(classify._term_present("app-builder", classify._tokens(text)), text)
        self.assertTrue(classify._term_present("adm-201", classify._tokens("/adm-201-practice-exam")))

    def test_every_row_records_why_it_was_classified(self):
        for link, classification in self.rows:
            self.assertTrue(classification.reasons, f"no reason recorded for {link.referring_page_url}")

    def test_no_row_is_silently_dropped(self):
        self.assertEqual(len(self.rows), len(ROWS) - 1)  # one http/https pair merges


class ReportTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.dir = Path(self.tmp.name)
        path = write_fixture(self.dir / "export.tsv")
        self.rows = classify.classify_all(ingest.load_backlinks([path]))
        self.out = self.dir / "reports"
        self.written = report.write_all(self.rows, self.out)

    def test_all_four_outputs_are_written(self):
        names = {p.name for p in self.written}
        self.assertEqual(names, {
            "tier1_niche_links.csv", "tier2_high_dr_listings.csv",
            "spam_summary.json", "outreach_targets.md",
        })

    def test_tier1_csv_holds_only_tier1_and_sorts_deep_pages_first(self):
        text = (self.out / "tier1_niche_links.csv").read_text(encoding="utf-8")
        rows = list(csv.DictReader(io.StringIO(text)))
        self.assertTrue(rows)
        self.assertNotIn("geobacklinks.link", text)
        self.assertEqual(rows[0]["target_is_deep_page"], "yes")

    def test_tier1_csv_flags_protocol_hygiene(self):
        rows = list(csv.DictReader(io.StringIO(
            (self.out / "tier1_niche_links.csv").read_text(encoding="utf-8"))))
        planner = [r for r in rows if r["referring_root_domain"] == "certificationplanner.com"][0]
        self.assertIn("http", planner["hygiene_flags"])

    def test_summary_counts_and_target_breakdown(self):
        summary = json.loads((self.out / "spam_summary.json").read_text(encoding="utf-8"))
        counts = summary["counts_by_tier"]
        self.assertEqual(counts[classify.TIER_1], 2)
        self.assertEqual(counts[classify.TIER_2], 1)
        self.assertEqual(counts[classify.TIER_3], 2)
        self.assertEqual(counts[classify.TIER_4], 2)
        self.assertEqual(counts[classify.UNREVIEWED], 2)
        self.assertEqual(summary["tier1_referring_domain_count"], 2)
        buckets = dict(summary["target_url_breakdown"])
        self.assertIn("root (apex)", buckets)
        self.assertIn("root (www)", buckets)

    def test_summary_reports_outbound_distribution(self):
        summary = json.loads((self.out / "spam_summary.json").read_text(encoding="utf-8"))
        dist = summary["outbound_link_distribution"]
        self.assertEqual(dist["max"], 5122)
        self.assertLessEqual(dist["min"], dist["p50"])
        self.assertLessEqual(dist["p50"], dist["p90"])

    def test_outreach_lists_domains_pages_and_review_queue(self):
        text = (self.out / "outreach_targets.md").read_text(encoding="utf-8")
        self.assertIn("planetcert.com", text)
        self.assertIn("/certifications/administrator", text)
        self.assertIn("Needs human review", text)
        self.assertNotIn("cgpa2percentag.com", text)

    def test_empty_input_still_writes_usable_reports(self):
        empty = write_fixture(self.dir / "empty.tsv", rows=[])
        rows = classify.classify_all(ingest.load_backlinks([empty]))
        out = self.dir / "empty-reports"
        report.write_all(rows, out)
        self.assertIn("No Tier 1", (out / "outreach_targets.md").read_text(encoding="utf-8"))
        summary = json.loads((out / "spam_summary.json").read_text(encoding="utf-8"))
        self.assertEqual(summary["total_backlinks_after_dedup"], 0)


REFDOMAIN_HEADERS = [
    "Domain", "Domain rating", "Est. domain traffic", "Linked domains",
    "First seen", "Last seen",
]

REFDOMAIN_ROWS = [
    ["planetcert.com", "25", "0", "4", "2026-10-01", "2026-11-28"],
    ["geobacklinks.link/dir/domain-authority-backlinks-216628", "4", "0", "1034",
     "2026-11-01", "2026-11-28"],
    ["scamadviser.com", "80", "1.4M", "18", "2026-08-02", "2026-11-27"],
]


def write_refdomain_fixture(path: Path) -> Path:
    buffer = io.StringIO()
    writer = csv.writer(buffer, delimiter="\t", lineterminator="\n")
    writer.writerow(REFDOMAIN_HEADERS)
    for row in REFDOMAIN_ROWS:
        writer.writerow(row)
    path.write_bytes(buffer.getvalue().encode("utf-16"))
    return path


class ReferringDomainsExportTests(unittest.TestCase):
    """A Referring Domains export is a different shape, not a sparse Backlinks one."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        path = write_refdomain_fixture(Path(self.tmp.name) / "refdomains.tsv")
        self.links = ingest.load_backlinks([path])
        self.rows = classify.classify_all(self.links)
        self.by_domain = {l.referring_root_domain: (l, c) for l, c in self.rows}

    def test_domain_rows_are_read_and_tagged_as_domain_records(self):
        self.assertEqual(len(self.links), 3)
        self.assertTrue(all(l.record_kind == ingest.DOMAIN_ROW for l in self.links))
        self.assertIn("planetcert.com", self.by_domain)

    def test_bare_domain_gets_a_usable_url(self):
        link = self.by_domain["planetcert.com"][0]
        self.assertEqual(link.referring_page_url, "https://planetcert.com/")

    def test_a_domain_alone_never_reaches_tier_1(self):
        # planetcert.com is genuinely niche-relevant, but a domain row carries no
        # page, anchor or target, so promoting it would be a guess.
        link, classification = self.by_domain["planetcert.com"]
        self.assertEqual(classification.tier, classify.UNREVIEWED)
        self.assertIn("domain-level row", " ".join(classification.reasons))

    def test_spam_footprint_in_the_domain_still_convicts(self):
        self.assertEqual(self.by_domain["geobacklinks.link"][1].tier, classify.TIER_3)

    def test_high_dr_listing_domain_is_still_tier_2(self):
        self.assertEqual(self.by_domain["scamadviser.com"][1].tier, classify.TIER_2)

    def test_domain_rows_do_not_inflate_the_backlink_count(self):
        summary = report.build_summary(self.rows)
        self.assertEqual(summary["total_backlinks_after_dedup"], 0)
        self.assertEqual(summary["referring_domain_rows"], 3)
        self.assertEqual(summary["total_rows"], 3)

    def test_mixed_exports_are_counted_separately(self):
        backlinks = write_fixture(Path(self.tmp.name) / "backlinks.tsv")
        refdomains = write_refdomain_fixture(Path(self.tmp.name) / "rd.tsv")
        rows = classify.classify_all(ingest.load_backlinks([backlinks, refdomains]))
        summary = report.build_summary(rows)
        self.assertEqual(summary["total_backlinks_after_dedup"], 9)
        self.assertEqual(summary["referring_domain_rows"], 3)


class VerifySiteTests(unittest.TestCase):
    """Pure-function tests only; the live HTTP path is exercised by hand."""

    def test_canonical_extraction_handles_both_attribute_orders(self):
        self.assertEqual(
            verify_site.extract_canonical('<link rel="canonical" href="https://a/b"/>'),
            "https://a/b",
        )
        self.assertEqual(
            verify_site.extract_canonical("<link href='https://a/b' rel='canonical'>"),
            "https://a/b",
        )
        self.assertIsNone(verify_site.extract_canonical("<p>no canonical here</p>"))

    def test_permanent_redirect_set_is_301_and_308(self):
        self.assertEqual(verify_site.PERMANENT, {301, 308})

    def test_sample_paths_cover_the_page_shapes_links_land_on(self):
        paths = verify_site.DEFAULT_SAMPLE_PATHS
        self.assertTrue(all(p.startswith("/") for p in paths))
        joined = " ".join(paths)
        for shape in ("/certifications/", "/certifications/role/", "-vs-", "/tools/"):
            self.assertIn(shape, joined, f"no sample page covers {shape}")


if __name__ == "__main__":
    unittest.main(verbosity=2)
