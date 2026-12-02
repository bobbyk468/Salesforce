I run trailblazeprep.com, a free Salesforce certification study site (Next.js, served from Cloudflare). Below is a site review I just completed. Please review the review: challenge the diagnosis and the priorities, and tell me where you disagree.

Ground rules for your answer:
- Every number below was measured on 2 Dec 2026 from Google Search Console, Ahrefs Webmaster Tools and a live crawl. Treat them as current. If you rely on anything you fetched or remember about the site, say so and give the date, because earlier crawls of this site are out of date.
- Separate what the data supports from what is speculation.
- Rank your own recommendations by expected impact, and say which of mine you would drop or change.

## The situation

The site is technically clean, but Google search traffic is collapsing.

- Google clicks per day: average 39 in September, 18 in October, 13 from 1 to 12 November, 3.8 from 13 to 30 November.
- Last 28 days vs the previous 28: 205 clicks vs 464. Impressions 23.2K vs 26.4K. Average position 33.1 vs 21.7. CTR 0.9% vs 1.8%.
- Average daily position went from about 12 in September to about 40 in late November.
- Ahrefs: ranking keywords fell from 137 (2 Nov) to 53 (2 Dec). Top-3 positions went from 55 to 25, positions 4-10 from 76 to 26.
- No manual actions in Search Console.

Biggest page losses, month over month (clicks, position):
- /certifications/administrator: 162 to 39, position 10.9 to 23.4
- /certifications/data-360-consultant: 49 to 14, position 14.6 to 30.8
- /certifications/developer-2: 25 to 6, position 9.8 to 33.6
- /certifications/developer-1: 20 to 5, position 14.6 to 32.5
- /certifications/slack-administrator: 23 to 17, position 10.2 to 20.8

Query examples, September vs 3 Nov to 1 Dec (clicks, position):
- "salesforce admin practice exam": 27 to 2, 5.6 to 12.0
- "salesforce admin certification practice test": 11 to 1, 7.8 to 19.6
- "salesforce pd1 certification dumps 2026": 9 to 0, 5.3 to 9.0
- "pd1 certification": 3 to 0, 11.1 to 28.2
Admin/ADM-201 queries were 53% of September clicks.

## The five checks (from an article on using Ahrefs for free)

1. Backlinks. Domain Rating 2.5. 680 referring domains, but every backlink has URL Rating under 10. Sorted by DR, Ahrefs flags 99 of the top 100 referring domains as spam (link shops, a casino, DA-checker farms). Only one genuine one: planetcert.com (DR 25). A manual check found 3 genuine links from 2 domains in total.

2. Organic keywords. Covered above. The homepage also ranks for admin practice queries (positions 7-11) while /certifications/administrator ranks for the same ones. However, the homepage title and description are generic ("Trailblaze Prep: Free Salesforce Practice Exams & Guides"), it has no admin quiz content or schema, and it already links to the admin page 8 times with exact-match anchors. So I decided not to change the homepage.

3. Site audit. Ahrefs Site Audit: health 100%, 0 errors, 3 warnings, 19 notices (2 noindex utility pages, 9 "page and SERP titles do not match" from recent title changes, 5 pages dropped from top 10). A crawl of all 175 sitemap URLs found: all return 200, no missing or duplicate titles or descriptions, no noindex, self-referencing canonicals everywhere, one H1 per page, no near-duplicate pages, no broken outgoing links, and Cloudflare cache HITs with TTFB around 0.5 s.
   Search Console indexing: 200 indexed, 176 "Crawled - currently not indexed". About 120 of those are old /og?t= image URLs and about 50 are study-guide and exam-tips pages last crawled before they were merged and redirected on 9 Nov. About 10 live pages are also crawled but not indexed: /salesforce-certifications-list, /salesforce-certification-maintenance, /is-salesforce-certification-worth-it, /b2b-vs-b2c-solution-architect, /marketing-cloud-admin-vs-developer, /pardot-specialist-vs-pardot-consultant, /certification-comparison, and three accredited-professional and field-service cert pages.
   Internal links: /salesforce-certification-difficulty (second-best page by clicks) had only 4 internal links and /salesforce-certification-voucher had 6, against a median of 10 and 175 for the cost page. (Fixed today: both are now in the sitewide footer.)

