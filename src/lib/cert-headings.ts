/**
 * Headings for certification pages, read from one table:
 * src/content/cert-headings.csv (compiled into cert-headings.generated.ts
 * before every build). Edit the CSV, not the pages.
 *
 * - `certHeading(slug, field)`: one page's heading.
 * - `sharedHeading(field, vars)`: a heading every page shares (slug "*"),
 *   with {name}-style placeholders filled in.
 * - `withCertHeadings(slug, body)`: fills a body's heading fields from the
 *   table before the body is validated. A section with no row throws, so a
 *   missing heading fails the build instead of rendering blank.
 */
import { CERT_HEADINGS } from './cert-headings.generated'

/** Mirrors scripts/lib/cert-heading-fields.mjs. */
const SECTION_FIELDS = [
  'whoIsThisFor.heading',
  'examDifficulty.heading',
  'examFormat.heading',
  'differentiation.heading',
  'keyConcepts.h2',
  'scenarioTips.h2',
  'moreQuestionsBlock.h3',
  'afterCertSection.heading',
  'nextCertsAfter.heading',
] as const
const BLOCK_LISTS = ['keyConcepts.blocks', 'scenarioTips.blocks'] as const

export function certHeading(slug: string, field: string): string {
  const text = CERT_HEADINGS[slug]?.[field]
  if (!text) throw new Error(`No heading for ${slug} / ${field} in src/content/cert-headings.csv`)
  return text
}

export function sharedHeading(field: string, vars: Record<string, string> = {}): string {
  return certHeading('*', field).replace(/\{(\w+)\}/g, (match, key: string) => vars[key] ?? match)
}

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)

export function withCertHeadings<T>(slug: string, raw: T): T {
  if (!isObj(raw)) return raw
  const body = structuredClone(raw) as Obj
  for (const path of SECTION_FIELDS) {
    const [section, key] = path.split('.')
    const target = body[section]
    if (isObj(target)) target[key] = certHeading(slug, path)
  }
  for (const path of BLOCK_LISTS) {
    const [section, key] = path.split('.')
    const target = body[section]
    const blocks = isObj(target) ? target[key] : undefined
    if (Array.isArray(blocks)) {
      blocks.forEach((block, i) => {
        if (isObj(block)) block.heading = certHeading(slug, `${path}.${i + 1}`)
      })
    }
  }
  return body as T
}
