import { getCertificationGrid, type GridCert } from '@/lib/certification-grid-data'
import { CERT_NAME_ALIASES } from '@/lib/cert-name-aliases'
import { getCredentialStatus } from '@/lib/credential-status'
import { EXAM_WEIGHTAGE } from '@/lib/exam-weightage-data'
import { RELEASE_HIGHLIGHTS, getReleaseHighlights, type ReleaseHighlightId } from '@/lib/release-changes'

/**
 * Figures for the Salesforce certification benchmark report (2027 edition).
 *
 * Everything here is derived from the same data the certification pages
 * render. Nothing is estimated, rounded up, or carried over from a previous
 * year: where a figure is unknown the count of unknowns is reported instead,
 * because the point of a citable report is that someone can check it.
 */

export type TrackTotals = {
  slug: string
  name: string
  certifications: number
  /** Certifications in the track for which we hold each figure. */
  withFee: number
  withDuration: number
  withQuestions: number
  totalFeeUsd: number
  totalMinutes: number
  totalQuestions: number
}

export type RenamedCert = { slug: string; formerName: string; currentName: string; href: string }
export type StatusChange = { slug: string; name: string; kind: string; message?: string; href: string }

/**
 * The first-attempt exam fee as a number.
 *
 * Card costs carry more than one figure: "$200 (Retake $100)",
 * "$6,000 ($1,500 Eval + $4,500 Board)", "Composite ($0; 4 component exams)".
 * Stripping every non-digit across the whole string concatenated them --
 * "$200 (Retake $100)" became 200100 and the Technical Architect card became
 * 600015004500, which is how the combined-fee KPI reached $600,078,583,258.
 * Only the first currency amount is parsed, with its thousands separators
 * removed; a fee-free credential ("Free", "Composite") counts as 0.
 */
const feeToNumber = (fee: string | null): number | null => {
  if (!fee) return null
  const match = fee.match(/\$\s*([0-9][0-9,]*(?:\.[0-9]+)?)/)
  if (!match) {
    // "Free" and "Composite" are published fee positions, not missing data.
    return /\b(?:free|composite|no\s+(?:fee|cost))\b/i.test(fee) ? 0 : null
  }
  const n = Number.parseFloat(match[1].replace(/,/g, ''))
  return Number.isFinite(n) ? n : null
}

const minutesToNumber = (duration: string | null): number | null => {
  if (!duration) return null
  const n = Number.parseInt(duration.replace(/[^0-9]/g, ''), 10)
  return Number.isFinite(n) ? n : null
}

/**
 * The grid also carries a non-Salesforce track (Anthropic's Claude
 * credentials), whose details are marked unverified. A report titled as a
 * Salesforce benchmark must not count them: including the track took the
 * headline from 87 certifications to 91 and the combined fees from $25,200
 * to $25,724, both of which would be wrong in a figure people cite.
 */
const NON_SALESFORCE_TRACKS = new Set(['claude'])

function getSalesforceGrid() {
  return getCertificationGrid().filter((category) => !NON_SALESFORCE_TRACKS.has(category.slug))
}

export function getTrackTotals(): TrackTotals[] {
  return getSalesforceGrid().map((category) => {
    const totals: TrackTotals = {
      slug: category.slug,
      name: category.name,
      certifications: category.certs.length,
      withFee: 0,
      withDuration: 0,
      withQuestions: 0,
      totalFeeUsd: 0,
      totalMinutes: 0,
      totalQuestions: 0,
    }
    for (const cert of category.certs) {
      const fee = feeToNumber(cert.cost)
      if (fee !== null) { totals.withFee += 1; totals.totalFeeUsd += fee }
      const minutes = minutesToNumber(cert.duration)
      if (minutes !== null) { totals.withDuration += 1; totals.totalMinutes += minutes }
      const questions = cert.questions ? Number.parseInt(cert.questions, 10) : NaN
      if (Number.isFinite(questions)) { totals.withQuestions += 1; totals.totalQuestions += questions }
    }
    return totals
  })
}

