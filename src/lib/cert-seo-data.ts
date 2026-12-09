import type { Metadata } from 'next'
import { buildCertTitle, getCertAlias } from './cert-alias-registry'
import { getCertKeywordCluster } from './cert-keyword-clusters'
import { CERTIFICATION_CATEGORIES } from './certifications-data'
import { getCertPrimaryName, getCertFormerName } from './cert-name-aliases'
import { RELEASE_CURRENT, RELEASE_YEAR } from './release-data'
import { getExamWeightage, getTopSectionsSummary } from './exam-weightage-data'
import { getCredentialStatus, hasUnverifiedClaudeExamDetails, isComponentOnlyCredential, isRetiredCredential, isUnavailableCredentialExam, RETIREMENT_NEXT_STEPS } from './credential-status'
import { getExamCodeTitleLabel, getRecognizedExamCode, SLUG_TO_EXAM_CODE } from './certification-exam-codes'
import { completeSeoTitle } from './seo-title-helpers'
export { SLUG_TO_EXAM_CODE } from './certification-exam-codes'


import pageDatesSource from '../../public/page-dates.json'

const baseUrl = 'https://www.trailblazeprep.com'

const pageDates = pageDatesSource as Record<string, { published: string; modified: string }>

/** Calendar year for generic title/H1 freshness labels; release names remain guide-specific. */
const TITLE_YEAR = RELEASE_YEAR

/** Build slug -> display name from certification categories (first occurrence wins) */
function buildSlugToTitle(): Record<string, string> {
  const map: Record<string, string> = {}
  for (const cat of CERTIFICATION_CATEGORIES) {
    for (const item of cat.items) {
      const slug = item.href.replace('/certifications/', '').replace(/\/$/, '')
      if (!map[slug]) map[slug] = item.name
    }
  }
  return map
}

const slugToTitle = buildSlugToTitle()

/** Official "Salesforce Certified X" display name. Uses getCertPrimaryName so all pages use naming standard. */
function slugToDisplayName(slug: string): string {
  const fromCategories = slugToTitle[slug]
  const fallback =
    fromCategories ||
    slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ') + ' Certification'
  return getCertPrimaryName(slug, fallback)
}

/**
 * Slug -> exam tips page path. Used in CertIntroParagraph for internal linking.
 * `administrator` has no entry: /adm-201-exam-tips was merged into the cert page
 * itself in November 2026, so a link here would point back at the same page.
 */
/**
 * Slug -> exam tips page path.
 *
 * Empty since November 2026: every /<slug>-exam-tips page was merged into its
 * /certifications/<slug> hub and now 301-redirects there, so a cert page has
 * nowhere to link but itself. Kept as a map because CertIntroParagraph and the
 * crosslink components still read it, and a future standalone page would go here.
 */
export const SLUG_TO_EXAM_TIPS: Record<string, string> = {}


/** Slug -> study guide page path. Used in CertIntroParagraph for internal linking. */
/**
 * Slug -> study guide page path.
 *
 * Empty since November 2026: see SLUG_TO_EXAM_TIPS. The study guide copy now
 * renders on the hub itself through MergedCertContent.
 */
export const SLUG_TO_STUDY_GUIDE: Record<string, string> = {}


/** Exam cost mapping for SEO (meta descriptions, titles). Default: $200 for most certs, $150 for AP, $400 for Architect, $75 for Foundations, $1,500/$4,500 for CTA tiers. */
export const SLUG_TO_EXAM_COST: Record<string, string> = {
  // $200 (most certs - default)
  administrator: '$200',
  'advanced-administrator': '$200',
  'app-builder': '$200',
  'agentforce-specialist': '$200',
  'business-analyst': '$200',
  'cpq-administrator': '$200',
  'marketing-cloud-engagement-admin': '$200',
  'slack-administrator': '$200',
  'developer-1': '$200',
  'developer-2': '$200',
  'javascript-developer-i': '$200',
  'b2c-commerce-developer': '$200',
  'industries-cpq-developer': '$200',
  'marketing-cloud-engagement-developer': '$200',
  'mulesoft-developer-i': '$200',
  'mulesoft-developer-ii': '$200',
  'mulesoft-hyperautomation-developer': '$200',
  'omnistudio-developer': '$200',
  'slack-developer': '$200',
  'sales-cloud': '$200',
  'service-cloud': '$200',
  'data-360-consultant': '$200',
  'crm-analytics-einstein-discovery-consultant': '$200',
  'education-cloud-consultant': '$200',
  'experience-cloud': '$200',
  'field-service': '$200',
  'pardot-consultant': '$200',
  'marketing-cloud-consultant': '$200',
  'marketing-cloud-next-consultant': '$200',
  'agentforce-life-sciences-consultant': '$200',
  'nonprofit-cloud': '$200',
  'nonprofit-success-pack-consultant': '$200',
  'omnistudio-consultant': '$200',
  'revenue-management-consultant': '$200',
  'slack-consultant': '$200',
  'mulesoft-catalyst-consultant': '$200',
  'email-specialist': '$200',
  'pardot-specialist': '$200',
  'strategy-designer': '$200',
  'tableau-consultant': '$200',
  'tableau-next-consultant': '$200',
  'tableau-data-analyst': '$200',
  'tableau-server-administrator': '$200',
  // Guide 005298930 (read 14 November 2026): registration was free, retake $50.
  'ai-associate': 'Free',
  'marketing-cloud-engagement-foundations': '$75',
  // Introductory price US$39 for registrations 1 Dec 2026 to 31 Mar 2027; list fee $75.
  'aiforce-foundations': '$75',
  'mulesoft-integration-foundations': '$75',
  // $150 (Accredited Professional)
  'advanced-field-service-ap': '$150',
  'b2b-commerce-admin-ap': '$150',
  'b2b-commerce-developer-ap': '$150',
  'communications-cloud-ap': '$150',
  'consumer-goods-cloud-ap': '$150',
  'consumer-goods-tpm-ap': '$150',
  'contact-center-ap': '$150',
  'cpq-billing-ap': '$150',
  'energy-utilities-ap': '$150',
  'financial-services-cloud-ap': '$150',
  'health-cloud-ap': '$150',
  'heroku-developer-ap': '$150',
  'loyalty-management-ap': '$150',
  'manufacturing-cloud-ap': '$150',
  'marketing-cloud-advanced-cross-channel-ap': '$150',
  'marketing-cloud-intelligence-ap': '$150',
  'marketing-cloud-personalization-ap': '$150',
  'media-cloud-ap': '$150',
  'net-zero-cloud-ap': '$150',
  'order-management-admin-ap': '$150',
  'order-management-developer-ap': '$150',
  'process-automation-ap': '$150',
  // Introductory pricing is published through April 27, 2027.
  'public-sector-solutions-consultant': '$150',
  'public-sector-solutions-ap': '$150',
  // $400 (Architect certs)
  'application-architect': '$400',
  'data-architect': '$400',
  'integration-architect': '$400',
  'sharing-visibility-architect': '$400',
  'system-architect': '$400',
  'identity-access-management-architect': '$400',
  'dev-lifecycle-deployment-architect': '$400',
  'b2b-solution-architect': '$400',
  'b2c-commerce-architect': '$400',
  'b2c-solution-architect': '$400',
  'heroku-architect': '$400',
  'mulesoft-platform-architect': '$400',
  'mulesoft-integration-architect': '$400',
  'tableau-architect': '$400',
  // $75 (Foundations, free retake)
  'platform-foundations': '$75',
  'sales-foundations': '$75',
  'tableau-desktop-foundations': '$75',
  // CTA (two-phase: Architect Evaluation $1,500 → Review Board $4,500)
  'technical-architect': '$1,500',
  'technical-architect-evaluation': '$1,500',
  'technical-architect-review-board': '$4,500',
  // UX Designer
  'ux-designer': '$200',
  // Claude (Anthropic)
}

/** Get exam cost for a certification slug. Defaults to $200 if not specified. */
export function getExamCost(slug: string): string {
  return SLUG_TO_EXAM_COST[slug] || '$200'
}

/** Retake cost per official Salesforce pricing. Associate tier: Free; AP: same as fee ($150); most certs: half fee; Tableau Foundations: $50; CTA: half fee. */
export function getRetakeCost(slug: string): string {
  const cost = getExamCost(slug)
  if (slug === 'ai-associate') return '$50'
  if (slug === 'public-sector-solutions-consultant') return '$75'
  if (cost === '$4,500') return '$2,250'
  if (cost === '$1,500') return '$750'
  if (cost === '$400') return '$200'
  if (cost === '$150') return '$150'
  if (cost === '$75') return 'Free'
  return '$100'
}

/** Exam logistics (questions, passing score, duration) for the Exam logistics section. Overrides only; defaults by cost tier when missing. */
export type ExamLogisticsDetail = { questions: number | string; passingScore: string; duration: string }

// Claude credentials deliberately have no entry here. Pearson, the issuer's
// delivery partner, publishes no fee, question count, duration or passing
// score for them, so the site states none. See credential-status.ts.
// Several Accredited Professional and Slack/Tableau credentials carry
// passingScore: 'Not published'. Salesforce does not publish a passing score
// for them, and the site previously showed an unsourced "~65%" estimate.
// getMockExamTarget returns null for these, so readiness copy omits a figure
// rather than inventing one.
const SLUG_TO_EXAM_LOGISTICS: Record<string, ExamLogisticsDetail> = {
  administrator: { questions: 60, passingScore: '68%', duration: '105 min' },
  'advanced-administrator': { questions: 60, passingScore: '65%', duration: '105 min' },
  'app-builder': { questions: 60, passingScore: '73%', duration: '105 min' },
  'agentforce-specialist': { questions: 60, passingScore: '72%', duration: '105 min' },
  'business-analyst': { questions: 60, passingScore: '72%', duration: '105 min' },
  'cpq-administrator': { questions: 60, passingScore: '65%', duration: '105 min' },
  'marketing-cloud-engagement-admin': { questions: 60, passingScore: '67%', duration: '105 min' },
  'slack-administrator': { questions: 60, passingScore: '65%', duration: '105 min' },
  'developer-1': { questions: 60, passingScore: '68%', duration: '105 min' },
  'developer-2': { questions: 60, passingScore: '70%', duration: '120 min' },
  'javascript-developer-i': { questions: 60, passingScore: '65%', duration: '105 min' },
  'b2c-commerce-developer': { questions: 60, passingScore: '65%', duration: '105 min' },
  'industries-cpq-developer': { questions: 60, passingScore: '63%', duration: '105 min' },
  'marketing-cloud-engagement-developer': { questions: 60, passingScore: '63%', duration: '105 min' },
  'mulesoft-developer-i': { questions: 60, passingScore: '70%', duration: '120 min' },
  'mulesoft-developer-ii': { questions: 60, passingScore: '70%', duration: '120 min' },
  'mulesoft-hyperautomation-developer': { questions: 60, passingScore: '70%', duration: '90 min' },
  'omnistudio-developer': { questions: 60, passingScore: '72%', duration: '105 min' },
  'slack-developer': { questions: 60, passingScore: '67%', duration: '90 min' },
  'sales-cloud': { questions: 60, passingScore: '73%', duration: '105 min' },
  'service-cloud': { questions: 60, passingScore: '78%', duration: '105 min' },
  'data-360-consultant': { questions: 60, passingScore: '70%', duration: '105 min' },
  'crm-analytics-einstein-discovery-consultant': { questions: 60, passingScore: '65%', duration: '90 min' },
  'education-cloud-consultant': { questions: 60, passingScore: '67%', duration: '105 min' },
  'experience-cloud': { questions: 60, passingScore: '62%', duration: '105 min' },
  'field-service': { questions: 60, passingScore: '63%', duration: '105 min' },
  'pardot-consultant': { questions: 60, passingScore: '68%', duration: '105 min' },
  'marketing-cloud-consultant': { questions: 60, passingScore: '67%', duration: '105 min' },
  'marketing-cloud-next-consultant': { questions: 60, passingScore: '72%', duration: '105 min' },
  'agentforce-life-sciences-consultant': { questions: 60, passingScore: '62%', duration: '105 min' },
  'public-sector-solutions-consultant': { questions: 60, passingScore: '72%', duration: '105 min' },
  'nonprofit-cloud': { questions: 60, passingScore: '65%', duration: '105 min' },
  'nonprofit-success-pack-consultant': { questions: 60, passingScore: '67%', duration: '105 min' },
  'omnistudio-consultant': { questions: 60, passingScore: '67%', duration: '105 min' },
  'revenue-management-consultant': { questions: 60, passingScore: '63%', duration: '105 min' },
  'slack-consultant': { questions: 60, passingScore: '67%', duration: '90 min' },
  'email-specialist': { questions: 60, passingScore: '67%', duration: '90 min' },
  'pardot-specialist': { questions: 60, passingScore: '72%', duration: '90 min' },
  'strategy-designer': { questions: 60, passingScore: '70%', duration: '105 min' },
  'ai-associate': { questions: 40, passingScore: '65%', duration: '70 min' },
  'marketing-cloud-engagement-foundations': { questions: 40, passingScore: '65%', duration: '70 min' },
  'aiforce-foundations': { questions: 40, passingScore: '65%', duration: '70 min' },
  'mulesoft-integration-foundations': { questions: 40, passingScore: '70%', duration: '70 min' },
  'ux-designer': { questions: 60, passingScore: '65%', duration: '105 min' },
  'platform-foundations': { questions: 40, passingScore: '62%', duration: '70 min' },
  'sales-foundations': { questions: 40, passingScore: '70%', duration: '105 min' },
  'administrator-practice-test': { questions: 60, passingScore: '68%', duration: '105 min' },
  'email-specialist-practice-test': { questions: 60, passingScore: '67%', duration: '90 min' },
  // $150 AP
  'advanced-field-service-ap': { questions: 46, passingScore: '73%', duration: '75 min' },
  'b2b-commerce-admin-ap': { questions: 60, passingScore: '75%', duration: '90 min' },
  'b2b-commerce-developer-ap': { questions: 60, passingScore: '68%', duration: '75 min' },
  'communications-cloud-ap': { questions: 55, passingScore: '56%', duration: '90 min' },
  'consumer-goods-cloud-ap': { questions: 33, passingScore: '64%', duration: '60 min' },
  'consumer-goods-tpm-ap': { questions: 62, passingScore: '66%', duration: '75 min' },
  'contact-center-ap': { questions: 60, passingScore: '66%', duration: '75 min' },
  // Retired CPQ & Billing AP, official Summer '24 guide: 35 scored questions,
  // up to five unscored, 60 minutes, 74% passing score, US$150 fee.
  'cpq-billing-ap': { questions: 35, passingScore: '74%', duration: '60 min' },
  'energy-utilities-ap': { questions: 50, passingScore: '60%', duration: '75 min' },
  'financial-services-cloud-ap': { questions: 50, passingScore: '56%', duration: '75 min' },
  'health-cloud-ap': { questions: 60, passingScore: '63%', duration: '90 min' },
  'heroku-developer-ap': { questions: 60, passingScore: '68%', duration: '90 min' },
  'loyalty-management-ap': { questions: 50, passingScore: '69%', duration: '75 min' },
  'manufacturing-cloud-ap': { questions: 50, passingScore: '68%', duration: '75 min' },
  'marketing-cloud-advanced-cross-channel-ap': { questions: 40, passingScore: '67%', duration: '60 min' },
  'marketing-cloud-intelligence-ap': { questions: 40, passingScore: '60%', duration: '90 min' },
  'marketing-cloud-personalization-ap': { questions: 50, passingScore: '70%', duration: '75 min' },
  'media-cloud-ap': { questions: 60, passingScore: '66%', duration: '75 min' },
  'net-zero-cloud-ap': { questions: 55, passingScore: '61%', duration: '75 min' },
  'order-management-admin-ap': { questions: 60, passingScore: '67%', duration: '90 min' },
  'order-management-developer-ap': { questions: 60, passingScore: '70%', duration: '90 min' },
  'process-automation-ap': { questions: 60, passingScore: '68%', duration: '90 min' },
  'public-sector-solutions-ap': { questions: 50, passingScore: '70%', duration: '75 min' },
  // $400 Architects
  'data-architect': { questions: 60, passingScore: '58%', duration: '105 min' },
  'integration-architect': { questions: 60, passingScore: '67%', duration: '105 min' },
  'sharing-visibility-architect': { questions: 60, passingScore: '58%', duration: '120 min' },
  'identity-access-management-architect': { questions: 60, passingScore: '65%', duration: '120 min' },
  'dev-lifecycle-deployment-architect': { questions: 60, passingScore: '65%', duration: '105 min' },
  'b2b-solution-architect': { questions: 60, passingScore: '58%', duration: '120 min' },
  'b2c-commerce-architect': { questions: 60, passingScore: '65%', duration: '105 min' },
  'b2c-solution-architect': { questions: 60, passingScore: '63%', duration: '120 min' },
  'heroku-architect': { questions: 60, passingScore: '72%', duration: '105 min' },
  'mulesoft-platform-architect': { questions: 60, passingScore: '70%', duration: '120 min' },
  'mulesoft-integration-architect': { questions: 60, passingScore: '70%', duration: '120 min' },
  'tableau-architect': { questions: 54, passingScore: '63%', duration: '105 min' },
  // Tableau ($200 tier)
  'tableau-consultant': { questions: 60, passingScore: '63%', duration: '105 min' },
  'tableau-next-consultant': { questions: 60, passingScore: '65%', duration: '105 min' },
  'tableau-data-analyst': { questions: 60, passingScore: '65%', duration: '105 min' },
  'tableau-server-administrator': { questions: 50, passingScore: '64%', duration: '90 min' },
  // Tableau Foundations ($75 tier)
  'tableau-desktop-foundations': { questions: 40, passingScore: '48%', duration: '70 min' },
  // Consultant ($200 tier)
  'mulesoft-catalyst-consultant': { questions: 45, passingScore: '70%', duration: '90 min' },
  // CTA / Board
  'technical-architect': { questions: 'Board exam', passingScore: 'Board review', duration: 'Board' },
  'technical-architect-evaluation': { questions: 'Architecture scenario', passingScore: 'Evaluator decision', duration: '135 min' },
  'technical-architect-review-board': { questions: 'Architecture scenario', passingScore: 'Panel decision', duration: '265 min' },
  // Claude (Anthropic)
}

/** Returns exam logistics for the Exam logistics section; null if slug not in map (e.g. role page). */
export function getExamLogistics(slug: string): (ExamLogisticsDetail & { fee: string; retake: string }) | null {
  if (isUnavailableCredentialExam(slug) || hasUnverifiedClaudeExamDetails(slug)) return null
  const cost = getExamCost(slug)
  const retake = getRetakeCost(slug)
  const detail = SLUG_TO_EXAM_LOGISTICS[slug]
  if (!detail) return null
  return { ...detail, fee: cost, retake }
}

/**
 * The published exam facts for a credential whether or not the exam can still
 * be booked. Retiring pages show these as historical figures; getExamLogistics
 * stays null for them so nothing presents a closed exam as bookable.
 * Null for the Claude credentials, whose issuer publishes none.
 */
export function getPublishedExamFacts(slug: string): (ExamLogisticsDetail & { fee: string; retake: string }) | null {
  if (hasUnverifiedClaudeExamDetails(slug)) return null
  const detail = SLUG_TO_EXAM_LOGISTICS[slug]
  if (!detail) return null
  return { ...detail, fee: getExamCost(slug), retake: getRetakeCost(slug) }
}

/**
 * Mock-exam readiness target for a credential, as a whole percentage.
 *
 * Derived from the exam's own passing score so a reader never sees two
 * different targets for the same exam: ten points of headroom above the pass
 * mark, rounded up to the nearest five, floored at 75 and capped at 90.
 *
 * Every "aim for N%+ before booking" figure on the site should come from here
 * rather than being written into copy, which is how the site previously ended
 * up advertising 75%, 76%, 80% and 83% for Platform App Builder at once.
 *
 * Returns null when the issuer publishes no numeric passing score (the CTA
 * board exams, the unverified Claude credentials), in which case copy should
 * describe readiness without naming a number.
 */
export function getMockExamTarget(slug: string): number | null {
  const detail = SLUG_TO_EXAM_LOGISTICS[slug]
  const raw = detail?.passingScore?.match(/(\d{1,3})\s*%/)
  if (!raw) return null
  const pass = Number(raw[1])
  if (!Number.isFinite(pass) || pass <= 0 || pass > 100) return null
  return Math.min(90, Math.max(75, Math.ceil((pass + 10) / 5) * 5))
}

/** The same target as display text, e.g. "85%+". Null when there is no score to derive from. */
export function getMockExamTargetLabel(slug: string): string | null {
  const t = getMockExamTarget(slug)
  return t === null ? null : `${t}%+`
}

export const EXAM_PRICING_URL = 'https://help.salesforce.com/s/articleView?id=005298916&type=1&language=en_US'

export const SLUG_TO_EXAM_GUIDE_URL: Record<string, string> = {
  'public-sector-solutions-consultant': 'https://help.salesforce.com/s/articleView?id=005460902&language=en_US&type=1',
  'consumer-goods-tpm-ap': 'https://help.salesforce.com/s/articleView?id=005298798&language=en_US&type=1',
  administrator: 'https://help.salesforce.com/s/articleView?id=005298966&language=en_US&type=1',
  'advanced-administrator': 'https://help.salesforce.com/s/articleView?id=005298969&language=en_US&type=1',
  'app-builder': 'https://help.salesforce.com/s/articleView?id=005298964&language=en_US&type=1',
  'agentforce-specialist': 'https://help.salesforce.com/s/articleView?id=005298924&type=1&language=en_US',
  'business-analyst': 'https://help.salesforce.com/s/articleView?id=005298939&language=en_US&type=1',
  'cpq-administrator': 'https://help.salesforce.com/s/articleView?id=005298937&type=1&language=en_US',
  'developer-1': 'https://help.salesforce.com/s/articleView?id=005298965&language=en_US&type=1',
  'developer-2': 'https://help.salesforce.com/s/articleView?id=005298967&language=en_US&type=1',
  'javascript-developer-i': 'https://help.salesforce.com/s/articleView?id=005298945&language=en_US&type=1',
  'mulesoft-developer-i': 'https://help.salesforce.com/s/articleView?id=005298959&language=en_US&type=1',
  'mulesoft-developer-ii': 'https://help.salesforce.com/s/articleView?id=005298955&language=en_US&type=1',
  'omnistudio-developer': 'https://help.salesforce.com/s/articleView?id=005298971&language=en_US&type=1',
  'slack-developer': 'https://help.salesforce.com/s/articleView?id=005298987&type=1&language=en_US',
  'sales-cloud': 'https://help.salesforce.com/s/articleView?id=005298976&language=en_US&type=1',
  'service-cloud': 'https://help.salesforce.com/s/articleView?id=005298989&language=en_US&type=1',
  'data-360-consultant': 'https://help.salesforce.com/s/articleView?id=005298940&language=en_US&type=1',
  'education-cloud-consultant': 'https://help.salesforce.com/s/articleView?id=005298934&type=1&language=en_US',
  'field-service': 'https://help.salesforce.com/s/articleView?id=005298947&language=en_US&type=1',
  'pardot-consultant': 'https://help.salesforce.com/s/articleView?id=005298951&type=1&language=en_US',
  'nonprofit-success-pack-consultant': 'https://help.salesforce.com/s/articleView?id=005298973&language=en_US&type=1',
  'omnistudio-consultant': 'https://help.salesforce.com/s/articleView?id=005298970&language=en_US&type=1',
  'revenue-management-consultant': 'https://help.salesforce.com/s/articleView?id=005298978&language=en_US&type=1',
  'data-architect': 'https://help.salesforce.com/s/articleView?id=005298972&language=en_US&type=1',
  'integration-architect': 'https://help.salesforce.com/s/articleView?id=005298980&language=en_US&type=1',
  'sharing-visibility-architect': 'https://help.salesforce.com/s/articleView?id=005298977&language=en_US&type=1',
  'mulesoft-platform-architect': 'https://help.salesforce.com/s/articleView?id=005298956&language=en_US&type=1',
  'mulesoft-integration-architect': 'https://help.salesforce.com/s/articleView?id=005298957&language=en_US&type=1',
  'b2c-solution-architect': 'https://help.salesforce.com/s/articleView?id=005298942&language=en_US&type=1',
  'b2c-commerce-architect': 'https://help.salesforce.com/s/articleView?id=005298936&language=en_US&type=1',
  'platform-foundations': 'https://help.salesforce.com/s/articleView?id=005298979&language=en_US&type=1',
  'tableau-architect': 'https://help.salesforce.com/s/articleView?id=005298985&language=en_US&type=1',
  'tableau-consultant': 'https://help.salesforce.com/s/articleView?id=005298993&language=en_US&type=1',
  'tableau-data-analyst': 'https://help.salesforce.com/s/articleView?id=005298984&language=en_US&type=1',
  'tableau-desktop-foundations': 'https://help.salesforce.com/s/articleView?id=005298988&language=en_US&type=1',
  'ai-associate': 'https://help.salesforce.com/s/articleView?id=005298930&type=1&language=en_US',
  'tableau-next-consultant': 'https://help.salesforce.com/s/articleView?id=005387158&language=en_US&type=1',
  'tableau-server-administrator': 'https://help.salesforce.com/s/articleView?id=005298998&language=en_US&type=1',
  'marketing-cloud-next-consultant': 'https://help.salesforce.com/s/articleView?id=005387657&language=en_US&type=1',
  'mulesoft-integration-foundations': 'https://help.salesforce.com/s/articleView?id=005298961&language=en_US&type=1',
  'sales-foundations': 'https://help.salesforce.com/s/articleView?id=005298982&language=en_US&type=1',
  'health-cloud-ap': 'https://help.salesforce.com/s/articleView?id=005298821&language=en_US&type=1',
  'manufacturing-cloud-ap': 'https://help.salesforce.com/s/articleView?id=005298843&language=en_US&type=1',
  'advanced-field-service-ap': 'https://help.salesforce.com/s/articleView?id=005298764&language=en_US&type=1',
  'marketing-cloud-advanced-cross-channel-ap': 'https://help.salesforce.com/s/articleView?id=005298837&language=en_US&type=1',
  'marketing-cloud-intelligence-ap': 'https://help.salesforce.com/s/articleView?id=005298839&language=en_US&type=1',
  'net-zero-cloud-ap': 'https://help.salesforce.com/s/articleView?id=005298845&language=en_US&type=1',
  'order-management-admin-ap': 'https://help.salesforce.com/s/articleView?id=005298855&language=en_US&type=1',
  'order-management-developer-ap': 'https://help.salesforce.com/s/articleView?id=005298860&language=en_US&type=1',
  'process-automation-ap': 'https://help.salesforce.com/s/articleView?id=005298867&language=en_US&type=1',
  'agentforce-life-sciences-consultant': 'https://help.salesforce.com/s/articleView?id=005305357&language=en_US&type=1',
  'b2b-commerce-admin-ap': 'https://help.salesforce.com/s/articleView?id=005298778&language=en_US&type=1',
  'b2b-commerce-developer-ap': 'https://help.salesforce.com/s/articleView?id=005298777&language=en_US&type=1',
  'b2c-commerce-developer': 'https://help.salesforce.com/s/articleView?id=005298941&language=en_US&type=1',
  'communications-cloud-ap': 'https://help.salesforce.com/s/articleView?id=005298788&language=en_US&type=1',
  'consumer-goods-cloud-ap': 'https://help.salesforce.com/s/articleView?id=005298797&language=en_US&type=1',
  'crm-analytics-einstein-discovery-consultant': 'https://help.salesforce.com/s/articleView?id=005298935&language=en_US&type=1',
  'dev-lifecycle-deployment-architect': 'https://help.salesforce.com/s/articleView?id=005298968&language=en_US&type=1',
  'email-specialist': 'https://help.salesforce.com/s/articleView?id=005298950&language=en_US&type=1',
  'experience-cloud': 'https://help.salesforce.com/s/articleView?id=005298944&language=en_US&type=1',
  'financial-services-cloud-ap': 'https://help.salesforce.com/s/articleView?id=005298804&language=en_US&type=1',
  'heroku-architect': 'https://help.salesforce.com/s/articleView?id=005298948&language=en_US&type=1',
  'identity-access-management-architect': 'https://help.salesforce.com/s/articleView?id=005298975&language=en_US&type=1',
  'marketing-cloud-consultant': 'https://help.salesforce.com/s/articleView?id=005298946&language=en_US&type=1',
  'marketing-cloud-engagement-admin': 'https://help.salesforce.com/s/articleView?id=005298952&language=en_US&type=1',
  'marketing-cloud-engagement-developer': 'https://help.salesforce.com/s/articleView?id=005298954&language=en_US&type=1',
  'marketing-cloud-engagement-foundations': 'https://help.salesforce.com/s/articleView?id=005298962&language=en_US&type=1',
  'aiforce-foundations': 'https://help.salesforce.com/s/articleView?id=005465418&language=en_US&type=1',
  'nonprofit-cloud': 'https://help.salesforce.com/s/articleView?id=005298958&language=en_US&type=1',
  'pardot-specialist': 'https://help.salesforce.com/s/articleView?id=005298953&language=en_US&type=1',
  'slack-administrator': 'https://help.salesforce.com/s/articleView?id=005298990&language=en_US&type=1',
  'slack-consultant': 'https://help.salesforce.com/s/articleView?id=005298991&language=en_US&type=1',
  'strategy-designer': 'https://help.salesforce.com/s/articleView?id=005298981&language=en_US&type=1',
  'technical-architect': 'https://help.salesforce.com/s/articleView?id=005299002&language=en_US&type=1',
  'technical-architect-evaluation': 'https://help.salesforce.com/s/articleView?id=005299002&language=en_US&type=1',
  'technical-architect-review-board': 'https://help.salesforce.com/s/articleView?id=005298996&language=en_US&type=1',
  'ux-designer': 'https://help.salesforce.com/s/articleView?id=005298974&language=en_US&type=1',
}

