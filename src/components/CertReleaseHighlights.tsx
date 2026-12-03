import { sharedHeading } from '@/lib/cert-headings'
import { Sparkles } from 'lucide-react'
import { getCertKeywordCluster } from '@/lib/cert-keyword-clusters'
import { RELEASE_CURRENT } from '@/lib/release-data'
import { getReleaseHighlights, RELEASE_SOURCES } from '@/lib/release-changes'

/**
 * "What's new in <release>" for one certification. All content comes from
 * `src/lib/release-changes.ts`, so a new release is a one-file update.
 */
export default function CertReleaseHighlights({ slug }: { slug: string }) {
  const highlights = getReleaseHighlights(slug)
  const shortTitle = getCertKeywordCluster(slug)?.shortTitle ?? 'this'

  return (
    <section
      id="whats-new"
      className="mt-12 rounded-xl border border-indigo-100 bg-indigo-50/40 p-5 sm:p-6 scroll-mt-24"
      aria-labelledby="whats-new-heading"
    >
      <div className="flex items-start gap-3 mb-3">
        <Sparkles className="h-5 w-5 text-indigo-600 mt-0.5 shrink-0" aria-hidden="true" />
        <h2 id="whats-new-heading" className="text-xl font-bold text-gray-900">
          {sharedHeading('whatsNew.heading', { release: RELEASE_CURRENT, name: shortTitle })}
        </h2>
      </div>
      {highlights.kind === 'note' ? (
        <p className="text-sm text-gray-700">{highlights.note}</p>
      ) : (
        <>
          <ul className="space-y-3 text-sm text-gray-700">
            {highlights.items.map((item) => (
              <li key={item.id}>
                <p className="font-semibold text-gray-900">{item.title}</p>
                <p>
                  {item.text}{' '}
                  <a
                    href={RELEASE_SOURCES[item.source].url}
                    className="text-indigo-700 underline underline-offset-2"
                    rel="noopener"
                    target="_blank"
                  >
                    Source: {RELEASE_SOURCES[item.source].label}
                  </a>
                </p>
              </li>
            ))}
          </ul>
          <p className="text-xs text-gray-600 mt-3">
            Salesforce updates exam outlines on its own schedule, and new features can take a release or two to
            appear on an exam. Check the official exam guide before you book.
          </p>
        </>
      )}
    </section>
  )
}