4. Keyword research (from Search Console).
   - Page 1 with zero clicks: "salesforce certification quote" (223 impressions, position 4.4), "best salesforce certification platform" (175, 7.2), "tableau certification cost" (145, 9.2), "tableau certification pricing" (101, 6.2).
   - 35 queries with 15+ impressions sit at positions 8-20, mostly admin queries that were on page 1 in September.
   - Broad queries at positions 45-65: "salesforce consultant" (748 impressions), "salesforce administrator certification", "salesforce certification", "tableau certification".
   - Queries containing "dumps" grew from 5% of impressions in September to 15% in November. Cert pages have a "practice vs dumps" section and jump link.

5. Competitors (Ahrefs organic competitors, US, with DR): bridgegpt.ai 0, trustedinstitute.com 10, k2u.ai 16, vmexam.com 24, freecram.com 25, apexhours.com 51, examtopics.com 63, salesforceben.com 77. Low-DR sites do rank in this space.

## Timeline of site changes

- Mid-Sept (17-20 Sep): hosting moved to Cloudflare Workers. The slide in clicks starts around here.
- July onward: Google crawled the templated study-guide and exam-tips pages (136 of them) and left them out of the index.
- 9 Nov: all 136 study-guide and exam-tips pages merged into their cert hub pages with 308 redirects.
- Very heavy editing in November: 113 commits in the week of 2 Nov and 84 the week after. The admin page's title, H1, intro and question bank changed on 9, 12, 13, 16 and 20 Nov. Cert titles were shortened to "name + exam code" (max 60 chars) on 20 Nov, and Article schema was added to cert pages.
- 13 Nov: clicks step down from about 13 a day to about 4. The same day an "admin page signal consolidation" commit shipped.
- Titles across the site still say "Summer '26".

## My diagnosis (ranked by how well the evidence supports it)

1. A large share of the site was pages Google had already chosen not to index (the 136 templated guides plus ~120 image URLs). That likely depressed the whole site, which fits a slow slide from September. The merge was the right fix, but reassessment takes months.
2. Constant rewriting of the core pages in November made Google re-evaluate them repeatedly, and the 13 Nov step-down lines up with the merge and the admin consolidation.
3. Almost no real authority (DR 2.5, one genuine linking domain), so rankings rest on on-page signals and swing whenever pages change.
4. Targeting "dumps" queries may cost trust, since those results are dominated by braindump sites and Salesforce prohibits dumps.
5. To rule out: crawl or response problems after the September Cloudflare move, and Google core updates around mid-September and 13 November.

## My action plan, in order

1. Freeze titles, H1s and intros on cert pages for 6-8 weeks. Fix factual errors only.
2. Link the difficulty and voucher pages sitewide. (Done today.)
3. Stop the homepage competing with the admin page. (Investigated; decided no change is needed, see point 2 above.)
4. Rewrite snippets for the zero-click page-1 queries.
5. Drop "dumps" wording, or reframe it as "why dumps fail and what to use instead".
6. Build real links steadily from an outreach plan, a few a month.
7. After the freeze, request indexing for the ~10 crawled-not-indexed live pages, and improve or merge any that still don't get in.
8. Check whether "Summer '26" is still the current release name; if Winter '27 has shipped, titles look out of date.

## Questions for you

1. Do you agree with the diagnosis order? What would you rank differently, and what did I miss?
2. Is a 6-8 week freeze right, or is there a case for reverting the November title and H1 changes on the admin page to the September versions that ranked at positions 5-8?
3. Should the "dumps" section and jump link come out entirely?
4. Anything in the Cloudflare Workers move that typically causes a slow ranking decline even when pages return 200 with correct canonicals?
5. Which 3 actions would you do this week?
