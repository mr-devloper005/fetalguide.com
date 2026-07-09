import type { CSSProperties } from 'react'

/*
  Design contract — adionn.webflow.io reference language.
  Warm cream page, dark chocolate ink, pastel accents (honey yellow primary),
  Host Grotesk, 30px card radius, fully pill buttons (100px), tight-lead
  display headings up to 90px.
*/

export const editableRootStyle = {
  '--slot4-page-bg': '#fffaee',
  '--slot4-page-text': '#202020',
  '--slot4-ink': '#311b1b',
  '--slot4-panel-bg': '#ffffff',
  '--slot4-surface-bg': '#ffffff',
  '--slot4-muted-text': '#6b5a5a',
  '--slot4-soft-muted-text': '#8a7676',
  '--slot4-accent': '#ffca38',
  '--slot4-accent-fill': '#ffca38',
  '--slot4-accent-soft': '#ffe5bb',
  '--slot4-on-accent': '#311b1b',
  '--slot4-dark-bg': '#311b1b',
  '--slot4-dark-text': '#fffaee',
  '--slot4-media-bg': '#f2e6d0',
  '--slot4-cream': '#fffaee',
  '--slot4-warm': '#faf1de',
  '--slot4-lavender': '#d3e4ff',
  '--slot4-mint': '#cfffd7',
  '--slot4-blossom': '#ffb1ec',
  '--slot4-gray': '#f4ecd8',
  '--slot4-body-gradient': 'none',
  '--editable-page-bg': '#fffaee',
  '--editable-page-text': '#202020',
  '--editable-container': '1280px',
  '--editable-border': 'rgba(49,27,27,0.12)',
  '--editable-border-strong': 'rgba(49,27,27,0.28)',
  '--editable-nav-bg': '#fffaee',
  '--editable-nav-text': '#311b1b',
  '--editable-nav-active': '#311b1b',
  '--editable-nav-active-text': '#ffca38',
  '--editable-cta-bg': '#311b1b',
  '--editable-cta-text': '#fffaee',
  '--editable-search-bg': '#ffffff',
  '--editable-footer-bg': '#311b1b',
  '--editable-footer-text': '#fffaee',
} as CSSProperties

export const editablePalette = {
  pageBg: 'bg-[var(--slot4-page-bg)]',
  pageText: 'text-[var(--slot4-page-text)]',
  panelBg: 'bg-[var(--slot4-panel-bg)]',
  panelText: 'text-[var(--slot4-ink)]',
  surfaceBg: 'bg-[var(--slot4-surface-bg)]',
  surfaceText: 'text-[var(--slot4-ink)]',
  mutedText: 'text-[var(--slot4-muted-text)]',
  softMutedText: 'text-[var(--slot4-soft-muted-text)]',
  accentText: 'text-[var(--slot4-ink)]',
  accentBg: 'bg-[var(--slot4-accent-fill)]',
  accentSoftBg: 'bg-[var(--slot4-accent-soft)]',
  accentSoftText: 'text-[var(--slot4-ink)]',
  onAccentText: 'text-[var(--slot4-on-accent)]',
  darkBg: 'bg-[var(--slot4-dark-bg)]',
  darkText: 'text-[var(--slot4-dark-text)]',
  mediaBg: 'bg-[var(--slot4-media-bg)]',
  creamBg: 'bg-[var(--slot4-cream)]',
  warmBg: 'bg-[var(--slot4-warm)]',
  lavenderBg: 'bg-[var(--slot4-lavender)]',
  grayBg: 'bg-[var(--slot4-gray)]',
  border: 'border-[var(--editable-border)]',
  darkBorder: 'border-white/10',
  shadow: 'shadow-[0_1px_2px_rgba(49,27,27,0.06)]',
  shadowStrong: 'shadow-[0_18px_50px_-20px_rgba(49,27,27,0.35)]',
  overlay: 'bg-[linear-gradient(180deg,rgba(49,27,27,0.05),rgba(49,27,27,0.72))]',
} as const

