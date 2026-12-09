import type { Metadata } from 'next'
import Link from '@/components/AppLink'
import ContentPageSchemas from '@/components/ContentPageSchemas'
import ContentPageAuthor from '@/components/ContentPageAuthor'
import { RELEASE_CURRENT } from '@/lib/release-data'
import { CERTIFICATION_CATEGORIES, NOINDEX_ALIAS_HREFS } from '@/lib/certifications-data'
import { getExamCost } from '@/lib/cert-seo-data'
import { getCredentialCardNote } from '@/lib/credential-status'
import LastUpdated from '@/components/LastUpdated'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.trailblazeprep.com'

const pageTitle = `All Salesforce Certifications (${RELEASE_CURRENT}): List by Role`
const ogImageUrl = `${siteUrl}/og?t=${encodeURIComponent(pageTitle)}`
const pageDescription = `Complete Salesforce certification list for ${RELEASE_CURRENT}, grouped by Admin, Developer, Architect, Consultant, and other career roles.`

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: {
    canonical: `${siteUrl}/salesforce-certifications-list`,
    languages: { 'en-US': `${siteUrl}/salesforce-certifications-list`, 'x-default': `${siteUrl}/salesforce-certifications-list` },
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    type: 'article',
    url: `${siteUrl}/salesforce-certifications-list`,
    images: [{ url: ogImageUrl, width: 1200, height: 630, alt: pageTitle }],
  },
  twitter: {
    card: 'summary_large_image',
    title: pageTitle,
    description: pageDescription,
    images: [{ url: ogImageUrl, alt: pageTitle }],
  },
}

const breadcrumbItems = [
  { name: 'Home', url: '/' },
  { name: 'All Salesforce Certifications', url: '/salesforce-certifications-list' },
]

const faqItems = [
  {
    question: 'How many Salesforce certifications are there in 2026?',
    answer: 'Salesforce offers over 40 certifications for roles such as Administrator, Developer, Architect, Consultant, Marketer, and Specialist. The catalog includes foundational, role-based, and product-specific Accredited Professional (AP) credentials.',
  },
  {
    question: 'Which Salesforce certification should I get first?',
    answer: 'Many people start with Salesforce Administrator (ADM-201), which covers platform concepts used across other certifications. Developers often begin with Platform Developer I (PD1).',
  },
  {
    question: 'Are Salesforce certifications worth it in 2026?',
    answer: 'Salesforce certifications can help in the job market. Employers often list them as required or preferred qualifications, and certified professionals may earn higher salaries.',
  },
  {
    question: 'Do Salesforce certifications expire?',
    answer: 'Salesforce certifications require periodic maintenance. When a new release includes relevant changes, complete the required Trailhead maintenance module to keep your credential active. Each credential has one maintenance badge per year, in the release cycle Salesforce assigns to it.',
  },
]

/** Role badge colours */
const roleBadgeColor: Record<string, string> = {
  associate: 'bg-emerald-100 text-emerald-800',
  administrator: 'bg-blue-100 text-blue-800',
  developer: 'bg-purple-100 text-purple-800',
  consultant: 'bg-orange-100 text-orange-800',
  architect: 'bg-red-100 text-red-800',
  'accredited-professional': 'bg-gray-100 text-gray-700',
  designer: 'bg-pink-100 text-pink-800',
  marketing: 'bg-yellow-100 text-yellow-800',
  tableau: 'bg-teal-100 text-teal-800',
  mulesoft: 'bg-indigo-100 text-indigo-800',
}

function feeBadgeClass(fee: string) {
  if (fee === '$75') return 'text-emerald-700 bg-emerald-50'
  if (fee === '$100') return 'text-blue-700 bg-blue-50'
  if (fee === '$200') return 'text-gray-700 bg-gray-50'
  if (fee === '$250') return 'text-teal-700 bg-teal-50'
  if (fee === '$400') return 'text-orange-700 bg-orange-50'
  return 'text-red-700 bg-red-50'
}

