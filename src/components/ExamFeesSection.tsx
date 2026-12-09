import { sharedHeading } from '@/lib/cert-headings'
import Link from '@/components/AppLink'
import { DollarSign, RefreshCw, Calendar, ExternalLink } from 'lucide-react'
import { getExamCost, getRetakeCost, SLUG_TO_EXAM_CODE } from '@/lib/cert-seo-data'
import { SLUG_TO_EXAM_GUIDE_URL } from '@/lib/cert-seo-data'
import { OFFICIAL_CREDENTIAL_URLS, SALESFORCE_CERTIFICATION_CATALOG_URL } from '@/lib/official-credential-urls'
import { hasUnverifiedClaudeExamDetails, isComponentOnlyCredential, isUnavailableCredentialExam } from '@/lib/credential-status'
import { slugToDisplayName } from '@/lib/cert-seo-data'
import { getCertKeywordCluster } from '@/lib/cert-keyword-clusters'
import { externalRel } from '@/lib/external-rel'

interface ExamFeesSectionProps {
  slug: string
}

/** Dedicated "Exam Fees & Registration" section for better cost query CTR and user clarity. */
export default function ExamFeesSection({ slug }: ExamFeesSectionProps) {
  if (isUnavailableCredentialExam(slug) || hasUnverifiedClaudeExamDetails(slug)) return null
  if (isComponentOnlyCredential(slug)) {
    return (
      <section className="mt-8 mb-8 rounded-xl border border-violet-200 bg-violet-50 p-6">
        <h2 className="text-xl font-bold text-gray-900">{sharedHeading('fees.noExam.heading')}</h2>
        <p className="mt-2 text-sm text-gray-700">
          There is no exam to book for {slugToDisplayName(slug)}. You earn it by holding the component
          certifications listed above, so the cost is the sum of those exam fees. Each component exam page
          lists its own fee, format and retake policy.
        </p>
      </section>
    )
  }
  const examCost = getExamCost(slug)
  const examCode = SLUG_TO_EXAM_CODE[slug]
  const certName = slugToDisplayName(slug)
  
  const retakeCost = getRetakeCost(slug)
  // Generic headings ("Exam Fees & Registration") competed with every other
  // cert page for the same cost queries. Naming the exam in the heading is what
  // makes "<name> certification exam fee" resolve to this section.
  const bare = getCertKeywordCluster(slug)?.bare ?? certName
  
  return (
    <section className="mt-8 sm:mt-10 mb-8 sm:mb-10 bg-white rounded-xl sm:rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 [content-visibility:auto] [contain-intrinsic-size:auto_300px]">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6 sm:mb-8 flex items-center gap-2">
        <DollarSign className="h-6 w-6 sm:h-7 sm:w-7 text-salesforce-blue" aria-hidden="true" />
        {sharedHeading('fees.heading', { name: bare })}
      </h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 mb-6 sm:mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-white rounded-lg p-4 sm:p-5 border border-blue-100">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="h-5 w-5 text-salesforce-blue" aria-hidden="true" />
            <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{sharedHeading('fees.examFee')}</h3>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-gray-900">{examCost}</p>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">One-time registration fee</p>
        </div>
        
        <div className="bg-gradient-to-br from-emerald-50 to-white rounded-lg p-4 sm:p-5 border border-emerald-100">
          <div className="flex items-center gap-2 mb-2">
            <RefreshCw className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{sharedHeading('fees.retakeFee')}</h3>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-gray-900">{retakeCost}</p>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">If you need to retake the exam</p>
        </div>
      </div>
      {slug === 'public-sector-solutions-consultant' && (
        <p className="mb-4 text-sm text-gray-600">
          Introductory pricing applies through April 27, 2027. Check the official exam guide for pricing after that date.
        </p>
      )}
      <p className="text-xs text-gray-600 mb-4">
        Comparing certs?{' '}
        <Link href="/salesforce-certification-cost" className="text-salesforce-blue underline">
          View all Salesforce exam fees in one place →
        </Link>
      </p>
      
      <div className="space-y-4 sm:space-y-5">
        <div className="flex items-start gap-3">
          <Calendar className="h-5 w-5 text-gray-600 mt-0.5 flex-shrink-0" aria-hidden="true" />
          <div>
            <h3 className="font-semibold text-gray-900 text-sm sm:text-base mb-1">{sharedHeading('fees.validity', { name: bare })}</h3>
            <p className="text-gray-600 text-sm sm:text-base">
              {slug === 'platform-foundations' || slug === 'aiforce-foundations'
                ? 'The official exam guide lists no required maintenance for this certification at this time. Check the issuer’s current credential page before relying on this.'
                : slug === 'app-builder'
                ? 'The Platform App Builder exam guide says maintenance is due three times a year. Salesforce’s maintenance schedule lists App Builder in the Winter cycle. Check your Trailblazer profile for your assigned badge and deadline.'
                : 'Maintenance and renewal requirements vary. Check the issuer’s current credential page for requirements that apply to you.'}
            </p>
          </div>
        </div>
        
        <div className="flex items-start gap-3">
          <ExternalLink className="h-5 w-5 text-gray-600 mt-0.5 flex-shrink-0" aria-hidden="true" />
          <div>
            <h3 className="font-semibold text-gray-900 text-sm sm:text-base mb-1">{sharedHeading('fees.register')}</h3>
            <p className="text-gray-600 text-sm sm:text-base mb-3">
              Check current {examCode ? `${certName} (${examCode})` : certName} credential and registration details with the issuer.
            </p>
            <a
              href={SLUG_TO_EXAM_GUIDE_URL[slug] || OFFICIAL_CREDENTIAL_URLS[slug] || SALESFORCE_CERTIFICATION_CATALOG_URL}
              target="_blank"
              rel={externalRel(SLUG_TO_EXAM_GUIDE_URL[slug] || OFFICIAL_CREDENTIAL_URLS[slug] || SALESFORCE_CERTIFICATION_CATALOG_URL)}
              className="inline-flex items-center gap-2 py-1 text-salesforce-blue hover:text-salesforce-dark font-medium text-sm sm:text-base transition-colors"
            >
              View official credential details
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
