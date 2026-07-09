import { slot4BrandConfig } from '@/editable/theme/brand.config'

/*
  Copy for a Contributors + Insights publication (task keys stay routing-only;
  display labels come from editableTaskLabels — Insights + Contributors).
*/

export const pagesContent = {
  home: {
    metadata: {
      title: 'The Reference Library',
      description: 'A calm reference library of long-form guides, resources, and slow reads worth returning to.',
      openGraphTitle: 'The Reference Library — a calmer home for reading',
      openGraphDescription: 'A reference library of long-form guides and slow reads, arranged with editorial rhythm.',
      keywords: ['reference library', 'long-form guides', 'editorial', 'resources', 'evidence-led', 'documents'],
    },
    hero: {
      badge: 'The Reference Library',
      title: ['A quieter reference library', 'for careful readers.'],
      description:
        'Long-form guides, evidence-led resources, and slow reads arranged like shelves — not a bottomless feed.',
      primaryCta: { label: 'Enter the library', href: '/article' },
      secondaryCta: { label: 'Search the shelves', href: '/search' },
      searchPlaceholder: 'Search guides, documents, topics…',
      focusLabel: 'Focus',
      featureCardBadge: 'On the shelf',
      featureCardTitle: 'A quiet piece from the reference desk.',
      featureCardDescription: 'A considered read that sets the pace for the week ahead.',
    },
    intro: {
      badge: 'What we do',
      title: 'A library, not a feed.',
      paragraphs: [
        'We publish and shelve carefully. Fewer pieces a week, more care per piece, and every reading room designed around calm.',
        'Guides and reference material live side by side so a reader can trace an idea from a headline to its sources.',
        'The reading experience is designed to make depth and pacing feel natural — because that&apos;s what long reads deserve.',
      ],
      sideBadge: 'At a glance',
      sidePoints: [
        'Reference guides, edited with care.',
        'Every piece shelved and searchable.',
        'One quiet reading rhythm across every surface.',
        'Fewer, sharper pieces per week.',
      ],
      primaryLink: { label: 'Browse the library', href: '/article' },
      secondaryLink: { label: 'Search the shelves', href: '/search' },
    },
    cta: {
      badge: 'Say hello',
      title: 'A shelf worth returning to.',
      description: 'Reach out with a correction, a suggestion, or a note about what you\'d like to see shelved next.',
      primaryCta: { label: 'Get in touch', href: '/contact' },
      secondaryCta: { label: 'Search the shelves', href: '/search' },
    },
    taskSection: {
      heading: 'Latest {label}',
      descriptionSuffix: 'Newest additions to the shelves.',
    },
  },
  about: {
    badge: 'About the library',
    title: 'A calmer, clearer way to read.',
    description: `${slot4BrandConfig.siteName} is a reference library for long-form guides and the reading around them — arranged, edited, and shelved with care.`,
    paragraphs: [
      'We publish and shelve fewer pieces on purpose. Editors sit with each draft. Everything is traceable to source.',
      'The reading surface is quiet by design — cream backgrounds, generous type, no chase for engagement metrics you didn&apos;t ask for.',
    ],
    values: [
      {
        title: 'Depth over volume',
        description: 'Fewer, sharper pieces every week — never a firehose of shallow posts.',
      },
      {
        title: 'Shelved for return',
        description: 'Every piece is written to be returned to — bookmarkable, printable, and worth passing on.',
      },
      {
        title: 'Quiet by design',
        description: 'A calm reading surface that respects your attention — no dark patterns, no interstitials.',
      },
    ],
  },
  contact: {
    eyebrow: `Say hello to ${slot4BrandConfig.siteName}`,
    title: 'A proper conversation, not a support queue.',
    description:
      'Suggest a resource, flag a correction, request a topic, or just say hello. We route each note to the right person and reply within a working day.',
    formTitle: 'Send a message',
  },
  search: {
    metadata: {
      title: 'Search the shelves',
      description: 'Search guides, documents, topics, and everything else across the reference library.',
    },
    hero: {
      badge: 'Search the shelves',
      title: 'Find guides, documents, and topics fast.',
      description: 'Search by keyword or topic — every piece on the shelves is one query away.',
      placeholder: 'Search guides, documents, topics…',
    },
    resultsTitle: 'Latest from the shelves',
  },
  create: {
    metadata: {
      title: 'Submit',
      description: 'Draft and submit new content for the library.',
    },
    locked: {
      badge: 'Editor access',
      title: 'Sign in to draft a new piece.',
      description: 'Use your account to open the workspace, draft, and submit for editorial review.',
    },
    hero: {
      badge: 'Editorial workspace',
      title: 'Draft something for the shelf that fits.',
      description: 'Choose the surface, add the details, and prep the draft — an editor picks it up from there.',
    },
    formTitle: 'Draft details',
    submitLabel: 'Submit for review',
    successTitle: 'Draft submitted successfully.',
  },
  auth: {
    login: {
      metadataDescription: 'Sign in to the editorial workspace.',
      badge: 'Editorial sign in',
      title: 'Welcome back to the workspace.',
      description: 'Sign in to continue drafting, editing, and following your submissions through review.',
      formTitle: 'Sign in',
      submitLabel: 'Continue',
      noAccount: 'No account matched those details. Start with an account and try again.',
      success: 'Signed in. Redirecting…',
      createCta: 'Create an account',
    },
    signup: {
      metadataDescription: 'Create an editorial account.',
      badge: 'Start here',
      title: 'Create your editorial account.',
      description: 'Get access to the workspace, draft on your own schedule, and put your name to the work you publish.',
      formTitle: 'Create account',
      submitLabel: 'Create account',
      passwordShort: 'Use at least 4 characters for the password.',
      success: 'Account created. Redirecting…',
      loginCta: 'Sign in',
    },
  },
  detailPages: {
    article: {
      relatedTitle: 'Keep reading',
      fallbackTitle: 'Guide details',
    },
    listing: {
      relatedTitle: 'More from the directory',
      fallbackTitle: 'Directory listing',
    },
    image: {
      relatedTitle: 'More from the gallery',
      fallbackTitle: 'Gallery details',
    },
    profile: {
      relatedTitle: 'Related',
      fallbackDescription: 'Details will appear here once available.',
      visitButton: 'Visit official site',
    },
  },
} as const