export function getReportSummary() {
  const tracks = getTrackTotals()
  const certs = getSalesforceGrid().flatMap((c) => c.certs)
  const statusChanged = certs.filter((c) => getCredentialStatus(c.slug))

  return {
    trackCount: tracks.length,
    totalCertifications: certs.length,
    withPublishedFee: certs.filter((c) => c.cost).length,
    withPublishedFormat: certs.filter((c) => c.questions && c.passingScore && c.duration).length,
    withSectionWeightage: Object.keys(EXAM_WEIGHTAGE).filter(
      (s) => !s.endsWith('-practice-test') && !s.startsWith('claude-'),
    ).length,
    withOfficialLink: certs.filter((c) => c.officialUrl).length,
    renamedSince: Object.keys(CERT_NAME_ALIASES).length,
    statusChanged: statusChanged.length,
    cheapestFee: Math.min(...certs.map((c) => feeToNumber(c.cost) ?? Infinity)),
    dearestFee: Math.max(...certs.map((c) => feeToNumber(c.cost) ?? 0)),
    totalFeeAllTracks: tracks.reduce((sum, t) => sum + t.totalFeeUsd, 0),
    totalMinutesAllTracks: tracks.reduce((sum, t) => sum + t.totalMinutes, 0),
    totalQuestionsAllTracks: tracks.reduce((sum, t) => sum + t.totalQuestions, 0),
  }
}

/** Certifications Salesforce has renamed, with the name people still search for. */
export function getRenamedCertifications(): RenamedCert[] {
  const bySlug = new Map(getSalesforceGrid().flatMap((c) => c.certs).map((c) => [c.slug, c]))
  return Object.entries(CERT_NAME_ALIASES)
    .filter(([slug, alias]) => bySlug.has(slug) && alias.formerName && alias.formerName !== alias.primaryName)
    .map(([slug, alias]) => ({
      slug,
      formerName: alias.formerName as string,
      currentName: alias.primaryName,
      href: bySlug.get(slug)?.href ?? `/certifications/${slug}`,
    }))
    .sort((a, b) => a.currentName.localeCompare(b.currentName))
}