/** Occupation role-proxy data for Occupation schema. Maps cert slug to parent role job title and mid-level salary range. */
export const SLUG_TO_OCCUPATION_DATA: Record<string, { jobTitle: string; medianSalary: number; salaryRange: { minSalary: number; maxSalary: number } }> = {
  administrator: { jobTitle: 'Salesforce Administrator', medianSalary: 90000, salaryRange: { minSalary: 80000, maxSalary: 100000 } },
  'advanced-administrator': { jobTitle: 'Senior Salesforce Administrator', medianSalary: 112500, salaryRange: { minSalary: 100000, maxSalary: 125000 } },
  'app-builder': { jobTitle: 'Salesforce App Builder', medianSalary: 100000, salaryRange: { minSalary: 85000, maxSalary: 120000 } },
  'developer-1': { jobTitle: 'Salesforce Platform Developer', medianSalary: 117500, salaryRange: { minSalary: 105000, maxSalary: 130000 } },
  'developer-2': { jobTitle: 'Senior Salesforce Developer', medianSalary: 137500, salaryRange: { minSalary: 125000, maxSalary: 150000 } },
  'sales-cloud': { jobTitle: 'Sales Cloud Consultant', medianSalary: 122500, salaryRange: { minSalary: 110000, maxSalary: 135000 } },
  'service-cloud': { jobTitle: 'Service Cloud Consultant', medianSalary: 122500, salaryRange: { minSalary: 110000, maxSalary: 135000 } },
  'marketing-cloud-consultant': { jobTitle: 'Marketing Cloud Consultant', medianSalary: 130000, salaryRange: { minSalary: 115000, maxSalary: 145000 } },
  'data-360-consultant': { jobTitle: 'Data 360 Consultant', medianSalary: 125000, salaryRange: { minSalary: 110000, maxSalary: 140000 } },
  'application-architect': { jobTitle: 'Salesforce Application Architect', medianSalary: 162500, salaryRange: { minSalary: 150000, maxSalary: 175000 } },
  'system-architect': { jobTitle: 'Salesforce System Architect', medianSalary: 162500, salaryRange: { minSalary: 150000, maxSalary: 175000 } },
  'integration-architect': { jobTitle: 'Salesforce Integration Architect', medianSalary: 162500, salaryRange: { minSalary: 150000, maxSalary: 175000 } },
  'data-architect': { jobTitle: 'Salesforce Data Architect', medianSalary: 162500, salaryRange: { minSalary: 150000, maxSalary: 175000 } },
  'technical-architect': { jobTitle: 'Certified Technical Architect', medianSalary: 215000, salaryRange: { minSalary: 180000, maxSalary: 250000 } },
  // Claude (Anthropic)
}

/** Get occupation role-proxy data for a cert slug; returns undefined if not available. */
export function getOccupationData(slug: string) {
  return SLUG_TO_OCCUPATION_DATA[slug]
}

function clampTitle(raw: string, max = 60): string {
  const normalized = raw.replace(/\s+/g, ' ').trim()
  if (normalized.length <= max) return normalized
  const candidate = normalized.slice(0, max + 1)
  const splitAt = candidate.lastIndexOf(' ')
  const cut = splitAt > 40 ? candidate.slice(0, splitAt) : normalized.slice(0, max - 3)
  return `${cut.trim()}...`
}

function compressTitleWords(raw: string): string {
  return raw
    .replace(/^Salesforce\s+/i, '')
    .replace(/\bCertified\b/gi, '')
    .replace(/\bCertification\b/gi, '')
    .replace(/\bAdministrator\b/gi, 'Admin')
    .replace(/\bDeveloper\b/gi, 'Dev')
    .replace(/\bArchitect\b/gi, 'Arch')
    .replace(/\bConsultant\b/gi, 'Consult')
    .replace(/\bSpecialist\b/gi, 'Spec')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function buildWinterTitle(base: string): string {
  const candidates = [
    `${base}: Free Practice Exam (${TITLE_YEAR})`,
    `${base}: Free Practice (${TITLE_YEAR})`,
    `${base} (${TITLE_YEAR})`,
    `${compressTitleWords(base)}: Free Practice (${TITLE_YEAR})`,
    `${compressTitleWords(base)} (${TITLE_YEAR})`,
  ]
  for (const candidate of candidates) {
    if (candidate.length <= 60) return candidate
  }
  return clampTitle(candidates[candidates.length - 1], 60)
}

/** Intent-driven title: concise and non-truncated in SERP. */
function getLegacyCertMetaTitle(slug: string): string {
  if (slug === 'education-cloud-consultant') return 'Education Cloud Consultant: Exam Closed'
  // Gemini-inspired CTR overrides for highest opportunity pages.
  const ctrTitleOverrides: Record<string, string> = {
    'app-builder': `DEV-402 Platform App Builder: Free Practice (${TITLE_YEAR})`,
    administrator: `ADM-201 Salesforce Admin Practice Exam ${RELEASE_YEAR}`,
    'advanced-administrator': `ADM-211 Advanced Admin Practice Exam ${RELEASE_YEAR}`,
    'email-specialist': `Free SFMC Email Specialist Practice Exam ${RELEASE_YEAR}`,
    'mulesoft-hyperautomation-developer': `Free MuleSoft Hyperautomation Practice Exam ${RELEASE_YEAR}`,
    'sharing-visibility-architect': `Free Sharing & Visibility Arch Practice Exam ${RELEASE_YEAR}`,
    'identity-access-management-architect': `Free Identity & Access Arch Practice Exam ${RELEASE_YEAR}`,
    'marketing-cloud-consultant': `Marketing Cloud Consultant: Free Practice (${TITLE_YEAR})`,
    'business-analyst': `Business Analyst Certification: Free Practice (${TITLE_YEAR})`,
    'sales-cloud': `Free Sales Cloud (CRT-251) Practice Exam ${RELEASE_YEAR}`,
    'developer-2': `Free Platform Developer II (PD2) Practice Exam ${RELEASE_YEAR}`,
    'cpq-administrator': `CPQ Admin Certification Study Guide & Practice`,
    'pardot-consultant': `Pardot Consultant (CRT-302) Study Guide & Practice`,
    'pardot-specialist': `Free Pardot Specialist Certification Practice ${RELEASE_YEAR}`,
    'experience-cloud': `Free Experience Cloud (CRT-271) Practice Exam ${RELEASE_YEAR}`,
    'mulesoft-integration-foundations': `Free MuleSoft Foundations Practice Exam ${RELEASE_YEAR}`,
    'developer-1': `PD1 Platform Developer I Practice Exam ${RELEASE_YEAR}`,
    'slack-developer': `Free Slack Developer Practice Exam ${RELEASE_YEAR}`,
    'tableau-data-analyst': `Free Tableau Data Analyst Practice Exam ${RELEASE_YEAR}`,
    'technical-architect-review-board': `Free CTA Review Board Practice Exam ${RELEASE_YEAR}`,
    'technical-architect': `Free Technical Architect (CTA) Practice Exam ${RELEASE_YEAR}`,
    'system-architect': `Salesforce System Architect: Free Practice (${TITLE_YEAR})`,
    'application-architect': `Free Application Architect Practice Exam ${RELEASE_YEAR}`,
    'integration-architect': `Integration Architect Cert: Free Practice (${TITLE_YEAR})`,
    'data-architect': `Free Data Architect (Plat-Arch-201) Practice Exam ${RELEASE_YEAR}`,
    // Extended coverage: All remaining certs for complete CTR optimization
    'administrator-practice-test': `Free ADM-201 Mock Practice Exam ${RELEASE_YEAR}`,
    'advanced-field-service-ap': `Free Advanced Field Service AP Practice Exam ${RELEASE_YEAR}`,
    'agentforce-specialist': `Free Agentforce Specialist Practice Exam ${RELEASE_YEAR}`,
    'ai-associate': `Salesforce AI Associate Certification Guide ${RELEASE_YEAR}`,
    'b2b-commerce-admin-ap': `Free B2B Commerce Admin AP Practice Exam ${RELEASE_YEAR}`,
    'b2b-commerce-developer-ap': `Free B2B Commerce Dev AP Practice Exam ${RELEASE_YEAR}`,
    'b2b-solution-architect': `B2B Solution Architect Study Guide & Practice Exam`,
    'b2c-commerce-architect': `B2C Commerce Architect Study Guide & Practice Exam`,
    'b2c-commerce-developer': `Free B2C Commerce Dev (CRT-500) Practice Exam ${RELEASE_YEAR}`,
    'b2c-solution-architect': `Free B2C Solution Architect Practice Exam ${RELEASE_YEAR}`,
    'communications-cloud-ap': `Free Agentforce Communications AP Practice Exam ${RELEASE_YEAR}`,
    'consumer-goods-cloud-ap': `Free Agentforce Consumer Goods AP Practice Exam ${RELEASE_YEAR}`,
    'consumer-goods-tpm-ap': `Free Consumer Goods TPM AP Practice Exam ${RELEASE_YEAR}`,
    'contact-center-ap': `Free Contact Center AP Practice Exam ${RELEASE_YEAR}`,
    'cpq-billing-ap': `Free CPQ & Billing AP Practice Exam ${RELEASE_YEAR}`,
    'crm-analytics-einstein-discovery-consultant': `Free CRM Analytics Practice Exam ${RELEASE_YEAR}`,
    'data-360-consultant': `Free Data 360 Consultant Practice Exam ${RELEASE_YEAR}`,
    'dev-lifecycle-deployment-architect': `Free Dev Lifecycle Arch Practice Exam ${RELEASE_YEAR}`,
    'education-cloud-consultant': `Free Education Cloud Consult Practice Exam ${RELEASE_YEAR}`,
    'email-specialist-practice-test': `Free Email Specialist Mock Practice Exam ${RELEASE_YEAR}`,
    'energy-utilities-ap': `Free Energy & Utilities AP Practice Exam ${RELEASE_YEAR}`,
    'field-service': `Free Field Service Consultant Practice Exam ${RELEASE_YEAR}`,
    'financial-services-cloud-ap': `Free Agentforce Financial Services AP Practice Exam ${RELEASE_YEAR}`,
    'health-cloud-ap': `Free Agentforce Health AP Practice Exam ${RELEASE_YEAR}`,
    'heroku-architect': `Free Heroku Architect Practice Exam ${RELEASE_YEAR}`,
    'heroku-developer-ap': `Free Heroku Developer AP Practice Exam ${RELEASE_YEAR}`,
    'industries-cpq-developer': `Free Industries CPQ Developer Practice Exam ${RELEASE_YEAR}`,
    'javascript-developer-i': `Free JavaScript Dev I (CRT-600) Practice Exam ${RELEASE_YEAR}`,
    'lightning-web-components-specialist': `Free LWC Specialist Practice Exam ${RELEASE_YEAR}`,
    'loyalty-management-ap': `Free Loyalty Management AP Practice Exam ${RELEASE_YEAR}`,
    'manufacturing-cloud-ap': `Free Agentforce Manufacturing AP Practice Exam ${RELEASE_YEAR}`,
    'marketing-cloud-advanced-cross-channel-ap': `Free MC Cross Channel AP Practice Exam ${RELEASE_YEAR}`,
    'marketing-cloud-engagement-admin': `Free MC Engagement Admin Practice Exam ${RELEASE_YEAR}`,
    'marketing-cloud-engagement-developer': `Free MC Engagement Dev Practice Exam ${RELEASE_YEAR}`,
    'marketing-cloud-engagement-foundations': `Free MC Foundations Practice Exam ${RELEASE_YEAR}`,
    'marketing-cloud-intelligence-ap': `Free MC Intelligence AP Practice Exam ${RELEASE_YEAR}`,
    'marketing-cloud-personalization-ap': `Free MC Personalization AP Practice Exam ${RELEASE_YEAR}`,
    'media-cloud-ap': `Free Media Cloud AP Practice Exam ${RELEASE_YEAR}`,
    'mulesoft-catalyst-consultant': `Free MuleSoft Catalyst Consult Practice Exam ${RELEASE_YEAR}`,
    'mulesoft-developer-i': `Free MuleSoft Developer I Practice Exam ${RELEASE_YEAR}`,
    'mulesoft-developer-ii': `Free MuleSoft Developer II Practice Exam ${RELEASE_YEAR}`,
    'mulesoft-integration-architect': `Free MuleSoft Integration Arch Practice Exam ${RELEASE_YEAR}`,
    'mulesoft-platform-architect': `Free MuleSoft Platform Arch Practice Exam ${RELEASE_YEAR}`,
    'net-zero-cloud-ap': `Free Net Zero Cloud AP Practice Exam ${RELEASE_YEAR}`,
    'nonprofit-cloud': `Free Nonprofit Cloud Consult Practice Exam ${RELEASE_YEAR}`,
    'nonprofit-success-pack-consultant': `NPSP Consultant Study Guide & Practice Exam ${RELEASE_YEAR}`,
    'omnistudio-consultant': `Free OmniStudio Consultant Practice Exam ${RELEASE_YEAR}`,
    'omnistudio-developer': `Free OmniStudio Developer Practice Exam ${RELEASE_YEAR}`,
    'order-management-admin-ap': `Free Order Mgmt Admin AP Practice Exam ${RELEASE_YEAR}`,
    'order-management-developer-ap': `Free Order Mgmt Dev AP Practice Exam ${RELEASE_YEAR}`,
    'platform-foundations': `Free Platform Foundations Practice Exam ${RELEASE_YEAR}`,
    'process-automation-ap': `Free Process Automation AP Practice Exam ${RELEASE_YEAR}`,
    'public-sector-solutions-ap': `Free Public Sector AP Practice Exam ${RELEASE_YEAR}`,
    'revenue-management-consultant': `Free Revenue Cloud Consult Practice Exam ${RELEASE_YEAR}`,
    'sales-foundations': `Free Sales Foundations Practice Exam ${RELEASE_YEAR}`,
    'service-cloud': `Free Service Cloud (CRT-261) Practice Exam ${RELEASE_YEAR}`,
    'slack-administrator': `Free Slack Administrator Practice Exam ${RELEASE_YEAR}`,
    'slack-consultant': `Free Slack Consultant Practice Exam ${RELEASE_YEAR}`,
    'strategy-designer': `Free Strategy Designer Practice Exam ${RELEASE_YEAR}`,
    'tableau-architect': `Free Tableau Architect Practice Exam ${RELEASE_YEAR}`,
    'tableau-consultant': `Free Tableau Consultant Practice Exam ${RELEASE_YEAR}`,
    'tableau-desktop-foundations': `Free Tableau Desktop Found. Practice Exam ${RELEASE_YEAR}`,
    'tableau-server-administrator': `Free Tableau Server Admin Practice Exam ${RELEASE_YEAR}`,
    'technical-architect-evaluation': `Free CTA Evaluation Practice Exam ${RELEASE_YEAR}`,
    'ux-designer': `Free UX Designer Practice Exam ${RELEASE_YEAR}`,
    // Claude (Anthropic) certifications
    'claude-certified-associate': `Claude Associate Foundations Study Topics`,
    'claude-certified-developer': `Claude Developer Foundations Study Topics`,
    'claude-certified-architect-foundations': `Claude Architect Foundations Study Topics`,
    'claude-certified-architect-professional': `Claude Architect Professional Study Topics`,
  }
  const ctrTitle = ctrTitleOverrides[slug]
  if (ctrTitle) return ctrTitle
  // Explicit short title for historical high-volume page.
  if (slug === 'developer-1') return `Salesforce PD1 Practice Exam (${TITLE_YEAR})`
  /** Short SERP titles for top certs. */
  const shortTitles: Record<string, string> = {
    // Administrator track (base certs – people start here; "Salesforce" first for broader queries)
    administrator: 'Salesforce Platform Administrator (ADM-201)',
    'advanced-administrator': 'Salesforce Certified Platform Administrator II (ADM-211)',
    'app-builder': 'Salesforce Platform App Builder (DEV-402)',
    'agentforce-specialist': 'Salesforce Certified Agentforce Specialist',
    'business-analyst': 'Salesforce Business Analyst',
    'cpq-administrator': 'Salesforce Certified CPQ Administrator',
    'marketing-cloud-engagement-admin': 'Salesforce Certified Marketing Cloud Engagement Administrator',
    'slack-administrator': 'Salesforce Certified Slack Administrator',
    'administrator-practice-test': 'ADM-201 Practice Test',
    // Developer track ("Salesforce" first for broader queries)
    'developer-1': 'Salesforce Platform Developer I (PD1)',
    'developer-2': 'Salesforce Certified Platform Developer II (PD2)',
    'javascript-developer-i': 'Salesforce Certified JavaScript Developer',
    'b2c-commerce-developer': 'Salesforce Certified B2C Commerce Developer',
    'industries-cpq-developer': 'Salesforce Certified Industries CPQ Developer',
    'marketing-cloud-engagement-developer': 'Salesforce Certified Marketing Cloud Engagement Developer',
    'mulesoft-developer-i': 'Salesforce Certified MuleSoft Developer',
    'mulesoft-developer-ii': 'Salesforce Certified MuleSoft Developer II',
    'mulesoft-hyperautomation-developer': 'Salesforce Certified MuleSoft Hyperautomation Developer',
    'omnistudio-developer': 'Salesforce Certified OmniStudio Developer',
    'slack-developer': 'Salesforce Certified Slack Developer',
    // Consultant track ("Salesforce" first for broader queries)
    'sales-cloud': 'Salesforce Sales Cloud Consultant',
    'service-cloud': 'Salesforce Certified Agentforce Service Consultant',
    'data-360-consultant': 'Salesforce Certified Data 360 Consultant',
    'crm-analytics-einstein-discovery-consultant': 'Salesforce Certified CRM Analytics and Einstein Discovery',
    'education-cloud-consultant': 'Salesforce Certified Education Cloud Consultant',
    'experience-cloud': 'Salesforce Certified Experience Cloud Consultant',
    'field-service': 'Salesforce Certified Agentforce Field Service and Operations Consultant',
    'pardot-consultant': 'Salesforce Certified Marketing Cloud Account Engagement Consultant',
    'marketing-cloud-consultant': 'Salesforce Certified Marketing Cloud Engagement Consultant',
    'nonprofit-cloud': 'Salesforce Certified Agentforce Nonprofit Consultant',
    'nonprofit-success-pack-consultant': 'Salesforce Certified Nonprofit Success Pack (NPSP)',
    'omnistudio-consultant': 'Salesforce Certified OmniStudio Consultant',
    'revenue-management-consultant': 'Salesforce Certified Revenue Management Consultant',
    'slack-consultant': 'Salesforce Certified Slack Consultant',
    // Associate
    'platform-foundations': 'Salesforce Certified Platform Foundations',
    'ai-associate': 'Salesforce Certified AI Associate',
    'marketing-cloud-engagement-foundations': 'Salesforce Certified Marketing Cloud Engagement Foundations',
    'aiforce-foundations': 'Salesforce Certified AIforce Foundations',
    'mulesoft-integration-foundations': 'Salesforce Certified MuleSoft Integration Foundations',
    // Marketing
    'email-specialist': 'Salesforce Marketing Cloud Email Specialist',
    'pardot-specialist': 'Salesforce Certified Marketing Cloud Account Engagement Specialist',
    'email-specialist-practice-test': 'Email Specialist Practice Test',
    // Architect ("Salesforce" first for broader queries)
    'application-architect': 'Salesforce Certified Application Architect',
    'data-architect': 'Salesforce Data Architect',
    'integration-architect': 'Salesforce Certified Platform Integration Architect',
    'sharing-visibility-architect': 'Salesforce Certified Sharing & Visibility Architect',
    'system-architect': 'Salesforce Certified System Architect',
    'identity-access-management-architect': 'Salesforce Certified Identity & Access Mgmt Architect',
    'dev-lifecycle-deployment-architect': 'Salesforce Certified Dev Lifecycle & Deployment Architect',
    'technical-architect': 'Salesforce Certified Technical Architect (CTA)',
    'technical-architect-evaluation': 'CTA Architect Evaluation',
    'technical-architect-review-board': 'CTA Review Board',
    'b2b-solution-architect': 'Salesforce Certified B2B Solution Architect',
    'b2c-commerce-architect': 'Salesforce Certified B2C Commerce Architect',
    'b2c-solution-architect': 'Salesforce Certified B2C Solution Architect',
    'heroku-architect': 'Salesforce Certified Heroku Architect',
    'mulesoft-catalyst-consultant': 'Salesforce Certified MuleSoft Catalyst Consultant',
    'mulesoft-platform-architect': 'Salesforce Certified MuleSoft Platform Architect',
    'mulesoft-integration-architect': 'Salesforce Certified MuleSoft Integration Architect',
    // Accredited Professional ("Salesforce" context in ecosystem)
    'advanced-field-service-ap': 'Salesforce Certified Advanced Field Service AP',
    'b2b-commerce-admin-ap': 'Salesforce B2B Commerce Administrator AP',
    'b2b-commerce-developer-ap': 'Salesforce Certified B2B Commerce Developer AP',
    'communications-cloud-ap': 'Salesforce Agentforce Communications AP',
    'consumer-goods-cloud-ap': 'Salesforce Agentforce Consumer Goods AP',
    'consumer-goods-tpm-ap': 'Salesforce Certified Consumer Goods TPM AP',
    'contact-center-ap': 'Salesforce Certified Contact Center AP',
    'cpq-billing-ap': 'Salesforce Certified CPQ and Billing AP',
    'energy-utilities-ap': 'Salesforce Certified Energy & Utilities AP',
    'financial-services-cloud-ap': 'Salesforce Agentforce Financial Services AP',
    'health-cloud-ap': 'Salesforce Agentforce Health AP',
    'heroku-developer-ap': 'Salesforce Certified Heroku Developer AP',
    'loyalty-management-ap': 'Salesforce Certified Loyalty Management AP',
    'manufacturing-cloud-ap': 'Salesforce Agentforce Manufacturing AP',
    'marketing-cloud-advanced-cross-channel-ap': 'Salesforce Certified Marketing Cloud Advanced Cross Channel AP',
    'marketing-cloud-intelligence-ap': 'Salesforce Certified Marketing Cloud Intelligence AP',
    'marketing-cloud-personalization-ap': 'Salesforce Certified Marketing Cloud Personalization AP',
    'media-cloud-ap': 'Salesforce Certified Media Cloud AP',
    'net-zero-cloud-ap': 'Salesforce Certified Net Zero Cloud AP',
    'order-management-admin-ap': 'Salesforce Certified Order Management Admin AP',
    'order-management-developer-ap': 'Salesforce Certified Order Management Developer AP',
    'process-automation-ap': 'Salesforce Certified Process Automation AP',
    'public-sector-solutions-ap': 'Salesforce Agentforce 360 Public Sector AP',
    // Sales
    'sales-foundations': 'Salesforce Certified Agentforce Sales Foundations',
    // Designer
    'strategy-designer': 'Salesforce Certified Platform Strategy Designer',
    'ux-designer': 'Salesforce Certified UX Designer',
    // Tableau (Salesforce ecosystem)
    'tableau-architect': 'Salesforce Certified Tableau Architect',
    'tableau-consultant': 'Salesforce Certified Tableau Consultant',
    'tableau-data-analyst': 'Salesforce Certified Tableau Data Analyst',
    'tableau-desktop-foundations': 'Salesforce Certified Tableau Desktop Foundations',
    'tableau-server-administrator': 'Salesforce Certified Tableau Server Administrator',
    // Claude (Anthropic) certifications
    'claude-certified-associate': 'Claude Associate Foundations',
    'claude-certified-developer': 'Claude Developer Foundations',
    'claude-certified-architect-foundations': 'Claude Certified Architect Foundations',
    'claude-certified-architect-professional': 'Claude Certified Architect Professional',
  }
  const short = shortTitles[slug]
  if (short) {
    // Normalize very long official naming inside title tags.
    const compactShort = short
      .replace(/^Salesforce Certified\s+/i, 'Salesforce ')
      .replace(/\(Account Engagement\)\s*/gi, '')
    return buildWinterTitle(compactShort)
  }
  if (slugToTitle[slug]) return buildWinterTitle(slugToDisplayName(slug))
  const primaryName = getCertPrimaryName(slug, slugToDisplayName(slug))
  const examCode = SLUG_TO_EXAM_CODE[slug]
  const baseName = primaryName.replace(/\s*\([^)]+\)\s*$/, '').trim() || primaryName
  const hasCodeInName = examCode && primaryName.includes(examCode)
  const displayName = examCode && !hasCodeInName ? `${baseName} (${examCode})` : primaryName
  return buildWinterTitle(displayName)
}