export default function SalesforceListPage() {
  const listedItems = (items: (typeof CERTIFICATION_CATEGORIES)[number]['items']) =>
    items.filter((item) => !NOINDEX_ALIAS_HREFS.has(item.href))
  const totalCerts = CERTIFICATION_CATEGORIES.reduce((acc, cat) => acc + listedItems(cat.items).length, 0)

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <ContentPageSchemas headline={pageTitle} description={pageDescription} path="/salesforce-certifications-list" breadcrumbItems={breadcrumbItems} faqItems={faqItems} />

      <header data-lcp-header className="mb-10">
        <p className="inline-flex items-center rounded-full bg-salesforce-blue/10 px-3 py-1 text-sm font-medium text-salesforce-dark mb-4">
          Updated for {RELEASE_CURRENT}
        </p>
        {/* Names the by-role framing, so this does not share an H1 with
            /certifications, which lists the same credentials by track. */}
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          All Salesforce Certifications by Role ({RELEASE_CURRENT})
        </h1>
        <LastUpdated />
        <p className="text-lg text-gray-600">
          Browse <strong>{totalCerts} certifications</strong> across {CERTIFICATION_CATEGORIES.length} role tracks.
          Each one links to a free study guide with exam topics, practice questions, and preparation tips.
        </p>
      </header>

      <ContentPageAuthor />

      <section className="mb-10 rounded-xl border border-gray-100 bg-white p-5 text-gray-700">
        <h2 className="text-xl font-bold text-gray-900 mb-3">How to Use This Certification List</h2>
        <p className="mb-3">
          Use this page to explore certifications by role, not to rank them. Start with the track that matches your career goal: Administrator for platform setup, Developer for Apex and Lightning work, Consultant for cloud implementation, or Architect for solution design.
        </p>
        <p>
          If you are new to Salesforce, compare Associate, Administrator, and Platform App Builder options. If you already work on Salesforce projects, use the role groups below to find a credential that fits your product area, budget, and experience.
        </p>
        <p className="mt-3">
          Need this list as data? Download the{' '}
          <a href="/datasets/salesforce-certifications.csv" type="text/csv" download className="text-salesforce-blue hover:underline font-medium">
            Salesforce certifications CSV
          </a>{' '}
          (exam fees, durations, question counts, and prerequisites for every credential), or see the{' '}
          <Link href="/salesforce-certification-report" className="text-salesforce-blue hover:underline font-medium">
            certification benchmark report
          </Link>{' '}
          for the full dataset in JSON.
        </p>
      </section>

      {/* Summary stats */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Total Certs', value: totalCerts },
          { label: 'Role Tracks', value: CERTIFICATION_CATEGORIES.length },
          { label: 'Free Study Guides', value: totalCerts },
          { label: 'Exam Fee Range', value: '$75–$6k' },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-xl border border-gray-100 bg-white p-4 text-center">
            <p className="text-2xl font-bold text-salesforce-blue">{value}</p>
            <p className="text-xs text-gray-600 mt-1">{label}</p>
          </div>
        ))}
      </section>

      {/* Role-grouped cert list */}
      <div className="space-y-10">
        {CERTIFICATION_CATEGORIES.map((category) => {
          const badgeClass = roleBadgeColor[category.slug] || 'bg-gray-100 text-gray-700'
          return (
            <section key={category.slug} aria-labelledby={`${category.slug}-heading`}>
              <div className="flex items-center gap-3 mb-4">
                <h2 id={`${category.slug}-heading`} className="text-xl font-bold text-gray-900">
                  {category.name}
                </h2>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badgeClass}`}>
                  {listedItems(category.items).length} cert{listedItems(category.items).length !== 1 ? 's' : ''}
                </span>
                <Link
                  href={`/certifications/role/${category.slug}`}
                  className="ml-auto py-1 text-xs text-salesforce-blue hover:underline flex-shrink-0"
                >
                  Browse {category.name} path →
                </Link>
              </div>

              <ul className="rounded-xl border border-gray-100 bg-white divide-y divide-gray-50">
                {listedItems(category.items).map((item) => {
                  const slug = item.href.replace('/certifications/', '').replace(/\/$/, '')
                  const fee = getExamCost(slug)
                  const statusNote = getCredentialCardNote(slug)
                  return (
                    <li key={item.href} className="flex items-center gap-3 px-4 py-3 text-sm">
                      <Link href={item.href} className="inline-block py-1 font-medium text-gray-800 hover:text-salesforce-blue">
                        {item.name}
                      </Link>
                      {statusNote ? (
                        <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full text-gray-700 bg-gray-100 border border-gray-200 text-right">
                          {statusNote}
                        </span>
                      ) : (
                        <span className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full ${feeBadgeClass(fee)}`}>
                          {fee}
                        </span>
                      )}
                      <span className="sr-only">.</span>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>

      {/* Bottom CTA */}
      <section className="mt-12 rounded-xl border border-salesforce-blue/20 bg-salesforce-blue/5 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Not sure which cert to take first?</h2>
        <p className="text-sm text-gray-700 mb-4">
          Use the certification path planner to choose an exam sequence that fits your role and experience.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/certification-path"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-salesforce-blue text-white rounded-lg font-semibold hover:bg-salesforce-dark transition-colors"
          >
            Plan Your Certification Path →
          </Link>
          <Link
            href="/salesforce-certification-cost"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white text-gray-700 rounded-lg font-semibold border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            View All Exam Fees
          </Link>
        </div>
      </section>
    </div>
  )
}
