/**
 * What changed in the current Salesforce release, per certification.
 *
 * This is the one place to edit each release. Every certification page reads
 * its "What's new" block from here: `RELEASE_HIGHLIGHTS` holds the changes,
 * `ROLE_HIGHLIGHTS` gives each role track a default set, and
 * `SLUG_HIGHLIGHTS` puts credential-specific items first.
 *
 * Rules for entries:
 * - Only generally available features. Beta and pilot features are not on
 *   exams and are left out.
 * - Every item cites the Salesforce page it came from.
 * - Plain English, one or two short sentences.
 *
 * Sources (read 2026-12-03):
 * - Admin blog: admin.salesforce.com/blog/2026/jens-top-winter-27-release-features-for-admins
 * - Developer blog: developer.salesforce.com/blogs/2026/10/developers-guide-to-the-winter-27-release
 * - Newsroom: salesforce.com/news/stories/winter-2027-product-release-announcement/
 */
import { getCertRoleAssignment } from './certification-grid-data'

export type ReleaseHighlight = {
  title: string
  text: string
  source: 'admin' | 'developer' | 'newsroom'
}

export const RELEASE_SOURCES: Record<ReleaseHighlight['source'], { label: string; url: string }> = {
  admin: {
    label: 'Salesforce Admins blog',
    url: 'https://admin.salesforce.com/blog/2026/jens-top-winter-27-release-features-for-admins',
  },
  developer: {
    label: 'Salesforce Developers blog',
    url: 'https://developer.salesforce.com/blogs/2026/10/developers-guide-to-the-winter-27-release',
  },
  newsroom: {
    label: 'Salesforce newsroom',
    url: 'https://www.salesforce.com/news/stories/winter-2027-product-release-announcement/',
  },
}

export const RELEASE_HIGHLIGHTS = {
  'user-field-history': {
    title: 'Field history tracking on the User object',
    text: 'Now generally available and switched on. Track up to 20 User fields and see the old value, new value, time and who made each change.',
    source: 'admin',
  },
  'manual-shares': {
    title: 'Keep manual shares when the owner changes',
    text: 'Changing a record’s owner used to delete every manual share on it. Admins can now choose, at the org level, to keep them.',
    source: 'admin',
  },
  'flow-lock-retry': {
    title: 'Flows retry on record lock errors',
    text: 'A flow that hits UNABLE_TO_LOCK_ROW as its transaction starts now waits 10 seconds and tries again on its own.',
    source: 'admin',
  },
  'flow-user-permissions': {
    title: 'New flow run context: User Context—Enforces User Permissions',
    text: 'On Flow API version 68.0 or later, a screen or autolaunched flow can enforce the running user’s permissions even when an Apex or flow caller runs in system context.',
    source: 'admin',
  },
  'flow-mass-action': {
    title: 'Screen flows from list views and related lists',
    text: 'A mass quick action on a list view or related list can launch a screen flow that receives every selected record ID.',
    source: 'admin',
  },
  'flow-required-fields': {
    title: 'Flow Builder catches unmapped required fields',
    text: 'A Create Records element that misses a required field is now flagged when you save the flow, not when it fails at runtime.',
    source: 'admin',
  },
  'flow-approvals': {
    title: 'Several flow approvals on one record page',
    text: 'The Request Approvals component can offer up to 10 autolaunched flow approval processes on one record page, and the submitter picks the right one.',
    source: 'admin',
  },
  'knowledge-blocks': {
    title: 'Knowledge Blocks',
    text: 'Write reusable, read-only content such as a disclaimer or return policy once, add it to many articles, and update it in one place.',
    source: 'admin',
  },
  'guest-user-report': {
    title: 'Guest User Sharing Rule Access Report flags sensitive fields',
    text: 'On Experience Cloud sites with guest access, the report marks fields that may expose personal data such as addresses or contact details to unauthenticated users.',
    source: 'admin',
  },
  'apex-heap': {
    title: 'Higher Apex heap limits',
    text: 'The heap limit rises from 6 MB to 10 MB for synchronous Apex and from 12 MB to 25 MB for asynchronous Apex.',
    source: 'developer',
  },
  'api-68': {
    title: 'API version 68.0 and the Use Any API Auth permission',
    text: 'Winter ’27 ships API version 68.0. From December 1, 2026, users who log in with the SOAP API login() call need the Use Any API Auth user permission.',
    source: 'developer',
  },
  'web-console': {
    title: 'Web Console is generally available',
    text: 'A browser-based IDE built on VS Code for Web, opened from Setup. Edit Apex, run anonymous Apex and build SOQL queries with nothing to install.',
    source: 'developer',
  },
  'cli-secrets': {
    title: 'Salesforce CLI changes',
    text: 'The CLI now needs Node.js 22 or later, and commands such as org display no longer print access tokens. Scripts must ask for secrets explicitly.',
    source: 'developer',
  },
  'multi-framework': {
    title: 'Angular joins React in Salesforce Multi-Framework',
    text: 'Build web apps in Angular or React that run on the Salesforce Platform with Salesforce data, security and sharing, and package them with 2GP.',
    source: 'developer',
  },
  'multi-agent': {
    title: 'Multi-Agent Orchestration is generally available',
    text: 'An orchestrator agent can hand a request to a specialist agent that is connected as a subagent, so each agent handles the work it is built for.',
    source: 'developer',
  },
  'agent-file-uploads': {
    title: 'Agents accept file uploads',
    text: 'Service and Employee agents can take screenshots, receipts and PDFs in a conversation. Upload handling is set to auto (the default), managed, disabled or error.',
    source: 'developer',
  },
  'agents-as-mcp': {
    title: 'Agentforce agents as MCP tools',
    text: 'An agent can be added as a tool on a custom Salesforce MCP server, so clients such as Claude or ChatGPT can call it. Each call runs as the signed-in user, so sharing and field-level security still apply.',
    source: 'developer',
  },
  'retriever-precision': {
    title: 'Retriever quality score in Data 360',
    text: 'The Retriever Playground in Advanced Mode returns a context precision score: how well a retriever ranks relevant chunks above irrelevant ones for RAG.',
    source: 'developer',
  },
  'mce-mcp': {
    title: '40 new Marketing Cloud Engagement MCP tools',
    text: 'An AI agent can now run Automation Studio activities, manage campaigns, query data extensions and retrieve email tracking events in plain language.',
    source: 'developer',
  },
  'commerce-search': {
    title: 'Agentic Commerce Search',
    text: 'Natural-language product search, trained on each merchant’s own catalog, is now standard for all Shopper Agent customers.',
    source: 'newsroom',
  },
} satisfies Record<string, ReleaseHighlight>

