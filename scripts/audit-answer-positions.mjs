#!/usr/bin/env node
/**
 * Check how correct answers are spread across A-D on every certification page.
 * A page fails if one letter is the correct answer for half its questions or
 * more (e.g. 10 of 20). Run: node scripts/audit-answer-positions.mjs [--json]
 * Exits 1 on any failure.
 */
import { readFileSync } from 'node:fs'
import { createJiti } from 'jiti'

const jiti = createJiti(import.meta.url, { alias: { '@': new URL('../src', import.meta.url).pathname } })
const { certSpikeBodyBySlug } = await jiti.import('../src/lib/cert-page-spike/registry.ts')
const { administratorSampleQuestions } = await jiti.import('../src/lib/cert-page-spike/administrator-data.ts')
const { platformFoundationsSampleQuestions } = await jiti.import('../src/lib/cert-page-spike/platform-foundations-data.ts')

const banks = {}
for (const [slug, body] of Object.entries(certSpikeBodyBySlug)) {
  if (Array.isArray(body?.sampleQuestions) && body.sampleQuestions.length) banks[slug] = body.sampleQuestions.map((q) => q.correctAnswer)
}
banks.administrator = administratorSampleQuestions.map((q) => q.correctAnswer)
const agentforce = JSON.parse(readFileSync(new URL('../src/lib/cert-page-spike/agentforce-specialist-body.json', import.meta.url), 'utf8'))
banks['agentforce-specialist'] = agentforce.sampleQuestions.map((q) => q.correctAnswer)
banks['platform-foundations'] = platformFoundationsSampleQuestions.map((q) => q.correctAnswer)
const pd1 = readFileSync(new URL('../src/components/certifications/Developer1CertBody.tsx', import.meta.url), 'utf8')
const pd1Block = pd1.slice(pd1.indexOf('const sampleQuestions = ['), pd1.indexOf('\n]\n', pd1.indexOf('const sampleQuestions = [')))
banks['developer-1'] = [...pd1Block.matchAll(/correctAnswer:\s*(\d)/g)].map((m) => Number(m[1]))

const rows = []
let failed = 0
for (const slug of Object.keys(banks).sort()) {
  const answers = banks[slug]
  const counts = [0, 1, 2, 3].map((i) => answers.filter((a) => a === i).length)
  const max = Math.max(...counts)
  const ok = max * 2 < answers.length
  if (!ok) failed++
  rows.push({ slug, n: answers.length, A: counts[0], B: counts[1], C: counts[2], D: counts[3], ok })
}
if (process.argv.includes('--json')) console.log(JSON.stringify(rows))
else {
  for (const r of rows) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.slug.padEnd(46)} n=${String(r.n).padStart(2)}  A=${r.A} B=${r.B} C=${r.C} D=${r.D}`)
  console.log(`${rows.length} pages, ${failed} with one letter on half or more of the questions`)
}
process.exit(failed ? 1 : 0)