function getReadablePracticeTitleLabel(legacyTitle: string): string {
  const practiceExamAt = legacyTitle.lastIndexOf('Practice Exam')
  const practiceAt = legacyTitle.lastIndexOf('Practice')
  const markerAt = practiceExamAt >= 0 ? practiceExamAt : practiceAt
  const withoutCalendarSuffix = legacyTitle.replace(/\s*(?:\[|\()?20\d{2}(?:\]|\))?\s*$/, '')
  const beforePractice = markerAt >= 0 ? legacyTitle.slice(0, markerAt) : withoutCalendarSuffix
  const label = beforePractice
    .replace(/^\s*Free\s+/i, '')
    .replace(/\s*:\s*Free\s*$/i, '')
    .replace(/\s*:\s*$/i, '')
    .replace(/\s*\(\s*$/i, '')
    .trim()
  return label || legacyTitle.replace(/^\s*Free\s+/i, '').trim()
}

function compactPracticeTitleLabel(label: string): string {
  return compressTitleWords(label
    .replace(/^Salesforce Certified\s+/i, 'Salesforce ')
    .replace(/Agentforce Field Service and Operations/gi, 'Field Service & Operations')
    .replace(/Marketing Cloud Account Engagement/gi, 'Account Engagement')
    .replace(/Marketing Cloud Advanced Cross Channel/gi, 'MC Advanced Cross Channel')
    .replace(/Marketing Cloud Engagement/gi, 'MC Engagement')
    .replace(/Marketing Cloud Intelligence/gi, 'MC Intelligence')
    .replace(/Marketing Cloud Personalization/gi, 'MC Personalization')
    .replace(/\s+and\s+/gi, ' & '))
}

/**
 * Credentials that are not branded "Salesforce". Tableau and Slack run their
 * own certification programmes, and the Claude pages are Anthropic's, so the
 * qualifier would be wrong on any of them.
 */
function acceptsSalesforceQualifier(label: string): boolean {
  return !/^(?:Salesforce|Tableau|Slack|Claude)\b/i.test(label)
}

/**
 * Several labels were abbreviated to fit the old, tighter titles. "MC
 * Foundations" is not what anyone searches for. Expand the unambiguous ones
 * when the result still fits; Dev and Admin are left alone because they stand
 * for different words on different credentials.
 */
function expandTitleAbbreviations(label: string): string {
  return label
    .replace(/\bMC\b/g, 'Marketing Cloud')
    .replace(/\bMgmt\b/g, 'Management')
    .replace(/\bArch\b/g, 'Architect')
    .replace(/\bConsult\b/g, 'Consultant')
    .replace(/\bSpec\b/g, 'Specialist')
    .replace(/\bFound\./g, 'Foundations')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

/**
 * The 50 credentials whose standalone /<name>-study-guide page was merged into
 * this hub in November 2026. Their titles must carry "Study Guide" as well as
 * the practice-exam intent: we 301'd a page titled "X Study Guide" into this
 * one, and a title that only says "Practice Exam" drops that intent.
 */
export const SLUGS_WITH_MERGED_STUDY_GUIDE = new Set<string>([
  'advanced-administrator',
  'agentforce-specialist',
  'ai-associate',
  'app-builder',
  'application-architect',
  'b2b-solution-architect',
  'b2c-commerce-architect',
  'b2c-commerce-developer',
  'b2c-solution-architect',
  'business-analyst',
  'cpq-administrator',
  'crm-analytics-einstein-discovery-consultant',
  'data-360-consultant',
  'data-architect',
  'dev-lifecycle-deployment-architect',
  'developer-1',
  'developer-2',
  'education-cloud-consultant',
  'email-specialist',
  'experience-cloud',
  'field-service',
  'identity-access-management-architect',
  'integration-architect',
  'javascript-developer-i',
  'marketing-cloud-consultant',
  'marketing-cloud-engagement-admin',
  'marketing-cloud-engagement-developer',
  'marketing-cloud-engagement-foundations',
  'mulesoft-developer-i',
  'mulesoft-developer-ii',
  'mulesoft-integration-architect',
  'mulesoft-integration-foundations',
  'mulesoft-platform-architect',
  'nonprofit-cloud',
  'nonprofit-success-pack-consultant',
  'omnistudio-consultant',
  'omnistudio-developer',
  'pardot-consultant',
  'pardot-specialist',
  'platform-foundations',
  'revenue-management-consultant',
  'sales-cloud',
  'service-cloud',
  'sharing-visibility-architect',
  'slack-administrator',
  'strategy-designer',
  'system-architect',
  'tableau-data-analyst',
  'technical-architect',
  'ux-designer'
])

function makePracticeExamTitle(label: string, code?: string, dualIntent = false): string {
  const prefix = code ? `${code} ` : ''
  const expanded = expandTitleAbbreviations(label)
  const variants = [...new Set([expanded, label, compactPracticeTitleLabel(label)])]
  const names =
    !code && acceptsSalesforceQualifier(label)
      ? [...variants.map((name) => `Salesforce ${name}`), ...variants]
      : variants
  const unique = [...new Set(names)]

  if (dualIntent) {
    // Richest form that still fits the project's 50-60 character budget, so a
    // page that absorbed a study guide says so without being truncated in the
    // SERP. Ordered longest to shortest; the first that fits wins.
    const dual = unique.flatMap((name) => [
      `${prefix}${name} Study Guide & Practice Exam ${TITLE_YEAR}`,
      `${prefix}${name}: Study Guide & Practice Exam`,
      `${prefix}${name} Study Guide & Practice Exam`,
      `${prefix}${name} Study Guide & Practice Test`,
      `${prefix}${name} Study Guide & Free Practice`,
      `${prefix}${name}: Study Guide & Practice`,
      `${prefix}${name} Study Guide & Practice`,
      `${prefix}${name} Study Guide & Mock Exam`,
      `${prefix}${name} Study Guide ${TITLE_YEAR}`,
      `${prefix}${name}: Study Guide ${TITLE_YEAR}`,
      `${prefix}${name} Certification Study Guide`,
    ])
    const dualTitle = dual.find((c) => c.length >= 50 && c.length <= 60)
    if (dualTitle) return dualTitle
  }

  const candidates = unique.flatMap((name) => [
    `${prefix}${name} Practice Exam ${TITLE_YEAR}`,
    `${prefix}${name}: Free Practice Exam ${TITLE_YEAR}`,
    `${prefix}${name} Certification Practice Exam ${TITLE_YEAR}`,
    `${prefix}${name} Certification: Free Practice Exam ${TITLE_YEAR}`,
    `${prefix}${name}: Free Sample Practice Exam ${TITLE_YEAR}`,
  ])
  const title = candidates.find((candidate) => candidate.length >= 50 && candidate.length <= 60)
  if (title) return title

  throw new Error(`No complete practice exam title fits ${label}`)
}

/** The two noindex practice-test aliases keep their distinct, readable titles. */
const PRACTICE_TEST_TITLE_SLUGS = new Set([
  'administrator-practice-test',
  'email-specialist-practice-test',
])

/** Shared title policy for current credentials; status exceptions retain their existing titles. */
function getCertMetaTitle(slug: string): string {
  // Every certification title is composed from the credential's own naming so
  // that all 95 answer the same query forms: the full official credential name
  // (carrying "Certified" or "Accredited" where the issuer uses it), the name
  // without that prefix, the active and legacy exam codes, and the "questions"
  // intent. The titles used to come from a hand-written `title` per credential,
  // none of which said "questions" -- the highest-volume modifier on these
  // queries -- and several of which named a different form of the credential
  // than the page body did.
  const cluster = getCertKeywordCluster(slug)
  if (cluster && !PRACTICE_TEST_TITLE_SLUGS.has(slug)) {
    return buildCertTitle({
      fullTitle: cluster.fullTitle,
      shortTitle: cluster.shortTitle,
      codes: cluster.examCodes,
      titleName: getCertAlias(slug)?.titleName,
    })
  }
  const registryTitle = getCertAlias(slug)?.title
  if (registryTitle) return registryTitle
  const legacyTitle = getLegacyCertMetaTitle(slug)
  // Include both the current and legacy exam codes in the Administrator search title.
  if (slug === 'administrator') return 'Salesforce Platform Administrator (ADM-201) Practice & Guide'
  if (slug === 'agentforce-specialist') return 'Salesforce Agentforce Specialist (AI-201) Practice & Guide'
  if (slug === 'platform-foundations') return 'Salesforce Platform Foundations (Plat-101) Practice & Guide'
  if (slug === 'app-builder') return 'Salesforce Platform App Builder (DEV-402) Practice & Guide'
  const bespokeTitles: Record<string, string> = {
    'sales-cloud': 'Agentforce Sales Consultant (Sales-Con-201 / CRT-251) Guide',
    'service-cloud': 'Agentforce Service Consultant (Service-Con-201) Exam Guide',
    'crm-analytics-einstein-discovery-consultant': 'CRM Analytics & Einstein Discovery Consultant Practice Guide',
    'data-360-consultant': 'Data 360 Consultant (Data-Con-101 / Data Cloud) Exam Guide',
    'field-service': 'Agentforce Field Service Consultant (FS-Con-101) Exam Guide',
    'experience-cloud': 'Salesforce Experience Cloud Consultant (CRT-271) Exam Guide',
    'agentforce-life-sciences-consultant': 'Agentforce Life Sciences Consultant (Als-Con-201) Exam Guide',
    'slack-administrator': 'Salesforce Slack Administrator (Slack-Admn-201) Exam Guide',
    'slack-consultant': 'Salesforce Slack Consultant Exam Guide & Practice Questions'
  }
  if (bespokeTitles[slug]) return bespokeTitles[slug]
  if (isRetiredCredential(slug)) return 'Salesforce AI Associate Historical Exam Guide & Study Notes'
  if (slug === 'education-cloud-consultant') return 'Education Cloud: Closed Exam & Archived Study Guide'
  if (isUnavailableCredentialExam(slug) || hasUnverifiedClaudeExamDetails(slug)) {
    return completeSeoTitle(legacyTitle, ['Exam Guide', 'Study Notes'])
  }

  const dualIntent = SLUGS_WITH_MERGED_STUDY_GUIDE.has(slug)
  const examCode = getRecognizedExamCode(slug)
  if (examCode) {
    const label = getExamCodeTitleLabel(slug)
    if (label) return makePracticeExamTitle(label, examCode, dualIntent)
  }

  return makePracticeExamTitle(getReadablePracticeTitleLabel(legacyTitle), undefined, dualIntent)
}

/**
 * Upper bound for a certification page description.
 *
 * Other routes keep the project's 130-character budget. Certification pages
 * carry more: the full official credential name, the "<name> questions" and
 * "<code> questions" phrasings, and the three facts a searcher is deciding on
 * (question count, pass mark, fee). 160 is what Google renders.
 */
const CERT_DESC_MAX = 160
/** SEO audits flag descriptions under 120; below that, buildCertClusterDescription tries fuller wordings. */
const CERT_DESC_TARGET_MIN = 120

/**
 * The certification description, composed from the credential's own naming
 * and the published exam facts.
 *
 * Candidates are tried richest-first and the first one inside CERT_DESC_MAX
 * wins, so the fee is dropped before the pass mark and the "questions"
 * phrasings are never what gets dropped. Figures come from
 * SLUG_TO_EXAM_LOGISTICS and SLUG_TO_EXAM_COST, the same tables the page body
 * reads, so the snippet cannot state a fee the page contradicts.
 *
 * Returns undefined for credentials with no cluster entry, and for the ones
 * whose status notice has to lead instead (retired, closed, unverified).
 */
function buildCertClusterDescription(slug: string): string | undefined {
  const cluster = getCertKeywordCluster(slug)
  if (!cluster) return undefined
  const { fullTitle, shortTitle, examCodes } = cluster
  const primaryCode = examCodes[0]
  const detail = SLUG_TO_EXAM_LOGISTICS[slug]
  const cost = SLUG_TO_EXAM_COST[slug]
  const num = (v: unknown) => (v === undefined || v === null ? false : /^\d/.test(String(v)))
  const questionPart = num(detail?.questions) ? `${detail.questions} questions` : null
  const passPart = num(detail?.passingScore) ? `${detail.passingScore} to pass` : null
  const feePart = cost && /^\$/.test(cost) ? `${cost} fee` : null
  const facts = (parts: (string | null)[]) => parts.filter(Boolean).join(', ')
  const askFull = `${shortTitle} questions`
  const askCode = primaryCode ? `${primaryCode} questions` : null
  const asks = askCode ? `${askFull} and ${askCode}` : askFull
  const withFacts = facts([questionPart, passPart, feePart])
  const withoutFee = facts([questionPart, passPart])
  const candidates = [
    withFacts && `${fullTitle}: free ${asks}. ${withFacts}, with worked explanations.`,
    withFacts && `${fullTitle}: free ${asks}. ${withFacts}.`,
    withoutFee && `${fullTitle}: free ${asks}. ${withoutFee}.`,
    withFacts && `${fullTitle}: ${asks}. ${withFacts}.`,
    withFacts && askCode && `${fullTitle}: free ${askCode}. ${withFacts}.`,
    withFacts && `${shortTitle}: free ${asks}. ${withFacts}.`,
    withFacts && `${shortTitle}: free ${askFull}. ${withFacts}.`,
    `${fullTitle}: free ${asks}, exam topics and worked explanations.`,
    `${fullTitle}: free ${askFull} with worked explanations.`,
    `${shortTitle}: free ${askFull} with worked explanations and exam topics.`,
    `${shortTitle}: free ${askFull} with worked explanations.`,
  ].filter((candidate): candidate is string => Boolean(candidate))
  const pick = candidates.find((candidate) => candidate.length <= CERT_DESC_MAX)
  if (!pick || pick.length >= CERT_DESC_TARGET_MIN) return pick
  // The first fit can come out short: long names push out the explanation tail,
  // and credentials without an exam code or published format have little to say.
  // Only then try fuller wordings, so descriptions that already fit stay unchanged.
  const fuller = [
    withFacts && askCode && `${fullTitle}: free ${askCode}. ${withFacts}, with worked explanations.`,
    withFacts && `${fullTitle}: free ${asks}. ${withFacts}, with exam topics and worked explanations.`,
    withFacts && askCode && `${fullTitle}: free ${askCode}. ${withFacts}, with exam topics and worked explanations.`,
    withFacts && `${fullTitle}: free ${shortTitle} practice questions. ${withFacts}, with exam topics and worked explanations.`,
    `${fullTitle}: free ${shortTitle} practice questions, exam topics and worked explanations.`,
  ].filter((candidate): candidate is string => Boolean(candidate))
  return fuller.find((c) => c.length >= CERT_DESC_TARGET_MIN && c.length <= CERT_DESC_MAX) ?? pick
}

/**
 * Whether a credential takes the practice-led description and H2 (approved in
 * the GSC review of reports/gsc-95-certs-audit, 2026-11-20): active exams only.
 * Retired, exam-closed, transitioned and unverified credentials keep their
 * status-led copy, so nobody clicks through expecting a bookable exam.
 */
function usesPracticeLedCopy(slug: string): boolean {
  return !getCredentialStatus(slug)
}

const PRACTICE_DESC_TARGET_MAX = 155

/**
 * "Free {name} ({code}) practice questions, sample test & study guide. {facts}, with explanations."
 * Front-loads the name a searcher types plus the practice phrasing (Google bolds
 * the match), then the published question count, pass mark and fee. Undefined
 * when there is no published question count, so the caller keeps the composed
 * description (the composite Architects, the CTA stages without a format).
 */
function buildCertPracticeDescription(slug: string): string | undefined {
  if (!usesPracticeLedCopy(slug)) return undefined
  const cluster = getCertKeywordCluster(slug)
  const facts = getPublishedExamFacts(slug)
  if (!cluster || !facts || !/^\d/.test(String(facts.questions))) return undefined
  const primaryCode = cluster.codes[0]
  const name = primaryCode ? `${cluster.shortTitle} (${primaryCode})` : cluster.shortTitle
  const pass = /^\d/.test(String(facts.passingScore)) ? `${facts.passingScore} to pass` : null
  const fee = /^\$/.test(facts.fee ?? '') ? `${facts.fee} fee` : null
  const factsWith = (questions: string) => [questions, pass, fee].filter(Boolean).join(', ')
  const long = factsWith(`${facts.questions} exam questions`)
  const variants = [
    `Free ${name} practice questions, sample test & study guide. ${long}, with explanations.`,
    `Free ${name} practice questions, sample test & guide. ${long}, with explanations.`,
    `Free ${name} practice questions & guide. ${long}, with explanations.`,
  ]
  const fit =
    variants.find((v) => v.length <= PRACTICE_DESC_TARGET_MAX) ??
    variants.find((v) => v.length <= CERT_DESC_MAX) ??
    `Free ${name} practice questions. ${factsWith(`${facts.questions} questions`)}, with explanations.`
  return fit.length >= CERT_DESC_TARGET_MIN && fit.length <= CERT_DESC_MAX ? fit : undefined
}

/** Complete descriptions that avoid unverified exam logistics and preserve status notices. */
export function getCertMetaDescription(slug: string): string {
  const certName = getCertPrimaryName(slug, slugToDisplayName(slug))
  if (hasUnverifiedClaudeExamDetails(slug)) {
    const credential = certName.replace(/^Claude Certified\s+/i, 'Claude ')
    return `${credential}: review learning notes and questions. Exam status and format are unverified; check Anthropic.`
  }
  if (slug === 'education-cloud-consultant') {
    return 'Education Cloud Consultant exam closed August 2026. Review archived objectives and notes; retirement is planned for February 2027.'
  }
  if (isRetiredCredential(slug)) {
    return 'AI Associate retired February 2026. Review historical exam notes, or explore Agentblazer for current Salesforce AI learning.'
  }

  // The composed description names the credential and both halves of the
  // "... questions" query cluster alongside the published format. It replaces
  // the hand-written map below, which named neither the full credential title
  // nor the "<code> questions" phrasing.
  if (!PRACTICE_TEST_TITLE_SLUGS.has(slug)) {
    const practice = buildCertPracticeDescription(slug)
    if (practice) return practice
    const composed = buildCertClusterDescription(slug)
    if (composed) return composed
  }

  // Hand-written for the bespoke pages: lead with the bare exam name and codes.
  const bespoke: Record<string, string> = {
    'platform-foundations': 'Platform Foundations (Plat-101) study guide with 20 free practice questions, exam weights, a 62% pass mark, and the $75 fee.',
    'app-builder': "Platform App Builder (Plat-Admn-202 / DEV-402) study guide with 20 free practice questions, exam weights, and the 73% pass mark.",
    'agentforce-specialist': 'Agentforce Specialist (AI-201) study guide with 20 free practice questions on AI agents, Prompt Engineering, and Data 360.',
  }
  if (bespoke[slug]) return bespoke[slug]

  const shortName = certName
    .replace(/^Salesforce Certified\s+/i, '')
    .replace(/\s+Certification\b/i, '')
    .trim()
  // Prefer "name (code)" so Google can bold the exam code searchers actually
  // type (ADM-201, Plat-Arch-201, Als-Con-201). Falls back to the bare name,
  // then the shorter title label, then a recognized code alone, so a
  // long name + code that doesn't fit the character budget still degrades
  // to something that does. Each sentence stays complete and avoids
  // unverified exam claims.
  const examCode = SLUG_TO_EXAM_CODE[slug]
  const codeAlreadyInName = examCode && shortName.toLowerCase().includes(`(${examCode.toLowerCase()})`)
  const labels = [...new Set([
    examCode && !codeAlreadyInName ? `${shortName} (${examCode})` : undefined,
    shortName,
    getReadablePracticeTitleLabel(getLegacyCertMetaTitle(slug)),
    getRecognizedExamCode(slug),
  ].filter((label): label is string => Boolean(label)))]
  // The description is the one sentence a searcher reads before deciding to
  // click, so it states the exam format rather than telling them to go and
  // look it up elsewhere. Figures come from SLUG_TO_EXAM_LOGISTICS, the same
  // source the page body uses, so the two cannot drift apart. Credentials with
  // no logistics row fall back to wording that still does not defer.
  const detail = SLUG_TO_EXAM_LOGISTICS[slug]
  // Only numeric logistics read well in a description. The board exams and the
  // credentials whose issuer publishes no score carry labels instead of
  // numbers ('Board exam', 'Not published'), and stringing those together gave
  // "Board exam questions, pass mark board review, Board".
  const num = (v: unknown) => (v === undefined || v === null ? false : /^\d/.test(String(v)))
  const format = detail
    ? [
        num(detail.questions) ? `${detail.questions} questions` : null,
        num(detail.passingScore)
          ? `${detail.passingScore} to pass`
          : detail.passingScore
            ? 'pass mark not published'
            : null,
        num(detail.duration) ? detail.duration : null,
      ]
        .filter(Boolean)
        .join(', ')
    : ''
  const descriptions = (label: string) => [
    ...(format
      ? [
          `${label}: ${format}. Free practice questions with explanations, exam topics and a study plan. No sign-up.`,
          `${label}: ${format}. Free practice questions with explanations and exam topics. No sign-up.`,
          `${label}: ${format}. Free practice questions with explanations. No sign-up required.`,
          `${label}: ${format}. Free practice questions with explanations.`,
          `${label}: ${format}. Free practice questions.`,
        ]
      : []),
    `${label}: exam topics, section weightage and a study plan, with free practice questions and explanations. No sign-up.`,
    `${label}: exam topics and section weightage, with free practice questions and explanations. No sign-up.`,
    `${label}: exam topics and study notes, with free practice questions and worked explanations.`,
    `${label}: exam topics and free practice questions with worked explanations.`,
  ]
  for (const label of labels) {
    const description = descriptions(label).find((candidate) => candidate.length >= 100 && candidate.length <= 130)
    if (description) return description
  }
  throw new Error(`No complete SEO description fits the published credential ${slug}`)
}

/** Practice test pages map to their parent cert for canonical (duplicate without user-selected canonical fix). */
const PRACTICE_TEST_TO_PARENT: Record<string, string> = {
  'administrator-practice-test': 'administrator',
  'email-specialist-practice-test': 'email-specialist',
}

/** SEO metadata for a certification page with canonical URL and aligned social tags. */
export function getCertMetadata(slug: string): Metadata {
  const certName = slugToDisplayName(slug)
  const examCode = SLUG_TO_EXAM_CODE[slug]
  const titleForMeta = getCertMetaTitle(slug)
  const descForMeta = getCertMetaDescription(slug)
  const canonicalSlug = PRACTICE_TEST_TO_PARENT[slug] || slug
  const canonicalUrl = `${baseUrl}/certifications/${canonicalSlug}`
  const primaryName = getCertPrimaryName(slug, certName)
  // Per-cert dynamic OG image, shows cert name, "Free Practice" badge, release year
  const ogImageUrl = `${baseUrl}/og?t=${encodeURIComponent(primaryName)}`

  return {
    title: { absolute: titleForMeta },
    description: descForMeta,
    alternates: {
    canonical: canonicalUrl,
    languages: { 'en-US': canonicalUrl, 'x-default': canonicalUrl },
  },
    openGraph: {
      title: titleForMeta,
      description: descForMeta,
      type: 'article',
      url: canonicalUrl,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${primaryName} - Free Practice Questions & Study Guide`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: titleForMeta,
      description: descForMeta,
      images: [{ url: ogImageUrl, alt: titleForMeta }],
    },
  }
}

export interface BreadcrumbItem {
  name: string
  url: string
}

/**
 * Breadcrumb items for a certification page.
 * With role: Home > Certifications > [Role] > Cert Name (links to role hub and All Certifications).
 * Without role: Home > Certifications > Cert Name.
 */
export function getCertBreadcrumb(
  slug: string,
  certTitle: string,
  roleSlug?: string,
  roleName?: string
): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [
    { name: 'Home', url: baseUrl },
    { name: 'Certifications', url: `${baseUrl}/certifications` },
  ]
  if (roleSlug && roleName) {
    items.push({ name: roleName, url: `${baseUrl}/certifications/role/${roleSlug}` })
  }
  items.push({ name: certTitle, url: `${baseUrl}/certifications/${slug}` })
  return items
}

export interface FaqItem {
  question: string
  answer: string
}

/** Default FAQ for any certification page (2–3 questions for FAQPage schema) */
function getCertFaqName(slug: string, certTitle: string): string {
  const primary = getCertPrimaryName(slug, certTitle)
  const code = SLUG_TO_EXAM_CODE[slug]
  return code ? `${primary} (${code})` : primary
}

// Cert-specific FAQs - unique questions per certification for SEO
const CERT_SPECIFIC_FAQS: Record<string, FaqItem[]> = {
  administrator: [
    {
      question: 'What is the difference between Plat-Admn-201 and ADM-201?',
      answer: 'Salesforce Certified Platform Administrator is the current credential name and Plat-Admn-201 is its current exam code; ADM-201 is the legacy exam code still used in older study materials. Check the current Salesforce exam guide when booking. The current outline includes Agentforce as an 8% exam section.',
    },
    {
      question: 'How much does the Salesforce Platform Administrator exam cost?',
      answer: 'The Salesforce Platform Administrator exam fee is typically $200 USD, and the retake fee is usually $100 USD. Fees can vary by country and taxes, so confirm the final amount during Salesforce certification checkout.',
    },
    {
      question: 'How many questions are on the Platform Administrator exam, and what is the passing score?',
      answer: 'The Platform Administrator exam has 60 scored questions. You have 105 minutes and need 68% (about 41 correct answers) to pass. Salesforce may include up to 5 unscored questions.',
    },
    {
      question: 'Why does Salesforce prohibit braindumps for the Plat-Admn-201 exam?',
      answer: 'Exam dumps violate the Salesforce certification NDA and can result in your certification being revoked. More importantly, dumps are often outdated and don\'t help you learn the material. Original practice questions with detailed explanations are a safer and more effective way to prepare.',
    },
    {
      question: 'How long should I study for the ADM-201 exam?',
      answer: 'Most candidates study for 4–6 weeks with a structured plan. Focus on high-weight sections first (Data and Analytics Management at 17%, then Configuration and Setup, Object Manager and Lightning App Builder, and Automation at 15% each). Use Trailhead modules, hands-on practice, and mock exams to gauge readiness.',
    },
    {
      question: 'Is there a prerequisite for the Salesforce Certified Platform Administrator exam?',
      answer: 'There is no formal prerequisite for ADM-201. Salesforce recommends hands-on admin experience and completing foundational Trailhead modules before booking the exam.',
    },
    {
      question: 'How many ADM-201 questions are scenario-based?',
      answer: 'Salesforce does not publish a percentage of scenario-based questions. Some questions describe a business need and ask you to select the best feature or action; others check your knowledge of setup and platform features.',
    },
    {
      question: 'Is ADM-201 harder than Platform App Builder (DEV-402)?',
      answer: 'ADM-201 is generally considered slightly easier than Platform App Builder because it covers foundational admin topics without deep customization. App Builder goes deeper into data modeling, Lightning components, and business logic. However, ADM-201 is broader; you need to know a little about many topics across 8 exam sections.',
    },
    {
      question: 'What is the best way to pass the ADM-201 exam on the first attempt?',
      answer: 'Focus on high-weight sections first: Data and Analytics Management (17%), then Configuration and Setup, Object Manager and Lightning App Builder, and Automation at 15% each. Practice in a free Developer Edition org. Use timed practice tests to find topics to review; an 80% practice target can provide a margin above the listed passing score but does not guarantee an exam result. Complete the official Trailhead preparation trail.',
    },
    {
      question: 'What are the 8 exam sections for ADM-201 and which have the highest weight?',
      answer: 'Following the 15 December 2025 outline refresh the 8 sections are: (1) Configuration and Setup (15%), (2) Object Manager and Lightning App Builder (15%), (3) Sales and Marketing Applications (10%), (4) Service and Support Applications (10%), (5) Productivity and Collaboration (10%), (6) Data and Analytics Management (17%), (7) Automation (15%), and (8) Agentforce (8%). Data and Analytics Management is the heaviest single section, and the four sections at 15% or above are 62% of the exam.',
    },
    {
      question: 'How should I distinguish OWD, profiles, and roles on the ADM-201 exam?',
      answer: 'Org-wide defaults (OWD) set the baseline for record access. Profiles and permission sets control object and field permissions, while roles can open record access through the hierarchy. When answering a scenario, identify whether it asks about object, field, or record access before choosing a setting.',
    },
    {
      question: 'How does the ADM-201 exam test Flow vs. Process Builder?',
      answer: 'Salesforce has retired Process Builder and Workflow Rules in favour of Flow for new automation. Review record-triggered, scheduled, screen, and auto-launched flows, and consider the requirement when choosing a flow type.',
    },
    {
      question: 'How are reports and dashboards tested on the ADM-201 exam?',
      answer: 'Reports organize and summarize records; dashboards display report data in components such as charts and metrics. A dashboard’s running user determines whose data it shows, unless it is dynamic. Joined reports combine blocks from multiple report types in one view.',
    },
    {
      question: 'What is sharing in Salesforce and how is it different from permissions?',
      answer: 'Permissions control what a user can do across the org (e.g., create records, edit fields). Sharing controls who can see and edit specific records. Users must have permission first, then sharing rules (role hierarchy, sharing rules, manual sharing, team sharing) determine which records they can access.',
    },
    {
      question: 'What is the difference between a role hierarchy and sharing rules in Salesforce?',
      answer: 'Role hierarchy determines automatic record access based on reporting structure, users above someone in the hierarchy can always see their records. Sharing rules allow you to grant access to records based on criteria (e.g., all accounts in a region) or public groups regardless of hierarchy.',
    },
    {
      question: 'What are org-wide defaults (OWD) and why are they important?',
      answer: 'Org-wide defaults set the baseline sharing level for each object. Options are: Private (only owner and high-hierarchy users), Public Read-Only (everyone can read), or Public Read/Write. You typically set OWD to Private then use sharing rules and roles to grant appropriate access, this is considered best practice.',
    },
    {
      question: 'What is the difference between a workflow rule and a flow in Salesforce?',
      answer: 'Workflow Rules (legacy) automate simple, record-change triggered actions like field updates and email alerts. Flows (current) are more powerful and flexible, they support complex business logic, multiple triggers, and can update multiple objects. Salesforce recommends using Flows for new automation rather than Workflows.',
    },
    {
      question: 'What is a Lightning App and when should I create one?',
      answer: 'A Lightning App is a collection of Lightning pages, tabs, and components that work together for a specific business function. Create a Lightning App when you want to give users a focused experience for a particular role or business process (e.g., Sales App, Support App). Apps appear in the app launcher.',
    },
    {
      question: 'How do I make a Salesforce org compliant with GDPR and data privacy laws?',
      answer: 'Key steps: (1) Enable Shield Platform Encryption for sensitive data, (2) Set data access policies and retention, (3) Implement field-level security, (4) Use sharing rules to limit access, (5) Enable audit trails and login monitoring, (6) Create data deletion and export processes, (7) Document data handling in your privacy policy.',
    },
  ],
  'app-builder': [
    {
      question: 'What is the difference between Platform Administrator and Platform App Builder certifications?',
      answer: 'Platform Administrator focuses on day-to-day administration, security, and user management. Platform App Builder focuses on declarative development, building custom applications using clicks, not code. App Builder is ideal for those who want to build custom apps without programming.',
    },
    {
      question: `What is the DEV-402 exam fee and passing score in ${RELEASE_CURRENT}?`,
      answer: 'The Platform App Builder (DEV-402) exam fee is generally $200 USD with a typical retake fee of $100 USD, and the passing score is 73%. Always verify the latest fee and policy details in your Salesforce certification account before booking.',
    },
    {
      question: 'How many questions are on the DEV-402 App Builder exam?',
      answer: 'The DEV-402 exam has 60 multiple-choice questions, with 5 unscored pilot questions. You have 105 minutes, and you need 73% to pass (approximately 44 correct answers out of 60).',
    },
    {
      question: 'What topics are covered in Platform App Builder (DEV-402)?',
      answer: 'The exam covers Business Logic and Process Automation (32%), Data Modeling and Management (20%), Salesforce Fundamentals (18%), User Interface (17%), and App Deployment (13%). Focus on hands-on experience with Flow Builder, Lightning App Builder, and formula and roll-up summary fields.',
    },
    {
      question: 'Do I need Platform Administrator before taking Platform App Builder?',
      answer: 'There is no official prerequisite, but Salesforce strongly recommends having Platform Administrator certification and solid admin experience first. App Builder builds on admin concepts, and you\'ll be much better prepared with admin knowledge.',
    },
    {
      question: 'What is the difference between a formula field and a rollup summary field?',
      answer: 'A Formula Field calculates values based on fields within the same record (e.g., quantity × price = total). A Rollup Summary Field summarizes values from related records in a master-detail relationship (e.g., sum of opportunities on an account). Choose rollup for cross-record calculations.',
    },
    {
      question: 'What is a Lightning Page and how is it different from a custom Visualforce page?',
      answer: 'Lightning Pages (declarative) are built by dragging and dropping components, no coding needed. Visualforce pages (coded) require programming knowledge. Lightning Pages are the modern approach; Salesforce is moving away from Visualforce.',
    },
    {
      question: 'What is the difference between a regulated field and a standard field in Salesforce?',
      answer: 'Standard fields are created by Salesforce and cannot be deleted or renamed. Custom fields (including regulated fields) are created by you and can be modified. You can create custom fields but pay attention to field types (text, number, picklist, etc.) since some cannot be changed after creation.',
    },
    {
      question: 'How do Flows work and when should I use them instead of Workflows?',
      answer: 'Flows are a visual, no-code tool that automate complex business processes. They can handle multiple decision branches, involve multiple objects, and trigger on various events. Workflows are deprecated, Salesforce recommends Flows for all new automation.',
    },
    {
      question: 'What are the best practices for DEV-402 exam preparation?',
      answer: 'Practice in a real Salesforce org (use free Developer Edition). Build sample apps with custom objects, flows, and Lightning Pages. Study high-weight topics (Process Automation 25%, Security & Deployment 25%). Take practice exams to identify weak spots and aim for 85%+ before booking.',
    },
    {
      question: 'What is the Platform App Builder (DEV-402) exam passing score and how many questions are on it?',
      answer: 'The Platform App Builder (DEV-402) exam has 60 multiple-choice questions and 105 minutes. The passing score is 73% (approximately 44 correct answers). The exam fee is $200 USD (retake $100 USD). There is no formal prerequisite, but Salesforce strongly recommends holding the Platform Administrator certification first.',
    },
    {
      question: 'What is the hardest section of the DEV-402 Platform App Builder exam?',
      answer: 'Most candidates find the Security and Access section (22%) and Process Automation (24%) the hardest, together they account for nearly half the exam. Security questions require understanding the full sharing model stack: OWD → roles → sharing rules → field-level security → page layouts. Automation questions require knowing when to use Flow vs Approval Process vs legacy Workflow. The key trap: choosing legacy tools (Workflow, Process Builder) over Flow.',
    },
  ],
  'sales-cloud': [
    {
      question: 'Is the Sales Cloud Consultant certification required for consulting roles?',
      answer: 'While not always required, the Sales Cloud Consultant certification is highly valued for consulting and implementation roles. It demonstrates expertise in designing and implementing Sales Cloud solutions, which is essential for client-facing positions.',
    },
    {
      question: 'What experience do I need before taking the Sales Cloud Consultant exam?',
      answer: 'The Salesforce Administrator certification is a prerequisite, and Salesforce describes candidates as having a year or more of hands-on experience implementing sales solutions. You should be comfortable with lead management, opportunity management, forecasting, and territory management.',
    },
    {
      question: `What is the Sales Cloud Consultant passing score and exam fee in ${RELEASE_CURRENT}?`,
      answer: 'The exam, now named Agentforce Sales Consultant, has 60 scored multiple-choice questions plus up to five unscored questions, 105 minutes, and a passing score of 73%. The exam fee is $200 USD (retake $100 USD), and the Salesforce Administrator certification is a prerequisite.',
    },
    {
      question: 'What are the highest-weight topics on the Sales Cloud Consultant exam?',
      answer: 'The official outline has five sections: Consulting and Implementation Strategies (25%), Practical Application of Agentforce Sales Expertise (24%), Sales Lifecycle (20%), Data Management (18%), and Predictive and Generative AI (13%). The first two together cover 49% of the exam.',
    },
    {
      question: 'How is Sales Cloud Consultant different from Platform Administrator?',
      answer: 'Platform Administrator (ADM-201) tests broad admin operations, security, automation, and org setup. Sales Cloud Consultant focuses on designing and implementing sales process solutions for clients: lead management, pipeline, forecasting, territory hierarchies, and marketing campaign integration. The Consultant exam is more scenario-heavy and solution-design oriented.',
    },
    {
      question: 'What is Sales Cloud territory management and how is it tested?',
      answer: 'Enterprise Territory Management (ETM) allows companies to assign accounts and opportunities to territories based on rules (geography, industry, revenue). Territories form a hierarchy, and users assigned to a territory can access its accounts. The Sales Cloud Consultant exam tests territory rule configuration (account assignment rules), territory-based forecast models vs role-based models, and when to use ETM versus account teams or sharing rules. Key exam differentiator: ETM is for account-centric territory models; opportunity teams and account teams are for collaborative selling within a territory.',
    },
    {
      question: 'How does Sales Cloud forecasting work and what does the exam test?',
      answer: 'Collaborative Forecasting in Sales Cloud aggregates opportunity amounts up the role hierarchy to predict future revenue. The exam tests: (1) forecast types (Opportunities, Product Families, Opportunity Splits), (2) forecast categories (Pipeline, Best Case, Commit, Closed Won, Omitted), (3) cumulative forecast rollup vs stage-based, (4) custom forecast categories, and (5) manager adjustments. Key concept: a user\'s forecast includes their own pipeline PLUS all subordinates\' pipelines in the role hierarchy. The most common exam question: "What happens to the forecast when a manager adjusts a subordinate\'s forecast amount?"',
    },
    {
      question: 'What is Lead Conversion in Sales Cloud and what objects are created?',
      answer: 'When a Lead is converted, Salesforce creates: (1) an Account (new or merged with existing), (2) a Contact linked to the Account, and (3) optionally an Opportunity. Lead fields are mapped to Account, Contact, and Opportunity fields via Lead Mapping settings. The original Lead record is marked as "Converted" and is no longer visible in standard Lead views. The Sales Cloud Consultant exam tests when to convert vs merge leads, how duplicate rules interact with lead conversion, and the Lead source vs Lead status distinction.',
    },
    {
      question: 'What is the role of Campaign Influence in Sales Cloud?',
      answer: 'Campaign Influence connects marketing campaigns to won opportunities to show marketing\'s impact on revenue. Primary Campaign Source (on the opportunity) tracks the most influential campaign. Campaign Influence models (Salesforce, Primary Source, or custom AI-driven Einstein Attribution) distribute revenue credit across multiple campaigns. The Sales Cloud Consultant exam tests which model to recommend for a given scenario and how Campaign Influence differs from Campaign ROI reporting. Common scenario: "Marketing wants to see which campaigns contributed to opportunities in the pipeline", the answer is Campaign Influence, not Campaign ROI.',
    },
    {
      question: 'What are the most common failure points for Sales Cloud Consultant candidates?',
      answer: 'Common failure points: (1) Forecasting, confusing forecast categories, not understanding cumulative rollup, or not knowing the impact of opportunity stage on forecast category mapping; (2) Territory Management, confusing ETM with sharing rules or role hierarchy for record access; (3) Solution Design questions, choosing a feature that solves the problem technically but is not the recommended Salesforce best-practice approach; (4) Integration with Marketing Cloud, not knowing Campaign Influence and Pardot/Account Engagement sync behaviour. Aim for 85%+ on timed mocks consistently before booking.',
    },
  ],
  'service-cloud': [
    {
      question: 'What topics are most important for the Service Cloud Consultant exam?',
      answer: 'The exam, now named Agentforce Service Consultant, has eight sections of similar weight. Agentforce Service Solution Design is the largest at 15%, followed by Intake and Interaction Channels, Case Management, and Contact Center Analytics at 13% each. Focus on designing service solutions that meet business requirements, case management, and Knowledge.',
    },
    {
      question: 'Do I need the Platform Administrator certification before Service Cloud Consultant?',
      answer: 'Yes, Salesforce requires the Platform Administrator certification as a prerequisite for the Service Cloud Consultant exam. You should also have hands-on experience configuring Service Cloud features like cases, knowledge, and Omnichannel.',
    },
    {
      question: `What is the Service Cloud Consultant passing score and exam fee in ${RELEASE_CURRENT}?`,
      answer: 'The Agentforce Service Consultant exam has 60 multiple-choice questions, 105 minutes, and a passing score of 78%. The exam fee is $200 USD (retake $100 USD). Up to five unscored questions may be added.',
    },
    {
      question: 'What are the highest-weight sections in the Service Cloud Consultant exam?',
      answer: 'By weight: Agentforce Service Solution Design (15%); Intake and Interaction Channels, Case Management, and Contact Center Analytics (13% each); Industry Knowledge, Implementation Strategies, and Knowledge Management (12% each); and Integrations (10%). Focus on Omni-Channel routing, entitlements and SLAs, Knowledge setup, case escalation rules, and telephony integration.',
    },
    {
      question: 'What is the difference between Service Cloud Consultant and Platform Administrator?',
      answer: 'Platform Administrator covers general Salesforce admin skills. Service Cloud Consultant is focused on designing customer service solutions: cases, entitlements, SLAs, knowledge articles, Omni-Channel, live chat, and reporting for contact centers. The Consultant exam is more architecture and best-practice oriented.',
    },
    {
      question: 'What is Omni-Channel routing in Service Cloud and how is it tested?',
      answer: 'Omni-Channel automatically routes work items (cases, chats, messaging sessions) to the most appropriate available agent based on routing logic. Two routing models: Queue-based routing (routes to queues, agents pull work) and Skills-based routing (routes directly to agents with the right skills and capacity). Key concepts the exam tests: routing configurations (push vs pull), presence statuses, capacity models (concurrent vs effort-based), and service channels. Most common exam scenario: "route live chat sessions to agents with the Spanish language skill and available capacity"; answer is Skills-based routing with a skill requirement.',
    },
    {
      question: 'What are Entitlements and Service Contracts in Service Cloud?',
      answer: 'Entitlements define what support a customer is entitled to, the support terms attached to an account or asset (e.g., "Phone Support 24/7", "Web Support 9-5 M-F"). Service Contracts are the commercial agreements with customers that contain the entitlement terms. Entitlement Process defines the SLA timelines and escalation milestones. The exam tests: when to use Entitlements vs Service Contracts, how Milestone Actions trigger when SLAs are at risk, and how Entitlements are linked to Cases to track SLA compliance. Common failure point: confusing Entitlements with Case Assignment Rules or Escalation Rules.',
    },
    {
      question: 'What is Salesforce Knowledge and how does the exam test its configuration?',
      answer: 'Salesforce Knowledge is a knowledge base for creating, managing, and publishing articles that agents and customers can search. Key concepts: Article Types (categories of articles: FAQ, How-To, Product), Data Categories (hierarchical classification for visibility and search), and Publication Channels (Internal, Salesforce Sites, Customer Community). The exam tests: how to configure Knowledge to show relevant articles during case creation, how Data Categories control article visibility for different user groups, and how to set up suggested articles in Case Feed. Common scenario: "agents should see relevant articles automatically when working on a case", answer involves Knowledge Sidebar and article suggestions configuration.',
    },
    {
      question: 'What are the most common reasons Service Cloud Consultant candidates fail?',
      answer: 'Common failure points: (1) Omni-Channel configuration, confusing queue-based vs skills-based routing, or not knowing how presence statuses affect agent availability; (2) Entitlements, confusing Entitlement Processes with Case Escalation Rules; (3) Solution Design questions, choosing a feature that works technically but is not Salesforce\'s recommended best-practice approach (e.g., choosing a custom solution when Einstein Case Routing exists); (4) Contact Center analytics, not knowing which standard report types cover case volume, CSAT, or SLA compliance. Aim for 90%+ on timed mocks (67% real threshold, 10% buffer) before booking.',
    },
    {
      question: 'What is CTI integration in Service Cloud and when does the exam test it?',
      answer: 'CTI (Computer Telephony Integration) connects phone systems to Salesforce, enabling agents to handle calls directly in the browser via Open CTI or Service Cloud Voice. Open CTI is an API that connects third-party phone systems to Salesforce without browser plugins. Service Cloud Voice is Salesforce\'s native telephony integration with Amazon Connect, including real-time transcription and AI-powered agent guidance. The exam tests when to recommend CTI vs standard phone workflows and the capabilities of Service Cloud Voice. Key differentiator: if real-time call transcription or voice AI is required, recommend Service Cloud Voice, not generic Open CTI.',
    },
  ],
  'developer-1': [
    {
      question: 'What programming languages do I need to know for Platform Developer I?',
      answer: 'You need to know Apex (Salesforce\'s Java-like language) and JavaScript for Lightning Web Components. Experience with Java, C#, or similar object-oriented languages is helpful, but you can learn Apex through Trailhead and hands-on practice.',
    },
    {
      question: 'How much coding experience do I need for Platform Developer I?',
      answer: 'While some programming experience is helpful, you can learn Apex and Lightning Web Components through Trailhead. The exam focuses on understanding when to use code vs declarative tools, governor limits, testing, and basic Apex/LWC concepts rather than advanced programming.',
    },
    {
      question: `What is the PD1 passing score and exam format in ${RELEASE_CURRENT}?`,
      answer: 'The Platform Developer I (PD1) exam has 60 multiple-choice questions, 105 minutes, and a passing score of 68% (41 correct). Salesforce may include 5 unscored pilot questions. The exam costs $200 USD (retake $100 USD) and is available online-proctored or at a test center.',
    },
    {
      question: 'What are the most common reasons candidates fail PD1?',
      answer: 'Common failure points: (1) not knowing governor limits (SOQL 100/transaction, DML 150/transaction) and when they trigger, (2) writing DML or SOQL inside a for loop, the exam\'s most common trap, (3) misunderstanding the 75% code coverage rule and how Test.startTest()/stopTest() affect limit resets, and (4) confusing @AuraEnabled, @RestResource, and @InvocableMethod annotations.',
    },
    {
      question: 'How long should I study for PD1 and what mock score means I am ready?',
      answer: 'Most candidates with some object-oriented programming background need 4–6 weeks. Target benchmark: score 80%+ on three timed full mocks (60 Q / 110 min), taken one week apart. The actual passing threshold is 68%, but the extra buffer accounts for exam nerves and unfamiliar phrasing on the day.',
    },
    {
      question: 'What is the bulkification pattern in Apex and why does PD1 test it heavily?',
      answer: 'Bulkification is the practice of writing Apex that processes records in collections (Lists and Maps) rather than one record at a time. The pattern: query all needed records BEFORE loops using a Map keyed by Id, collect changes INSIDE loops into a List, then perform a single DML call AFTER the loop. PD1 tests this heavily because SOQL or DML inside a for loop is the most common governor limit violation in real Salesforce orgs. The exam typically shows code with a loop containing a query or insert and asks candidates to identify the problem or rewrite the code correctly.',
    },
    {
      question: 'What is the difference between a Future method and a Queueable class in Salesforce?',
      answer: '@Future methods are the simplest form of async Apex, they run in a separate transaction, support HTTP callouts (when callout=true), and resolve mixed DML errors. Limitations: cannot be chained, cannot pass sObjects directly, limited monitoring. Queueable Apex (implements Queueable) is more powerful: it can be chained (job enqueues another job), can pass complex objects, and provides a Job ID for monitoring via AsyncApexJob. PD1 exam rule: if the question involves chaining async jobs or monitoring job completion, the answer is Queueable. If it\'s a simple callout from a trigger, Future method is often acceptable.',
    },
    {
      question: 'What are the most important Apex annotations PD1 candidates must know?',
      answer: '@isTest, marks a class or method as a test class (does not count toward code coverage). @TestVisible, exposes private methods/variables to test classes without changing access modifiers. @AuraEnabled, exposes an Apex method to Lightning components (LWC and Aura). @InvocableMethod, exposes an Apex method as an action in Flow. @RemoteAction, exposes methods to Visualforce pages via JavaScript remoting. @RestResource / @HttpGet / @HttpPost, creates REST API endpoints in Apex. The PD1 exam frequently presents a scenario and asks which annotation to add.',
    },
    {
      question: 'What is the difference between SOQL and SOSL and when should each be used?',
      answer: 'SOQL (Salesforce Object Query Language) queries a specific object and its related objects: SELECT Id, Name FROM Account WHERE CreatedDate = TODAY. Use SOQL when you know the object and want records matching specific criteria. SOSL (Salesforce Object Search Language) searches across multiple objects simultaneously using text search: FIND \'Smith\' IN ALL FIELDS RETURNING Account, Contact, Lead. Use SOSL when you need to search across multiple objects for a text string, for example, building a search feature that returns results from any object. PD1 tip: if a scenario says "search across multiple objects for a keyword," the answer is SOSL, not SOQL.',
    },
    {
      question: 'How does Salesforce\'s security model relate to PD1 Apex development?',
      answer: 'PD1 tests "with sharing" vs "without sharing" class declarations: "with sharing" enforces the running user\'s sharing rules and OWD (recommended for most cases); "without sharing" bypasses sharing and runs with system-level access. If a class doesn\'t specify sharing, it inherits from the calling class. PD1 also tests CRUD/FLS enforcement; Apex does not automatically enforce field-level security or CRUD permissions (unlike Visualforce or LWC). Developers must explicitly check Schema.DescribeFieldResult or use Security.stripInaccessible() to enforce FLS. This is a common exam differentiator.',
    },
  ],
  'data-architect': [
    {
      question: 'What prerequisite is required for the Platform Data Architect exam?',
      answer: 'Salesforce lists no prerequisite for the Platform Data Architect exam. The guide recommends Platform App Builder, Platform Developer, and Platform Developer II certifications as optional preparation, not requirements.',
    },
    {
      question: 'How difficult is the Data Architect certification?',
      answer: 'The exam covers data modeling and database design, master data management, Salesforce data management, data governance, large data volume considerations, and data migration. Review the official exam guide for the complete objectives and section weights.',
    },
  ],
  'technical-architect': [
    {
      question: "What are the prerequisites for the Certified Technical Architect (CTA)?",
      answer: "You must hold both Salesforce Certified Application Architect and Salesforce Certified System Architect. Each is earned through four component exams, and Platform Developer counts toward both, so the two credentials together are seven unique exams.",
    },
    {
      question: "What is the difference between the Architect Evaluation and the Architect Review Board?",
      answer: "They are the two CTA stages. The Architect Evaluation is a 135-minute live session with one CTA judge: 60 minutes to read and solve a scenario, 30 to present, 30 for questions and 15 for feedback. The Architect Review Board is the final stage, where you present and defend a larger scenario before a panel of CTA judges. You must pass the Evaluation before the Review Board.",
    },
    {
      question: "How much does the CTA cost?",
      answer: "The Architect Evaluation is $1,500 (retake $750) and the Architect Review Board is $4,500 (retake $2,250), so $6,000 in total if you pass each stage first time. Taxes are extra, and the seven component exams are paid for separately.",
    },
    {
      question: "How long does it take to become a Certified Technical Architect?",
      answer: "Most candidates take one to two years after earning Application Architect and System Architect, on top of several years of implementation experience. Neither CTA stage is a multiple-choice test, so preparation is mostly timed scenario practice.",
    },
  ],
  'ai-associate': [
    {
      question: 'Do I need technical experience for the AI Associate certification?',
      answer: 'No, the AI Associate certification is designed for business users and doesn\'t require technical or programming experience. It focuses on understanding AI concepts, Einstein capabilities, and responsible AI practices.',
    },
    {
      question: 'What Salesforce products are covered in the AI Associate exam?',
      answer: 'The exam covers Einstein capabilities across Sales Cloud, Service Cloud, Marketing Cloud, and Commerce Cloud. You should understand what each Einstein product does, when to use it, and responsible AI principles.',
    },
    {
      question: 'What is the AI Associate passing score and exam fee?',
      answer: 'The Salesforce AI Associate certification was retired on February 2, 2026. When active, it had 40 multiple-choice questions, 70 minutes, a 65% passing score, and a $75 USD fee (free retake). Salesforce now recommends the Agentforce Specialist certification and Agentblazer Status as replacements.',
    },
    {
      question: 'Is the AI Associate exam technical or conceptual?',
      answer: 'The AI Associate exam is primarily conceptual, not technical. It tests whether you understand AI terminology (machine learning, NLP, predictive AI, generative AI), Salesforce Einstein product categories, and responsible AI principles like bias, transparency, and data privacy. You do not need to write code or configure AI models.',
    },
    {
      question: 'What are the three pillars of responsible AI that appear on the AI Associate exam?',
      answer: 'The AI Associate exam emphasises Salesforce\'s Trusted AI principles: (1) Responsible, ensuring AI is designed and used ethically, (2) Accountable, maintaining human oversight of AI decisions, and (3) Transparent, making AI reasoning understandable. Expect questions on bias mitigation, data governance, and when AI output should be reviewed by a human.',
    },
  ],
  'platform-foundations': [
    {
      question: 'Is Platform Foundations a good starting point for Salesforce certifications?',
      answer: 'Yes, Platform Foundations (exam code Plat-101, formerly Salesforce Certified Associate) is designed as an entry-level certification for users with up to 6 months of experience. It validates foundational knowledge and is often a stepping stone to the Platform Administrator certification.',
    },
    {
      question: 'What topics are covered in the Platform Foundations exam?',
      answer: 'The exam covers the Salesforce Ecosystem (32%), Navigation (28%), the Data Model including standard objects like Account, Contact, Lead, and Opportunity (25%), and Reports & Dashboards (15%). It is a broad overview rather than deep technical knowledge.',
    },
    {
      question: 'What is the Platform Foundations exam format?',
      answer: 'The exam has 40 scored multiple-choice questions, plus up to 5 unscored questions that don’t count toward your result, with a 70-minute time limit and a 62% passing score. Registration costs $75 and retakes are free. You register through Trailhead Academy and can take it online with a proctor or at a Pearson VUE testing centre. Salesforce lists no required maintenance for this certification at this time.',
    },
    {
      question: 'Should I take Platform Foundations or Administrator first?',
      answer: 'If you are already committed to a Salesforce career and have time to study, many candidates go straight for the Platform Administrator certification, which carries more career value. Platform Foundations works best as a confidence-builder and entry point if you are still deciding whether Salesforce is the right path, or want a quick credential while studying for Administrator.',
    },
    {
      question: 'What concepts do most Platform Foundations candidates get wrong?',
      answer: 'The most commonly misunderstood topics are: (1) standard objects vs. custom objects, what you can and cannot modify; (2) profiles vs. permission sets, baseline access vs. extension; and (3) the App Launcher vs. the Navigation Bar vs. the Home Page, three separate customisation areas. Learn these distinctions early to avoid losing marks on questions you expect to get right.',
    },
  ],
  // Additional certifications
  'advanced-administrator': [
    {
      question: 'What is the difference between Platform Administrator and Advanced Administrator?',
      answer: 'Platform Administrator focuses on core administration tasks. Advanced Administrator covers advanced topics like complex sharing scenarios, advanced automation, cross-object reporting, and organization-wide settings. You need Platform Administrator first.',
    },
    {
      question: 'How much experience do I need for Advanced Administrator?',
      answer: 'Salesforce recommends having the Platform Administrator certification and 12+ months of admin experience. You should be comfortable with complex sharing, advanced automation, and cross-object functionality.',
    },
    {
      question: 'What is the passing score and exam fee for ADM-211?',
      answer: 'The Advanced Administrator (ADM-211) certification has a passing score of 65% and exam fee of $200 USD (retake $100 USD). The exam consists of 60 multiple-choice questions with 105 minutes allowed.',
    },
    {
      question: 'What topics are covered in the ADM-211 Advanced Administrator exam?',
      answer: 'Topics include: Advanced Sharing (SharingReasons, PermissionSetGroups), Advanced Automation (decision trees, dynamic flows), Multi-org and Portal Administration, Advanced Reporting (cross-object filters), Territory Management, and Advanced System Monitoring.',
    },
    {
      question: 'What is the difference between a sharing rule and manual sharing in Salesforce?',
      answer: 'Sharing Rules automate access for groups of records based on criteria (e.g., all accounts in a region). Manual Sharing allows individual record access to be granted to a specific user temporarily. Use sharing rules for consistent policies; use manual sharing for exceptions.',
    },
    {
      question: 'What are Permission Set Groups and when should I use them?',
      answer: 'Permission Set Groups bundle multiple Permission Sets together for easier management. Instead of assigning 5 separate Permission Sets individually, you assign 1 group. Use them when multiple users need the same combination of permissions. They simplify large-scale permission management.',
    },
    {
      question: 'What is territory management in Salesforce and why is it important?',
      answer: 'Territory Management lets you assign opportunity records to multiple users through territory rules independent of role hierarchy. It\'s used when sales reps in different regions should own the same types of opportunities. Complex but important for large sales orgs.',
    },
    {
      question: 'How do I optimize Salesforce org performance?',
      answer: 'Key tactics: (1) Archive old records to reduce data volume, (2) Optimize rollup summary fields and formulas, (3) Use bulk API for large data operations, (4) Monitor Governor Limits via logs, (5) Use platform cache for frequently accessed data, (6) Monitor storage usage and cleanup old data.',
    },
    {
      question: 'What are Scheduled Actions and how do I use them for automation?',
      answer: 'Scheduled Actions in Flows let you automate tasks at a future time or recurring intervals without code. Examples: send reminder emails every Monday, follow up with leads after 30 days. They replace the need for scheduled jobs or time-dependent workflows.',
    },
    {
      question: 'How do I audit user and system activity in Salesforce?',
      answer: 'Use: (1) Setup Audit Trail (tracks admin changes for 6 months), (2) Field Audit Trail (tracks record changes), (3) Login History (user authentication times), (4) Debug Logs (Apex execution), (5) Event Monitoring (comprehensive activity logging). Enable appropriate tools based on your compliance needs.',
    },
  ],
  'developer-2': [
    {
      question: 'What is the difference between Platform Developer I and Platform Developer II?',
      answer: 'Platform Developer I focuses on basic Apex, LWC, and testing. Platform Developer II covers advanced topics like design patterns, architecture, advanced Apex, async processing, and package development. You need PD1 first.',
    },
    {
      question: 'How difficult is Platform Developer II compared to Developer I?',
      answer: 'Platform Developer II is significantly more challenging. It requires deep understanding of design patterns, architecture decisions, advanced Apex concepts, and best practices. Most candidates need 2+ years of development experience.',
    },
    {
      question: `What is the PD2 passing score and exam fee in ${RELEASE_CURRENT}?`,
      answer: 'The Platform Developer II (PD2) exam has 60 multiple-choice questions, 120 minutes, and a passing score of 70%. The exam fee is $200 USD (retake $100 USD). PD1 certification is a mandatory prerequisite, you cannot sit PD2 without it.',
    },
    {
      question: 'What design patterns are tested in Platform Developer II?',
      answer: 'PD2 tests applied knowledge of: Singleton (one instance per transaction), Strategy (swappable algorithms), Decorator (extending behaviour), Factory (object creation patterns), and Service Layer / Selector / Domain patterns (FFLib enterprise architecture). Expect scenario questions where you must choose the right pattern for a given constraint.',
    },
    {
      question: 'What is the difference between Future, Batch, Queueable, and Scheduled Apex?',
      answer: 'Future: runs async after the current transaction completes; limited to one record at a time and cannot be chained. Batch: processes large data sets in chunks (up to 50 million records); best for data migration and bulk operations. Queueable: like Future but supports chaining, complex state, and accepts objects. Scheduled: triggers Queueable or Batch at a set time using the Schedulable interface. PD2 expects you to choose the right tool per scenario.',
    },
  ],
  'javascript-developer-i': [
    {
      question: 'Do I need Platform Developer I before JavaScript Developer I?',
      answer: 'While not required, Platform Developer I is highly recommended. The exam is framework-agnostic JavaScript: objects, functions and classes, variables, types and collections, browser events, asynchronous code, server-side JavaScript, debugging and testing. It does not test Lightning Web Components or Aura, so you can take it independently if you have strong JavaScript skills.',
    },
    {
      question: 'What JavaScript concepts are most important for JavaScript Developer I?',
      answer: 'Focus on ES6+ features (arrow functions, promises, async/await), DOM manipulation, JavaScript debugging, LWC lifecycle hooks and decorators, and testing with Jest. The exam is heavily JavaScript-focused.',
    },
  ],
  'experience-cloud': [
    {
      question: 'What is Experience Cloud (formerly Community Cloud)?',
      answer: 'Experience Cloud allows you to create branded portals for customers, partners, or employees. It enables self-service, collaboration, and engagement outside your main Salesforce org.',
    },
    {
      question: 'Do I need Platform Administrator before Experience Cloud Consultant?',
      answer: 'Yes, Platform Administrator is required. You should also have hands-on experience configuring Experience Cloud sites, sharing sets, audiences, and community features.',
    },
    {
      question: `What is the Experience Cloud Consultant passing score and exam fee in ${RELEASE_CURRENT}?`,
      answer: 'The Experience Cloud Consultant exam has 60 multiple-choice questions, 105 minutes, and a passing score of 62%. The exam fee is $200 USD (retake $100 USD), and the Platform Administrator certification is a prerequisite. Up to five unscored questions may be added.',
    },
    {
      question: 'What types of Experience Cloud sites are covered in the exam?',
      answer: 'The exam covers Customer Community, Partner Community, and Employee Community site types, plus the differences between Lightning template-based sites and Salesforce Tabs + Visualforce sites. Expect questions on digital experiences for portals, self-service, and partner relationship management (PRM).',
    },
    {
      question: 'What are the highest-weight topics in the Experience Cloud Consultant exam?',
      answer: 'The heaviest sections are: Experience Cloud Configuration (25%) and Sharing, Visibility, and Licensing (20%). Together these account for 45% of the exam. Focus on sharing sets, sharing rules for communities, guest user access, licenses (Customer Community vs Partner Community), and site administration.',
    },
  ],
  'field-service': [
    {
      question: 'What is Field Service Cloud used for?',
      answer: 'Field Service Cloud manages mobile workforce operations including scheduling, dispatch, work orders, service appointments, and mobile execution. It\'s ideal for companies with field technicians or service teams.',
    },
    {
      question: 'What certifications are required before the Field Service Consultant exam?',
      answer: 'Salesforce requires both the Salesforce Certified Platform Administrator and Salesforce Certified Agentforce Service Consultant certifications before attempting this exam. Hands-on experience with scheduling, dispatch, the mobile app, and work order management is also useful.',
    },
  ],
  'data-360-consultant': [
    {
      question: 'What is Data 360 (formerly Customer Data Platform / Data Cloud)?',
      answer: 'Data 360 unifies customer data from multiple sources, creates a single customer identity, and activates that data across Salesforce clouds for personalized experiences.',
    },
    {
      question: 'What experience do I need for Data 360 Consultant?',
      answer: 'You should have Salesforce CRM experience and understanding of data management, marketing, or analytics. Hands-on experience with Data 360 setup, identity resolution, and activation is recommended.',
    },
    {
      question: `What is the Data 360 Consultant passing score and exam fee in ${RELEASE_CURRENT}?`,
      answer: 'The Salesforce Data 360 Consultant exam has 60 scored multiple-choice questions (plus up to 5 unscored), 105 minutes, and a passing score of 70%. The exam fee is $200 USD (retake $100 USD). There is no required prerequisite certification.',
    },
    {
      question: 'What is identity resolution in Data 360 and why does it appear on the exam?',
      answer: 'Identity resolution is the process of matching and merging records from different data sources into a single unified profile (called a Unified Individual). It uses rulesets to reconcile duplicate contacts from CRM, marketing, e-commerce, and other sources. The exam tests how to configure reconciliation rules, match rules, and understand the output, the Unified Individual and its related objects.',
    },
    {
      question: 'What is the difference between a Data Stream and a Data Lake Object in Data 360?',
      answer: 'A Data Stream is the ingestion connector that pulls data into Data 360 from a source (Salesforce CRM, cloud storage, API). A Data Lake Object (DLO) is the raw table where ingested data is stored before mapping. When you map a DLO to a Data Model Object (DMO), the data becomes available for segmentation, activation, and identity resolution.',
    },
  ],
  'crm-analytics-einstein-discovery-consultant': [
    {
      question: 'What is CRM Analytics (formerly Tableau CRM)?',
      answer: 'CRM Analytics is Salesforce\'s analytics platform that provides AI-powered insights, dashboards, and data visualization directly within Salesforce. It includes Einstein Discovery for predictive analytics.',
    },
    {
      question: 'Do I need Tableau experience for CRM Analytics Consultant?',
      answer: 'No, CRM Analytics is different from Tableau. However, understanding data visualization, analytics concepts, and having Salesforce Administrator knowledge is helpful.',
    },
  ],
  'education-cloud-consultant': [
    {
      question: 'What is Education Cloud used for?',
      answer: 'Education Cloud helps educational institutions manage student lifecycle from admissions to graduation, including applications, enrollment, courses, programs, and student engagement.',
    },
    {
      question: 'Do I need education industry experience for Education Cloud Consultant?',
      answer: 'While helpful, it\'s not required. You need Platform Administrator certification and should understand educational processes. Hands-on experience with Education Cloud features is recommended.',
    },
    {
      question: 'When does the Education Cloud Consultant certification retire?',
      answer: 'Salesforce set three dates: the last day to register was July 24, 2026, the last day to take the exam was August 31, 2026, and the credential retires on February 1, 2027. After that it stays on your Trailblazer Profile marked as Retired, and maintenance is no longer required.',
    },
    {
      question: 'What should I take instead of Education Cloud Consultant?',
      answer: 'Salesforce points candidates to the Platform Administrator and Data 360 Consultant exams to validate foundational knowledge, and says comparable learning content is available on Trailhead.',
    },
  ],
  'pardot-consultant': [
    {
      question: 'What is the passing score for the Pardot Consultant exam?',
      answer: 'The passing score for the Salesforce Certified Pardot Consultant exam is 68%. The exam consists of 60 multiple-choice questions, and you have 105 minutes to complete it.',
    },
    {
      question: 'Is the Pardot Consultant certification hard?',
      answer: 'The Pardot Consultant exam is considered intermediate to advanced. It tests not just technical knowledge of the platform but also your ability to design strategic marketing automation solutions for complex business requirements.',
    },
    {
      question: 'What are the prerequisites for the Pardot Consultant certification?',
      answer: 'The only official prerequisite for the Pardot Consultant exam is to first hold the Salesforce Certified Pardot Specialist credential.',
    },
    {
      question: 'What is Account Engagement (formerly Pardot)?',
      answer: 'Account Engagement is Salesforce\'s B2B marketing automation platform that helps marketers generate leads, nurture prospects, and measure marketing ROI through integration with Salesforce CRM.',
    },
    {
      question: 'Do I need Platform Administrator before Pardot Consultant?',
      answer: 'Yes, Platform Administrator is required. You should also have hands-on experience with Account Engagement features like lead scoring, automation, email campaigns, and Salesforce integration.',
    },
  ],
  'marketing-cloud-consultant': [
    {
      question: 'What is Marketing Cloud Engagement?',
      answer: 'Marketing Cloud Engagement (formerly Email Studio) is Salesforce\'s email and cross-channel marketing platform for B2C marketing, including email, SMS, push notifications, and journey orchestration.',
    },
    {
      question: 'What experience do I need for Marketing Cloud Consultant?',
      answer: 'Salesforce Certified Marketing Cloud Engagement Administrator (MCE-Admn-201) is a mandatory prerequisite. Hands-on Marketing Cloud Engagement implementation experience is also recommended.',
    },
  ],
  'nonprofit-cloud': [
    {
      question: 'What is Nonprofit Cloud?',
      answer: 'Nonprofit Cloud helps nonprofit organizations manage programs, cases, donations, and engagement. It includes features for program management, case management, and donor engagement.',
    },
    {
      question: 'Do I need nonprofit experience for Nonprofit Cloud Consultant?',
      answer: 'While helpful, it\'s not required. You need the Platform Administrator certification and should understand nonprofit operations. Hands-on experience with Agentforce Nonprofit (formerly Nonprofit Cloud) is recommended. The exam covers the integrated platform solution only and does not address the managed-package products such as NPSP.',
    },
  ],
  'nonprofit-success-pack-consultant': [
    {
      question: 'What is the Nonprofit Success Pack (NPSP)?',
      answer: 'NPSP is a free, open-source Salesforce solution for nonprofits that includes data model, automation, and features for managing donors, households, donations, and programs.',
    },
    {
      question: 'What\'s the difference between Nonprofit Cloud and NPSP Consultant?',
      answer: 'Nonprofit Cloud is Salesforce\'s native solution. NPSP is a managed package built on Salesforce. The NPSP Consultant cert focuses on implementing and configuring the NPSP package.',
    },
  ],
  'omnistudio-consultant': [
    {
      question: 'What is OmniStudio?',
      answer: 'OmniStudio is a Salesforce Industries solution that enables declarative development of guided experiences, digital flows, and flexible cards for industry-specific use cases.',
    },
    {
      question: 'Do I need Platform Administrator before OmniStudio Consultant?',
      answer: 'Yes, Platform Administrator is recommended. You should have hands-on experience with OmniStudio features like OmniScripts, FlexCards, and DataRaptors.',
    },
  ],
  'revenue-management-consultant': [
    {
      question: 'What is Revenue Cloud?',
      answer: 'Revenue Cloud combines CPQ (Configure, Price, Quote) and Billing to manage the entire quote-to-cash process, including product configuration, pricing, quoting, contracts, and billing.',
    },
    {
      question: 'Do I need CPQ experience for Revenue Cloud Consultant?',
      answer: 'Yes, Revenue Cloud Consultant requires deep CPQ knowledge plus Billing expertise. You should have Platform Administrator certification and hands-on CPQ/Billing experience.',
    },
  ],
  'slack-consultant': [
    {
      question: 'What is Slack integration with Salesforce?',
      answer: 'Slack integration enables teams to collaborate, receive Salesforce notifications, and take actions on Salesforce records directly from Slack channels and workflows.',
    },
    {
      question: 'Do I need Salesforce experience for Slack Consultant?',
      answer: 'Salesforce lists no prerequisite for this exam. The outline is about delivering Slack for a client, so experience with Slack administration and rollouts helps more than Salesforce product knowledge.',
    },
    {
      question: 'What is the Slack Consultant exam format?',
      answer: 'The exam has 60 scored multiple-choice or multiple-select questions, plus up to five unscored questions, with a 90-minute time limit and a 67% passing score. The fee is $200 USD, with a $100 retake fee.',
    },
    {
      question: 'What sections does the Slack Consultant exam cover?',
      answer: 'The official outline has seven sections: Policies and Settings (22%), Learning and Enablement (18%), Delivery and Migration (17%), Grid Design (15%), Discovery (10%), Channel Strategy (10%), and Governance Structure (8%).',
    },
  ],
  'slack-administrator': [
    {
      question: 'What does a Slack Administrator do?',
      answer: 'Slack Administrators configure Slack workspaces, manage channels, set up permissions, configure integrations (including Salesforce), and ensure security and compliance.',
    },
    {
      question: 'Do I need Salesforce knowledge for Slack Administrator?',
      answer: 'While helpful, Salesforce knowledge isn\'t required. You need Slack admin experience. However, understanding Salesforce integration is valuable for the exam.',
    },
  ],
  'email-specialist': [
    {
      question: 'What is Marketing Cloud Email Specialist?',
      answer: 'The Email Specialist certification validates skills in Marketing Cloud Email Studio, including email creation, subscriber management, send management, and email analytics.',
    },
    {
      question: 'Do I need Marketing Cloud Consultant before Email Specialist?',
      answer: 'No, Email Specialist is a standalone certification. However, having Marketing Cloud experience and understanding email marketing best practices is essential.',
    },
    {
      question: 'What is the passing score and exam fee for the Marketing Cloud Email Specialist certification?',
      answer: 'The Salesforce Certified Marketing Cloud Engagement Specialist guide lists 60 multiple-choice questions plus up to five unscored, 90 minutes, and a 67% passing score. Registration is US$200 and retake US$100, plus applicable taxes. No prerequisite is required; check the official guide and booking details before registering.',
    },
    {
      question: 'What are the highest-weight topics on the Email Specialist exam?',
      answer: 'The official outline is Email Marketing Best Practices (10%), Content Creation and Delivery (24%), Marketing Automation (26%), Subscriber and Data Management (26%), and Insights and Analytics (14%). Marketing Automation and Subscriber and Data Management together account for 52% of the published outline.',
    },
    {
      question: 'How long should I study for the Marketing Cloud Email Specialist exam?',
      answer: 'Most candidates with some Marketing Cloud experience study for 4–6 weeks. Hands-on practice in Email Studio, Content Builder, and Automation Studio is essential, reading alone is insufficient. Target 80%+ on timed full mocks (60 Q / 105 min) before booking.',
    },
    {
      question: 'What is the difference between a hard bounce and a soft bounce in Marketing Cloud?',
      answer: 'Hard bounces are permanent delivery failures, the email address is invalid or the server explicitly rejects it. Marketing Cloud automatically marks hard-bounced addresses as Bounced and excludes them from future sends. Soft bounces are temporary failures (mailbox full, server busy): Marketing Cloud retries soft bounces before converting them to bounced status. The exam tests which action Marketing Cloud takes automatically for each bounce type.',
    },
    {
      question: 'What AMPscript functions are most commonly tested in the Email Specialist exam?',
      answer: 'The four most tested AMPscript functions are: Lookup() (retrieve a single value from a Data Extension), LookupRows() (retrieve a full row set), AttributeValue() (get a subscriber attribute value), and IIF() (inline conditional). Also know how to use SET and OUTPUT to assign and display values, and how to reference Data Extension fields inside personalisation strings.',
    },
  ],
  'marketing-cloud-engagement-admin': [
    {
      question: 'What is Marketing Cloud Engagement Admin?',
      answer: 'Marketing Cloud Engagement Admin focuses on administrative tasks like setup, subscriber management, content creation, journey builder, and analytics within Marketing Cloud.',
    },
    {
      question: 'What\'s the difference between Marketing Cloud Admin and Consultant?',
      answer: 'Admin focuses on day-to-day administration and configuration. Consultant focuses on strategy, solution design, and implementing Marketing Cloud solutions for clients.',
    },
  ],
  'aiforce-foundations': [
    {
      question: 'What is the AIforce Foundations exam?',
      answer: 'Salesforce Certified AIforce Foundations (AI-102) is a foundational exam, new for Winter ’27, for business users who want to show they understand how AI connects Salesforce data, business logic and actions to everyday tools. It covers AIforce and the Headless Toolkit (34%), AI Skills (23%), Slack (22%) and Agentforce Coworker (21%).',
    },
    {
      question: 'How much does the AIforce Foundations exam cost?',
      answer: 'The list fee is US$75 and retakes are free. Salesforce is offering an introductory price of US$39 for your first attempt if you register between December 1, 2026 and March 31, 2027 and sit the exam by April 30, 2027.',
    },
    {
      question: 'When can I take the AIforce Foundations exam?',
      answer: 'Registration opened on December 1, 2026. Exam appointments are available from December 21, 2026, online or at a test centre.',
    },
    {
      question: 'Do I need developer or admin experience for AIforce Foundations?',
      answer: 'No. Salesforce says no developer or admin experience is required, there is no prerequisite credential, and candidates are not expected to have set up the Headless Toolkit, HXL or MCP connections. There is no maintenance requirement at this time.',
    },
  ],
  'marketing-cloud-engagement-foundations': [
    {
      question: 'Is Marketing Cloud Engagement Foundations a good starting point?',
      answer: 'Yes. It is an entry-level certification for people building foundational Marketing Cloud Engagement knowledge. The exam covers five published domains; no prior Marketing Cloud experience is required.',
    },
    {
      question: 'What topics are covered in Marketing Cloud Engagement Foundations?',
      answer: 'The official outline has five sections: Marketing Concepts (28%), Marketing Cloud Engagement Basics (22%), Email Sending and Journeys (22%), Data Management (18%), and Reporting and Analytics (10%). It is a broad introduction to Marketing Cloud Engagement rather than a configuration exam.',
    },
  ],
  'mulesoft-integration-foundations': [
    {
      question: 'What is the exam code and fee for the MuleSoft Certified Integration Foundations Associate?',
      answer: 'The MuleSoft Certified Integration Foundations exam (formerly MuleSoft Associate) has a registration fee of $75 USD. It is identified as the MuleSoft Integration Foundations certification in the Trailhead Academy portal.',
    },
    {
      question: 'What is the passing score and retake policy for the MuleSoft Foundations exam?',
      answer: 'The passing score for the MuleSoft Integration Foundations exam is 70%. If you do not pass on your first attempt, the retake fee is currently free.',
    },
    {
      question: 'How many questions are on the MuleSoft Certified Integration Foundations exam?',
      answer: 'The official guide lists 40 scored questions plus up to five unscored questions in 70 minutes. The exam is proctored and available online or at a testing center.',
    },
    {
      question: 'Is MuleSoft Integration Foundations a good starting point?',
      answer: 'Yes, it\'s an entry-level certification for MuleSoft. It covers integration concepts, Anypoint Platform basics, and API design. No prior MuleSoft experience required, but basic IT knowledge helps.',
    },
    {
      question: 'What topics are covered in MuleSoft Integration Foundations?',
      answer: 'The six official domains are Essential integration concepts and terminology (20%), Technical complexities and patterns in integration development (18%), Anypoint Platform for system integration (18%), Roles, responsibilities, and lifecycle of an integration project (17%), Common integration problems, use cases, and technical solutions (17%), and Anypoint Platform for API management (10%).',
    },
    {
      question: 'What is the difference between MuleSoft Integration Foundations and MuleSoft Developer I?',
      answer: 'Integration Foundations ($75, 40 questions, 70 min) is a conceptual entry-level cert focused on API-led connectivity terminology and Anypoint Platform awareness, no coding required. MuleSoft Developer I ($200, 60 questions) is a hands-on technical certification requiring knowledge of Anypoint Studio, DataWeave transformations, and building Mule applications. Foundations suits project team members; Developer I is for practising integration developers.',
    },
    {
      question: 'How hard is the MuleSoft Integration Foundations exam?',
      answer: 'Most candidates find the exam accessible with 1–2 weeks of focused preparation. It tests conceptual understanding: API-led connectivity layers (System, Process, Experience), Anypoint Platform components, and integration terminology. No hands-on coding is required. Candidates with project management or business analyst backgrounds frequently pass with structured study.',
    },
    {
      question: 'How should I study for the MuleSoft Integration Foundations exam?',
      answer: 'Recommended approach: (1) Complete the MuleSoft Integration Foundations preparation trail on Trailhead, (2) Memorise the three API-led connectivity layers and what each does, (3) Understand each Anypoint Platform component: Design Center, API Manager, Runtime Manager, Anypoint Exchange, and Anypoint Studio, (4) Practice with mock questions. Most candidates are ready in 1–2 weeks with 1–2 hours of daily study.',
    },
    {
      question: 'Can I take the MuleSoft Integration Foundations exam online?',
      answer: 'Yes. The exam is available as an online-proctored exam through Pearson VUE (OnVUE), booked via Trailhead Academy, or at a Pearson VUE test center. Online proctoring requires a webcam, stable internet connection, and a quiet private space. Notes and reference materials are not permitted during the exam.',
    },
  ],
  'mulesoft-developer-i': [
    {
      question: 'What programming experience do I need for MuleSoft Developer I?',
      answer: 'You need programming experience (Java, JavaScript, or similar). You should understand APIs, data transformation, and basic integration concepts. MuleSoft uses DataWeave for transformations.',
    },
    {
      question: 'What is MuleSoft used for?',
      answer: 'MuleSoft Anypoint Platform enables API-led connectivity, allowing organizations to connect applications, data, and devices through APIs and integration solutions.',
    },
  ],
  'mulesoft-developer-ii': [
    {
      question: 'What is the difference between MuleSoft Developer I and II?',
      answer: 'Developer I focuses on building basic Mule applications and APIs. Developer II covers advanced topics like error handling, performance optimization, API design patterns, and deployment strategies.',
    },
    {
      question: 'Do I need MuleSoft Developer I before Developer II?',
      answer: 'Yes. The Salesforce Certified MuleSoft Developer credential (Mule-Dev-201, formerly MuleSoft Developer I) is a required prerequisite. Developer II builds on it with production topics: performance and reliability, Maven builds, security in transit and at rest, and monitoring.',
    },
  ],
  'mulesoft-hyperautomation-developer': [
    {
      question: 'What is MuleSoft Hyperautomation?',
      answer: 'Hyperautomation combines RPA (Robotic Process Automation), integration, and automation to automate complex business processes across systems.',
    },
    {
      question: 'Do I need RPA experience for Hyperautomation Developer?',
      answer: 'Yes, you should understand RPA concepts and tools. The certification focuses on combining RPA with MuleSoft integration to create end-to-end automation solutions.',
    },
  ],
  'mulesoft-catalyst-consultant': [
    {
      question: 'What does a MuleSoft Catalyst Consultant do?',
      answer: 'MuleSoft Catalyst Consultants help organizations design integration strategies, recommend API-led connectivity approaches, and guide MuleSoft platform adoption.',
    },
    {
      question: 'Do I need MuleSoft Developer certifications before Catalyst Consultant?',
      answer: 'While not required, having MuleSoft Developer knowledge is helpful. The Catalyst Consultant focuses on strategy and consulting rather than deep technical implementation.',
    },
  ],
  'mulesoft-platform-architect': [
    {
      question: 'What is MuleSoft Platform Architect?',
      answer: 'MuleSoft Platform Architect designs integration architectures using Anypoint Platform, focusing on API-led connectivity, platform governance, and enterprise integration patterns.',
    },
    {
      question: 'Do I need MuleSoft Developer II before Platform Architect?',
      answer: 'Yes, MuleSoft Developer II is recommended. Platform Architect requires deep understanding of MuleSoft architecture, patterns, and platform capabilities.',
    },
  ],
  'mulesoft-integration-architect': [
    {
      question: 'What is the difference between Platform Architect and Integration Architect?',
      answer: 'Platform Architect focuses on Anypoint Platform architecture and governance. Integration Architect focuses on designing complex integration solutions, API design, and integration patterns.',
    },
    {
      question: 'Do I need Platform Architect before Integration Architect?',
      answer: 'No. The official guide lists no prerequisite for MuleSoft Platform Integration Architect. It names the MuleSoft Developer certification as recommended preparation, and MuleSoft Platform Architect is a separate exam, not a requirement.',
    },
  ],
  'b2c-commerce-developer': [
    {
      question: 'What is B2C Commerce (formerly Commerce Cloud)?',
      answer: 'B2C Commerce is Salesforce\'s e-commerce platform for B2C retailers. It enables businesses to create online storefronts, manage products, and process orders.',
    },
    {
      question: 'What programming languages do I need for B2C Commerce Developer?',
      answer: 'You need JavaScript knowledge for storefront customization, ISML (Commerce Cloud\'s templating language), and understanding of e-commerce concepts. Java knowledge is also helpful.',
    },
  ],
  'b2c-commerce-architect': [
    {
      question: 'What does a B2C Commerce Architect do?',
      answer: 'B2C Commerce Architects design e-commerce architectures, plan storefront experiences, integrate with external systems, and ensure performance, security, and scalability.',
    },
    {
      question: 'Do I need B2C Commerce Developer before Architect?',
      answer: 'Yes, B2C Commerce Developer is typically required. Architect builds on development knowledge with focus on architecture, integration patterns, and enterprise design.',
    },
  ],
  'b2c-solution-architect': [
    {
      question: 'What is B2C Solution Architect?',
      answer: 'B2C Solution Architect designs end-to-end B2C solutions combining B2C Commerce with Experience Cloud, integrating commerce, marketing, and customer engagement.',
    },
    {
      question: 'What certifications do I need before B2C Solution Architect?',
      answer: 'You typically need B2C Commerce Architect and Experience Cloud Consultant. The certification focuses on designing integrated B2C customer experiences.',
    },
  ],
  'b2b-solution-architect': [
    {
      question: 'What is B2B Solution Architect?',
      answer: 'B2B Solution Architect designs B2B commerce solutions, focusing on catalog management, pricing, buyer groups, contracts, and B2B-specific commerce features.',
    },
    {
      question: 'What experience do I need for B2B Solution Architect?',
      answer: 'You need B2B Commerce experience and architect-level knowledge. Understanding B2B commerce patterns, catalog management, and buyer journeys is essential.',
    },
  ],
  'b2b-commerce-admin-ap': [
    {
      question: 'What is B2B Commerce Admin Accredited Professional?',
      answer: 'B2B Commerce Admin AP validates skills in configuring and administering B2B Commerce, including catalog setup, pricing, buyer groups, and order management.',
    },
    {
      question: 'Do I need Platform Administrator before B2B Commerce Admin AP?',
      answer: 'Yes, Platform Administrator is recommended. You should have hands-on B2B Commerce experience configuring catalogs, pricing, and buyer management.',
    },
  ],
  'b2b-commerce-developer-ap': [
    {
      question: 'What is B2B Commerce Developer Accredited Professional?',
      answer: 'B2B Commerce Developer AP validates skills in developing and customizing B2B Commerce solutions, including cart customization, checkout flows, and API integration.',
    },
    {
      question: 'Do I need Platform Developer I before B2B Commerce Developer AP?',
      answer: 'Yes, Platform Developer I is recommended. You should have B2B Commerce development experience and understand B2B commerce APIs and customization.',
    },
  ],
  'industries-cpq-developer': [
    {
      question: 'What is Industries CPQ Developer?',
      answer: 'Industries CPQ Developer focuses on developing CPQ solutions for Salesforce Industries (Financial Services, Health, etc.), including industry-specific product configuration and pricing.',
    },
    {
      question: 'Do I need CPQ Administrator before Industries CPQ Developer?',
      answer: 'Yes, CPQ Administrator knowledge is essential. You should also have Platform Developer I and understanding of Salesforce Industries solutions.',
    },
  ],
  'marketing-cloud-engagement-developer': [
    {
      question: 'What is Marketing Cloud Engagement Developer?',
      answer: 'Marketing Cloud Engagement Developer focuses on developing Marketing Cloud solutions using AMPscript, SSJS (Server-Side JavaScript), and Marketing Cloud APIs.',
    },
    {
      question: 'What programming languages do I need for Marketing Cloud Developer?',
      answer: 'You need JavaScript knowledge for SSJS and understanding of AMPscript (Marketing Cloud\'s scripting language). HTML/CSS knowledge is also helpful for email development.',
    },
  ],
  'slack-developer': [
    {
      question: `Are there free Salesforce Slack Developer practice exams for ${RELEASE_CURRENT}?`,
      answer: 'Yes. This page includes free Slack Developer practice questions with explanations for the current Salesforce release so you can test your readiness before paying for the official exam. Use these with hands-on Slack app building practice for best results.',
    },
    {
      question: `How much does the Salesforce Slack Developer exam cost in ${RELEASE_CURRENT}?`,
      answer: 'The Salesforce Slack Developer certification exam fee is commonly listed as $200 USD, with retake pricing often around $100 USD. Check the official Salesforce registration page for your region-specific final price and taxes.',
    },
    {
      question: 'What is the passing score and exam format for the Salesforce Slack Developer certification?',
      answer: 'The Salesforce Slack Developer exam (Slack-Dev-201) has 60 scored multiple-choice questions, plus up to five unscored, a 90-minute time limit, and a passing score of 67% (41 of 60). The exam fee is $200 USD (retake $100 USD). No formal prerequisite, but hands-on Slack app development experience using the Slack API and Bolt Framework is strongly recommended.',
    },
    {
      question: 'What topics are covered in the Salesforce Slack Developer exam?',
      answer: 'The exam covers Slack Platform fundamentals (Block Kit, Events API, Web API), app architecture (Bolt Framework, App Manifests, OAuth, Socket Mode), interactivity (slash commands, modals, shortcuts, actions), distribution and security (workspace permissions, rate limits), and integration patterns (webhooks, external services). Block Kit interactivity and the Bolt Framework are the most heavily tested areas.',
    },
    {
      question: 'How hard is the Salesforce Slack Developer certification?',
      answer: 'The Slack Developer exam is moderately difficult. Candidates with JavaScript or Node.js experience and hands-on Slack app building practice generally find it manageable with 4–6 weeks of preparation. The main challenge is breadth: Block Kit, Events API, Web API, Bolt Framework, OAuth, Socket Mode, modals, shortcuts, and App Home all need to be understood at a working level.',
    },
    {
      question: 'Do I need to know the Bolt Framework for the Slack Developer exam?',
      answer: 'Yes. Bolt is Slack\'s official app development framework for JavaScript, Python, and Java. The exam tests when to use Bolt, how it handles events and actions, and how it abstracts OAuth and payload verification. Understand the difference between using the raw Slack Web API vs Bolt, and be able to identify correct event handler patterns in code examples.',
    },
    {
      question: 'What is the difference between the Slack Events API and the Web API?',
      answer: 'The Events API is push-based: Slack sends event payloads to your app\'s endpoint when subscribed events occur (message posted, user joined, reaction added). The Web API is a request/response HTTP API your app calls to take actions (post messages, open modals, update profiles). Apps use both: Events API to listen and react, Web API to act. Socket Mode delivers Events API payloads over WebSocket instead of HTTP, eliminating the need for a public endpoint.',
    },
  ],
  'omnistudio-developer': [
    {
      question: 'What is OmniStudio Developer?',
      answer: 'OmniStudio Developer focuses on developing OmniStudio solutions including OmniScripts, FlexCards, DataRaptors, and integration procedures for Salesforce Industries.',
    },
    {
      question: 'What programming experience do I need for OmniStudio Developer?',
      answer: 'You need JavaScript knowledge for OmniStudio scripting. Understanding of OmniStudio components, DataRaptors, and integration procedures is essential.',
    },
  ],
  'cpq-administrator': [
    {
      question: 'What is CPQ Administrator?',
      answer: 'CPQ Administrator validates skills in configuring Salesforce CPQ (Configure, Price, Quote), including products, pricing rules, quote configuration, and CPQ automation.',
    },
    {
      question: 'Do I need Platform Administrator before CPQ Administrator?',
      answer: 'Yes, Platform Administrator is required. You should have hands-on CPQ experience configuring products, price rules, and quote processes.',
    },
    {
      question: `What is the CPQ Administrator passing score and exam fee in ${RELEASE_CURRENT}?`,
      answer: 'The Salesforce CPQ Specialist exam has 60 multiple-choice questions, 105 minutes, and a passing score of 65%. The exam fee is $200 USD (retake $100 USD). It is commonly called CPQ Administrator and Platform Administrator certification is required.',
    },
    {
      question: 'What are the highest-weight topics in the CPQ Administrator exam?',
      answer: 'The top sections are: Bundle Configurations (25%), Pricing (20%), and Quote Templates (15%). Together these cover 60% of the exam. Focus on option constraints, configuration attributes, price rules (lookup and formula rules), discount schedules, and quote line editor behavior.',
    },
    {
      question: 'What is the difference between a price rule and a discount schedule in Salesforce CPQ?',
      answer: 'A price rule evaluates conditions and injects a calculated price into a field; it is logic-driven and can reference lookup tables, formulas, or custom fields. A discount schedule applies tiered or block discounts based on quantity or term; it is data-driven and configured on the product directly. Both can apply simultaneously and the exam tests when to use each.',
    },
  ],
  'business-analyst': [
    {
      question: 'What does a Salesforce Business Analyst do?',
      answer: 'Salesforce Business Analysts gather requirements, analyze business processes, design Salesforce solutions, and bridge the gap between business stakeholders and technical teams.',
    },
    {
      question: 'Do I need technical experience for Business Analyst certification?',
      answer: 'No, Business Analyst focuses on business analysis skills rather than technical implementation. However, understanding Salesforce capabilities is essential.',
    },
    {
      question: `What is the Business Analyst passing score and exam fee in ${RELEASE_CURRENT}?`,
      answer: 'The Salesforce Business Analyst exam has 60 multiple-choice questions, 105 minutes, and a passing score of 72%. The exam fee is $200 USD (retake $100 USD). There is no formal prerequisite, though Salesforce recommends admin experience.',
    },
    {
      question: 'What are the main topic areas in the Salesforce Business Analyst exam?',
      answer: 'The official outline has six sections: Collaboration with Stakeholders (23%), Requirements (18%), User Stories (18%), Customer Discovery (17%), Business Process Mapping (12%), and Development Support and User Acceptance (12%). The first three account for 59% of the exam. Focus on user story formats (As a... I want... So that...), acceptance criteria, process mapping, and eliciting requirements from stakeholders.',
    },
    {
      question: 'What makes the Business Analyst exam harder than expected?',
      answer: 'Most candidates underestimate the depth of process analysis and stakeholder management questions. The exam is scenario-based; you must identify the best BA action for a given situation. Common traps: choosing a solution before understanding the root problem, skipping stakeholder validation steps, or writing user stories without clear acceptance criteria.',
    },
  ],
  'agentforce-specialist': [
    {
      question: 'Is the Salesforce Agentforce Specialist exam hard?',
      answer:
        'Difficulty depends on your experience. Use the official objectives to assess gaps in prompt engineering, Data 360, AI agents, testing and deployment, governance, and multi-agent orchestration. Hands-on configuration and testing can support preparation; no candidate pass-rate or section-difficulty statistics are established here.',
    },
    {
      question: 'What is Agentforce?',
      answer: 'Agentforce is Salesforce\'s AI-powered agent solution that helps automate customer interactions using AI agents that can answer questions and perform tasks.',
    },
    {
      question: 'Do I need Platform Administrator before Agentforce Specialist?',
      answer: 'No prerequisite certification is required. Salesforce recommends Platform Administrator and Platform App Builder certifications; recommendations are not eligibility requirements.',
    },
    {
      question: 'What passing score and fees does the Agentforce Specialist exam guide list?',
      answer: 'The official guide lists 60 multiple-choice questions plus up to five unscored, 105 minutes, and a 72% passing score. Registration is US$200 and retake US$100, plus applicable taxes. Confirm current booking details with Salesforce.',
    },
    {
      question: 'What topics are covered in the Agentforce Specialist exam?',
      answer: 'The official domains are Prompt Engineering (20%), Data 360 Fundamentals (20%), AI Agents (35%), Testing, Deployment, and Maintenance (10%), Governance and Observability (10%), and Multi-Agent Orchestration (5%). Use the linked Salesforce exam guide for the detailed objectives.',
    },
    {
      question: 'What is the Einstein Trust Layer and why is it important for Agentforce?',
      answer: 'The Einstein Trust Layer provides AI security and privacy services, but Salesforce documents pattern-based and field-based data masking as disabled for agents. Do not assume automatic PII masking. Salesforce documents zero data retention for third-party LLM providers; supported services and audit behavior depend on the agent type and configuration.',
    },
    {
      question: 'What is the difference between an Agentforce Topic and an Agentforce Action?',
      answer: 'A Topic defines an area of expertise, it tells the agent when a request falls within its scope (via a natural language description) and provides the context, instructions, and available Actions for that domain. An Action is the discrete task the agent executes within a Topic: this could be a Flow, an Apex method, an external API call, a Prompt Template, or a standard action like escalating to a human agent. Think of Topics as "departments" and Actions as "tasks within that department." The exam frequently presents a requirement and asks whether to configure a Topic, an Action, or both.',
    },
    {
      question: 'What are Guardrails in Agentforce and how do they differ from Agent Instructions?',
      answer: 'Guardrails are negative constraints, explicit rules for what the agent must never do or say (e.g., "never make pricing commitments", "never discuss competitor products"). Agent Instructions are positive directives, they define the agent\'s persona, tone, response style, and scope. Guardrails prevent harmful or off-brand behaviour; Instructions guide on-brand, effective responses. The exam tests knowledge of both and asks candidates to identify which configuration element prevents a specific unwanted agent behaviour.',
    },
    {
      question: 'How does Data Cloud grounding work with Agentforce?',
      answer: 'Data Cloud grounding provides Agentforce agents with access to unified customer profiles across all data sources, not just standard Salesforce CRM data. When Data Cloud grounding is enabled, the agent can retrieve real-time, consolidated customer context (purchase history, service interactions, marketing engagement) to produce more accurate, personalised responses. Without Data Cloud, the agent can only access data through explicit Flow or API actions triggered by the agent. The exam distinguishes between merge field grounding (from CRM records) and Data Cloud grounding (unified profiles across multiple data sources).',
    },
    {
      question: 'What channels can Agentforce agents be deployed on?',
      answer: 'Agentforce agents can be deployed across Experience Cloud sites, Salesforce-embedded web chat, Slack, and messaging channels including SMS and WhatsApp. Each channel has specific configuration requirements: Experience Cloud channels require the agent to be activated on an Experience Cloud site; Slack channels require the Slack integration. The exam tests which channel configuration steps are required and how the human escalation (handoff) works differently across channels.',
    },
    {
      question: 'What is the recommended study approach for Agentforce Specialist?',
      answer: 'Start with the linked official exam guide and learning resources. Practice configuring agents, topics, actions, prompt templates, grounding, testing, deployment, and governance in an appropriate hands-on environment. Review documented Trust Layer limitations. These are study suggestions, not a demonstrated pass-rate benefit or a guarantee that a release-labelled resource matches the delivered exam.',
    },
    {
      question: 'How is Agentforce Specialist different from the AI Associate certification?',
      answer: 'Salesforce retired AI Associate in February 2026; its learning notes are historical, not a current exam-booking path. Agentforce Specialist focuses on configuring and managing agents, with objectives covering prompt engineering, Data 360, AI agents, testing and deployment, governance, and multi-agent orchestration. No prerequisite certification is required. See Salesforce\'s current Agentblazer learning and Agentforce Specialist resources.',
    },
  ],
  'application-architect': [
    {
      question: "What is the Salesforce Certified Application Architect credential?",
      answer: "It is a composite credential with no exam of its own. Salesforce awards it automatically when you hold four certifications: Platform App Builder, Platform Developer, Platform Data Architect and Platform Sharing and Visibility Architect.",
    },
    {
      question: "How much does Application Architect cost?",
      answer: "There is no fee for the credential itself. The four component exams cost $1,200 in total: Platform App Builder $200, Platform Developer $200, Platform Data Architect $400 and Platform Sharing and Visibility Architect $400, plus taxes.",
    },
    {
      question: "Which certifications do I need for Application Architect?",
      answer: "Exactly four: Platform App Builder, Platform Developer, Platform Data Architect and Platform Sharing and Visibility Architect. No other certification is required, and you can take them in any order.",
    },
    {
      question: "What comes after Application Architect?",
      answer: "Application Architect and System Architect together are the prerequisites for the Certified Technical Architect (CTA) stages. Platform Developer counts toward both, so System Architect needs three more exams.",
    },
  ],
  'integration-architect': [
    {
      question: 'What is Integration Architect?',
      answer: 'Integration Architect designs integration solutions, understands integration patterns, and ensures secure, scalable integrations between Salesforce and external systems.',
    },
    {
      question: 'Do I need Application Architect before Integration Architect?',
      answer: 'No. Salesforce lists no prerequisite for the Platform Integration Architect exam (Plat-Arch-204). It is one of the four component exams of the System Architect credential, so passing it counts toward System Architect rather than requiring it.',
    },
  ],
  'sharing-visibility-architect': [
    {
      question: 'What is Sharing and Visibility Architect?',
      answer: 'Sharing and Visibility Architect designs secure, scalable sharing models, understands data access patterns, and ensures proper visibility and security in Salesforce orgs.',
    },
    {
      question: 'Do I need Application Architect before Sharing and Visibility Architect?',
      answer: 'No. Salesforce lists no prerequisite for the Platform Sharing and Visibility Architect exam (Plat-Arch-205). It is one of the four component exams of the Application Architect credential, so passing it counts toward Application Architect rather than requiring it.',
    },
  ],
  'system-architect': [
    {
      question: "What is the Salesforce Certified System Architect credential?",
      answer: "It is a composite credential with no exam of its own. Salesforce awards it automatically when you hold four certifications: Platform Developer, Platform Integration Architect, Platform Identity and Access Management Architect and Platform Development Lifecycle and Deployment Architect.",
    },
    {
      question: "How much does System Architect cost?",
      answer: "There is no fee for the credential itself. The four component exams cost $1,400 in total: Platform Developer $200, Platform Integration Architect $400, Platform Identity and Access Management Architect $400 and Platform Development Lifecycle and Deployment Architect $400, plus taxes.",
    },
    {
      question: "Which certifications do I need for System Architect?",
      answer: "Exactly four: Platform Developer, Platform Integration Architect, Platform Identity and Access Management Architect and Platform Development Lifecycle and Deployment Architect. Application Architect is not a prerequisite, and you can take the four exams in any order.",
    },
    {
      question: "What comes after System Architect?",
      answer: "System Architect and Application Architect together are the prerequisites for the Certified Technical Architect (CTA) stages. Platform Developer counts toward both credentials.",
    },
  ],
  'identity-access-management-architect': [
    {
      question: 'What is Identity and Access Management Architect?',
      answer: 'Identity and Access Management Architect designs identity solutions, SSO implementations, user provisioning, and ensures secure access management across systems.',
    },
    {
      question: 'Do I need Application Architect before Identity Architect?',
      answer: 'No. Salesforce lists no prerequisite for the Platform Identity and Access Management Architect exam (Plat-Arch-203). It is one of the four component exams of the System Architect credential, so passing it counts toward System Architect rather than requiring it.',
    },
  ],
  'dev-lifecycle-deployment-architect': [
    {
      question: 'What is Development Lifecycle and Deployment Architect?',
      answer: 'Dev Lifecycle and Deployment Architect designs deployment strategies, CI/CD pipelines, release management, and ensures proper governance for Salesforce deployments.',
    },
    {
      question: 'Do I need Application Architect before Dev Lifecycle Architect?',
      answer: 'No. Salesforce lists no prerequisite for the Platform Development Lifecycle and Deployment Architect exam (Plat-Arch-202). It is one of the four component exams of the System Architect credential, so passing it counts toward System Architect rather than requiring it.',
    },
  ],
  'technical-architect-evaluation': [
    {
      question: "What is the Technical Architect - Architect Evaluation?",
      answer: "It is the first of the two CTA stages: a 135-minute live session with a single CTA judge. You get 60 minutes to read a hypothetical scenario and design a solution, 30 minutes to present it, 30 minutes of questions and answers, and 15 minutes of feedback and discussion.",
    },
    {
      question: "Is the Architect Evaluation a multiple-choice exam?",
      answer: "No. There are no multiple-choice questions. You are assessed on the architecture you design for the scenario, how clearly you present it, and how well you justify your decisions under questioning.",
    },
    {
      question: "What certifications do I need before the Architect Evaluation?",
      answer: "Both Salesforce Certified Application Architect and Salesforce Certified System Architect are required. System Architect is not part of Application Architect; they are separate credentials with four component exams each, sharing Platform Developer.",
    },
    {
      question: "How much does the Architect Evaluation cost?",
      answer: "The fee is $1,500 and a retake is $750, plus applicable taxes. Passing it makes you eligible to book the Architect Review Board, which is $4,500.",
    },
  ],
  'technical-architect-review-board': [
    {
      question: "What is the Technical Architect - Architect Review Board?",
      answer: "It is the final CTA stage. You are given a hypothetical enterprise scenario, design a solution, present it, and defend it in a question-and-answer session with a panel of CTA judges.",
    },
    {
      question: "Do I need to pass the Architect Evaluation before the Review Board?",
      answer: "Yes. Passing the Technical Architect - Architect Evaluation is the prerequisite for the Review Board.",
    },
    {
      question: "How much does the Architect Review Board cost?",
      answer: "The fee is $4,500 and a retake is $2,250, plus applicable taxes.",
    },
    {
      question: "How should I prepare for the Review Board?",
      answer: "Run full mock boards with experienced architects acting as judges. Practise presenting a complete solution within the time allowed and answering challenges to your security, data, integration and governance decisions.",
    },
  ],
  'heroku-architect': [
    {
      question: 'What is Heroku Architect?',
      answer: 'Heroku Architect designs cloud-native application architectures on Heroku, focusing on scaling, performance, security, and integration with Salesforce and other systems.',
    },
    {
      question: 'What experience do I need for Heroku Architect?',
      answer: 'You need Heroku development experience and architect-level knowledge. Understanding cloud architecture, scaling strategies, and Heroku platform capabilities is essential.',
    },
  ],
  'heroku-developer-ap': [
    {
      question: 'What is Heroku Developer Accredited Professional?',
      answer: 'Heroku Developer AP validates skills in developing and deploying applications on Heroku, including dyno management, add-ons, buildpacks, and deployment strategies.',
    },
    {
      question: 'What programming experience do I need for Heroku Developer AP?',
      answer: 'You need programming experience (Ruby, Node.js, Python, Java, etc.) and understanding of cloud application development. Heroku supports multiple languages.',
    },
  ],
  'tableau-architect': [
    {
      question: 'What is Tableau Architect?',
      answer: 'Tableau Architect designs enterprise Tableau architectures, plans governance, security, scalability, and ensures optimal performance for Tableau Server and Tableau Cloud deployments.',
    },
    {
      question: 'What experience do I need for Tableau Architect?',
      answer: 'You need Tableau Server administration experience and architect-level knowledge. Understanding enterprise analytics architecture and Tableau platform capabilities is essential.',
    },
  ],
  'tableau-consultant': [
    {
      question: 'What does a Tableau Consultant do?',
      answer: 'Tableau Consultants design Tableau solutions, gather requirements, create visualizations, build dashboards, and help organizations get value from Tableau.',
    },
    {
      question: 'Do I need Tableau experience for Tableau Consultant?',
      answer: 'Yes, you need Tableau Desktop and Server experience. The certification focuses on consulting skills, solution design, and stakeholder engagement.',
    },
  ],
  'tableau-data-analyst': [
    {
      question: 'What is Tableau Data Analyst?',
      answer: 'Tableau Data Analyst validates skills in analyzing data, creating calculations, building visualizations, and designing dashboards using Tableau Desktop.',
    },
    {
      question: 'What\'s the difference between Tableau Desktop Foundations and Data Analyst?',
      answer: 'Desktop Foundations is entry-level covering basics. Data Analyst is intermediate-level covering advanced calculations, LOD expressions, and complex visualizations.',
    },
    {
      question: 'What is the passing score and exam fee for the Salesforce Certified Tableau Data Analyst?',
      answer: 'The Tableau Data Analyst exam has 60 questions, 105 minutes, and a passing score of 65%. The exam fee is $200 USD (retake $100 USD). No formal prerequisite, though Salesforce recommends Tableau Desktop experience and real-world data analysis practice before attempting.',
    },
    {
      question: 'What topics are covered in the Tableau Data Analyst exam?',
      answer: 'The exam covers: connecting to and preparing data (live vs extract, data types, joins, blending), data analysis (LOD expressions, table calculations, parameters, sets), visualisation design (chart selection, formatting, filters, context filters), dashboards and stories (actions, layout, performance), and sharing and collaboration (publishing, permissions, Tableau Server/Cloud). LOD expressions and table calculations are the highest-difficulty topics.',
    },
    {
      question: 'What is the difference between a FIXED, INCLUDE, and EXCLUDE LOD expression in Tableau?',
      answer: 'FIXED computes an aggregate at a declared dimension level, independent of the view\'s dimensions, used for totals or ratios that must not change as the view changes. INCLUDE adds dimensions to the view\'s existing level of detail, computing at a finer granularity. EXCLUDE removes dimensions from the view\'s level, computing at a coarser level. On the exam: "regardless of the view" → FIXED; "per customer within each region" → INCLUDE; "average across all products, ignoring the product filter" → EXCLUDE.',
    },
    {
      question: 'How long should I study for the Tableau Data Analyst exam?',
      answer: 'Most candidates need 4–6 weeks of preparation with hands-on Tableau Desktop practice as the core activity. Theory alone is not sufficient, build real dashboards, practise LOD expressions in a workbook, and experiment with context filters and table calculations. Target 75%+ on practice assessments before booking. The exam tests applied knowledge, not just definitions.',
    },
    {
      question: 'What is the difference between data blending and data joining in Tableau?',
      answer: 'Joining combines tables from the same data source connection at query time, the result is a single table sent to Tableau. Blending links two separate data source connections at the view level: Tableau queries each source independently and combines aggregated results on a common linking dimension. Use joining when tables are in the same database; use blending when data lives in different systems that cannot share a connection.',
    },
  ],
  'tableau-desktop-foundations': [
    {
      question: 'Is the Tableau Desktop Foundations exam worth it?',
      answer: 'Yes, the Tableau Desktop Foundations exam is worth it for professionals looking to validate their core data visualization skills. It serves as a strong starting point before pursuing the more advanced Tableau Desktop Specialist or Certified Data Analyst certifications.',
    },
    {
      question: 'What is the passing score for the Tableau Desktop Foundations exam?',
      answer: 'The official guide lists a 48% passing score for the English exam, with 40 scored items in 70 minutes. The fee is $75 and the retake is free.',
    },
    {
      question: 'How do I prepare for the Tableau Desktop Foundations exam?',
      answer: 'Preparation should focus on connecting to data, basic mapping, creating calculated fields, and building dashboards. Using a structured study guide that follows the official exam domains is the most efficient path to success.',
    },
    {
      question: 'Is Tableau Desktop Foundations a good starting point?',
      answer: 'Yes, it\'s an entry-level certification for Tableau. It covers connecting to data, creating basic visualizations, and building simple dashboards. No prior Tableau experience required.',
    },
    {
      question: 'What topics are covered in Tableau Desktop Foundations?',
      answer: 'The exam covers connecting to and preparing data (23%), exploring and analyzing data (37%), sharing insights (25%), and understanding Tableau concepts (15%).',
    },
  ],
  'tableau-server-administrator': [
    {
      question: 'What does a Tableau Server Administrator do?',
      answer: 'Tableau Server Administrators install, configure, and manage Tableau Server, including user management, security, content management, and performance monitoring.',
    },
    {
      question: 'Do I need Tableau Desktop experience before Server Administrator?',
      answer: 'While helpful, it\'s not required. Server Administrator focuses on server administration rather than visualization creation. System administration knowledge is more important.',
    },
  ],
  'ux-designer': [
    {
      question: 'What does a Salesforce UX Designer do?',
      answer: 'Salesforce UX Designers design user experiences on the Salesforce platform, conduct research, create prototypes, and ensure accessible, user-friendly interfaces.',
    },
    {
      question: 'Do I need Salesforce technical knowledge for UX Designer?',
      answer: 'While helpful, deep technical knowledge isn\'t required. You need UX/design experience and understanding of Salesforce platform capabilities and constraints.',
    },
  ],
  'strategy-designer': [
    {
      question: 'What does a Strategy Designer do?',
      answer: 'Strategy Designers use design methods to create experience strategies on the Salesforce platform, focusing on discovery, solution design, and stakeholder engagement.',
    },
    {
      question: 'What experience do I need for Strategy Designer?',
      answer: 'You need design and strategy experience, understanding of design thinking, and knowledge of Salesforce platform capabilities. Technical implementation knowledge is helpful but not required.',
    },
  ],
  'sales-foundations': [
    {
      question: 'How long is the Agentforce Sales Foundations exam?',
      answer: 'The Salesforce exam guide lists 105 minutes. Trailhead Academy lists 70 minutes. Check the time shown when booking your exam.',
    },
    {
      question: 'What is Sales Foundations?',
      answer: 'Sales Foundations validates foundational sales knowledge and Salesforce CRM basics, focusing on sales processes, customer-centric methodology, and using Salesforce for sales.',
    },
    {
      question: 'Is Sales Foundations a good starting point?',
      answer: 'Yes, it\'s designed for sales professionals new to Salesforce. It covers sales fundamentals and basic Salesforce CRM usage. No technical knowledge required.',
    },
  ],
  // Accredited Professional certifications
  'advanced-field-service-ap': [
    {
      question: 'What is Advanced Field Service Accredited Professional?',
      answer: 'Advanced Field Service AP validates advanced skills in Field Service configuration, scheduling optimization, mobile execution, and field service best practices.',
    },
    {
      question: 'Do I need Field Service Consultant before Advanced Field Service AP?',
      answer: 'While not required, Field Service Consultant knowledge is helpful. You should have advanced Field Service experience and Platform Administrator certification.',
    },
  ],
  'communications-cloud-ap': [
    {
      question: 'What is Communications Cloud Accredited Professional?',
      answer: 'Communications Cloud AP validates skills in configuring Communications Cloud for SMS, voice, and messaging channels, including channel setup and flow configuration.',
    },
    {
      question: 'Do I need Platform Administrator before Communications Cloud AP?',
      answer: 'Yes, Platform Administrator is recommended. You should have hands-on Communications Cloud experience configuring channels and messaging flows.',
    },
  ],
  'consumer-goods-cloud-ap': [
    {
      question: 'What is Consumer Goods Cloud Accredited Professional?',
      answer: 'Consumer Goods Cloud AP validates skills in configuring Consumer Goods Cloud for retail execution, including visit management, surveys, orders, and retail analytics.',
    },
    {
      question: 'What experience do I need for Consumer Goods Cloud AP?',
      answer: 'You need Platform Administrator certification and Consumer Goods Cloud experience. Understanding retail execution and field sales processes is essential.',
    },
  ],
  'consumer-goods-tpm-ap': [
    {
      question: 'What is Consumer Goods TPM Accredited Professional?',
      answer: 'Consumer Goods TPM AP validates skills in Trade Promotion Management, including promotion planning, budget management, execution tracking, and TPM analytics.',
    },
    {
      question: 'Do I need Consumer Goods Cloud AP before TPM AP?',
      answer: 'While helpful, it\'s not required. However, understanding Consumer Goods Cloud and trade promotion management processes is essential.',
    },
  ],
  'contact-center-ap': [
    {
      question: 'What is Contact Center Accredited Professional?',
      answer: 'Contact Center AP validates skills in configuring Contact Center solutions, including omnichannel routing, flows, and contact center analytics.',
    },
    {
      question: 'Do I need Service Cloud Consultant before Contact Center AP?',
      answer: 'While helpful, it\'s not required. You need Platform Administrator certification and Contact Center configuration experience.',
    },
  ],
  'cpq-billing-ap': [
    {
      question: 'What is CPQ and Billing Accredited Professional?',
      answer: 'CPQ and Billing AP validated CPQ and Billing implementation skills. The retired Summer ’24 guide listed 35 scored questions plus up to five unscored questions, 60 minutes, a 74% passing score, and a $150 fee.',
    },
    {
      question: 'Do I need CPQ Administrator before CPQ and Billing AP?',
      answer: 'No. The official CPQ and Billing AP guide listed no prerequisite. CPQ and Billing experience was recommended preparation, not an eligibility requirement.',
    },
  ],
  'energy-utilities-ap': [
    {
      question: 'What is Energy and Utilities Accredited Professional?',
      answer: 'Energy and Utilities AP validates skills in configuring Energy and Utilities Cloud, including service territory management, work orders, and asset management.',
    },
    {
      question: 'What experience do I need for Energy and Utilities AP?',
      answer: 'You need Platform Administrator certification and Energy and Utilities Cloud experience. Understanding utility operations and field service is helpful.',
    },
  ],
  'financial-services-cloud-ap': [
    {
      question: 'What is Financial Services Cloud Accredited Professional?',
      answer: 'Financial Services Cloud AP validates skills in configuring Financial Services Cloud, including household management, financial accounts, goals, and FSC data model.',
    },
    {
      question: 'Do I need Platform Administrator before Financial Services Cloud AP?',
      answer: 'No. The official guide lists no prerequisite for the Agentforce Financial Services Professional exam. Platform Administrator knowledge and hands-on Financial Services Cloud experience are useful preparation, not requirements.',
    },
  ],
  'health-cloud-ap': [
    {
      question: 'What is Health Cloud Accredited Professional?',
      answer: 'Health Cloud AP validates skills in configuring Health Cloud, including care plans, care teams, patient management, and health care workflows.',
    },
    {
      question: 'What experience do I need for Health Cloud AP?',
      answer: 'You need Platform Administrator certification and Health Cloud experience. Understanding healthcare processes and care management is helpful.',
    },
  ],
  'loyalty-management-ap': [
    {
      question: 'What is Loyalty Management Accredited Professional?',
      answer: 'Loyalty Management AP validates skills in configuring loyalty programs, including program setup, points management, rewards, and member engagement.',
    },
    {
      question: 'Do I need Platform Administrator before Loyalty Management AP?',
      answer: 'Yes, Platform Administrator is recommended. You should have Loyalty Management experience and understand loyalty program operations.',
    },
  ],
  'manufacturing-cloud-ap': [
    {
      question: 'What is Manufacturing Cloud Accredited Professional?',
      answer: 'Manufacturing Cloud AP validates skills in configuring Manufacturing Cloud, including work orders, production management, and manufacturing operations.',
    },
    {
      question: 'What experience do I need for Manufacturing Cloud AP?',
      answer: 'You need Platform Administrator certification and Manufacturing Cloud experience. Understanding manufacturing processes and operations is essential.',
    },
  ],
  'marketing-cloud-advanced-cross-channel-ap': [
    {
      question: 'What is Marketing Cloud Advanced Cross-Channel Accredited Professional?',
      answer: 'Marketing Cloud Advanced Cross-Channel AP validates advanced skills in cross-channel marketing, including journey orchestration, email, SMS, and multi-channel strategies.',
    },
    {
      question: 'Do I need Marketing Cloud Consultant before Advanced Cross-Channel AP?',
      answer: 'Yes, Marketing Cloud Consultant knowledge is recommended. You should have advanced Marketing Cloud experience and cross-channel marketing expertise.',
    },
  ],
  'marketing-cloud-intelligence-ap': [
    {
      question: 'What is Marketing Cloud Intelligence Accredited Professional?',
      answer: 'Marketing Cloud Intelligence AP validates skills in Marketing Cloud Intelligence (formerly Datorama), including data models, insights, Ad Studio, and marketing analytics.',
    },
    {
      question: 'What experience do I need for Marketing Cloud Intelligence AP?',
      answer: 'You need Marketing Cloud experience and understanding of marketing analytics. Experience with Marketing Cloud Intelligence platform is essential.',
    },
  ],
  'marketing-cloud-personalization-ap': [
    {
      question: 'What is Marketing Cloud Personalization Accredited Professional?',
      answer: 'Marketing Cloud Personalization AP validates skills in personalization strategy, web and mobile personalization, and creating personalized customer experiences.',
    },
    {
      question: 'Do I need Marketing Cloud Consultant before Personalization AP?',
      answer: 'Yes, Marketing Cloud Consultant knowledge is recommended. You should have Marketing Cloud Personalization experience and personalization strategy expertise.',
    },
  ],
  'media-cloud-ap': [
    {
      question: 'What is Media Cloud Accredited Professional?',
      answer: 'Media Cloud AP validates skills in configuring Media Cloud, including media management, content distribution, and media industry-specific features.',
    },
    {
      question: 'What experience do I need for Media Cloud AP?',
      answer: 'You need Platform Administrator certification and Media Cloud experience. Understanding media industry processes and content management is helpful.',
    },
  ],
  'net-zero-cloud-ap': [
    {
      question: 'What is Net Zero Cloud Accredited Professional?',
      answer: 'Net Zero Cloud AP validates skills in configuring Net Zero Cloud for sustainability tracking, including carbon tracking, goals, and sustainability reporting.',
    },
    {
      question: 'Do I need Platform Administrator before Net Zero Cloud AP?',
      answer: 'Yes, Platform Administrator is recommended. You should have Net Zero Cloud experience and understand sustainability tracking and reporting.',
    },
  ],
  'order-management-admin-ap': [
    {
      question: 'What is Order Management Admin Accredited Professional?',
      answer: 'Order Management Admin AP validates skills in configuring Order Management, including orchestration, fulfillment, and order management workflows.',
    },
    {
      question: 'What experience do I need for Order Management Admin AP?',
      answer: 'You need Platform Administrator certification and Order Management experience. Understanding order fulfillment and supply chain processes is helpful.',
    },
  ],
  'order-management-developer-ap': [
    {
      question: 'What is Order Management Developer Accredited Professional?',
      answer: 'Order Management Developer AP validates skills in developing Order Management solutions, including customization, API integration, and order management development.',
    },
    {
      question: 'Do I need Platform Developer I before Order Management Developer AP?',
      answer: 'Yes, Platform Developer I is recommended. You should have Order Management development experience and understand Order Management APIs.',
    },
  ],
  'process-automation-ap': [
    {
      question: 'What is Process Automation Accredited Professional?',
      answer: 'Process Automation AP validates skills in Flow, Process Builder, and automation best practices, including designing and implementing automation solutions.',
    },
    {
      question: 'Do I need Platform Administrator before Process Automation AP?',
      answer: 'Yes, Platform Administrator is recommended. You should have extensive Flow and Process Builder experience and understand automation patterns.',
    },
  ],
  'public-sector-solutions-ap': [
    {
      question: 'What is Public Sector Solutions Accredited Professional?',
      answer: 'Public Sector Solutions AP validates skills in configuring Public Sector Solutions, including government-specific features, compliance, and public sector workflows.',
    },
    {
      question: 'What experience do I need for Public Sector Solutions AP?',
      answer: 'You need Platform Administrator certification and Public Sector Solutions experience. Understanding government processes and compliance is helpful.',
    },
  ],
  'administrator-practice-test': [
    {
      question: 'What is the Platform Administrator Practice Test?',
      answer: 'The Practice Test is a non-proctored exam that simulates the real Platform Administrator exam. It helps you assess readiness and identify knowledge gaps before taking the actual exam.',
    },
    {
      question: 'Does the Practice Test count toward certification?',
      answer: 'No, the Practice Test does not count toward certification. It\'s a study tool to help you prepare. You still need to pass the actual Platform Administrator exam to earn the certification.',
    },
  ],
  'email-specialist-practice-test': [
    {
      question: 'What is the Email Specialist Practice Test?',
      answer: 'The Practice Test is a non-proctored exam that simulates the real Marketing Cloud Email Specialist exam. It helps you assess readiness before taking the actual certification exam.',
    },
    {
      question: 'Does the Practice Test count toward certification?',
      answer: 'No, the Practice Test does not count toward certification. It\'s a study tool. You still need to pass the actual Email Specialist exam to earn the certification.',
    },
  ],
  'pardot-specialist': [
    {
      question: 'What is Account Engagement (Pardot) Specialist?',
      answer: 'Account Engagement Specialist validates skills in Account Engagement basics, lead management, email automation, and reporting. It\'s a foundational certification for Pardot users.',
    },
    {
      question: 'Do I need Platform Administrator before Pardot Specialist?',
      answer: 'While not required, Platform Administrator knowledge is helpful. You should have Account Engagement (Pardot) experience and understand B2B marketing automation.',
    },
  ],
}

/** Optional overrides for the four generic base FAQs (People Also Ask–style wording per high-value slug). */
const CERT_BASE_FAQ_OVERRIDES: Partial<
  Record<
    string,
    Partial<
      Record<
        'coverage' | 'freeQuestions' | 'prepare' | 'officialOutline',
        FaqItem
      >
    >
  >
> = {
  'agentforce-specialist': {
    coverage: {
      question: `What is on the Salesforce Certified Agentforce Specialist exam syllabus (${TITLE_YEAR})?`,
      answer: 'The official guide lists six domains: Prompt Engineering (20%), Data 360 Fundamentals (20%), AI Agents (35%), Testing, Deployment, and Maintenance (10%), Governance and Observability (10%), and Multi-Agent Orchestration (5%). Follow the linked issuer guide for detailed objectives and current requirements.',
    },
    freeQuestions: {
      question: 'Are there free Salesforce Agentforce Specialist practice questions?',
      answer:
        'Yes. This page includes original sample questions with explanations. They are not official Salesforce exam items, and performance on this practice set does not predict or guarantee an exam result.',
    },
    prepare: {
      question: 'How should I prepare for the Agentforce Specialist certification exam?',
      answer:
        'Use the official Agentforce Specialist Trailmix, then build at least one agent in a sandbox (Topics, Actions, Trust Layer behavior). Prioritise the difficulty heatmap “Hard” sections. Review the FAQs on this page, and schedule the exam when your mock scores are consistent.',
    },
    officialOutline: {
      question: 'Where is the official Salesforce Agentforce Specialist exam guide?',
      answer:
        'Salesforce publishes the official exam guide in the Trailhead certification catalog (exam name: Salesforce Certified Agentforce Specialist). Cross-check the published outline with this page’s weightage and topics, we align content to that guide for exam prep.',
    },
  },
  'claude-certified-associate': {
    coverage: {
      question: 'What is covered on the Claude Certified Associate – Foundations (CCAO-F) exam?',
      answer: 'The CCAO-F covers prompt engineering, output evaluation (the largest domain), model selection, Projects and configuration, responsible AI, workflow integration, and troubleshooting. All questions are scenario-based, no coding required.',
    },
    officialOutline: {
      question: 'Where can I find the official CCAO-F exam guide?',
      answer: 'Anthropic publishes the official Claude Certified Associate: Foundations Exam Guide on the Claude Partner Network portal and Pearson VUE. We have not read those guides; this page does not reproduce their objectives.',
    },
  },
  'claude-certified-developer': {
    coverage: {
      question: 'What is covered on the Claude Certified Developer – Foundations (CCDV-F) exam?',
      answer: 'The CCDV-F covers eight domains: Applications & Integration (heaviest weight), Model Selection & Optimization, Claude API integration, agent development, MCP server design, prompt engineering, security, and software delivery. The exam tests applied engineering judgment.',
    },
    officialOutline: {
      question: 'Where can I find the official CCDV-F exam guide?',
      answer: 'Anthropic publishes the official Claude Certified Developer: Foundations Exam Guide on the Claude Partner Network portal and Pearson VUE. We have not read those guides; this page does not reproduce their objectives.',
    },
  },
  'claude-certified-architect-foundations': {
    coverage: {
      question: 'What is covered on the Claude Certified Architect – Foundations (CCAR-F) exam?',
      answer: 'The CCAR-F covers five domains: Agentic Architecture and Orchestration (27%), Claude Code Configuration and Workflows (20%), Tool Design and MCP Integration (18%), Prompt Engineering and Structured Output, and Context Management and Reliability.',
    },
    officialOutline: {
      question: 'Where can I find the official CCAR-F exam guide?',
      answer: 'Anthropic publishes the official Claude Certified Architect: Foundations Exam Guide on the Claude Partner Network portal and Pearson VUE. We have not read those guides; this page does not reproduce their objectives.',
    },
  },
  'claude-certified-architect-professional': {
    coverage: {
      question: 'What is covered on the Claude Certified Architect – Professional (CCAR-P) exam?',
      answer: 'The CCAR-P covers seven domains including enterprise-scale AI architecture, advanced multi-agent orchestration, security architecture, production reliability and observability, cost optimization, compliance and governance, and migration strategy. CCAR-F is a prerequisite.',
    },
    officialOutline: {
      question: 'Where can I find the official CCAR-P exam guide?',
      answer: 'Anthropic publishes the official Claude Certified Architect: Professional Exam Guide on the Claude Partner Network portal and Pearson VUE. We have not read those guides; this page does not reproduce their objectives.',
    },
  },
}

export function getCertFaq(slug: string, certTitle: string): FaqItem[] {
  if (hasUnverifiedClaudeExamDetails(slug)) {
    return [
      {
        question: `Are the ${certTitle} exam format and fees confirmed?`,
        answer: 'We have not verified the current availability, exam format, or fees for this credential from a public Anthropic source. Check Anthropic’s current program information before relying on exam details.',
      },
      {
        question: 'What does this page provide?',
        answer: 'This page provides independent learning topics and sample practice questions. It is not an official Anthropic exam guide.',
      },
    ]
  }
  const faqName = getCertFaqName(slug, certTitle)
  const formerName = getCertFormerName(slug)
  const formerlyPhrase = formerName ? ` (formerly ${formerName})` : ''
  const baseOverrides = CERT_BASE_FAQ_OVERRIDES[slug]
  const topSections = getTopSectionsSummary(slug)
  const sectionCount = getExamWeightage(slug)?.length ?? 0

  // Exams that can no longer be booked get one generated, historical FAQ set.
  // The hand-written FAQs for these pages were written while the exams were
  // live and told readers to schedule them; several also carried figures that
  // contradicted the official outline.
  if (isUnavailableCredentialExam(slug)) {
    const status = getCredentialStatus(slug)
    const facts = getPublishedExamFacts(slug)
    const retiredAlready = status?.kind === 'retired'
    const nextSteps = RETIREMENT_NEXT_STEPS[slug] ?? []
    const nextStepNames = nextSteps.map((step) => step.label)
    const nextStepText =
      nextStepNames.length === 0
        ? ''
        : nextStepNames.length === 1
          ? nextStepNames[0]
          : `${nextStepNames.slice(0, -1).join(', ')} and ${nextStepNames[nextStepNames.length - 1]}`
    const factText =
      facts && typeof facts.questions === 'number'
        ? ` The exam had ${facts.questions} scored questions in ${facts.duration.replace(' min', ' minutes')}${/^\d/.test(facts.passingScore) ? ` with a ${facts.passingScore} passing score` : ''}, and the fee was ${facts.fee === 'Free' ? 'free' : facts.fee}.`
        : ''
    return [
      {
        question: `What did the ${faqName} exam cover?`,
        answer: topSections
          ? `The official outline had ${sectionCount} sections, shown in the historical weightage table on this page. ${topSections}.${factText}`
          : `This page keeps the published exam topics for reference.${factText}`,
      },
      {
        question: `Can I still take the ${faqName} exam?`,
        answer: retiredAlready
          ? `No. Salesforce retired the ${faqName} certification on February 2, 2026, and the exam can no longer be taken.`
          : `No. Registration closed on July 24, 2026 and August 31, 2026 was the last day to take the exam. The credential officially retires on February 1, 2027.`,
      },
      {
        question: `What happens to my ${faqName} credential?`,
        answer: `Existing holders keep the credential on their Trailblazer Profile, where it is marked Retired. Maintenance is no longer required for it.`,
      },
      {
        question: `What should I study instead of ${faqName}?`,
        answer: nextStepText
          ? `Active credentials that cover related ground are ${nextStepText}. Each has a study guide and free practice questions on this site.`
          : `Check the Salesforce retirement notice linked at the top of this page for current learning options.`,
      },
      {
        question: `Are the ${faqName} practice questions still useful?`,
        answer: `They are kept as a historical reference and for learning the product area. They are not preparation for a current exam, because this exam is no longer delivered.`,
      },
    ]
  }

  // Get cert-specific FAQs if available
  const certSpecificFaqs = CERT_SPECIFIC_FAQS[slug] || []

  // Base FAQs (always included), also used for FAQPage schema
  const baseCoverage: FaqItem = {
    question: `What is covered on the ${faqName} exam?`,
    answer: topSections
      ? `The ${faqName} exam${formerlyPhrase} has ${sectionCount} sections. ${topSections}. The full section-by-section weightage is in the table on this page.`
      : isComponentOnlyCredential(slug)
        ? `${faqName}${formerlyPhrase} has no exam of its own. It is awarded automatically once you hold its component certifications, which are listed on this page with links to each exam's own guide.`
        : formerName
          ? `This page lists the exam topics for ${faqName}${formerlyPhrase}. Use them with the practice questions to align your study with the official outline.`
          : `This page lists the exam topics. Use them with the practice questions to align your study with the official outline.`,
  }
  const baseFree: FaqItem = {
    question: `Are there free practice questions for the ${faqName} exam?`,
    answer: `Yes. This page includes free sample practice questions with explanations. Use them alongside the current official documentation.`,
  }
  const basePrepare: FaqItem = {
    question: `How do I prepare for the ${faqName} certification?`,
    answer: isComponentOnlyCredential(slug)
      ? `Prepare for each component exam separately, using that exam's own guide and practice questions. There is nothing to book for ${faqName} itself: the credential is added to your profile once the last component certification is earned.`
      : formerName
      ? `Use the exam tips, prerequisites, and study strategy on this ${faqName} study guide${formerlyPhrase}. Focus first on the highest-weighted sections, then take the sample practice questions. Schedule the exam when you consistently score well on practice tests.`
      : `Use the exam tips, prerequisites, and study strategy on this page. Focus first on the highest-weighted sections, then take the sample practice questions. Schedule the exam when you consistently score well on practice tests.`,
  }
  const baseOfficial: FaqItem = {
    question: `Where can I find the official exam outline for ${faqName}?`,
    answer: `Salesforce publishes exam guides on Salesforce Help and lists each exam on Trailhead Academy (trailheadacademy.salesforce.com), where you also register. Exams are delivered by Pearson VUE, online through OnVUE or at a test center. This page's section weightage and topics follow the official guide.`,
  }

  // "How many questions / what is the passing score" is the highest-volume
  // factual query for every exam, and no page stated all four numbers in one
  // answer. The lead sentence is kept under 45 words and leads with the
  // figures so Google can lift it whole into a featured snippet or a People
  // Also Ask box. Every number comes from getPublishedExamFacts, the same
  // source as the Quick Facts table, so the two cannot disagree.
  const facts = getPublishedExamFacts(slug)
  // A non-numeric question count means the credential is not a scored
  // multiple-choice exam (the CTA board and evaluation formats), and a
  // component-only credential has no exam of its own; both skip this FAQ
  // rather than state a figure that does not exist.
  const hasScoredExam = Boolean(facts) && typeof facts?.questions === 'number' && !isComponentOnlyCredential(slug)
  const baseFormat: FaqItem | null = hasScoredExam && facts
    ? {
        question: `How many questions is the ${faqName} exam and what is the passing score?`,
        answer:
          `The ${faqName} exam is ${facts.questions} scored questions in ${facts.duration.replace(' min', ' minutes')}` +
          `${/^\d/.test(facts.passingScore) ? `, with a ${facts.passingScore} passing score` : ''}` +
          `, and the registration fee is ${facts.fee === 'Free' ? 'free' : `${facts.fee} USD`}. ` +
          `A retake is ${facts.retake === 'Free' ? 'free' : `${facts.retake} USD`}. You register on Trailhead Academy ` +
          `and take the exam with Pearson VUE, online through OnVUE or at a test center.`,
      }
    : null
  // Several credentials already carry a hand-written FAQ on the same ground.
  // Theirs wins, so the list never shows two near-identical questions.
  const formatCoveredBySpecific = certSpecificFaqs.some((item) =>
    /how many questions|passing score/i.test(item.question),
  )

  const baseFaqs: FaqItem[] = [
    { ...baseCoverage, ...baseOverrides?.coverage },
    { ...baseFree, ...baseOverrides?.freeQuestions },
    { ...basePrepare, ...baseOverrides?.prepare },
    { ...baseOfficial, ...baseOverrides?.officialOutline },
  ]

  // Combine cert-specific FAQs with base FAQs
  // Insert cert-specific FAQs after the first base FAQ for better SEO
  return [
    baseFaqs[0],
    ...(baseFormat && !formatCoveredBySpecific ? [baseFormat] : []),
    ...certSpecificFaqs,
    baseFaqs[1],
    baseFaqs[2],
    baseFaqs[3],
  ]
}

/** JSON-LD BreadcrumbList for a certification page */
export function getCertBreadcrumbJsonLd(
  slug: string,
  certTitle: string,
  roleSlug?: string,
  roleName?: string
) {
  const items = getCertBreadcrumb(slug, certTitle, roleSlug, roleName)
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

/** JSON-LD FAQPage for a certification page */
export function getCertFaqJsonLd(slug: string, certTitle: string) {
  const faqs = getCertFaq(slug, certTitle)
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

/** JSON-LD HowTo for "How to prepare for [exam]", supports rich results. */
export function getCertHowToJsonLd(slug: string, certTitle: string) {
  const examCode = SLUG_TO_EXAM_CODE[slug]
  const name = examCode ? `How to prepare for the ${certTitle} (${examCode}) exam` : `How to prepare for the ${certTitle} exam`
  const url = `${baseUrl}/certifications/${slug}`
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name,
    description: `Step-by-step guide to prepare for the ${certTitle} certification exam: review exam weightage. Study by section. Practice with questions, and book your exam.`,
    url,
    step: [
      { '@type': 'HowToStep', name: 'Review the exam outline and section weightage', text: 'Check the official exam guide and use the section-wise weightage on this page to prioritize topics.' },
      { '@type': 'HowToStep', name: 'Study by section', text: 'Use the study plan and exam prep content to cover each section. Focus on high-weight areas first.' },
      { '@type': 'HowToStep', name: 'Practice with sample questions', text: 'Answer the free practice questions and read the explanations to reinforce your understanding.' },
      { '@type': 'HowToStep', name: 'Book your exam', text: 'When you feel ready, register on Trailhead Academy and take the exam with Pearson VUE, online through OnVUE or at a test center.' },
    ],
  }
}

/** JSON-LD Table for exam section weightage, targets Featured Snippets for "X exam weightage" queries. */
export function getExamWeightageTableJsonLd(
  slug: string,
  certTitle: string
): { '@context': string; '@type': string; name: string; itemListElement: object[] } | null {
  const sections = getExamWeightage(slug)
  if (!sections || sections.length === 0) return null
  const examCode = SLUG_TO_EXAM_CODE[slug]
  const listName = examCode
    ? `${certTitle} (${examCode}) Exam Section Weightage`
    : `${certTitle} Exam Section Weightage`
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: listName,
    itemListElement: sections.map((section, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: section.name,
      description: `${section.percentage}%`,
    })),
  }
}

/** Single H1 per cert page: aligned with query intent (Complete ${RELEASE_YEAR} Guide) for CTR. */
export function getCertH1Text(slug: string): string {
  const registryH1 = getCertAlias(slug)?.h1
  if (registryH1) return registryH1
  if (slug === 'education-cloud-consultant') return 'Salesforce Education Cloud Consultant: Archived Exam Notes'
  if (isRetiredCredential(slug)) return 'Salesforce AI Associate: Historical AI Learning Notes'
  if (hasUnverifiedClaudeExamDetails(slug)) return `${slugToDisplayName(slug)}: Learning Topics and Practice Questions`
  // ADM-201: official current name + legacy code for long-term ranking stability
  if (slug === 'administrator') {
    return `Salesforce Certified Platform Administrator (ADM-201) Study Guide & Free Practice Questions (${TITLE_YEAR})`
  }
  // PD1: align H1 with title tag intent, "Free Practice Exam" is the highest-CTR signal
  if (slug === 'developer-1') {
    return `Salesforce Certified Platform Developer I (PD1): Free Practice Exam & Study Guide (${TITLE_YEAR})`
  }
  // Custom H1s for top pages by GSC impressions, matches title intent for higher CTR
  if (slug === 'email-specialist') {
    return `Salesforce Email Specialist Certification: Free Practice Exam & Study Guide (${TITLE_YEAR})`
  }
  if (slug === 'pardot-specialist') {
    return `Salesforce Pardot Specialist Certification: Free Practice Exam & Study Guide (${TITLE_YEAR})`
  }
  if (slug === 'slack-developer') {
    return `Salesforce Slack Developer Certification: Free Practice Exam & Study Guide (${TITLE_YEAR})`
  }
  if (slug === 'data-architect') {
    return `Salesforce Data Architect Certification: Free Practice Exam & Study Guide (${TITLE_YEAR})`
  }
  if (slug === 'developer-2') {
    return `Salesforce Platform Developer II (PD2): Free Practice Exam & Study Guide (${TITLE_YEAR})`
  }
  if (slug === 'marketing-cloud-consultant') {
    return `Salesforce Marketing Cloud Consultant: Free Practice Exam & Study Guide (${TITLE_YEAR})`
  }
  if (slug === 'technical-architect') {
    return `Salesforce Certified Technical Architect (CTA): Study Guide & Practice Questions (${TITLE_YEAR})`
  }
  if (slug === 'business-analyst') {
    return `Salesforce Business Analyst Certification: Free Practice Exam & Study Guide (${TITLE_YEAR})`
  }
  if (slug === 'app-builder') {
    return `Salesforce Certified Platform App Builder (Plat-Admn-202 / DEV-402) Exam Questions & Study Guide`
  }
  if (slug === 'mulesoft-integration-architect') {
    return `MuleSoft Integration Architect Certification: Free Practice Exam & Study Guide (${TITLE_YEAR})`
  }
  if (slug === 'agentforce-specialist') {
    return `Salesforce Certified Agentforce Specialist (AI-201) Study Guide & Practice Questions`
  }
  const primaryName = getCertPrimaryName(slug, slugToDisplayName(slug))
  if (slug === 'sales-cloud') return `${primaryName} (Sales-Con-201 / CRT-251) Study Guide & Practice Questions`
  if (slug === 'service-cloud') return `${primaryName} (Service-Con-201 / CRT-261) Study Guide & Practice Questions`
  if (slug === 'data-360-consultant') return `${primaryName} (Data-Con-101 / Data Cloud) Study Guide & Practice Questions`
  const h1Code = SLUG_TO_EXAM_CODE[slug]
  if (h1Code) return `${primaryName} (${h1Code}) Study Guide & Practice Questions`
  return `${primaryName} – Complete ${TITLE_YEAR} Guide`
}

/** H2 for "About this exam" section: About the [Cert Name] ([Exam Code]) Exam */
export function getCertAboutExamHeading(slug: string): string {
  const primaryName = getCertPrimaryName(slug, slugToDisplayName(slug))
  const examCode = SLUG_TO_EXAM_CODE[slug]
  return examCode ? `About the ${primaryName} (${examCode}) Exam` : `About the ${primaryName} Exam`
}

/** H3 for exam weightage section: [Cert Name] Exam Weightage by Section */
export function getCertExamWeightageHeading(slug: string): string {
  const primaryName = getCertPrimaryName(slug, slugToDisplayName(slug))
  return `${primaryName} Exam Weightage by Section`
}

/**
 * H2 for the practice questions section: "{Partial Name} Sample Questions & Practice Test"
 * (the "<name> sample questions" / "practice test" searches), or
 * "[Cert Name] Practice Questions (With Explanations)" on status-led pages.
 */
export function getCertPracticeQuestionsHeading(slug: string): string {
  const cluster = getCertKeywordCluster(slug)
  if (cluster && usesPracticeLedCopy(slug)) return `${cluster.shortTitle} Sample Questions & Practice Test`
  const primaryName = getCertPrimaryName(slug, slugToDisplayName(slug))
  return `${primaryName} Practice Questions (With Explanations)`
}

/**
 * Practice intro text with dynamic question count.
 *
 * Callers pass the follow-on sentence as `suffix`. Joining it with a space
 * unconditionally produced "20 sample questions . Select the requested ..."
 * wherever the suffix began with its own punctuation, so a leading `.`, `,`,
 * `;` or `:` is closed up against the count instead of spaced off it.
 */
export function getPracticeQuestionsIntro(count: number, suffix = ''): string {
  const base = `Test your knowledge with these ${count} sample questions`
  const trimmed = suffix.trim()
  if (!trimmed) return `${base}.`
  const leadingPunctuation = trimmed.match(/^[.,;:!?]+/)?.[0]
  if (leadingPunctuation) {
    const rest = trimmed.slice(leadingPunctuation.length).trimStart()
    return rest ? `${base}${leadingPunctuation} ${rest}` : `${base}${leadingPunctuation}`
  }
  return `${base}. ${trimmed}`
}

/** H2 for FAQ section: [Cert Name] ([Exam Code]) Exam FAQs */
export function getCertFaqHeading(slug: string): string {
  const primaryName = getCertPrimaryName(slug, slugToDisplayName(slug))
  const examCode = SLUG_TO_EXAM_CODE[slug]
  return examCode ? `${primaryName} (${examCode}) Exam FAQs` : `${primaryName} Exam FAQs`
}

/** WebPage JSON-LD for certification pages so validators detect schema. */
export function getCertWebPageJsonLd(
  slug: string,
  certTitle: string,
  _roleSlug?: string,
  _roleName?: string
) {
  const title = getCertMetaTitle(slug)
  const description = getCertMetaDescription(slug)
  const url = `${baseUrl}/certifications/${slug}`
  // Certification pages show a visible "Last updated" line, and Google's byline
  // guidance wants a structured date that matches it. The page's Article (see
  // CertPageSeo) reuses these dates and points back here via the @id.
  const dates = pageDates[`/certifications/${slug}`]
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    name: title,
    description,
    url,
    ...(dates ? { datePublished: dates.published, dateModified: dates.modified } : {}),
    reviewedBy: {
      '@type': 'Person',
      name: 'Krishna Mohan',
      url: `${baseUrl}/team`,
    },
    publisher: { '@type': 'Organization', name: 'Trailblaze Prep', url: baseUrl },
  }
}

export { slugToDisplayName }

/** AP Exam → Parent Role mapping for salary proxy. Used to inject Occupation schema on AP pages. */
export const AP_SLUG_TO_PARENT_ROLE: Record<string, string> = {
  // Industry/Solution Cloud APs
  'health-cloud-ap': 'service-cloud',
  'financial-services-cloud-ap': 'sales-cloud',
  'manufacturing-cloud-ap': 'sales-cloud',
  'consumer-goods-cloud-ap': 'sales-cloud',
  'energy-utilities-ap': 'sales-cloud',
  'communications-cloud-ap': 'service-cloud',
  'public-sector-solutions-ap': 'sales-cloud',
  'media-cloud-ap': 'sales-cloud',
  'process-automation-ap': 'administrator',
  'cpq-billing-ap': 'cpq-administrator',
  'order-management-admin-ap': 'administrator',
  'b2b-commerce-admin-ap': 'app-builder',
  'b2b-commerce-developer-ap': 'b2c-commerce-developer',
  'b2c-commerce-developer-ap': 'b2c-commerce-developer',
  'consumer-goods-tpm-ap': 'administrator',
  'marketing-cloud-personalization-ap': 'marketing-cloud-consultant',
  'marketing-cloud-advanced-cross-channel-ap': 'marketing-cloud-consultant',
  'marketing-cloud-intelligence-ap': 'data-360-consultant',
  'contact-center-ap': 'service-cloud',
  'advanced-field-service-ap': 'field-service',
  'loyalty-management-ap': 'service-cloud',
  'heroku-developer-ap': 'b2c-commerce-developer',
}

/** Get parent role for an AP exam slug. */
export function getApParentRoleSlug(apSlug: string): string | undefined {
  return AP_SLUG_TO_PARENT_ROLE[apSlug]
}

/** Get occupation data for an AP by proxying to parent role. */
export function getApOccupationData(apSlug: string) {
  const parentRoleSlug = getApParentRoleSlug(apSlug)
  if (!parentRoleSlug) return undefined
  return getOccupationData(parentRoleSlug)
}

/** Difficulty level for exam ranking and role profile */
export type CertDifficulty = 'easy' | 'medium' | 'hard'

export const SLUG_TO_DIFFICULTY: Record<string, CertDifficulty> = {
  // Easy (entry-level, <3 months prep)
  'platform-foundations': 'easy',
  'ai-associate': 'easy',
  'marketing-cloud-engagement-foundations': 'easy',
  'aiforce-foundations': 'easy',
  'mulesoft-integration-foundations': 'easy',
  'sales-foundations': 'easy',
  
  // Medium (foundational, 3-6 months prep)
  'administrator': 'medium',
  'app-builder': 'medium',
  'agentforce-specialist': 'medium',
  'business-analyst': 'medium',
  'cpq-administrator': 'medium',
  'marketing-cloud-engagement-admin': 'medium',
  'slack-administrator': 'medium',
  'sales-cloud': 'medium',
  'service-cloud': 'medium',
  'email-specialist': 'medium',
  'pardot-specialist': 'medium',
  'field-service': 'medium',
  'education-cloud-consultant': 'medium',
  'nonprofit-cloud': 'medium',
  'experience-cloud': 'medium',
  'crm-analytics-einstein-discovery-consultant': 'medium',
  'data-360-consultant': 'medium',
  'marketing-cloud-consultant': 'medium',
  'marketing-cloud-engagement-developer': 'medium',
  'pardot-consultant': 'medium',
  'revenue-management-consultant': 'medium',
  'slack-consultant': 'medium',
  'b2c-commerce-developer': 'medium',
  'industries-cpq-developer': 'medium',
  'javascript-developer-i': 'medium',
  'mulesoft-developer-i': 'medium',
  'omnistudio-developer': 'medium',
  'omnistudio-consultant': 'medium',
  'slack-developer': 'medium',
  'tableau-consultant': 'medium',
  'tableau-data-analyst': 'medium',
  'tableau-desktop-foundations': 'medium',
  'tableau-server-administrator': 'medium',
  'ux-designer': 'medium',
  'strategy-designer': 'medium',
  'nonprofit-success-pack-consultant': 'medium',
  
  // Hard (advanced, 6+ months prep)
  'advanced-administrator': 'hard',
  'developer-1': 'hard',
  'developer-2': 'hard',
  'application-architect': 'hard',
  'data-architect': 'hard',
  'integration-architect': 'hard',
  'sharing-visibility-architect': 'hard',
  'system-architect': 'hard',
  'identity-access-management-architect': 'hard',
  'dev-lifecycle-deployment-architect': 'hard',
  'technical-architect': 'hard',
  'technical-architect-evaluation': 'hard',
  'technical-architect-review-board': 'hard',
  'b2b-solution-architect': 'hard',
  'b2c-commerce-architect': 'hard',
  'b2c-solution-architect': 'hard',
  'heroku-architect': 'hard',
  'mulesoft-catalyst-consultant': 'hard',
  'mulesoft-platform-architect': 'hard',
  'mulesoft-integration-architect': 'hard',
  'mulesoft-developer-ii': 'hard',
  'mulesoft-hyperautomation-developer': 'hard',

  // The 32 credentials below carried no rating, so their cards rendered with
  // no level badge at all. Ratings follow the same convention as the entries
  // above: Foundations/Associate stage is easy, a role or product specialist
  // credential is medium, an architect credential is hard.
  'marketing-cloud-next-consultant': 'medium',
  'agentforce-life-sciences-consultant': 'medium',
  'public-sector-solutions-consultant': 'medium',

  // Accredited Professionals are product specialist credentials, one tier
  // above a Foundations exam and below the architect track.
  'advanced-field-service-ap': 'medium',
  'b2b-commerce-admin-ap': 'medium',
  'b2b-commerce-developer-ap': 'medium',
  'communications-cloud-ap': 'medium',
  'consumer-goods-cloud-ap': 'medium',
  'consumer-goods-tpm-ap': 'medium',
  'contact-center-ap': 'medium',
  'cpq-billing-ap': 'medium',
  'energy-utilities-ap': 'medium',
  'financial-services-cloud-ap': 'medium',
  'health-cloud-ap': 'medium',
  'heroku-developer-ap': 'medium',
  'loyalty-management-ap': 'medium',
  'manufacturing-cloud-ap': 'medium',
  'marketing-cloud-advanced-cross-channel-ap': 'medium',
  'marketing-cloud-intelligence-ap': 'medium',
  'marketing-cloud-personalization-ap': 'medium',
  'media-cloud-ap': 'medium',
  'net-zero-cloud-ap': 'medium',
  'order-management-admin-ap': 'medium',
  'order-management-developer-ap': 'medium',
  'process-automation-ap': 'medium',
  'public-sector-solutions-ap': 'medium',

  'tableau-architect': 'hard',
  'tableau-next-consultant': 'medium',

  // Anthropic publishes no question count or pass mark for these, so the
  // rating comes from the stage in the credential's own name.
  'claude-certified-associate': 'easy',
  'claude-certified-developer': 'medium',
  'claude-certified-architect-foundations': 'medium',
  'claude-certified-architect-professional': 'hard',
}

export function getCertDifficulty(slug: string): CertDifficulty {
  return SLUG_TO_DIFFICULTY[slug] || 'medium'
}

export interface RoleOccupationAggregation {
  roleTitle: string
  certCount: number
  minSalary: number
  maxSalary: number
  medianSalary: number
}

export function getRoleOccupationAggregation(roleCerts: Array<{ href: string }>): RoleOccupationAggregation | null {
  const slugs = roleCerts.map(cert => cert.href.replace('/certifications/', ''))
  const salaryData = slugs
    .map(slug => SLUG_TO_OCCUPATION_DATA[slug])
    .filter(Boolean)

  if (!salaryData.length) return null

  const minSalaries = salaryData.map(d => d.salaryRange.minSalary)
  const maxSalaries = salaryData.map(d => d.salaryRange.maxSalary)
  const medians = salaryData.map(d => d.medianSalary)

  const minSalary = Math.min(...minSalaries)
  const maxSalary = Math.max(...maxSalaries)
  const medianSalary = Math.round(medians.reduce((a, b) => a + b) / medians.length)

  return {
    roleTitle: '',
    certCount: salaryData.length,
    minSalary,
    maxSalary,
    medianSalary,
  }
}

export interface RoleDifficultyDistribution {
  easy: number
  medium: number
  hard: number
}

export function getRoleDifficultyDistribution(roleCerts: Array<{ href: string }>): RoleDifficultyDistribution {
  const distribution: RoleDifficultyDistribution = { easy: 0, medium: 0, hard: 0 }

  for (const cert of roleCerts) {
    const slug = cert.href.replace('/certifications/', '')
    const difficulty = getCertDifficulty(slug)
    distribution[difficulty]++
  }

  return distribution
}
