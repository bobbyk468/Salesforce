/**
 * The heading fields of a certification body (see CertSpikeBodyData), in page
 * order. Shared by the extract and generate scripts and mirrored in
 * src/lib/cert-headings.ts.
 */
export const HEADING_FIELDS = [
  { field: 'whoIsThisFor.heading', level: 'h2' },
  { field: 'examDifficulty.heading', level: 'h2' },
  { field: 'examFormat.heading', level: 'h2' },
  { field: 'differentiation.heading', level: 'h2' },
  { field: 'keyConcepts.h2', level: 'h2' },
  { list: 'keyConcepts.blocks', level: 'h3' },
  { field: 'scenarioTips.h2', level: 'h2' },
  { list: 'scenarioTips.blocks', level: 'h3' },
  { field: 'moreQuestionsBlock.h3', level: 'h3' },
  { field: 'afterCertSection.heading', level: 'h2' },
  { field: 'nextCertsAfter.heading', level: 'h2' },
]

export const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj)
