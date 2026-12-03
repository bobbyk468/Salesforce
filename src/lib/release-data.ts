/**
 * Current Salesforce release used for certification study materials.
 * Update when a new release is generally available and exam outlines align.
 */

export const RELEASE_CURRENT = "Winter '27"
export const RELEASE_PREVIOUS = "Summer '26"

/** Calendar year of the current release, used in page titles and content. Update alongside RELEASE_CURRENT. */
export const RELEASE_YEAR = '2026'

/** ISO date when content was last refreshed for current release, used for Article dateModified, freshness signals. */
export const RELEASE_DATE = '2026-08-24'

/** Human-readable version of RELEASE_DATE for visible E-E-A-T review notes. */
export const RELEASE_DATE_DISPLAY = 'August 24, 2026'


/** What's new in the current release vs previous, relevant to certification exams and study. */
export const WHATS_NEW_CURRENT_RELEASE: string[] = [
  'Agentforce: Multi-Agent Orchestration is generally available, agents accept file uploads, and agents can be exposed as tools on a Salesforce MCP server.',
  'Flow: flows retry on record lock errors, screen flows launch from list views and related lists, a new run context enforces user permissions, and Request Approvals offers up to 10 flow approval processes on one page.',
  'Admin and security: field history tracking on the User object is generally available, and admins can keep manual shares when a record owner changes.',
  'Developers: API version 68.0, higher Apex heap limits (10 MB synchronous, 25 MB asynchronous), Web Console in Setup, and the Use Any API Auth permission for SOAP login() from December 1, 2026.',
  'Data 360 and Service: a context precision score for RAG retrievers, and Knowledge Blocks for reusable article content.',
]
