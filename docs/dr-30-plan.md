# Plan: Ahrefs Domain Rating 2.5 → 30

Started 2026-12-03. Prospects live in `docs/dr-30-prospects.tsv`.

## Where we are

- Ahrefs DR 2.5. 865 referring domains, but about 856 are auto-generated
  link-seller spam that Ahrefs flags and Google ignores (Search Console counts
  14 external links). Real referring domains: about 9, the best DR 25.
- No manual action in Search Console.

## What DR 30 takes (benchmarks from Ahrefs' free Backlink Checker, 2026-12-03)

| Site | DR | Linking sites | Where its best links come from |
|---|---|---|---|
| sfdcpenguin.com | 9 | 941 | Mostly the same spam we have |
| salesforcecodex.com | 30 | 952 | "Top Salesforce blogs" lists: SalesforceBen (DR 77), Feedly (91), ApexHours (51), Cyntexa (55), ASAGARWAL Academy (33) |
| sfdcstop.com | 40 | 977 | Trailblazer Community (92), Udemy profile (91), Stack Exchange (91), ApexHours list (51) |
| apexhours.com | 51 | 2.6K | Salesforce Developers blog (92), Heroku (88), YouTube, blog lists |
| focusonforce.com | 57 | 1.5K | Salesforce for Students page (92), admin/dev career guides on SaaS blogs (73–84), Crunchbase (91) |

All of these sites have a similar number of linking sites. The gap between DR 9
and DR 30 is **roughly 5–15 followed links from DR 50+ Salesforce-ecosystem
pages**, not volume. Estimate for us: 10–20 such links, over 3–6 months.
DR is relative to the whole web and Ahrefs recrawls at its own pace, so this is a
target, not a promise.

## Out of bounds

No paid links, PBNs, link exchanges at scale, or the "DR 50+ backlinks"
services that are spamming us. Google's spam policies cover them, and they are
what a manual action punishes.

## Workstreams, in order

1. **Get listed on "best Salesforce resources/blogs" roundups.** Highest
   yield: this is how salesforcecodex reached DR 30. Pitch the benchmark report
   and the 96-cert practice library as a certification-prep resource.
2. **Get cited in career guides** ("how to become a Salesforce admin/developer",
   "Salesforce certifications guide"). These pages already cite Focus on Force.
   Pitch a specific stat or page from the benchmark report or the cost/difficulty
   pages, not the homepage.
3. **Make the data asset current and easy to cite.** Refresh the 2026 benchmark
   report for 2027 (96 certs, Winter '27 changes, AIforce), keep the CSV/JSON
   download and "Cite this report" block. An RSS feed of guide updates would make
   the site eligible for Feedly's lists.
4. **Profiles and community** (legitimate, low effort): Crunchbase company
   profile, Trailblazer Community answers that link a guide where it answers the
   question, GitHub. Several are nofollow; they still bring readers who cite.
5. **Finish the Blogger cross-links** (Batch 4 on or after 2026-12-05). They
   don't move DR (the blog's own DR is low), but they're relevant links.

## What only the owner can do

- Send each outreach email (Claude drafts; the owner approves and sends).
- Create accounts and profiles (Crunchbase, Trailblazer Community, Feedly).
- Write in their own voice where a byline is needed (guest posts).

## Measure

- Monthly: DR and real referring domains (Ahrefs, excluding SPAM rows), and
  Search Console's external link count (14 on 2026-12-03).
- Per prospect: status in `docs/dr-30-prospects.tsv`.
