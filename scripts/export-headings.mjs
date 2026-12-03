#!/usr/bin/env node
/**
 * Export every built page's <title>, H1, H2 and H3 headings, in page order,
 * to a CSV, one row per heading.
 *
 *   npm run build && node scripts/export-headings.mjs [out.csv]
 *
 * Reads the prerendered HTML in .next/server/app, so it reports exactly what
 * the site serves. Also used to prove a refactor left every heading unchanged:
 * export before and after, then diff the two files.
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { parseDocument, DomUtils } from 'htmlparser2'

const ROOT = '.next/server/app'
const out = process.argv[2] ?? 'docs/site-headings.csv'

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : path.endsWith('.html') ? [path] : []
  })
}

const text = (node) => DomUtils.textContent(node).replace(/\s+/g, ' ').trim()
const csv = (value) => `"${String(value).replace(/"/g, '""')}"`

const rows = [['page', 'order', 'level', 'section_id', 'text']]
const pages = walk(ROOT)
  .map((file) => {
    const route = '/' + relative(ROOT, file).replace(/\.html$/, '').replace(/(^|\/)index$/, '')
    return { file, route: route === '/' ? '/' : route.replace(/\/$/, '') }
  })
  .filter(({ route }) => !/^\/(_not-found|_global-error)/.test(route))
  .sort((a, b) => a.route.localeCompare(b.route))

for (const { file, route } of pages) {
  const doc = parseDocument(readFileSync(file, 'utf8'))
  const title = DomUtils.findOne((n) => n.name === 'title', doc.children, true)
  let order = 0
  if (title) rows.push([route, order++, 'title', '', text(title)])
  const main = DomUtils.findOne((n) => n.name === 'main', doc.children, true) ?? doc
  for (const h of DomUtils.findAll((n) => /^h[123]$/.test(n.name), [main])) {
    // The nearest ancestor with an id names the section a heading belongs to.
    let section = ''
    for (let p = h; p; p = p.parent) {
      if (p.attribs?.id && p !== h) { section = p.attribs.id; break }
    }
    rows.push([route, order++, h.name, h.attribs?.id || section, text(h)])
  }
}

writeFileSync(out, rows.map((r) => r.map(csv).join(',')).join('\n') + '\n')
console.log(`${pages.length} pages, ${rows.length - 1} headings -> ${out}`)
