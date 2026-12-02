"""Rule-based backlink classification into four tiers plus UNREVIEWED.

Precedence note (deliberate, and not the order the tiers are numbered in):
spam footprints are tested BEFORE niche relevance. PBN and link-selling pages are
keyword-stuffed, so a page selling "DA 50 PA 40 backlinks" can easily contain the
word "salesforce" or "certification". Testing niche keywords first would promote
such a page to TIER_1 on a coincidence. Testing spam first cannot make the
opposite mistake, because the spam rules require either a very specific URL
footprint or a high outbound-link count, and a genuine editorial article has
neither.

Every rule is deterministic and records the evidence that fired it, so a human
reviewing `reasons` can see exactly why a row landed where it did.
"""

from __future__ import annotations

import re
from dataclasses import dataclass

from ingest import DOMAIN_ROW, Backlink

TIER_1 = "TIER_1_NICHE_RELEVANT"
TIER_2 = "TIER_2_HIGH_DR_LISTING"
TIER_3 = "TIER_3_CHECKER_SPAM"
TIER_4 = "TIER_4_PBN_SPAM"
UNREVIEWED = "UNREVIEWED"

# --- thresholds -------------------------------------------------------------
NICHE_MAX_LINKED_DOMAINS = 50      # low outbound dilution
HIGH_DR = 60.0
HIGH_DOMAIN_TRAFFIC = 100_000
CHECKER_MIN_LINKED_DOMAINS = 500
PBN_MIN_LINKED_DOMAINS = 200

# --- vocabularies -----------------------------------------------------------
NICHE_TERMS = (
    "salesforce", "trailhead", "trailblazer", "agentforce", "mulesoft", "tableau",
    "crm", "certification", "certifications", "certified", "certificate",
    "exam", "exams", "examprep", "practice-exam", "practice-test", "study-guide",
    "adm-201", "adm201", "adm-211", "pd1", "pd2", "cpq", "pardot",
    "administrator", "appbuilder", "app-builder", "developer", "consultant",
    "architect", "business-analyst", "businessanalyst", "slack",
    "itcareer", "career", "careers", "upskill", "bootcamp", "training",
)

LISTING_TERMS = (
    "scamadviser", "check-website", "reviews", "review", "directory", "listing",
    "whois", "similarweb", "trustpilot", "sitelike", "site-stats", "statshow",
    "domain-info", "website-informer", "alternatives", "safe-check", "legit",
)

# Specific enough to fire on their own: these strings do not occur on editorial pages.
CHECKER_FOOTPRINTS = (
    "/dir/domain-authority-backlinks",
    "domain-authority-backlinks",
    "da-checker", "dachecker", "dacheckertool",
    "backlink-checker", "backlinkchecker",
    "darankingchecker", "drdachecker",
    "freeseochecker", "seochecker",
    "domain-authority-check",
)

# Templated checker anchor; needs the outbound-link threshold to fire.
CHECKER_ANCHOR = re.compile(
    r"premium\s+seo\s+authority\s+links?\s+for\b.*\b(websites?|businesses)", re.IGNORECASE
)

# Link-selling vocabulary. `pbn` is matched on word boundaries so it cannot fire
# inside an unrelated word.
PBN_PATTERNS = (
    re.compile(r"\bpbn\b", re.IGNORECASE),
    re.compile(r"\bbuy\s+backlinks?\b", re.IGNORECASE),
    re.compile(r"\bda\s*\d{2}\s*pa\s*\d{2}\b", re.IGNORECASE),
    re.compile(r"\bcitation\s+flow\b", re.IGNORECASE),
    re.compile(r"\bsafe\s+link\s+velocity\b", re.IGNORECASE),
    re.compile(r"\btiered\s+link\s+building\b", re.IGNORECASE),
    re.compile(r"\bdofollow\s+link\s+building\b", re.IGNORECASE),
    re.compile(r"\bmanual\s+outreach\s+backlinks?\b", re.IGNORECASE),
    re.compile(r"\bseo\s+authority\s+backlinks?\b", re.IGNORECASE),
    re.compile(r"\blink\s+building\s+service\b", re.IGNORECASE),
)

# Weaker link-building signals: only meaningful alongside a high outbound count.
LINK_SELLING_HINTS = (
    "backlink", "dofollow", "link-building", "linkbuilding", "domain-authority",
    "domain-rating", "ranking-resources", "ranking-signals", "offpage-seo",
    "citation-network", "backlink-network", "outrank", "boost-domain",
)


@dataclass
class Classification:
    tier: str
    reasons: list[str]
    niche_terms: list[str]

    @property
    def is_spam(self) -> bool:
        return self.tier in (TIER_3, TIER_4)


def _haystack(link: Backlink) -> str:
    return " ".join([
        link.referring_page_url, link.referring_page_title, link.anchor,
        link.referring_root_domain,
    ]).lower()


_TOKEN_SPLIT = re.compile(r"[^a-z0-9]+")


def _tokens(text: str) -> tuple[str, ...]:
    """Split on every non-alphanumeric run, so '/', '-', '.' and '_' all delimit."""
    return tuple(token for token in _TOKEN_SPLIT.split(text.lower()) if token)


