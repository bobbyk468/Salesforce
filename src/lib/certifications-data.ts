import { OFFICIAL_CERT_NAMES } from './cert-official-names'

export interface CertificationItem {
  name: string
  href: string
}

/**
 * Noindexed practice-test aliases. These duplicate the canonical exam pages
 * (/certifications/administrator and /certifications/email-specialist), so no
 * navigational surface should link them: every anchor spent here is anchor
 * equity the canonical page does not get.
 */
export const NOINDEX_ALIAS_HREFS = new Set([
  '/certifications/administrator-practice-test',
  '/certifications/email-specialist-practice-test',
])

export interface CertificationCategory {
  slug: string
  name: string
  items: CertificationItem[]
}

/** Raw category list; items get official "Salesforce Certified X" names below. */
const RAW_CERTIFICATION_CATEGORIES: CertificationCategory[] = [
  {
    slug: 'associate',
    name: 'Associate',
    items: [
      { name: 'Platform Foundations', href: '/certifications/platform-foundations' },
      { name: 'AI Associate', href: '/certifications/ai-associate' },
      { name: 'AIforce Foundations', href: '/certifications/aiforce-foundations' },
      { name: 'Marketing Cloud Engagement Foundations', href: '/certifications/marketing-cloud-engagement-foundations' },
      { name: 'MuleSoft Integration Foundations', href: '/certifications/mulesoft-integration-foundations' },
    ],
  },
  {
    slug: 'administrator',
    name: 'Administrator',
    items: [
      { name: 'Platform Administrator (ADM-201)', href: '/certifications/administrator' },
      { name: 'Platform Administrator II (ADM-211)', href: '/certifications/advanced-administrator' },
      { name: 'Platform App Builder', href: '/certifications/app-builder' },
      { name: 'Agentforce Specialist', href: '/certifications/agentforce-specialist' },
      { name: 'Business Analyst', href: '/certifications/business-analyst' },
      { name: 'CPQ Administrator', href: '/certifications/cpq-administrator' },
      { name: 'Marketing Cloud Engagement Administrator', href: '/certifications/marketing-cloud-engagement-admin' },
      { name: 'Slack Administrator', href: '/certifications/slack-administrator' },
      { name: 'Platform Administrator Practice Test', href: '/certifications/administrator-practice-test' },
    ],
  },
  {
    slug: 'developer',
    name: 'Developer',
    items: [
      { name: 'Platform App Builder', href: '/certifications/app-builder' },
      { name: 'Platform Developer', href: '/certifications/developer-1' },
      { name: 'Platform Developer II', href: '/certifications/developer-2' },
      { name: 'JavaScript Developer', href: '/certifications/javascript-developer-i' },
      { name: 'B2C Commerce Developer', href: '/certifications/b2c-commerce-developer' },
      { name: 'Industries CPQ Developer', href: '/certifications/industries-cpq-developer' },
      { name: 'Marketing Cloud Engagement Developer', href: '/certifications/marketing-cloud-engagement-developer' },
      { name: 'MuleSoft Developer', href: '/certifications/mulesoft-developer-i' },
      { name: 'MuleSoft Developer II', href: '/certifications/mulesoft-developer-ii' },
      { name: 'MuleSoft Hyperautomation Developer', href: '/certifications/mulesoft-hyperautomation-developer' },
      { name: 'OmniStudio Developer', href: '/certifications/omnistudio-developer' },
      { name: 'Slack Developer', href: '/certifications/slack-developer' },
    ],
  },
  {
    slug: 'consultant',
    name: 'Consultant',
    items: [
      { name: 'Business Analyst', href: '/certifications/business-analyst' },
      { name: 'CRM Analytics and Einstein Discovery', href: '/certifications/crm-analytics-einstein-discovery-consultant' },
      { name: 'Data 360 Consultant', href: '/certifications/data-360-consultant' },
      { name: 'Education Cloud Consultant', href: '/certifications/education-cloud-consultant' },
      { name: 'Experience Cloud Consultant', href: '/certifications/experience-cloud' },
      { name: 'Agentforce Field Service and Operations Consultant', href: '/certifications/field-service' },
      { name: 'Marketing Cloud Account Engagement Consultant', href: '/certifications/pardot-consultant' },
      { name: 'Marketing Cloud Engagement Consultant', href: '/certifications/marketing-cloud-consultant' },
      { name: 'Marketing Cloud Next Consultant', href: '/certifications/marketing-cloud-next-consultant' },
      { name: 'Agentforce Life Sciences Consultant', href: '/certifications/agentforce-life-sciences-consultant' },
      { name: 'Agentforce Nonprofit Consultant', href: '/certifications/nonprofit-cloud' },
      { name: 'Nonprofit Success Pack (NPSP)', href: '/certifications/nonprofit-success-pack-consultant' },
      { name: 'OmniStudio Consultant', href: '/certifications/omnistudio-consultant' },
      { name: 'Public Sector Solutions Consultant', href: '/certifications/public-sector-solutions-consultant' },
      { name: 'Revenue Management Consultant', href: '/certifications/revenue-management-consultant' },
      { name: 'Agentforce Sales Consultant', href: '/certifications/sales-cloud' },
      { name: 'Agentforce Service Consultant', href: '/certifications/service-cloud' },
      { name: 'Slack Consultant', href: '/certifications/slack-consultant' },
    ],
  },
  {
    slug: 'marketing',
    name: 'Marketing',
    items: [
      { name: 'Marketing Cloud Engagement Specialist', href: '/certifications/email-specialist' },
      { name: 'Marketing Cloud Engagement Administrator', href: '/certifications/marketing-cloud-engagement-admin' },
      { name: 'Marketing Cloud Engagement Consultant', href: '/certifications/marketing-cloud-consultant' },
      { name: 'Marketing Cloud Next Consultant', href: '/certifications/marketing-cloud-next-consultant' },
      { name: 'Marketing Cloud Engagement Developer', href: '/certifications/marketing-cloud-engagement-developer' },
      { name: 'Marketing Cloud Account Engagement Specialist', href: '/certifications/pardot-specialist' },
      { name: 'Marketing Cloud Account Engagement Consultant', href: '/certifications/pardot-consultant' },
      { name: 'Marketing Cloud Email Specialist Practice Test', href: '/certifications/email-specialist-practice-test' },
    ],
  },
  {
    slug: 'architect',
    name: 'Architect',
    items: [
      { name: 'Application Architect', href: '/certifications/application-architect' },
      { name: 'Platform Data Architect', href: '/certifications/data-architect' },
      { name: 'Platform Integration Architect', href: '/certifications/integration-architect' },
      { name: 'Platform Sharing & Visibility Architect', href: '/certifications/sharing-visibility-architect' },
      { name: 'System Architect', href: '/certifications/system-architect' },
      { name: 'Platform Identity & Access Mgmt Architect', href: '/certifications/identity-access-management-architect' },
      { name: 'Platform Dev Lifecycle & Deployment Architect', href: '/certifications/dev-lifecycle-deployment-architect' },
      { name: 'Technical Architect (CTA)', href: '/certifications/technical-architect' },
      { name: 'CTA - Architect Evaluation', href: '/certifications/technical-architect-evaluation' },
      { name: 'CTA - Architect Review Board', href: '/certifications/technical-architect-review-board' },
      { name: 'B2B Solution Architect', href: '/certifications/b2b-solution-architect' },
      { name: 'B2C Commerce Architect', href: '/certifications/b2c-commerce-architect' },
      { name: 'B2C Solution Architect', href: '/certifications/b2c-solution-architect' },
      { name: 'Heroku Architect', href: '/certifications/heroku-architect' },
      { name: 'MuleSoft Catalyst Consultant', href: '/certifications/mulesoft-catalyst-consultant' },
      { name: 'MuleSoft Platform Architect', href: '/certifications/mulesoft-platform-architect' },
      { name: 'MuleSoft Integration Architect', href: '/certifications/mulesoft-integration-architect' },
    ],
  },
  {
    slug: 'accredited-professional',
    name: 'Accredited Professional',
    items: [
      { name: 'Advanced Field Service AP', href: '/certifications/advanced-field-service-ap' },
      { name: 'B2B Commerce Administrator AP', href: '/certifications/b2b-commerce-admin-ap' },
      { name: 'B2B Commerce Developer AP', href: '/certifications/b2b-commerce-developer-ap' },
      { name: 'Agentforce Communications AP', href: '/certifications/communications-cloud-ap' },
      { name: 'Agentforce Consumer Goods AP', href: '/certifications/consumer-goods-cloud-ap' },
      { name: 'Consumer Goods TPM AP', href: '/certifications/consumer-goods-tpm-ap' },
      { name: 'Contact Center AP', href: '/certifications/contact-center-ap' },
      { name: 'CPQ and Billing AP', href: '/certifications/cpq-billing-ap' },
      { name: 'Energy and Utilities AP', href: '/certifications/energy-utilities-ap' },
      { name: 'Agentforce Financial Services AP', href: '/certifications/financial-services-cloud-ap' },
      { name: 'Agentforce Health AP', href: '/certifications/health-cloud-ap' },
      { name: 'Heroku Developer AP', href: '/certifications/heroku-developer-ap' },
      { name: 'Loyalty Management AP', href: '/certifications/loyalty-management-ap' },
      { name: 'Agentforce Manufacturing AP', href: '/certifications/manufacturing-cloud-ap' },
      { name: 'Marketing Cloud Advanced Cross Channel AP', href: '/certifications/marketing-cloud-advanced-cross-channel-ap' },
      { name: 'Marketing Cloud Intelligence AP', href: '/certifications/marketing-cloud-intelligence-ap' },
      { name: 'Marketing Cloud Personalization AP', href: '/certifications/marketing-cloud-personalization-ap' },
      { name: 'Media Cloud AP', href: '/certifications/media-cloud-ap' },
      { name: 'Net Zero Cloud AP', href: '/certifications/net-zero-cloud-ap' },
      { name: 'Order Management Admin AP', href: '/certifications/order-management-admin-ap' },
      { name: 'Order Management Developer AP', href: '/certifications/order-management-developer-ap' },
      { name: 'Process Automation AP', href: '/certifications/process-automation-ap' },
      { name: 'Agentforce 360 Public Sector AP', href: '/certifications/public-sector-solutions-ap' },
    ],
  },
  {
    slug: 'sales',
    name: 'Sales',
    items: [
      { name: 'Agentforce Sales Foundations', href: '/certifications/sales-foundations' },
      // Cross-listed from the consultant and administrator tracks so the sales
      // hub is a complete career path rather than a single-card thin page.
      // Duplicate listings across role hubs are intentional (Business Analyst
      // already appears under both Administrator and Consultant).
      { name: 'Agentforce Sales Consultant', href: '/certifications/sales-cloud' },
      { name: 'Revenue Management Consultant', href: '/certifications/revenue-management-consultant' },
      { name: 'CPQ Administrator', href: '/certifications/cpq-administrator' },
    ],
  },
  {
    slug: 'designer',
    name: 'Designer',
    items: [
      { name: 'Platform Strategy Designer', href: '/certifications/strategy-designer' },
      { name: 'Platform User Experience (UX) Designer', href: '/certifications/ux-designer' },
    ],
  },
  {
    slug: 'tableau',
    name: 'Tableau',
    items: [
      { name: 'Tableau Architect', href: '/certifications/tableau-architect' },
      { name: 'Tableau Consultant', href: '/certifications/tableau-consultant' },
      { name: 'Tableau Next Consultant', href: '/certifications/tableau-next-consultant' },
      { name: 'Tableau Data Analyst', href: '/certifications/tableau-data-analyst' },
      { name: 'Tableau Desktop Foundations', href: '/certifications/tableau-desktop-foundations' },
      { name: 'Tableau Server Administrator', href: '/certifications/tableau-server-administrator' },
    ],
  },
  {
    slug: 'claude',
    name: 'Claude',
    items: [
      { name: 'Claude Certified Associate – Foundations', href: '/certifications/claude-certified-associate' },
      { name: 'Claude Certified Developer – Foundations', href: '/certifications/claude-certified-developer' },
      { name: 'Claude Certified Architect – Foundations', href: '/certifications/claude-certified-architect-foundations' },
      { name: 'Claude Certified Architect – Professional', href: '/certifications/claude-certified-architect-professional' },
    ],
  },
]

