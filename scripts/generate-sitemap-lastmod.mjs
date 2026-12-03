#!/usr/bin/env node
/**
 * Build public/sitemap-lastmod.json: a route -> ISO date map for <lastmod>.
 *
 * The sitemap had no <lastmod> at all, so Google had no signal that a page had
 * changed and fell back to guessing. A certification page rewritten this week
 * was still being shown in search with an August date.
 *
 * Dates come from git, not from the build clock. Stamping every URL with
 * "today" on each deploy is the behaviour Google learns to ignore, and it would
 * be untrue. Each route is dated by the last commit that touched the file the
 * page's own content comes from:
 *
 *   /certifications/<slug>  -> the slug's JSON in cert-page-spike, else its
 *                              route file
 *   /<name>                 -> src/app/<name>/page.tsx
 *   /                       -> src/app/page.tsx
 *
 * Changes to shared components and libraries are deliberately not counted. That
 * understates freshness rather than overstating it, which is the safer error.
 *
 * Usage: node scripts/generate-sitemap-lastmod.mjs
 */

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = process.cwd()
const OUT = join(ROOT, 'public/page-dates.json')
const CERT_DATA = 'src/lib/cert-page-spike/promoted-associate'

/**
 * Commits titled refactor(...) move code without changing what a page shows
 * (by this repo's convention), so they must not make a page look updated.
 */
const SKIP_REFACTORS = ['--invert-grep', '--grep=^refactor']

function gitDate(relPath) {
  try {
    const log = (extra) =>
      execFileSync('git', ['log', '-1', ...extra, '--format=%cI', '--', relPath], {
        cwd: ROOT,
        encoding: 'utf8',
      }).trim()
    // A file whose only history is a refactor (a move) still gets that date.
    return log(SKIP_REFACTORS) || log([]) || null
  } catch {
    return null
  }
}

/** First commit that added the file: the page's genuine publication date. */
function gitCreated(relPath) {
  try {
    const out = execFileSync(
      'git',
      ['log', '--diff-filter=A', '--follow', '-1', '--format=%cI', '--', relPath],
      { cwd: ROOT, encoding: 'utf8' },
    ).trim()
    return out || null
  } catch {
    return null
  }
}

/** Last commit to a shared file whose diff mentions this slug as a whole word. */
function gitDateForSlug(relPath, slug) {
  try {
    const out = execFileSync(
      'git',
      ['log', '-1', ...SKIP_REFACTORS, '-E', `-G(^|[^a-z0-9-])${slug}([^a-z0-9-]|$)`, '--format=%cI', '--', relPath],
      { cwd: ROOT, encoding: 'utf8' },
    ).trim()
    return out || null
  } catch {
    return null
  }
}

/** Cert pages whose body is a hand-written component rather than a data file. */
const BODY_COMPONENTS = {
  administrator: ['src/components/certifications/AdministratorCertBody.tsx'],
  'developer-1': ['src/components/certifications/Developer1CertBody.tsx'],
  'platform-foundations': [
    'src/components/certifications/PlatformFoundationsCertBody.tsx',
    'src/components/certifications/PlatformFoundationsMergedGuide.tsx',
  ],
}

/** Shared tables with one entry per cert: only commits touching that cert count. */
const PER_SLUG_SHARED = ['src/lib/cert-seo-data.ts', 'src/content/cert-headings.csv', 'src/lib/release-changes.ts']

/**
 * Every file whose content the page actually renders, as [path, slug?]. A
 * certification page is dated by its own data files plus the commits to the
 * shared per-cert tables that mention its slug. Counting the whole of
 * cert-seo-data or the route file dated every cert page by any one cert's edit.
 */
function sourcesFor(pathname) {
  if (pathname === '/') return [['src/app/page.tsx']]
  if (pathname.startsWith('/certifications/role/')) {
    return [['src/app/certifications/role/[slug]/page.tsx'], ['src/lib/certifications-data.ts']]
  }
  if (pathname.startsWith('/certifications/')) {
    const slug = pathname.slice('/certifications/'.length)
    const own = [
      `${CERT_DATA}/${slug}.json`,
      `src/lib/cert-page-spike/${slug}-data.ts`,
      `src/lib/cert-page-spike/${slug}-body.json`,
      `src/lib/cert-page-spike/${slug}-sample-questions.json`,
      ...(BODY_COMPONENTS[slug] ?? []),
    ].filter((f) => existsSync(join(ROOT, f)))
    return [...own.map((f) => [f]), ...PER_SLUG_SHARED.map((f) => [f, slug])]
  }
  const route = `src/app${pathname}/page.tsx`
  return existsSync(join(ROOT, route)) ? [[route]] : []
}

const { urls } = JSON.parse(readFileSync(join(ROOT, 'public/urls.json'), 'utf8'))
// A page's publication date never moves once recorded.
const previous = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {}
const map = {}
let resolved = 0
let fallback = 0

for (const url of urls) {
  const pathname = new URL(url).pathname
  if (map[pathname]) continue
  const sources = sourcesFor(pathname)
  const modifiedDates = sources
    .map(([f, slug]) => (slug ? gitDateForSlug(f, slug) : gitDate(f)))
    .filter(Boolean)
    .sort()
  // Published is the oldest creation date among the page's own sources, so a
  // shared library added later cannot make an old page look new.
  const createdDates = sources
    .filter(([, slug]) => !slug)
    .map(([f]) => gitCreated(f))
    .filter(Boolean)
    .sort()
  const modified = modifiedDates.length ? modifiedDates[modifiedDates.length - 1] : null
  const published = previous[pathname]?.published ?? (createdDates.length ? createdDates[0] : modified)
  if (modified) {
    map[pathname] = { published, modified }
    resolved += 1
  } else {
    fallback += 1
  }
}

writeFileSync(OUT, `${JSON.stringify(map, null, 2)}\n`)

const dates = Object.values(map)
  .map((d) => d.modified.slice(0, 10))
  .sort()
console.log(`Wrote ${OUT}`)
console.log(`  routes dated from git: ${resolved}`)
console.log(`  routes left undated:   ${fallback}`)
if (dates.length) {
  console.log(`  oldest: ${dates[0]}   newest: ${dates[dates.length - 1]}`)
}
