#!/usr/bin/env node
/**
 * Turn src/content/cert-headings.csv, the heading table, into
 * src/lib/cert-headings.generated.ts. Runs before every build (prebuild), so
 * editing the CSV and building is all a heading change needs.
 *
 * Columns: slug, field, level, text.
 *   slug  - a certification slug, or * for a heading shared by every page
 *   field - where the heading goes (e.g. keyConcepts.h2, keyConcepts.blocks.3)
 *   level - h1, h2 or h3 (documentation; the page decides the tag)
 *   text  - the heading. Shared rows may use {name}, {codes}, {release}.
 *
 *   node scripts/generate-cert-headings.mjs [--check]
 * --check exits 1 if the generated file is out of date (for CI).
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const SRC = 'src/content/cert-headings.csv'
const OUT = 'src/lib/cert-headings.generated.ts'

function parseCsv(text) {
  const rows = []
  let row = [], field = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (c === '"') quoted = false
      else field += c
    } else if (c === '"') quoted = true
    else if (c === ',') { row.push(field); field = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field); field = ''
      if (row.some((v) => v !== '')) rows.push(row)
      row = []
    } else field += c
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row) }
  return rows
}

const [header, ...rows] = parseCsv(readFileSync(SRC, 'utf8'))
if (header.join(',') !== 'slug,field,level,text') throw new Error(`${SRC}: header must be slug,field,level,text`)

const table = {}
const seen = new Set()
rows.forEach((r, i) => {
  const [slug, field, level, text] = r
  const where = `${SRC} row ${i + 2}`
  if (!slug || !field || !text) throw new Error(`${where}: slug, field and text are required`)
  if (!/^(h1|h2|h3)$/.test(level)) throw new Error(`${where}: level must be h1, h2 or h3`)
  if (text !== text.trim()) throw new Error(`${where}: text has leading or trailing spaces`)
  const key = `${slug}|${field}`
  if (seen.has(key)) throw new Error(`${where}: duplicate row for ${slug} / ${field}`)
  seen.add(key)
  ;(table[slug] ??= {})[field] = text
})

const sorted = Object.fromEntries(
  Object.keys(table).sort().map((slug) => [slug, table[slug]]),
)
const output =
  `/** Generated from ${SRC} by scripts/generate-cert-headings.mjs. Do not edit; edit the CSV. */\n` +
  `export const CERT_HEADINGS: Record<string, Record<string, string>> = ${JSON.stringify(sorted, null, 2)}\n`

if (process.argv.includes('--check')) {
  if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== output) {
    console.error(`${OUT} is out of date. Run: node scripts/generate-cert-headings.mjs`)
    process.exit(1)
  }
  console.log(`${OUT} is up to date.`)
} else {
  writeFileSync(OUT, output)
  console.log(`${rows.length} headings for ${Object.keys(table).length} slugs -> ${OUT}`)
}