/** Categories with official "Salesforce Certified X" naming for every certification. */
export const CERTIFICATION_CATEGORIES: CertificationCategory[] = RAW_CERTIFICATION_CATEGORIES.map((cat) => ({
  ...cat,
  items: cat.items.map((item) => {
    const slug = item.href.replace('/certifications/', '').replace(/\/$/, '')
    return { ...item, name: OFFICIAL_CERT_NAMES[slug] ?? item.name }
  }),
}))

export function getCategoryBySlug(slug: string): CertificationCategory | undefined {
  return CERTIFICATION_CATEGORIES.find((c) => c.slug === slug)
}

/** First role (category) that contains this cert slug; for breadcrumb "role hub" link. */
export function getRoleSlugForCert(certSlug: string): string | undefined {
  const certHref = `/certifications/${certSlug}`
  const category = CERTIFICATION_CATEGORIES.find((cat) =>
    cat.items.some((item) => item.href === certHref || item.href === certHref + '/')
  )
  return category?.slug
}

/** Related certifications from the same role (up to 5) for contextual internal linking. */
export function getRelatedCerts(certSlug: string): { name: string; href: string; anchorText: string }[] {
  const relatedOverrides: Record<string, string[]> = {
    // Hub-and-spoke internal linking for top pages.
    administrator: ['advanced-administrator', 'app-builder', 'cpq-administrator'],
    'developer-1': ['developer-2', 'javascript-developer-i', 'mulesoft-developer-i'],
    'slack-developer': ['slack-administrator', 'slack-consultant', 'developer-1'],
    'application-architect': ['data-architect', 'sharing-visibility-architect', 'technical-architect-review-board'],
    // "People also studied" style pairings.
    'ai-associate': ['data-360-consultant', 'administrator'],
    'pardot-specialist': ['pardot-consultant', 'email-specialist'],
    'education-cloud-consultant': ['nonprofit-cloud', 'sales-cloud'],
    // Parent cert → related AP certs (improves internal linking depth for AP pages).
    'service-cloud': ['contact-center-ap', 'order-management-admin-ap', 'field-service'],
    'field-service': ['advanced-field-service-ap', 'service-cloud', 'contact-center-ap'],
    'cpq-administrator': ['cpq-billing-ap', 'revenue-management-consultant', 'administrator'],
    'marketing-cloud-consultant': ['marketing-cloud-personalization-ap', 'marketing-cloud-intelligence-ap', 'marketing-cloud-advanced-cross-channel-ap'],
    'heroku-architect': ['heroku-developer-ap', 'developer-1', 'developer-2'],
    'b2c-commerce-developer': ['b2b-commerce-developer-ap', 'b2b-commerce-admin-ap', 'b2c-solution-architect'],
    'omnistudio-developer': ['omnistudio-consultant', 'industries-cpq-developer', 'developer-1'],
    'data-360-consultant': ['marketing-cloud-intelligence-ap', 'marketing-cloud-personalization-ap', 'crm-analytics-einstein-discovery-consultant'],
    // AP cert → related parent + sibling APs (bidirectional discovery).
    'contact-center-ap': ['service-cloud', 'order-management-admin-ap', 'advanced-field-service-ap'],
    'advanced-field-service-ap': ['field-service', 'contact-center-ap', 'service-cloud'],
    'cpq-billing-ap': ['cpq-administrator', 'revenue-management-consultant', 'order-management-admin-ap'],
    'process-automation-ap': ['administrator', 'advanced-administrator', 'app-builder'],
    'marketing-cloud-personalization-ap': ['marketing-cloud-consultant', 'marketing-cloud-intelligence-ap', 'data-360-consultant'],
    'marketing-cloud-intelligence-ap': ['marketing-cloud-consultant', 'marketing-cloud-personalization-ap', 'data-360-consultant'],
    'loyalty-management-ap': ['marketing-cloud-consultant', 'marketing-cloud-personalization-ap', 'service-cloud'],
  }

  const slugToItem = new Map(
    CERTIFICATION_CATEGORIES.flatMap((cat) =>
      cat.items.map((item) => [item.href.replace('/certifications/', '').replace(/\/$/, ''), item] as const)
    )
  )

  const overrideSlugs = relatedOverrides[certSlug] || []
  const preferred = overrideSlugs
      .map((slug) => {
        const item = slugToItem.get(slug)
        if (!item) return null
        return {
          name: item.name,
          href: item.href,
          anchorText: `${item.name} practice questions and study guide`,
        }
      })
      .filter((item): item is { name: string; href: string; anchorText: string } => item !== null)

  const certHref = `/certifications/${certSlug}`
  const category = CERTIFICATION_CATEGORIES.find((cat) =>
    cat.items.some((item) => item.href === certHref || item.href === certHref + '/')
  )
  if (!category) return preferred.slice(0, 5)
  const preferredHrefs = new Set(preferred.map((item) => item.href))
  const others = category.items.filter((item) =>
    item.href !== certHref && item.href !== certHref + '/' && !preferredHrefs.has(item.href)
  )
  const sameTrack = others.slice(0, 5 - preferred.length).map((item) => ({
    name: item.name,
    href: item.href,
    anchorText: `${item.name} practice questions and study guide`,
  }))
  return [...preferred, ...sameTrack].slice(0, 5)
}