export const editableDesignContract = {
  shell: {
    page: `min-h-screen ${editablePalette.pageBg} ${editablePalette.pageText}`,
    section: 'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10',
    sectionY: 'py-16 sm:py-20 lg:py-28',
    sectionYLg: 'py-20 sm:py-28 lg:py-36',
  },
  layout: {
    safeGrid: 'grid gap-6 md:grid-cols-2 xl:grid-cols-3',
    featureGrid: 'grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center',
    rail: 'flex snap-x gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
    minRailCard: 'w-[280px] shrink-0 snap-start sm:w-[320px]',
  },
  type: {
    eyebrow: 'editable-mono-label text-[var(--slot4-ink)]',
    heroTitle:
      'editable-display text-[44px] leading-[0.95] tracking-[-0.02em] sm:text-[64px] lg:text-[86px] xl:text-[92px] font-medium text-[var(--slot4-ink)]',
    sectionTitle:
      'editable-display text-[36px] leading-[1.02] tracking-[-0.02em] sm:text-[48px] lg:text-[60px] font-medium text-[var(--slot4-ink)]',
    subhead:
      'editable-display text-[28px] leading-[1.05] tracking-[-0.015em] sm:text-[34px] lg:text-[42px] font-medium text-[var(--slot4-ink)]',
    body: 'text-[17px] leading-[1.55] text-[var(--slot4-page-text)]',
    emphasis: 'editable-accent',
    lead: 'text-[20px] leading-[1.45] sm:text-[22px] text-[var(--slot4-page-text)]',
  },
  surface: {
    card: `rounded-[30px] border ${editablePalette.border} ${editablePalette.surfaceBg} ${editablePalette.shadow}`,
    soft: `rounded-[30px] ${editablePalette.warmBg}`,
    dark: `rounded-[30px] ${editablePalette.darkBg} ${editablePalette.darkText}`,
  },
  button: {
    primary: `inline-flex items-center gap-2 rounded-full bg-[var(--slot4-ink)] pl-6 pr-2 py-2 text-[15px] font-medium text-[var(--slot4-cream)] transition duration-300 hover:bg-[var(--slot4-accent-fill)] hover:text-[var(--slot4-ink)]`,
    secondary: `inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] bg-transparent pl-6 pr-2 py-2 text-[15px] font-medium text-[var(--slot4-ink)] transition duration-300 hover:bg-[var(--slot4-ink)] hover:text-[var(--slot4-cream)] hover:border-[var(--slot4-ink)]`,
    accent: `inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] pl-6 pr-2 py-2 text-[15px] font-medium text-[var(--slot4-ink)] transition duration-300 hover:bg-[var(--slot4-ink)] hover:text-[var(--slot4-cream)]`,
    ghost: `inline-flex items-center gap-2 text-[15px] font-medium text-[var(--slot4-ink)] transition duration-300 hover:opacity-70`,
  },
  badge: {
    pill: `inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] bg-[var(--slot4-cream)] px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--slot4-ink)]`,
    accentPill: `inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--slot4-ink)]`,
    softPill: `inline-flex items-center gap-2 rounded-full bg-[var(--slot4-warm)] px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--slot4-ink)]`,
  },
  media: {
    frame: `relative overflow-hidden rounded-[24px] ${editablePalette.mediaBg}`,
    frameFull: `relative overflow-hidden rounded-[30px] ${editablePalette.mediaBg}`,
    ratio: 'aspect-[4/5]',
    ratioWide: 'aspect-[16/10]',
    ratioSquare: 'aspect-square',
  },
  motion: {
    lift: 'transition duration-500 hover:-translate-y-1 hover:shadow-[0_28px_60px_-32px_rgba(49,27,27,0.32)]',
    fade: 'transition duration-500 hover:opacity-85',
    zoom: 'transition-transform duration-700 group-hover:scale-[1.04]',
  },
} as const

/**
 * Signature circular icon that trails a pill button (adionn signature).
 * Consume as a child inline element inside dc.button.* to render the arrow chip.
 */
export const buttonIconChip =
  'ml-1 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)] transition duration-300 group-hover:bg-[var(--slot4-cream)]'

export const aiLayoutRules = [
  'Warm cream page bg with 30px-radius rounded panels and pill (100px) buttons; buttons feature a trailing circular icon chip.',
  'Host Grotesk sans across display + body; Instrument Serif italic used sparingly for one accent word inside display headings.',
  'Section rhythm mirrors adionn: hero → services grid → stats/about → why-us → showcase → testimonials → faq → blog → footer.',
  'Do not hardcode palette values in components; consume --slot4-* and --tk-* CSS vars only.',
  'Motion is subtle: fade+rise reveal, no bouncy translate; ease var(--ease-premium).',
] as const
