import { sharedHeading } from '@/lib/cert-headings'
import { getCertDifficulty, getExamLogistics, getMockExamTargetLabel, slugToDisplayName, SLUG_TO_EXAM_CODE } from '@/lib/cert-seo-data'

// The readiness target is no longer set by difficulty band: it is derived from
// the exam's own passing score by getMockExamTarget, so this component cannot
// contradict the copy further down the same page.
const LABELS = {
  easy: { label: 'Entry-level', prep: '2-4 weeks' },
  medium: { label: 'Moderate', prep: '4-8 weeks' },
  hard: { label: 'Challenging', prep: '8-16 weeks' },
} as const

export default function CertReadinessSummary({ slug }: { slug: string }) {
  const certName = slugToDisplayName(slug)
  const examCode = SLUG_TO_EXAM_CODE[slug]
  const logistics = getExamLogistics(slug)
  const config = LABELS[getCertDifficulty(slug)]
  const mockTarget = getMockExamTargetLabel(slug)
  const displayName = examCode ? `${certName} (${examCode})` : certName

  return (
    <section id="is-this-exam-hard" className="mt-8 rounded-xl border border-gray-100 bg-white p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-3">{sharedHeading('readiness.heading', { name: displayName })}</h2>
      <div className="grid gap-3 sm:grid-cols-3 text-sm">
        <p className="rounded-lg bg-amber-50 p-3 text-gray-700">
          <strong className="block text-gray-900">Difficulty</strong>
          {config.label}; plan about {config.prep} of focused prep.
        </p>
        <p className="rounded-lg bg-blue-50 p-3 text-gray-700">
          <strong className="block text-gray-900">Book When Ready</strong>
          {mockTarget
            ? `Score ${mockTarget} on three timed mocks before scheduling.`
            : 'Work through timed mocks until you can explain every wrong answer before scheduling.'}
        </p>
        <p className="rounded-lg bg-emerald-50 p-3 text-gray-700">
          <strong className="block text-gray-900">Explain Every Answer</strong>
          Original scenario questions build the reasoning the exam tests when the details change.
        </p>
      </div>
      {logistics && (
        <p className="mt-3 text-sm text-gray-600">
          Exam format: {logistics.questions} questions, {logistics.duration}, {logistics.passingScore} passing score.
        </p>
      )}
    </section>
  )
}