export interface StrategicInternalLink {
  name: string
  href: string
  anchorText: string
}

function belongsToCategory(certSlug: string, categorySlug: string): boolean {
  const certHref = `/certifications/${certSlug}`
  const category = CERTIFICATION_CATEGORIES.find((cat) => cat.slug === categorySlug)
  if (!category) return false
  return category.items.some((item) => item.href === certHref || item.href === certHref + '/')
}

function dedupeLinks(links: StrategicInternalLink[]): StrategicInternalLink[] {
  const seen = new Set<string>()
  return links.filter((link) => {
    if (seen.has(link.href)) return false
    seen.add(link.href)
    return true
  })
}

/**
 * Priority internal links for stronger crawl paths:
 * - Admin-related pages (except Platform Administrator): Platform Administrator -> Administrator role hub
 * - Developer-related pages: Platform Developer I -> Developer role hub
 * - Architect-related pages: Application Architect -> Architect role hub
 */
export function getStrategicInternalLinks(certSlug: string): StrategicInternalLink[] {
  const currentHref = `/certifications/${certSlug}`
  const links: StrategicInternalLink[] = []

  const isAdminRelated =
    certSlug.includes('admin') ||
    certSlug.includes('administrator') ||
    belongsToCategory(certSlug, 'administrator')
  const isDeveloperRelated = certSlug.includes('developer') || belongsToCategory(certSlug, 'developer')
  const isArchitectRelated = certSlug.includes('architect') || belongsToCategory(certSlug, 'architect')

  if (isAdminRelated && certSlug !== 'administrator') {
    links.push(
      {
        name: 'Salesforce Certified Platform Administrator',
        href: '/certifications/administrator',
        anchorText: 'Salesforce Certified Platform Administrator (ADM-201) study guide',
      },
      {
        name: 'Administrator role certifications',
        href: '/certifications/role/administrator',
        anchorText: 'Administrator role certification roadmap and guides',
      }
    )
  }

  if (isDeveloperRelated) {
    links.push(
      {
        name: 'Salesforce Certified Platform Developer',
        href: '/certifications/developer-1',
        anchorText: 'Salesforce Certified Platform Developer (PD1) study guide',
      },
      {
        name: 'Developer role certifications',
        href: '/certifications/role/developer',
        anchorText: 'Developer role certification roadmap and guides',
      }
    )
  }

  // App Builder, Agentforce, and Process Automation all require Apex/LWC knowledge
  // that PD1 certifies, cross-link to establish developer-1 as the definitive Apex resource
  const usesApexOrLwc =
    certSlug === 'app-builder' ||
    certSlug === 'agentforce-specialist' ||
    certSlug === 'process-automation-ap'
  if (usesApexOrLwc) {
    links.push({
      name: 'Salesforce Certified Platform Developer',
      href: '/certifications/developer-1',
      anchorText: 'Salesforce Certified Platform Developer (PD1), the Apex & LWC certification',
    })
  }

  if (isArchitectRelated) {
    links.push(
      {
        name: 'Salesforce Certified Application Architect',
        href: '/certifications/application-architect',
        anchorText: 'Salesforce Certified Application Architect study guide',
      },
      {
        name: 'Salesforce Certified System Architect',
        href: '/certifications/system-architect',
        anchorText: 'Salesforce Certified System Architect study guide',
      },
      {
        name: 'Architect role certifications',
        href: '/certifications/role/architect',
        anchorText: 'Architect role certification roadmap and guides',
      }
    )
    // Next step in the CTA pyramid: keep users in the silo with explicit progression
    if (certSlug === 'technical-architect') {
      links.push({
        name: 'CTA Architect Evaluation',
        href: '/certifications/technical-architect-evaluation',
        anchorText: 'Next in CTA pyramid: Architect Evaluation',
      })
    }
    if (certSlug === 'technical-architect-evaluation') {
      links.push({
        name: 'CTA Review Board',
        href: '/certifications/technical-architect-review-board',
        anchorText: 'Next in CTA pyramid: Review Board',
      })
    }
  }

  const comparisonMap: Record<string, { href: string; text: string }[]> = {
    administrator: [
      { href: '/adm-201-vs-app-builder', text: 'ADM-201 vs App Builder: which to take first?' },
      { href: '/administrator-vs-advanced-administrator', text: 'Administrator vs Advanced Administrator comparison' },
    ],
    'advanced-administrator': [
      { href: '/administrator-vs-advanced-administrator', text: 'Administrator vs Advanced Administrator comparison' },
    ],
    'app-builder': [
      { href: '/adm-201-vs-app-builder', text: 'ADM-201 vs App Builder: which to take first?' },
      { href: '/app-builder-vs-developer-i', text: 'App Builder vs Developer I comparison' },
    ],
    'developer-1': [
      { href: '/pd1-vs-pd2', text: 'PD1 vs PD2: when to upgrade' },
      { href: '/javascript-developer-i-vs-pd1', text: 'JavaScript Developer I vs PD1 comparison' },
      { href: '/app-builder-vs-developer-i', text: 'App Builder vs Developer I comparison' },
    ],
    'developer-2': [
      { href: '/pd1-vs-pd2', text: 'PD1 vs PD2: when to upgrade' },
    ],
    'javascript-developer-i': [
      { href: '/javascript-developer-i-vs-pd1', text: 'JavaScript Developer I vs PD1 comparison' },
    ],
    'sales-cloud': [
      { href: '/sales-cloud-vs-service-cloud', text: 'Sales Cloud vs Service Cloud comparison' },
      { href: '/sales-cloud-vs-experience-cloud-consultant', text: 'Sales Cloud vs Experience Cloud comparison' },
    ],
    'service-cloud': [
      { href: '/sales-cloud-vs-service-cloud', text: 'Sales Cloud vs Service Cloud comparison' },
      { href: '/field-service-vs-service-cloud-consultant', text: 'Field Service vs Service Cloud comparison' },
    ],
    'experience-cloud': [
      { href: '/sales-cloud-vs-experience-cloud-consultant', text: 'Sales Cloud vs Experience Cloud comparison' },
    ],
    'field-service': [
      { href: '/field-service-vs-service-cloud-consultant', text: 'Field Service vs Service Cloud comparison' },
    ],
    'data-360-consultant': [
      { href: '/data-cloud-vs-crm-analytics', text: 'Data Cloud vs CRM Analytics comparison' },
      { href: '/data-cloud-vs-marketing-cloud', text: 'Data Cloud vs Marketing Cloud comparison' },
    ],
    'crm-analytics-einstein-discovery-consultant': [
      { href: '/data-cloud-vs-crm-analytics', text: 'Data Cloud vs CRM Analytics comparison' },
    ],
    'pardot-consultant': [
      { href: '/pardot-consultant-vs-marketing-cloud-consultant', text: 'Pardot vs Marketing Cloud Consultant comparison' },
      { href: '/pardot-specialist-vs-pardot-consultant', text: 'Pardot Specialist vs Consultant comparison' },
    ],
    'pardot-specialist': [
      { href: '/pardot-specialist-vs-pardot-consultant', text: 'Pardot Specialist vs Consultant comparison' },
    ],
    'marketing-cloud-consultant': [
      { href: '/pardot-consultant-vs-marketing-cloud-consultant', text: 'Pardot vs Marketing Cloud Consultant comparison' },
    ],
    'agentforce-specialist': [
      { href: '/agentforce-specialist-vs-ai-associate', text: 'Agentforce Specialist vs AI Associate comparison' },
    ],
    'ai-associate': [
      { href: '/agentforce-specialist-vs-ai-associate', text: 'Agentforce Specialist vs AI Associate comparison' },
      { href: '/platform-foundations-vs-ai-associate', text: 'Platform Foundations vs AI Associate comparison' },
    ],
    'platform-foundations': [
      { href: '/platform-foundations-vs-ai-associate', text: 'Platform Foundations vs AI Associate comparison' },
    ],
    'integration-architect': [
      { href: '/integration-architect-vs-system-architect', text: 'Integration Architect vs System Architect comparison' },
    ],
    'system-architect': [
      { href: '/system-architect-vs-application-architect', text: 'System Architect vs Application Architect comparison' },
      { href: '/integration-architect-vs-system-architect', text: 'Integration Architect vs System Architect comparison' },
    ],
    'application-architect': [
      { href: '/system-architect-vs-application-architect', text: 'System Architect vs Application Architect comparison' },
    ],
    'ux-designer': [
      { href: '/ux-designer-vs-strategy-designer', text: 'UX Designer vs Strategy Designer comparison' },
    ],
    'strategy-designer': [
      { href: '/ux-designer-vs-strategy-designer', text: 'UX Designer vs Strategy Designer comparison' },
      { href: '/business-analyst-vs-strategy-designer', text: 'Business Analyst vs Strategy Designer comparison' },
    ],
    'business-analyst': [
      { href: '/business-analyst-vs-strategy-designer', text: 'Business Analyst vs Strategy Designer comparison' },
    ],
    'mulesoft-developer-i': [
      { href: '/mulesoft-developer-i-vs-ii', text: 'MuleSoft Developer I vs II comparison' },
      { href: '/mulesoft-developer-i-vs-integration-foundations', text: 'MuleSoft Developer I vs Integration Foundations' },
    ],
    'mulesoft-developer-ii': [
      { href: '/mulesoft-developer-i-vs-ii', text: 'MuleSoft Developer I vs II comparison' },
    ],
    'mulesoft-integration-foundations': [
      { href: '/mulesoft-developer-i-vs-integration-foundations', text: 'MuleSoft Developer I vs Integration Foundations' },
    ],
    'omnistudio-developer': [
      { href: '/omnistudio-developer-vs-consultant', text: 'OmniStudio Developer vs Consultant comparison' },
    ],
    'omnistudio-consultant': [
      { href: '/omnistudio-developer-vs-consultant', text: 'OmniStudio Developer vs Consultant comparison' },
    ],
  }
  const comparisons = comparisonMap[certSlug] ?? []
  for (const c of comparisons) {
    links.push({ name: c.text, href: c.href, anchorText: c.text })
  }

  const pathMap: Record<string, { href: string; text: string }> = {
    administrator: { href: '/admin-certification-path', text: 'Full Admin certification path' },
    'advanced-administrator': { href: '/admin-certification-path', text: 'Full Admin certification path' },
    'app-builder': { href: '/admin-certification-path', text: 'Full Admin certification path' },
    'developer-1': { href: '/developer-certification-path', text: 'Full Developer certification path' },
    'developer-2': { href: '/developer-certification-path', text: 'Full Developer certification path' },
    'javascript-developer-i': { href: '/developer-certification-path', text: 'Full Developer certification path' },
    'sales-cloud': { href: '/consultant-certification-path', text: 'Full Consultant certification path' },
    'service-cloud': { href: '/consultant-certification-path', text: 'Full Consultant certification path' },
    'experience-cloud': { href: '/consultant-certification-path', text: 'Full Consultant certification path' },
    'technical-architect': { href: '/architect-certification-path', text: 'Full Architect certification path' },
    'application-architect': { href: '/architect-certification-path', text: 'Full Architect certification path' },
    'system-architect': { href: '/architect-certification-path', text: 'Full Architect certification path' },
    'data-architect': { href: '/architect-certification-path', text: 'Full Architect certification path' },
    'integration-architect': { href: '/architect-certification-path', text: 'Full Architect certification path' },
  }
  const path = pathMap[certSlug]
  if (path) {
    links.push({ name: path.text, href: path.href, anchorText: path.text })
  }

  return dedupeLinks(links).filter((link) => link.href !== currentHref)
}

