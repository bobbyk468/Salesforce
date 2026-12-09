/**
 * The one place that decides the `rel` of an outbound link.
 *
 * Official sources we cite as evidence (Salesforce and its docs, the exam
 * delivery partner, the dataset licence) are followed: they are the
 * references a reader is meant to check, and we vouch for them.
 * Everything else, including social share intents and profile links,
 * stays nofollow.
 */
const FOLLOWED_HOSTS = [
  /(^|\.)salesforce\.com$/i,
  /(^|\.)pearsonvue\.com$/i,
  /(^|\.)creativecommons\.org$/i,
]

export function isFollowedHost(href: string): boolean {
  try {
    const { hostname } = new URL(href)
    return FOLLOWED_HOSTS.some((re) => re.test(hostname))
  } catch {
    return false
  }
}

export function externalRel(href: string | undefined | null): string {
  return href && isFollowedHost(href) ? 'noopener noreferrer' : 'nofollow noopener noreferrer'
}
