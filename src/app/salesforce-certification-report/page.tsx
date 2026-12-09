import type { Metadata } from 'next'
import Link from '@/components/AppLink'
import LastUpdated from '@/components/LastUpdated'
import CiteReport from '@/components/CiteReport'
import {
  getBookableCount,
  getNonSalesforceCount,
  getReleaseCoverage,
  getRetiringFeb2027,
  getRenamedCertifications,
  getReportSummary,
  getStatusChanges,
  getTrackSpreads,
  getTrackTotals,
} from '@/lib/benchmark-report-data'
import { getBreadcrumbListJsonLd, getWebPageJsonLd } from '@/lib/schema-data'
import { externalRel } from '@/lib/external-rel'

const siteUrl = 'https://www.trailblazeprep.com'
const path = '/salesforce-certification-report'
const shareTitle = '2027 Salesforce Certification Exam Benchmark Report'
const shareDescription =
  'Salesforce exam costs, durations and question counts for 2027, the 24 credentials retiring February 1, 2027, and a free CC BY 4.0 dataset.'
const shareImage = `${siteUrl}/og?t=${encodeURIComponent(shareTitle)}`

export const metadata: Metadata = {
  title: { absolute: shareTitle },
  description: shareDescription,
  alternates: {
    canonical: `${siteUrl}${path}`,
    languages: { 'en-US': `${siteUrl}${path}`, 'x-default': `${siteUrl}${path}` },
  },
  /*
    Its own cards, not the site defaults. This is the one page on the site
    built to be shared and cited, so inheriting the homepage's og:title and
    og:url — which is what it did on first deploy — defeated the point of it.
  */
  openGraph: {
    type: 'article',
    title: shareTitle,
    description: shareDescription,
    url: `${siteUrl}${path}`,
    images: [{ url: shareImage, width: 1200, height: 630, alt: shareTitle }],
  },
  twitter: {
    card: 'summary_large_image',
    title: shareTitle,
    description: shareDescription,
    images: [shareImage],
  },
}

const money = (n: number) => `$${n.toLocaleString('en-US')}`
const hours = (minutes: number) => `${Math.floor(minutes / 60)}h ${minutes % 60}m`

/** "min / median / max", or an em dash when the figure is unpublished. */
const range = (
  s: { min: number | null; median: number | null; max: number | null },
  fmt: (n: number) => string = (n) => String(n),
) => (s.min === null ? '—' : [s.min, s.median as number, s.max as number].map(fmt).join(' / '))