/** Level for basic → advanced ordering */
export type CertificationLevel = 'basic' | 'intermediate' | 'advanced'

export interface CertificationWithLevel extends CertificationItem {
  level: CertificationLevel
}

/** Category order: basic → advanced. Used to assign level and order. */
const CATEGORY_ORDER: { slug: string; level: CertificationLevel }[] = [
  { slug: 'associate', level: 'basic' },
  { slug: 'sales', level: 'basic' },
  { slug: 'administrator', level: 'intermediate' },
  { slug: 'developer', level: 'intermediate' },
  { slug: 'consultant', level: 'intermediate' },
  { slug: 'marketing', level: 'intermediate' },
  { slug: 'designer', level: 'intermediate' },
  { slug: 'tableau', level: 'intermediate' },
  { slug: 'architect', level: 'advanced' },
  { slug: 'accredited-professional', level: 'advanced' },
  { slug: 'claude', level: 'intermediate' },
]

/** Difficulty level for each certification. Used for badge display + filtering. */
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert'

export const CERT_DIFFICULTY_LEVELS: Record<string, DifficultyLevel> = {
  // ===== BEGINNER (Associate + Foundations) =====
  'platform-foundations': 'beginner',
  'ai-associate': 'beginner',
  'aiforce-foundations': 'beginner',
  'marketing-cloud-engagement-foundations': 'beginner',
  'mulesoft-integration-foundations': 'beginner',
  'sales-foundations': 'beginner',

  // ===== INTERMEDIATE (Admin/Developer/Consultant - most common) =====
  // Administrator path
  'administrator': 'intermediate',
  'administrator-practice-test': 'intermediate',
  'advanced-administrator': 'intermediate',
  'agentforce-specialist': 'intermediate',
  'app-builder': 'intermediate',
  'business-analyst': 'intermediate',
  'cpq-administrator': 'intermediate',
  'marketing-cloud-engagement-admin': 'intermediate',
  'slack-administrator': 'intermediate',

  // Developer path
  'developer-1': 'intermediate',
  'developer-2': 'intermediate',
  'javascript-developer-i': 'intermediate',
  'b2c-commerce-developer': 'intermediate',
  'industries-cpq-developer': 'intermediate',
  'marketing-cloud-engagement-developer': 'intermediate',
  'mulesoft-developer-i': 'intermediate',
  'mulesoft-developer-ii': 'intermediate',
  'mulesoft-hyperautomation-developer': 'intermediate',
  'omnistudio-developer': 'intermediate',
  'slack-developer': 'intermediate',

  // Consultant path
  'sales-cloud': 'intermediate',
  'service-cloud': 'intermediate',
  'email-specialist': 'intermediate',
  'email-specialist-practice-test': 'intermediate',
  'pardot-specialist': 'intermediate',
  'pardot-consultant': 'intermediate',
  'marketing-cloud-consultant': 'intermediate',
  'marketing-cloud-next-consultant': 'intermediate',
  'agentforce-life-sciences-consultant': 'intermediate',
  'data-360-consultant': 'intermediate',
  'revenue-management-consultant': 'intermediate',
  'crm-analytics-einstein-discovery-consultant': 'intermediate',
  'tableau-data-analyst': 'intermediate',
  'tableau-next-consultant': 'intermediate',
  'strategy-designer': 'intermediate',
  'ux-designer': 'intermediate',
  'field-service': 'intermediate',
  'nonprofit-cloud': 'intermediate',
  'slack-consultant': 'intermediate',
  'experience-cloud': 'intermediate',
  'education-cloud-consultant': 'intermediate',

  // Accredited Professionals (Intermediate tier)
  'advanced-field-service-ap': 'intermediate',
  'b2b-commerce-admin-ap': 'intermediate',
  'b2b-commerce-developer-ap': 'intermediate',
  'communications-cloud-ap': 'intermediate',
  'consumer-goods-cloud-ap': 'intermediate',
  'consumer-goods-tpm-ap': 'intermediate',
  'contact-center-ap': 'intermediate',
  'cpq-billing-ap': 'intermediate',
  'energy-utilities-ap': 'intermediate',
  'financial-services-cloud-ap': 'intermediate',
  'health-cloud-ap': 'intermediate',
  'heroku-developer-ap': 'intermediate',
  'loyalty-management-ap': 'intermediate',
  'manufacturing-cloud-ap': 'intermediate',
  'marketing-cloud-advanced-cross-channel-ap': 'intermediate',
  'marketing-cloud-intelligence-ap': 'intermediate',
  'marketing-cloud-personalization-ap': 'intermediate',
  'media-cloud-ap': 'intermediate',
  'net-zero-cloud-ap': 'intermediate',
  'order-management-admin-ap': 'intermediate',
  'order-management-developer-ap': 'intermediate',
  'process-automation-ap': 'intermediate',
  'public-sector-solutions-ap': 'intermediate',
  'public-sector-solutions-consultant': 'intermediate',

  // ===== ADVANCED (Architect path / Complex topics) =====
  'application-architect': 'advanced',
  'system-architect': 'advanced',
  'integration-architect': 'advanced',
  'data-architect': 'advanced',
  'sharing-visibility-architect': 'advanced',
  'identity-access-management-architect': 'advanced',
  'dev-lifecycle-deployment-architect': 'advanced',
  'b2b-solution-architect': 'advanced',
  'b2c-commerce-architect': 'advanced',
  'b2c-solution-architect': 'advanced',
  'heroku-architect': 'advanced',
  'mulesoft-platform-architect': 'advanced',
  'mulesoft-integration-architect': 'advanced',
  'mulesoft-catalyst-consultant': 'advanced',
  'tableau-architect': 'advanced',
  'tableau-consultant': 'advanced',
  'tableau-desktop-foundations': 'advanced',
  'tableau-server-administrator': 'advanced',
  'omnistudio-consultant': 'advanced',
  'nonprofit-success-pack-consultant': 'advanced',

  // ===== Claude (Anthropic) =====
  'claude-certified-associate': 'beginner',
  'claude-certified-developer': 'intermediate',
  'claude-certified-architect-foundations': 'advanced',
  'claude-certified-architect-professional': 'expert',

  // ===== EXPERT (CTA level / Highest difficulty) =====
  'technical-architect': 'expert',
  'technical-architect-evaluation': 'expert',
  'technical-architect-review-board': 'expert',
}

