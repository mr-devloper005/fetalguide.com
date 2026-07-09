import type { TaskKey } from '@/lib/site-config'

export type TaskPageVoice = {
  eyebrow: string
  headline: string
  description: string
  filterLabel: string
  secondaryNote: string
  chips: string[]
}

/*
  Copy written for a Contributors + Insights publication. Task keys stay
  routing-neutral (article/profile/…); user-facing labels are Insights /
  Contributors etc. via editableTaskLabels.
*/
export const taskPageVoices = {
  article: {
    eyebrow: 'The reading desk',
    headline: 'Every Insight, in one calm archive.',
    description:
      'Long-form guides, evidence-led explainers, and slow reads worth returning to. Filter by topic or scroll the newest first.',
    filterLabel: 'Choose an Insights topic',
    secondaryNote: 'Editorial pacing over publishing volume — fewer pieces, more care.',
    chips: ['Long-form', 'Evidence-led', 'Slow reads'],
  },
  classified: {
    eyebrow: 'Marketplace',
    headline: 'Fresh offers, ready to act on.',
    description: 'Time-sensitive listings surfaced with the essentials up front — price, place, and how to reach the person behind it.',
    filterLabel: 'Filter the marketplace',
    secondaryNote: 'Practical, scan-fast, and honest about what each offer entails.',
    chips: ['Fast scan', 'Fresh offers', 'Action cues'],
  },
  sbm: {
    eyebrow: 'Saved shelves',
    headline: 'Curated shelves of resources worth keeping.',
    description: 'A slow-built library of links, tools, and reference material — arranged like a shelf you can walk down and pull from.',
    filterLabel: 'Filter the collection',
    secondaryNote: 'Groupings and calm metadata over noisy tag clouds.',
    chips: ['Curated', 'Reference-ready', 'Kept for later'],
  },
  profile: {
    eyebrow: 'Who writes here',
    headline: 'Meet every Contributor behind the work.',
    description:
      'Each piece has a person you can trace. Bios, contact rows, and links to what they&apos;ve published across the site.',
    filterLabel: 'Filter Contributors',
    secondaryNote: 'Identity and trust cues live above the grid, not buried inside it.',
    chips: ['Identity first', 'Verified', 'Real people'],
  },
  pdf: {
    eyebrow: 'Reference library',
    headline: 'Downloadable guides and reports.',
    description: 'PDFs, reference sheets, and long-form guides you can save, print, or share with a colleague later.',
    filterLabel: 'Filter document type',
    secondaryNote: 'Presented like a library index, not a stream of posts.',
    chips: ['Downloadable', 'Guides', 'Archive-ready'],
  },
  listing: {
    eyebrow: 'Directory',
    headline: 'Places, people, and points of contact.',
    description: 'A directory built for practical discovery — location, hours, links, and the person who&apos;ll pick up the phone.',
    filterLabel: 'Filter the directory',
    secondaryNote: 'Comparison, location, and direct action paths above prose.',
    chips: ['Directory', 'Local first', 'Discovery'],
  },
  image: {
    eyebrow: 'Gallery',
    headline: 'A visual feed of standout images.',
    description: 'Photo essays and image-first pieces from the Contributors, arranged so the image reads first and the caption second.',
    filterLabel: 'Filter the gallery',
    secondaryNote: 'Let images carry the page before long text does.',
    chips: ['Photo essays', 'Visual-first', 'Portfolio mood'],
  },
} satisfies Record<TaskKey, TaskPageVoice>
