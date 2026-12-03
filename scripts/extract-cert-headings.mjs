#!/usr/bin/env node
/**
 * One-off: pull every heading out of the certification body data into
 * src/content/cert-headings.csv, the table that is now their only source.
 *
 *   node scripts/extract-cert-headings.mjs
 *
 * Run once, before the heading fields were removed from the body files.
 * Kept for reference; after the move, edit the CSV directly.
 */
import { writeFileSync } from 'node:fs'
import { createJiti } from 'jiti'
import { HEADING_FIELDS, getPath } from './lib/cert-heading-fields.mjs'

const jiti = createJiti(import.meta.url, { alias: { '@': new URL('../src', import.meta.url).pathname } })
const { certSpikeBodyBySlug } = await jiti.import('../src/lib/cert-page-spike/registry.ts')

const csv = (v) => `"${String(v).replace(/"/g, '""')}"`
const rows = [['slug', 'field', 'level', 'text']]
for (const slug of Object.keys(certSpikeBodyBySlug).sort()) {
  const body = certSpikeBodyBySlug[slug]
  for (const { field, level, list } of HEADING_FIELDS) {
    if (list) {
      const blocks = getPath(body, list) ?? []
      blocks.forEach((block, i) => {
        if (block?.heading) rows.push([slug, `${list}.${i + 1}`, level, block.heading])
      })
    } else {
      const value = getPath(body, field)
      if (typeof value === 'string' && value) rows.push([slug, field, level, value])
    }
  }
}
writeFileSync('src/content/cert-headings.csv', rows.map((r) => r.map(csv).join(',')).join('\n') + '\n')
console.log(`${rows.length - 1} headings from ${Object.keys(certSpikeBodyBySlug).length} bodies`)