export function getCertDifficultyLevel(slug: string): DifficultyLevel {
  return CERT_DIFFICULTY_LEVELS[slug] ?? 'intermediate'
}

/** All certifications, deduplicated and ordered basic → advanced. */
export const CERTIFICATIONS_ORDERED_BASIC_TO_ADVANCED: CertificationWithLevel[] = (() => {
  const seen = new Set<string>()
  const result: CertificationWithLevel[] = []
  for (const { slug, level } of CATEGORY_ORDER) {
    const category = CERTIFICATION_CATEGORIES.find((c) => c.slug === slug)
    if (!category) continue
    for (const item of category.items) {
      if (seen.has(item.href)) continue
      seen.add(item.href)
      result.push({ ...item, level })
    }
  }
  return result
})()

/** Grouped by level for display (Basic, Intermediate, Advanced). */
export const CERTIFICATIONS_BY_LEVEL: Record<CertificationLevel, CertificationItem[]> = (() => {
  const basic: CertificationItem[] = []
  const intermediate: CertificationItem[] = []
  const advanced: CertificationItem[] = []
  for (const cert of CERTIFICATIONS_ORDERED_BASIC_TO_ADVANCED) {
    const { level, ...item } = cert
    if (level === 'basic') basic.push(item)
    else if (level === 'intermediate') intermediate.push(item)
    else advanced.push(item)
  }
  return { basic, intermediate, advanced }
})()
