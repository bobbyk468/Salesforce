#!/usr/bin/env node
/**
 * Resumable queue for Google Search Console "Request indexing".
 *
 * Google has no API for requesting indexing of ordinary pages (the Indexing
 * API is only for JobPosting / BroadcastEvent pages), so the request itself is
 * made by clicking "Request indexing" in Search Console's URL Inspection page.
 * This script only keeps the queue: what is next, what was requested when, and
 * where the last run stopped because Google's daily quota ran out. The daily
 * scheduled Claude task reads `next`, does the clicks, and records each result
 * with `mark`, so the following day starts from the first URL not yet done.
 *
 * Usage:
 *   node scripts/gsc-request-queue.mjs add <file>            # one URL per line; other lines ignored
 *   node scripts/gsc-request-queue.mjs next [--limit N] [--cooldown-days D] [--json]
 *   node scripts/gsc-request-queue.mjs mark <url> requested|quota|error [--date YYYY-MM-DD] [--note "..."]
 *   node scripts/gsc-request-queue.mjs status
 *
 * State: reports/gsc-request-queue.json (gitignored).
 * `quota` leaves the URL pending at its place in line, so the next day starts there.
 * `next` skips URLs requested within the cooldown (default 7 days): asking again
 * does not move a page up Google's crawl queue. It lists pending and error URLs
 * first, then requested URLs whose cooldown has lapsed.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const STATE_FILE = join(ROOT, 'reports', 'gsc-request-queue.json')
const SITE_PREFIX = 'https://www.trailblazeprep.com'
const DAY_MS = 24 * 60 * 60 * 1000

function fail(msg) {
  console.error(`Error: ${msg}`)
  process.exit(1)
}

function today() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function loadState() {
  if (!existsSync(STATE_FILE)) return { urls: [] }
  return JSON.parse(readFileSync(STATE_FILE, 'utf8'))
}

function saveState(state) {
  mkdirSync(dirname(STATE_FILE), { recursive: true })
  writeFileSync(STATE_FILE, JSON.stringify(state, null, 2) + '\n')
}

function parseFlags(args) {
  const flags = {}
  const rest = []
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === '--json') flags.json = true
    else if (a.startsWith('--')) {
      const [k, v] = a.includes('=') ? a.slice(2).split(/=(.*)/s) : [a.slice(2), args[++i]]
      if (v === undefined) fail(`${a} needs a value`)
      flags[k] = v
    } else rest.push(a)
  }
  return { flags, rest }
}

function normalize(url) {
  const u = url.trim()
  if (!u.startsWith(SITE_PREFIX)) return null
  return u
}

function cmdAdd([file]) {
  if (!file) fail('add needs a file path')
  const state = loadState()
  const known = new Set(state.urls.map((e) => e.url))
  let added = 0
  let dupes = 0
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const url = normalize(line)
    if (!url) continue
    if (known.has(url)) {
      dupes++
      continue
    }
    known.add(url)
    state.urls.push({ url, status: 'pending', attempts: 0, lastRequested: null, lastAttempt: null, note: null })
    added++
  }
  saveState(state)
  console.log(`Added ${added} URL(s); ${dupes} already queued. Queue size: ${state.urls.length}.`)
}

function isCoolingDown(entry, cooldownDays, now) {
  if (!entry.lastRequested) return false
  return now - Date.parse(entry.lastRequested) < cooldownDays * DAY_MS
}

function cmdNext(args) {
  const { flags } = parseFlags(args)
  const limit = flags.limit ? Number(flags.limit) : Infinity
  const cooldown = flags['cooldown-days'] !== undefined ? Number(flags['cooldown-days']) : 7
  const now = Date.parse(today())
  const state = loadState()
  const eligible = state.urls
    .filter((e) => e.status !== 'requested' || !isCoolingDown(e, cooldown, now))
    .filter((e) => !(e.status === 'requested' && e.lastRequested === today()))
  // Pages still waiting for a request (pending or error) go first, so the
  // daily quota is not spent re-requesting pages whose cooldown has lapsed.
  const due = [
    ...eligible.filter((e) => e.status !== 'requested'),
    ...eligible.filter((e) => e.status === 'requested'),
  ].slice(0, limit)
  if (flags.json) console.log(JSON.stringify(due.map((e) => e.url)))
  else for (const e of due) console.log(e.url)
}

function cmdMark(args) {
  const { flags, rest } = parseFlags(args)
  const [rawUrl, result] = rest
  const url = rawUrl && normalize(rawUrl)
  if (!url) fail('mark needs a site URL')
  if (!['requested', 'quota', 'error'].includes(result)) fail('result must be requested, quota or error')
  const state = loadState()
  let entry = state.urls.find((e) => e.url === url)
  if (!entry) {
    entry = { url, status: 'pending', attempts: 0, lastRequested: null, lastAttempt: null, note: null }
    state.urls.push(entry)
  }
  const date = flags.date ?? today()
  entry.attempts++
  entry.lastAttempt = date
  entry.note = flags.note ?? null
  if (result === 'requested') {
    entry.status = 'requested'
    entry.lastRequested = date
  } else {
    entry.status = result === 'quota' ? 'pending' : 'error'
  }
  saveState(state)
  console.log(`${url} -> ${result} (${date})`)
}

function cmdStatus() {
  const state = loadState()
  const now = Date.parse(today())
  const counts = { requested: 0, pending: 0, error: 0 }
  const byDay = {}
  for (const e of state.urls) {
    counts[e.status] = (counts[e.status] ?? 0) + 1
    if (e.lastRequested) byDay[e.lastRequested] = (byDay[e.lastRequested] ?? 0) + 1
  }
  const due = state.urls.filter((e) => e.status !== 'requested' || !isCoolingDown(e, 7, now)).length
  console.log(`Queue: ${state.urls.length} URLs`)
  console.log(`  requested: ${counts.requested}  pending: ${counts.pending}  error: ${counts.error}`)
  console.log(`  due now (7-day cooldown): ${due}`)
  for (const [day, n] of Object.entries(byDay).sort()) console.log(`  requested on ${day}: ${n}`)
  for (const e of state.urls.filter((x) => x.status === 'error')) console.log(`  error: ${e.url} ${e.note ?? ''}`)
}

const [cmd, ...args] = process.argv.slice(2)
switch (cmd) {
  case 'add':
    cmdAdd(args)
    break
  case 'next':
    cmdNext(args)
    break
  case 'mark':
    cmdMark(args)
    break
  case 'status':
    cmdStatus()
    break
  default:
    console.log('Usage: node scripts/gsc-request-queue.mjs add|next|mark|status (see header comment)')
    process.exit(cmd ? 1 : 0)
}