export type ReleaseHighlightId = keyof typeof RELEASE_HIGHLIGHTS

const ROLE_HIGHLIGHTS: Record<string, ReleaseHighlightId[]> = {
  associate: ['user-field-history', 'flow-required-fields', 'multi-agent'],
  administrator: ['user-field-history', 'flow-lock-retry', 'flow-mass-action', 'flow-approvals', 'manual-shares'],
  developer: ['apex-heap', 'api-68', 'web-console', 'flow-user-permissions', 'cli-secrets'],
  consultant: ['flow-mass-action', 'flow-approvals', 'multi-agent', 'agent-file-uploads'],
  marketing: ['mce-mcp', 'multi-agent', 'flow-mass-action'],
  architect: ['manual-shares', 'flow-user-permissions', 'api-68', 'agents-as-mcp'],
  'accredited-professional': ['flow-mass-action', 'flow-approvals', 'multi-agent'],
  sales: ['flow-approvals', 'multi-agent', 'user-field-history'],
  designer: ['flow-mass-action', 'flow-required-fields', 'multi-agent'],
}

/** Credential-specific items, shown before the role defaults. */
const SLUG_HIGHLIGHTS: Record<string, ReleaseHighlightId[]> = {
  'agentforce-specialist': ['multi-agent', 'agent-file-uploads', 'agents-as-mcp'],
  'ai-associate': ['multi-agent', 'agent-file-uploads'],
  'aiforce-foundations': ['agents-as-mcp', 'multi-agent', 'agent-file-uploads'],
  'service-cloud': ['knowledge-blocks', 'agent-file-uploads'],
  'contact-center-ap': ['knowledge-blocks', 'agent-file-uploads'],
  'experience-cloud': ['guest-user-report'],
  'data-360-consultant': ['retriever-precision'],
  'data-architect': ['retriever-precision'],
  'sharing-visibility-architect': ['manual-shares', 'guest-user-report'],
  'identity-access-management-architect': ['api-68', 'guest-user-report'],
  'b2c-commerce-developer': ['commerce-search'],
  'b2c-commerce-architect': ['commerce-search'],
  'b2c-solution-architect': ['commerce-search'],
  'b2b-commerce-admin-ap': ['commerce-search'],
  'b2b-commerce-developer-ap': ['commerce-search'],
  'javascript-developer-i': ['multi-framework', 'web-console'],
  'platform-foundations': ['user-field-history', 'flow-required-fields'],
}

/** Credentials whose exams do not follow the Salesforce release train. */
const OWN_RELEASE_CYCLE: Array<{ match: (slug: string) => boolean; note: string }> = [
  {
    match: (slug) => slug.startsWith('claude-'),
    note: 'This credential is issued by Anthropic and does not follow Salesforce releases.',
  },
  {
    match: (slug) => slug.startsWith('tableau-'),
    note: 'Tableau certifications follow Tableau’s own product releases, so the Salesforce Winter ’27 release does not change this exam.',
  },
  {
    match: (slug) => slug.startsWith('mulesoft-'),
    note: 'MuleSoft certifications follow MuleSoft’s own product releases, so the Salesforce Winter ’27 release does not change this exam.',
  },
]

const MAX_ITEMS = 4

export function getReleaseHighlights(slug: string):
  | { kind: 'items'; items: Array<ReleaseHighlight & { id: ReleaseHighlightId }> }
  | { kind: 'note'; note: string } {
  const own = OWN_RELEASE_CYCLE.find((entry) => entry.match(slug))
  if (own) return { kind: 'note', note: own.note }
  const role = getCertRoleAssignment().get(slug) ?? ''
  const ids = [...new Set([...(SLUG_HIGHLIGHTS[slug] ?? []), ...(ROLE_HIGHLIGHTS[role] ?? ROLE_HIGHLIGHTS.administrator)])]
  return {
    kind: 'items',
    items: ids.slice(0, MAX_ITEMS).map((id) => ({ id, ...RELEASE_HIGHLIGHTS[id] })),
  }
}
