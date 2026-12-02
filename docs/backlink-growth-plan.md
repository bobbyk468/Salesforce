# Backlink growth plan

Written 2026-12-02. This is the data-checked version of the generic link-building
advice: three of its five plays do not apply yet, and the baseline it assumes is
wrong in a way that matters.

## Corrected baseline

An Ahrefs-derived summary credited the site with **5 niche-relevant backlinks
across 4 domains**. Each referring page was fetched directly on 2026-11-28 and
again on 2026-12-02. The real figure is **3 links across 2 domains**:

| referring page | status | reality |
|---|---|---|
| `certificationplanner.com/course/Salesforce-Business-Analyst-Certification-Training` | live | 1 link to `/certifications/business-analyst`, `rel="noopener noreferrer"` so it is followed. The href carries `?utm_source=chatgpt.com`. |
| `planetcert.com/resources/adm-201-practice-exam-...` | live | 1 link to `/certifications/administrator`, followed |
| `planetcert.com/resources/adm-211-sample-questions-...` | live | **2** links, not 1: `/certifications/advanced-administrator` **and** `/advanced-administrator-exam-tips`. The summary under-counted this page. |
| `itcareerroadmap.com/cert/salesforce/slack-dev-201` | **HTTP 530** | Host has been failing for at least 5 days. No link is being served to anyone. |
| `opptymizer.com/blog/salesforce-certified-partner-explained-for-apac-businesses` | HTTP 200 | **Zero** occurrences of `trailblazeprep` in the server HTML. The link is injected by JavaScript, so it may never be counted. |

All five target URLs return HTTP 200 with zero redirects and a self-referencing
canonical, so nothing is being lost on our side.

## What the generic plan gets wrong for this site

**"Create one or two high-citation link magnets" is already done.** Every asset
the advice suggests building already exists and returns 200:

```
/salesforce-certification-cost            /certification-path
/salesforce-certification-passing-score   /admin-certification-path
/salesforce-certification-difficulty      /developer-certification-path
/salesforce-certification-salary          /architect-certification-path
/salesforce-certification-roi-calculator  /marketing-cloud-certification-path
/salesforce-exam-retake-policy            /salesforce-certifications-list
/salesforce-certification-validity        /salesforce-certification-report-2026
/tools/score-calculator                   /which-salesforce-certification-first
```

175 URLs are in the sitemap. The gap is not asset creation, it is that nothing
cites the assets. Building a seventeenth reference page is the easiest-feeling
and least useful thing on the list.

**"Reclaim unlinked brand mentions" has no inventory.** Searching the brand and
the bare domain with our own site excluded returns no third-party mentions at
all — only Salesforce's official Trailhead pages and the project's own X
profile. There is nothing to reclaim, so this play cannot be worked yet. It
becomes real only after first-contact outreach succeeds.

**"Fix broken or outdated certification links on external sites"** is the one
reclamation play with actual inventory, and it is inventory we already hold (see
below) rather than something to go prospecting for.

## Do these first

1. **Ask opptymizer.com to render the link server-side.** It is the only
   existing link that is live, on a healthy host, and still contributing nothing.
   A one-line request: the link to `/is-salesforce-certification-worth-it` is
   client-side injected and so is invisible to crawlers. This is the cheapest
   real gain available.
2. **Treat the itcareerroadmap.com link as gone.** DR 0, no traffic, and a host
   returning 530 across two checks five days apart. Do not count it, and do not
   spend outreach effort on it until the site is back.
3. **Nurture planetcert.com.** Two articles, three links, correct deep targets,
   and it already links to an exam-tips page as well as a cert guide — evidence
   that the author reads the site rather than dropping a token link. This is the
   one relationship worth a direct, named follow-up.
4. **Ask certificationplanner.com to drop the tracking parameter.** The href is
   `/certifications/business-analyst?utm_source=chatgpt.com`. Our canonical
   consolidates it, so this is hygiene rather than a loss, and worth raising only
   if contact happens for another reason.

## Prospecting, grounded in what actually worked

Both live referrers are small certification-content sites (DR 18 and DR 25, 4–6
linked domains per page) that wrote an article about a specific exam and cited a
guide for that exam. Neither is a roundup or a directory. That is the shape to
look for: one-exam articles on small exam-prep and IT-career sites, where a
specific deep page answers a specific sentence.

Anchor and destination rules, which match the decisions taken on the Blogger
rollout:

- Point at the deep page the sentence is about, never the homepage.
- Vary anchors. Repeated identical anchor-plus-destination pairs across pages are
  the single clearest sign of templated placement; it has already had to be fixed
  twice on our own Blogger properties.
- Prefer topic pages over role hubs when the source is about a topic — salary,
  cost, ROI, difficulty, score calculator — rather than one credential.

## Measuring it

Run the audit tool over a fresh Ahrefs export rather than reading rows off the
screen:

```sh
python3 scripts/backlink-audit/audit.py ~/Downloads/*backlinks*.tsv --verify-site
```

`spam_summary.json` gives `tier1_referring_domain_count`, which is the only
number worth tracking here. The target over 60–90 days is moving it from **2**
upward. Raw backlink count will keep rising on its own from checker and PBN
farms and means nothing.

One caveat on the source data: the summary that produced the "340 backlinks"
figure states it read 44 rows. Its cohort proportions are an extrapolation from
roughly an eighth of the data, so treat tier *ratios* from it as unverified until
a full export has been classified.