/** Certifications whose exam is retired, closed, or whose details are unverified. */
export function getStatusChanges(): StatusChange[] {
  return getSalesforceGrid()
    .flatMap((c) => c.certs)
    .flatMap<StatusChange>((cert) => {
      const status = getCredentialStatus(cert.slug)
      if (!status) return []
      return [{
        slug: cert.slug,
        name: cert.name,
        kind: String(status.kind),
        message: status.message,
        href: cert.href,
      }]
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

/** Flat rows for the downloadable dataset. */
export function getDatasetRows() {
  return getSalesforceGrid().flatMap((category) =>
    category.certs.map((cert: GridCert) => ({
      name: cert.name,
      slug: cert.slug,
      role_track: category.name,
      exam_fee_usd: feeToNumber(cert.cost),
      duration_minutes: minutesToNumber(cert.duration),
      scored_questions: cert.questions ? Number.parseInt(cert.questions, 10) : null,
      passing_score: cert.passingScore ?? null,
      prerequisites: cert.prerequisites,
      official_url: cert.officialUrl ?? null,
      study_guide_url: cert.studyGuideHref ? `https://www.trailblazeprep.com${cert.studyGuideHref}` : null,
      practice_questions_url: `https://www.trailblazeprep.com${cert.href}`,
    })),
  )
}

export function datasetToCsv(rows: ReturnType<typeof getDatasetRows>): string {
  const headers = Object.keys(rows[0]) as (keyof (typeof rows)[number])[]
  const escape = (value: unknown) => {
    if (value === null || value === undefined) return ''
    const text = String(value)
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  return [headers.join(','), ...rows.map((row) => headers.map((h) => escape(row[h])).join(','))].join('\n')
}

/** Min / median / max over a list, or nulls when the list is empty. */
function spread(values: number[]): { min: number | null; median: number | null; max: number | null; count: number } {
  if (!values.length) return { min: null, median: null, max: null, count: 0 }
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
  return { min: sorted[0], median, max: sorted[sorted.length - 1], count: sorted.length }
}

export type TrackSpread = {
  slug: string
  name: string
  certifications: number
  /** Credentials whose exam is retired or closed to new registrations. */
  retired: number
  active: number
  fee: ReturnType<typeof spread>
  duration: ReturnType<typeof spread>
  questions: ReturnType<typeof spread>
}

/**
 * Per-track distribution, not just totals.
 *
 * A track total answers "what would all of it cost"; the spread answers the
 * question people actually have, which is what a typical exam in this track
 * costs and how long it runs. Median rather than mean, because the Technical
 * Architect Review Board at $4,500 drags an Architect mean into fiction.
 */
export function getTrackSpreads(): TrackSpread[] {
  return getSalesforceGrid().map((category) => {
    const fees: number[] = []
    const durations: number[] = []
    const questions: number[] = []
    let retired = 0

    for (const cert of category.certs) {
      const status = getCredentialStatus(cert.slug)
      if (status && (String(status.kind) === 'retired' || String(status.kind) === 'exam-closed')) retired += 1
      const fee = feeToNumber(cert.cost)
      if (fee !== null) fees.push(fee)
      const minutes = minutesToNumber(cert.duration)
      if (minutes !== null) durations.push(minutes)
      const q = cert.questions ? Number.parseInt(cert.questions, 10) : NaN
      if (Number.isFinite(q)) questions.push(q)
    }

    return {
      slug: category.slug,
      name: category.name,
      certifications: category.certs.length,
      retired,
      active: category.certs.length - retired,
      fee: spread(fees),
      duration: spread(durations),
      questions: spread(questions),
    }
  })
}

/** Credentials the site covers that are not Salesforce credentials. */
export function getNonSalesforceCount(): number {
  return getCertificationGrid()
    .filter((category) => NON_SALESFORCE_TRACKS.has(category.slug))
    .reduce((n, category) => n + category.certs.length, 0)
}

/* ---------------------------------------------------------------------------
 * 2027 edition: what changes in the year ahead.
 * ------------------------------------------------------------------------- */

const UNBOOKABLE = new Set(['retired', 'exam-closed', 'transitioned'])

/** Salesforce credentials whose exam can still be booked. */
export function getBookableCount(): number {
  return getSalesforceGrid()
    .flatMap((c) => c.certs)
    .filter((cert) => !UNBOOKABLE.has(String(getCredentialStatus(cert.slug)?.kind ?? ''))).length
}

export type RetiringTrack = { slug: string; name: string; certs: { slug: string; name: string; href: string }[] }

/**
 * Credentials on Salesforce's 1 February 2027 retirement list, by role track.
 * Matched on the status label rather than the kind alone, so a credential
 * closed for any other reason is never counted as part of this list.
 */
export function getRetiringFeb2027(): RetiringTrack[] {
  return getSalesforceGrid()
    .map((category) => ({
      slug: category.slug,
      name: category.name,
      certs: category.certs
        .filter((cert) => /February 1, 2027/.test(getCredentialStatus(cert.slug)?.label ?? ''))
        .map((cert) => ({ slug: cert.slug, name: cert.name, href: cert.href })),
    }))
    .filter((track) => track.certs.length > 0)
    .sort((a, b) => b.certs.length - a.certs.length)
}

/**
 * How many bookable exams each Winter '27 change appears on, from the
 * per-exam "What's new" notes the certification pages show. This is our own
 * editorial mapping of release features to exams, not a Salesforce figure.
 */
export function getReleaseCoverage(): { id: string; title: string; exams: number }[] {
  const counts = new Map<string, number>()
  for (const cert of getSalesforceGrid().flatMap((c) => c.certs)) {
    if (UNBOOKABLE.has(String(getCredentialStatus(cert.slug)?.kind ?? ''))) continue
    const highlights = getReleaseHighlights(cert.slug)
    if (highlights.kind !== 'items') continue
    for (const item of highlights.items) counts.set(item.id, (counts.get(item.id) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([id, exams]) => ({ id, title: RELEASE_HIGHLIGHTS[id as ReleaseHighlightId].title, exams }))
    .sort((a, b) => b.exams - a.exams)
}
