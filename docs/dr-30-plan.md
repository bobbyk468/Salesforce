# Plan: Ahrefs Domain Rating 2.5 → 30

Started 2026-12-03. Revised the same day after an independent Gemini review,
then approved by Gemini with the changes marked "(review 2)".
Prospects live in `docs/dr-30-prospects.tsv`.

## Where we are

- Ahrefs DR 2.5. 865 referring domains, but about 856 are auto-generated
  link-seller spam that Ahrefs flags and Google ignores (Search Console counts
  14 external links). Real referring domains: about 9, the best DR 25.
- No manual action in Search Console. No disavow: Google already ignores the
  spam, we never bought it, and a disavow file doesn't change Ahrefs DR anyway.
- Ahrefs estimates about 40 organic visits a month, mostly branded. Links alone
  won't fix that; see "Measure".

## Target

- **DR 15+ by June 2027, DR 30 by end of 2027.** The first draft said DR 30 in
  3–6 months; that was optimistic. The free Backlink Checker only shows a site's
  top links, so the benchmarks' long tail of mid-tier editorial links was
  invisible, and DR counts only followed links (Stack Exchange, Udemy and
  Trailblazer Community links are nofollow/UGC).
- Cold outreach from an unknown site converts at roughly 2–5%, so the prospect
  list needs 40–50 realistic targets per pitch cycle, not 17 big names.

## Benchmarks (Ahrefs free Backlink Checker, 2026-12-03)

| Site | DR | Linking sites | Best links |
|---|---|---|---|
| sfdcpenguin.com | 9 | 941 | Mostly the same spam we have |
| salesforcecodex.com | 30 | 952 | Years of tutorials; "top Salesforce blogs" lists |
| sfdcstop.com | 40 | 977 | Trailblazer Community, Udemy, Stack Exchange, blog lists |
| apexhours.com | 51 | 2.6K | Salesforce Developers blog, Heroku, YouTube |
| focusonforce.com | 57 | 1.5K | Salesforce for Students page, career guides on SaaS blogs |

## Our angle

Free practice questions with explanations for 96 certifications, current to
Winter '27. Pitch it two ways (review 2):

- **"The free alternative to Focus on Force"** only to nonprofits, university
  clubs and career centers, whose learners can't pay.
- **"A free companion to Focus on Force"** to commercial blogs, YouTubers and
  for-profit bootcamps. Many earn Focus on Force affiliate commissions or sell
  paid prep; "alternative" reads as a threat to that.

## Out of bounds

No paid links, PBNs, link exchanges at scale, or the "DR 50+ backlinks"
services that are spamming us. No self-promotional link drops in the Trailblazer
Community. Never engage with exam-dump sites. Keep the "not affiliated with
Salesforce" wording visible.

## Workstreams, in order

1. **Done 2026-12-03: the 2027 Salesforce Certification Report** is live at
   `/salesforce-certification-report`. Still to add (review 2): numbers only we
   have, since Trailhead already publishes fees and pass marks. Year-on-year
   fee and retirement changes, total cost per role track, and 1–2 embeddable
   charts. Original brief: published with
   genuinely citable data: 96 certifications, fees and retake costs, Winter '27
   changes, new and retiring credentials (AIforce Foundations), question counts
   and pass marks, with the CSV/JSON download and "Cite this report" block.
   Sites refresh their 2027 guides in December and January; a "2026" report
   misses that window.
2. **Pitch the report and the free practice library** to realistic targets:
   - Salesforce workforce nonprofits and bootcamps (free-resource pages).
   - Mid-tier Salesforce partner and ISV blogs, DR 25–65, updating 2027 guides.
   - Sites that already cite us (planetcert.com, certificationplanner.com):
     warm, not cold.
   - "How I passed [cert]" bloggers, YouTubers, newsletters and podcast show
     notes, on their own domains. Not dev.to or Medium comments: those are
     nofollow, and every post there counts as one referring domain (review 2).
   - University Salesforce student clubs and career-center resource pages
     (review 2).
   - Cold pitches to partner blogs lead with one specific fix to their guide:
     a retired cert, a stale fee, or a missing Winter '27 change, with our
     report as the source. Not a generic "please add our link" (review 2).
3. **Contributed articles with original data** for Salesforce blogs that take
   contributors (SalesforceBen and partner blogs). Far likelier than asking to
   be added to an existing list. They want unpublished copy, so pitch the best
   2027 data angles here first, before syndicating anything from
   `docs/outreach/articles/` (review 2).
4. **GitHub**: already tried. PR
   [mailtoharshit/awesome-salesforce#104](https://github.com/mailtoharshit/awesome-salesforce/pull/104)
   has been open since 2026-11-08 with no response, and the November audit
   (`docs/outreach/awesome-salesforce-prs.md`) found the candidate lists closed
   to outside contributions. No new PRs unless an active list turns up.
5. **Community distribution**: r/salesforce, LinkedIn, Trailblazer groups.
   Answer questions; link only when the page is the answer.
6. **One-hour tasks**, not workstreams: Crunchbase profile (nofollow, but
   discoverable).
7. **Blogger Batch 4** stays on as decided 2026-11-15 (on or after 2026-12-05).
   It's for readers; it won't move DR.

Dropped from the first draft: "top Salesforce blogs" lists (we have no blog),
Feedly (ranks by subscribers), salesforce.com Students page, cmswire.com and
the Spanish SoftServe page (cold inserts into enterprise or non-English
articles), low-DR guest-blog sites.

## Existing kit to reuse (don't rebuild)

- `docs/backlink-growth-plan.md` (2026-12-02): link-by-link baseline, the
  planetcert.com nurture plan, an Opptymizer relationship-note draft, anchor and
  destination rules, and `scripts/backlink-audit/` for classifying Ahrefs
  exports. itcareerroadmap.com was returning HTTP 530; don't count it.
- `docs/outreach/articles/`: five articles written for syndication with
  canonical links back (playbook in `00-syndication-playbook.md`). Article 05
  is built on the 2026 report and needs the 2027 figures before it goes out.
- `docs/outreach/github-pages-repo/`: the dataset repo, regenerated with
  `npm run outreach:directory`.

## Outreach rules (review 2)

- Met 2026-12-03: 40 verified rows, 38 with followed links. The rule was:
  don't start cold outreach until the prospect list has 40+ verified rows:
  a real page URL, a named contact, the link type checked (follow or
  nofollow), and which of our pages it should point to.
- One follow-up per cold email, 5–7 business days after sending. No more.
- Log each send in the TSV (`contact`, `sent_date`, `followup_date`,
  `link_type`, `target_page`).

## What only the owner can do

- Send each outreach email (Claude drafts; the owner approves and sends).
- Create accounts and profiles, open GitHub pull requests under their name,
  post in communities.
- Byline contributed articles.

## Measure

- Monthly: non-branded Search Console clicks and impressions, rankings for
  target cert keywords, referral traffic, outreach sent/replied/linked.
- Monthly: Ahrefs DR and real referring domains (excluding SPAM rows). Search
  Console's external links report is sampled and lags by months; treat it as a
  floor (14 on 2026-12-03).