def _term_present(term: str, haystack: tuple[str, ...]) -> bool:
    """Match a term as whole tokens, never as a bare substring.

    Substring matching is wrong here and silently mis-tiers links: 'exam' occurs
    inside 'news.example', so a generic news domain would be promoted to Tier 1.
    Tokenizing both sides also makes 'app-builder' match 'app builder' and
    'app_builder', and 'adm-201' match '/adm-201-practice-exam/'.
    """
    needle = _tokens(term)
    if not needle:
        return False
    span = len(needle)
    return any(haystack[i:i + span] == needle for i in range(len(haystack) - span + 1))


def matched_niche_terms(link: Backlink) -> list[str]:
    haystack = _tokens(_haystack(link))
    return sorted({term for term in NICHE_TERMS if _term_present(term, haystack)})


def _checker_hits(link: Backlink, text: str) -> list[str]:
    reasons = []
    for footprint in CHECKER_FOOTPRINTS:
        if footprint in text:
            reasons.append(f"checker footprint {footprint!r}")
    if CHECKER_ANCHOR.search(link.anchor) and link.linked_domains >= CHECKER_MIN_LINKED_DOMAINS:
        reasons.append(
            f"templated checker anchor with {link.linked_domains} linked domains "
            f"(>= {CHECKER_MIN_LINKED_DOMAINS})"
        )
    if re.search(r"page\s*2?1?6?,?\s*\d{3,}", link.referring_page_title or "", re.IGNORECASE) \
            and link.linked_domains >= CHECKER_MIN_LINKED_DOMAINS:
        reasons.append("paginated directory title with very high outbound links")
    return reasons


def _pbn_hits(link: Backlink, text: str) -> list[str]:
    reasons = []
    for pattern in PBN_PATTERNS:
        found = pattern.search(text)
        if found:
            reasons.append(f"link-selling phrase {found.group(0)!r}")
    if link.linked_domains >= PBN_MIN_LINKED_DOMAINS:
        haystack = _tokens(text)
        hints = [hint for hint in LINK_SELLING_HINTS if _term_present(hint, haystack)]
        if hints:
            reasons.append(
                f"{link.linked_domains} linked domains (>= {PBN_MIN_LINKED_DOMAINS}) "
                f"with link-building terms {hints[:3]}"
            )
    return reasons


def _listing_hits(link: Backlink, text: str) -> list[str]:
    haystack = _tokens(text)
    return [f"listing/trust term {term!r}" for term in LISTING_TERMS
            if _term_present(term, haystack)]


def classify(link: Backlink) -> Classification:
    text = _haystack(link)
    niche = matched_niche_terms(link)

    # 1. Spam first — see the precedence note at the top of this module.
    checker = _checker_hits(link, text)
    if checker:
        return Classification(TIER_3, checker, niche)

    pbn = _pbn_hits(link, text)
    if pbn:
        return Classification(TIER_4, pbn, niche)

    # 2a. Rows from a Referring Domains export have no page URL, anchor or target,
    # so there is nothing to judge editorial context by. A domain name alone can
    # convict (the spam rules above already ran against it) but it cannot acquit:
    # `planetcert.com` and a scraper farm look alike at this level. Such rows are
    # never promoted to TIER_1; they go to a human with the niche hints attached.
    if link.record_kind == DOMAIN_ROW:
        authority = []
        if link.dr >= HIGH_DR:
            authority.append(f"DR {link.dr:g} (>= {HIGH_DR:g})")
        if link.domain_traffic >= HIGH_DOMAIN_TRAFFIC:
            authority.append(f"domain traffic {link.domain_traffic:,} (>= {HIGH_DOMAIN_TRAFFIC:,})")
        listing = _listing_hits(link, text)
        if authority and listing:
            return Classification(TIER_2, authority + listing, niche)
        reason = "domain-level row: no page URL or anchor, so editorial context cannot be judged"
        if niche:
            reason += f"; domain hints at {niche[:4]}"
        return Classification(UNREVIEWED, authority + [reason], niche)

    # 2. Genuine niche relevance requires a topic match AND low outbound dilution.
    if niche:
        if link.linked_domains and link.linked_domains >= NICHE_MAX_LINKED_DOMAINS:
            return Classification(
                UNREVIEWED,
                [f"niche terms {niche[:4]} but {link.linked_domains} linked domains "
                 f"(>= {NICHE_MAX_LINKED_DOMAINS}); check whether the page is editorial"],
                niche,
            )
        reasons = [f"niche terms {niche[:4]}"]
        reasons.append(
            f"{link.linked_domains} linked domains (< {NICHE_MAX_LINKED_DOMAINS})"
            if link.linked_domains else "no outbound-link count reported"
        )
        if link.target_is_deep_page:
            reasons.append(f"deep target {link.target_path}")
        return Classification(TIER_1, reasons, niche)

    # 3. High-authority trust or listing page, no niche topic match.
    authority = []
    if link.dr >= HIGH_DR:
        authority.append(f"DR {link.dr:g} (>= {HIGH_DR:g})")
    if link.domain_traffic >= HIGH_DOMAIN_TRAFFIC:
        authority.append(f"domain traffic {link.domain_traffic:,} (>= {HIGH_DOMAIN_TRAFFIC:,})")
    if authority:
        listing = _listing_hits(link, text)
        if listing:
            return Classification(TIER_2, authority + listing, niche)
        return Classification(
            UNREVIEWED,
            authority + ["high authority but neither a niche article nor a recognizable listing page"],
            niche,
        )

    return Classification(UNREVIEWED, ["no rule matched"], niche)


def classify_all(links: list[Backlink]) -> list[tuple[Backlink, Classification]]:
    return [(link, classify(link)) for link in links]