export default function BenchmarkReportPage() {
  const summary = getReportSummary()
  const tracks = getTrackTotals().sort((a, b) => b.certifications - a.certifications)
  const renamed = getRenamedCertifications()
  const statusChanges = getStatusChanges()
  const generated = new Date().toISOString().slice(0, 10)
  const withFee = tracks.reduce((n, t) => n + t.withFee, 0)
  const withDuration = tracks.reduce((n, t) => n + t.withDuration, 0)
  const spreads = getTrackSpreads().sort((a, b) => b.certifications - a.certifications)
  const nonSalesforce = getNonSalesforceCount()
  const totalRetired = spreads.reduce((n, t) => n + t.retired, 0)
  const bookable = getBookableCount()
  const retiring = getRetiringFeb2027()
  const retiringCount = retiring.reduce((n, t) => n + t.certs.length, 0)
  const releaseCoverage = getReleaseCoverage().slice(0, 8)

  const breadcrumb = [
    { name: 'Home', url: '/' },
    { name: '2027 Certification Benchmark Report', url: path },
  ]

  const datasetJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'Salesforce Certification Dataset 2027',
    description: shareDescription,
    url: `${siteUrl}${path}`,
    license: 'https://creativecommons.org/licenses/by/4.0/',
    isAccessibleForFree: true,
    creator: { '@type': 'Organization', name: 'Trailblaze Prep', url: siteUrl },
    distribution: [
      { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${siteUrl}/datasets/salesforce-certifications.json` },
      { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${siteUrl}/datasets/salesforce-certifications.csv` },
    ],
  }

  return (
    <div className="px-4 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(getWebPageJsonLd({ name: '2027 Salesforce Certification Benchmark Report', description: shareDescription, path, breadcrumbItems: breadcrumb })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(getBreadcrumbListJsonLd(breadcrumb)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd) }} />

      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
          2027 Salesforce Certification Benchmark Report: Exam Costs, Retirements &amp; Track Breakdown
        </h1>
        <LastUpdated />
        <p className="mt-2 text-lg text-gray-700">
          This report sets out the exam fees and time for each Salesforce certification
          track going into 2027, and what changes during the year. It uses published exam
          details for {summary.totalCertifications} certifications across{' '}
          {summary.trackCount} role tracks, and it is free to reuse.
        </p>
        <p className="mt-3 text-sm text-gray-600">
          This report covers Salesforce credentials only. Trailblaze Prep also covers{' '}
          {nonSalesforce} non-Salesforce certifications, which are excluded from all
          totals on this page and from the dataset.
        </p>

        {/* Headline figures */}
        <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: 'Certifications covered', value: summary.totalCertifications.toString(), note: 'Salesforce credentials' },
            { label: 'Bookable in 2027', value: bookable.toString(), note: `of ${summary.totalCertifications}; ${retiringCount} retire Feb 1, 2027` },
            { label: 'Combined exam fees', value: money(summary.totalFeeAllTracks), note: `across ${withFee} with a published fee` },
            { label: 'Combined exam time', value: hours(summary.totalMinutesAllTracks), note: `across ${withDuration} with a published duration` },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">{stat.label}</dt>
              <dd className="mt-1 text-2xl font-bold text-gray-900">{stat.value}</dd>
              <dd className="mt-0.5 text-xs text-gray-500">{stat.note}</dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-12 text-2xl font-bold text-gray-900">What changes in 2027</h2>
        <p className="mt-2 text-gray-700">
          Going into 2027, <strong>{bookable}</strong> of the {summary.totalCertifications}{' '}
          Salesforce credentials can still be booked. <strong>{retiringCount}</strong> retire
          on February 1, 2027. Registration for those closed on July 24, 2026, and August 31,
          2026 was the last day to sit them, so the retirement changes nothing for new
          candidates; people who hold one keep it, marked Retired, with no further
          maintenance. Source:{' '}
          <a
            href="https://help.salesforce.com/s/articleView?id=005388958&language=en_US&type=1"
            target="_blank"
            rel={externalRel('https://help.salesforce.com/s/articleView?id=005388958&language=en_US&type=1')}
            className="font-medium text-salesforce-blue hover:underline"
          >
            Salesforce Certification Retirements
          </a>
          .
        </p>

        <h3 className="mt-6 text-lg font-semibold text-gray-900">Retiring February 1, 2027, by role track</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <caption className="sr-only">Salesforce credentials retiring on February 1, 2027, grouped by role track</caption>
            <thead>
              <tr className="border-b-2 border-gray-200 text-left">
                <th scope="col" className="py-2.5 pr-4 font-semibold text-gray-900">Role track</th>
                <th scope="col" className="py-2.5 pr-4 text-right font-semibold text-gray-900">Retiring</th>
                <th scope="col" className="py-2.5 font-semibold text-gray-900">Credentials</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {retiring.map((t) => (
                <tr key={t.slug} className="align-top">
                  <td className="py-2.5 pr-4 font-medium text-gray-900">{t.name}</td>
                  <td className="py-2.5 pr-4 text-right text-gray-800">{t.certs.length}</td>
                  <td className="py-2.5 text-gray-700">
                    {t.certs.map((c, i) => (
                      <span key={c.slug}>
                        {i > 0 && ', '}
                        <Link href={c.href} className="text-salesforce-blue hover:underline">{c.name}</Link>
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="mt-8 text-lg font-semibold text-gray-900">New for 2027: AIforce Foundations (AI-102)</h3>
        <p className="mt-2 text-gray-700">
          The one new Salesforce credential going into 2027. 40 questions in 70 minutes,
          65% to pass, no prerequisite and no maintenance requirement. The list fee is
          US$75 with free retakes; Salesforce is offering US$39 for a first attempt
          registered by March 31, 2027 and sat by April 30, 2027. Appointments start
          December 21, 2026. See the{' '}
          <Link href="/certifications/aiforce-foundations" className="font-semibold text-salesforce-blue hover:underline">
            AIforce Foundations practice questions and exam guide
          </Link>
          .
        </p>

        <h3 className="mt-8 text-lg font-semibold text-gray-900">Winter &apos;27 changes that touch the most exams</h3>
        <p className="mt-2 text-gray-700">
          Each certification page lists the Winter &apos;27 features most relevant to its
          exam. Counting those notes across the {bookable} bookable exams shows where the
          release reaches furthest. This is our editorial mapping of features to exams,
          not a Salesforce figure; exam guides change on their own schedule.
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-sm">
            <caption className="sr-only">Winter &apos;27 features by number of bookable exams they appear on</caption>
            <thead>
              <tr className="border-b-2 border-gray-200 text-left">
                <th scope="col" className="py-2.5 pr-4 font-semibold text-gray-900">Winter &apos;27 change</th>
                <th scope="col" className="py-2.5 text-right font-semibold text-gray-900">Exams</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {releaseCoverage.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-4 text-gray-800">{r.title}</td>
                  <td className="py-2.5 text-right tabular-nums text-gray-800">{r.exams}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="mt-12 text-2xl font-bold text-gray-900">Cost and time by role track</h2>
        <p className="mt-2 text-gray-700">
          These totals assume one first attempt per exam and exclude local taxes.
          If Salesforce does not publish a figure, we leave it out rather than estimate it.
          Each total shows how many credentials it includes.
        </p>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-gray-200 text-left">
                <th scope="col" className="py-2.5 pr-4 font-semibold text-gray-900">Role track</th>
                <th scope="col" className="py-2.5 pr-4 text-right font-semibold text-gray-900">Certs</th>
                <th scope="col" className="py-2.5 pr-4 text-right font-semibold text-gray-900">Total fees</th>
                <th scope="col" className="py-2.5 pr-4 text-right font-semibold text-gray-900">Total exam time</th>
                <th scope="col" className="py-2.5 text-right font-semibold text-gray-900">Total questions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tracks.map((t) => (
                <tr key={t.slug}>
                  <td className="py-2.5 pr-4 font-medium text-gray-900">
                    <Link href={`/certifications/role/${t.slug}`} className="text-salesforce-blue hover:underline">
                      {t.name}
                    </Link>
                  </td>
                  <td className="py-2.5 pr-4 text-right text-gray-800">{t.certifications}</td>
                  <td className="py-2.5 pr-4 text-right text-gray-800">
                    {money(t.totalFeeUsd)}
                    <span className="block text-xs text-gray-500">of {t.withFee}</span>
                  </td>
                  <td className="py-2.5 pr-4 text-right text-gray-800">
                    {hours(t.totalMinutes)}
                    <span className="block text-xs text-gray-500">of {t.withDuration}</span>
                  </td>
                  <td className="py-2.5 text-right text-gray-800">
                    {t.totalQuestions.toLocaleString('en-US')}
                    <span className="block text-xs text-gray-500">of {t.withQuestions}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="mt-12 text-2xl font-bold text-gray-900">
          What a typical exam in each track costs and runs
        </h2>
        <p className="mt-2 text-gray-700">
          These figures show the typical exam fee, duration, and question count in each track.
          We use medians because the $4,500 Technical Architect Review Board would skew
          the Architect average. {totalRetired} of {summary.totalCertifications}{' '}
          credentials have a retired or closed exam; use the active count when planning.
        </p>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <caption className="sr-only">
              Active and retired counts, and the minimum, median and maximum exam fee,
              duration and question count for each Salesforce role track
            </caption>
            <thead>
              <tr className="border-b-2 border-gray-200 text-left">
                <th scope="col" className="py-2.5 pr-4 font-semibold text-gray-900">Role track</th>
                <th scope="col" className="py-2.5 pr-4 text-right font-semibold text-gray-900">Active</th>
                <th scope="col" className="py-2.5 pr-4 text-right font-semibold text-gray-900">Retired</th>
                <th scope="col" className="py-2.5 pr-4 text-right font-semibold text-gray-900">Fee min / median / max</th>
                <th scope="col" className="py-2.5 pr-4 text-right font-semibold text-gray-900">Minutes min / median / max</th>
                <th scope="col" className="py-2.5 text-right font-semibold text-gray-900">Questions min / median / max</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {spreads.map((t) => (
                <tr key={t.slug}>
                  <td className="py-2.5 pr-4 font-medium text-gray-900">
                    <Link href={`/certifications/role/${t.slug}`} className="text-salesforce-blue hover:underline">
                      {t.name}
                    </Link>
                  </td>
                  <td className="py-2.5 pr-4 text-right text-gray-800">{t.active}</td>
                  <td className="py-2.5 pr-4 text-right text-gray-800">{t.retired || '—'}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums text-gray-800">{range(t.fee, money)}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums text-gray-800">{range(t.duration)}</td>
                  <td className="py-2.5 text-right tabular-nums text-gray-800">{range(t.questions)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="mt-12 text-2xl font-bold text-gray-900">How complete the published data is</h2>
        <p className="mt-2 text-gray-700">
          Salesforce does not publish every detail for every credential. The figures below
          show what information is available. Pass marks are not listed on the
          certification pages.
        </p>
        <ul className="mt-4 space-y-2 text-gray-700">
          <li><strong>{summary.withPublishedFee}</strong> of {summary.totalCertifications} have a published exam fee.</li>
          <li><strong>{summary.withPublishedFormat}</strong> have a complete published format — question count, pass mark and duration.</li>
          <li><strong>{summary.withSectionWeightage}</strong> have published section weightings.</li>
          <li><strong>{summary.withOfficialLink}</strong> have a verified official Salesforce page.</li>
          <li>Exam fees range from <strong>{money(summary.cheapestFee)}</strong> to <strong>{money(summary.dearestFee)}</strong>.</li>
        </ul>

        <h2 className="mt-12 text-2xl font-bold text-gray-900">Rename and status tracker</h2>
        <p className="mt-2 text-gray-700">
          Salesforce renamed <strong>{renamed.length}</strong> credentials, and{' '}
          <strong>{statusChanges.length}</strong> have a changed exam status. We list former names as well, so readers can find credentials they know by an older name.
        </p>

        {statusChanges.length > 0 && (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <caption className="sr-only">Certifications with a changed exam status</caption>
              <thead>
                <tr className="border-b-2 border-gray-200 text-left">
                  <th scope="col" className="py-2.5 pr-4 font-semibold text-gray-900">Certification</th>
                  <th scope="col" className="py-2.5 font-semibold text-gray-900">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {statusChanges.map((c) => (
                  <tr key={c.slug}>
                    <td className="py-2.5 pr-4">
                      <Link href={c.href} className="font-medium text-salesforce-blue hover:underline">{c.name}</Link>
                    </td>
                    <td className="py-2.5 text-gray-700">{c.kind.replace(/-/g, ' ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <caption className="sr-only">Renamed Salesforce certifications</caption>
            <thead>
              <tr className="border-b-2 border-gray-200 text-left">
                <th scope="col" className="py-2.5 pr-4 font-semibold text-gray-900">Former name</th>
                <th scope="col" className="py-2.5 font-semibold text-gray-900">Current name</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {renamed.map((c) => (
                <tr key={c.slug}>
                  <td className="py-2.5 pr-4 text-gray-600">{c.formerName}</td>
                  <td className="py-2.5">
                    <Link href={c.href} className="font-medium text-salesforce-blue hover:underline">{c.currentName}</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="mt-12 text-2xl font-bold text-gray-900">Download the dataset</h2>
        <p className="mt-2 text-gray-700">
          The dataset includes {summary.totalCertifications} rows. An empty cell means
          Salesforce does not publish that figure; it does not mean zero.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="/datasets/salesforce-certifications.json" type="application/json" download className="inline-flex min-h-11 items-center rounded-lg bg-salesforce-blue px-5 text-sm font-semibold text-white hover:bg-salesforce-dark">
            Download JSON
          </a>
          <a href="/datasets/salesforce-certifications.csv" type="text/csv" download className="inline-flex min-h-11 items-center rounded-lg border border-gray-300 bg-white px-5 text-sm font-semibold text-gray-800 hover:border-salesforce-blue hover:text-salesforce-blue">
            Download CSV
          </a>
        </div>

        <CiteReport generated={generated} />

        <h2 className="mt-12 text-2xl font-bold text-gray-900">Method</h2>
        <p className="mt-2 text-gray-700">
          This is the 2027 edition; the 2026 edition&apos;s address now redirects here, and
          the figures update whenever a certification page does. We collected figures from
          each credential&apos;s Salesforce page and checked every URL.
          That review corrected two errors: the Tableau Architect question count, and the
          Tableau Server Administrator question count and duration. Salesforce did not
          list pass marks on the certification pages we checked, so those figures come
          from exam guides and are secondary sources. Work out your score from section
          percentages with the{' '}
          <Link href="/tools/score-calculator" className="font-semibold text-salesforce-blue hover:underline">
            exam score calculator
          </Link>
          , or browse{' '}
          <Link href="/certifications" className="font-semibold text-salesforce-blue hover:underline">
            all certifications with free practice questions
          </Link>
          .
        </p>
      </div>
    </div>
  )
}
