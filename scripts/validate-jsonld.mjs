#!/usr/bin/env node
/**
 * Validate every JSON-LD block in the built pages (.next/server/app/**.html).
 *
 *   npm run build && npm run validate:jsonld
 *
 * Fails (exit 1) on:
 *   - a block that is not valid JSON
 *   - a top-level block with no @context
 *   - null values, empty strings, or "undefined" / "NaN" / "[object Object]"
 *     leaking from a template
 *   - a node missing a property Google requires for that type's rich result
 *   - more than one FAQPage on a page
 *
 * Reference-only nodes ({"@type": ..., "@id": ...} with nothing else) are
 * skipped: they point at a node defined elsewhere.
 */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(process.argv[2] || '.next/server/app')
if (!fs.existsSync(root)) {
  console.error(`No build output at ${root}. Run \`npm run build\` first.`)
  process.exit(2)
}

// Required properties per type (Google rich-result requirements, plus the
// minimum that makes the node mean anything).
const REQUIRED = {
  Article: ['headline'],
  BreadcrumbList: ['itemListElement'],
  ListItem: ['position'],
  FAQPage: ['mainEntity'],
  Question: ['acceptedAnswer'],
  Answer: ['text'],
  Quiz: ['hasPart'],
  Organization: ['name'],
  EducationalOrganization: ['name'],
  WebSite: ['name', 'url'],
  WebPage: ['name'],
  Person: ['name'],
  ItemList: ['itemListElement'],
  Occupation: ['name', 'estimatedSalary', 'occupationLocation'],
  MonetaryAmount: ['currency', 'value'],
  QuantitativeValue: [],
  Dataset: ['name', 'description'],
  DataDownload: ['contentUrl', 'encodingFormat'],
  Course: ['name', 'description', 'provider'],
  ImageObject: ['url'],
}

const files = []
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(p)
    else if (p.endsWith('.html')) files.push(p)
  }
}
walk(root)

const errors = []
let blocks = 0
const isRefOnly = (n) => Object.keys(n).every((k) => k === '@type' || k === '@id')

const check = (node, at, page) => {
  if (Array.isArray(node)) return node.forEach((x, i) => check(x, `${at}[${i}]`, page))
  if (node === null) return errors.push(`${page}: null at ${at}`)
  if (typeof node === 'string') {
    if (node.trim() === '') errors.push(`${page}: empty string at ${at}`)
    else if (/\bundefined\b|^NaN$|\[object Object\]/.test(node)) errors.push(`${page}: template leak "${node.slice(0, 40)}" at ${at}`)
    return
  }
  if (typeof node === 'number' && !Number.isFinite(node)) return errors.push(`${page}: non-finite number at ${at}`)
  if (typeof node !== 'object') return
  if (!isRefOnly(node)) {
    for (const type of [].concat(node['@type'] || [])) {
      for (const prop of REQUIRED[type] || []) {
        const v = node[prop]
        if (v === undefined || (Array.isArray(v) && v.length === 0)) errors.push(`${page}: ${type} missing ${prop} at ${at}`)
      }
      // A Quiz question is answered by acceptedAnswer; a FAQ question also needs its text.
      if (type === 'Question' && node.name === undefined && node.text === undefined) errors.push(`${page}: Question has neither name nor text at ${at}`)
      // Properties schema.org does not define on these types (Semrush flags them).
      if (type === 'MonetaryAmountDistribution') for (const p of ['minValue', 'maxValue']) if (p in node) errors.push(`${page}: ${p} is not a MonetaryAmountDistribution property at ${at}`)
      if (type === 'MonetaryAmount' && 'duration' in node) errors.push(`${page}: duration is not a MonetaryAmount property at ${at}`)
      if (type === 'ListItem' && node.item === undefined && node.url === undefined && node.name === undefined) errors.push(`${page}: ListItem has no item, url or name at ${at}`)
    }
  }
  for (const [k, v] of Object.entries(node)) check(v, `${at}.${k}`, page)
}

for (const file of files) {
  const page = path.relative(root, file)
  const html = fs.readFileSync(file, 'utf8')
  let faqPages = 0
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    blocks++
    let json
    try {
      json = JSON.parse(m[1])
    } catch (e) {
      errors.push(`${page}: invalid JSON (${e.message})`)
      continue
    }
    const top = Array.isArray(json) ? json : [json]
    for (const t of top) {
      if (!t['@context']) errors.push(`${page}: top-level block without @context`)
      if ([].concat(t['@type'] || []).includes('FAQPage')) faqPages++
    }
    check(json, '$', page)
  }
  if (faqPages > 1) errors.push(`${page}: ${faqPages} FAQPage blocks`)
}

console.log(`Checked ${blocks} JSON-LD blocks across ${files.length} pages.`)
if (errors.length) {
  console.error(`${errors.length} error(s):`)
  for (const e of errors.slice(0, 200)) console.error(`  ${e}`)
  process.exit(1)
}
console.log('0 errors.')
