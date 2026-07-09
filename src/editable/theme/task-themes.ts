import type { CSSProperties } from 'react'
import type { TaskKey } from '@/lib/site-config'

/*
  Task themes — shared warm cream/pastel visual language across every task
  surface (matching adionn.webflow.io). Kicker + note copy vary per task;
  the palette is unified. Tokens are exposed as --tk-* CSS variables.
*/

export type TaskTheme = {
  /** short flavour word shown as an eyebrow kicker */
  kicker: string
  /** one-line mood note for the page intro */
  note: string
  dark: boolean
  fontDisplay: string
  fontBody: string
  bg: string
  surface: string
  raised: string
  text: string
  muted: string
  line: string
  accent: string
  accentSoft: string
  onAccent: string
  glow: string
  radius: string
}

const HOST = "'Host Grotesk', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"

// Shared warm-cream palette; only kicker/note change per task.
const base = {
  dark: false,
  fontDisplay: HOST,
  fontBody: HOST,
  bg: '#fffaee',
  surface: '#ffffff',
  raised: '#faf1de',
  text: '#311b1b',
  muted: '#6b5a5a',
  line: 'rgba(49,27,27,0.12)',
  accent: '#ffca38',
  accentSoft: '#ffe5bb',
  onAccent: '#311b1b',
  glow: 'rgba(255,202,56,0.24)',
  radius: '30px',
} satisfies Omit<TaskTheme, 'kicker' | 'note'>

export const taskThemes: Record<TaskKey, TaskTheme> = {
  article: {
    ...base,
    kicker: 'Insights',
    note: 'Long-form guides, stories, and evidence-led reads.',
  },
  listing: {
    ...base,
    kicker: 'Directory',
    note: 'Find, compare, and connect with places worth knowing.',
  },
  classified: {
    ...base,
    kicker: 'Marketplace',
    note: 'Fresh offers and listings worth acting on.',
  },
  image: {
    ...base,
    kicker: 'Gallery',
    note: 'A visual feed of standout images and photo essays.',
  },
  sbm: {
    ...base,
    kicker: 'Collections',
    note: 'Curated links and references worth saving.',
  },
  pdf: {
    ...base,
    kicker: 'Library',
    note: 'Downloadable guides, reports, and reference PDFs.',
  },
  profile: {
    ...base,
    kicker: 'Contributors',
    note: 'Meet the voices behind the guides and stories.',
  },
}

export function getTaskTheme(task: TaskKey): TaskTheme {
  return taskThemes[task] || taskThemes.article
}

/** All `--tk-*` tokens + font overrides for a task surface, ready for `style`. */
export function taskThemeStyle(task: TaskKey): CSSProperties {
  const t = getTaskTheme(task)
  return {
    '--tk-bg': t.bg,
    '--tk-surface': t.surface,
    '--tk-raised': t.raised,
    '--tk-text': t.text,
    '--tk-muted': t.muted,
    '--tk-line': t.line,
    '--tk-accent': t.accent,
    '--tk-accent-soft': t.accentSoft,
    '--tk-on-accent': t.onAccent,
    '--tk-glow': t.glow,
    '--tk-radius': t.radius,
    '--slot4-accent': t.accent,
    '--slot4-accent-fill': t.accent,
    '--editable-font-display': t.fontDisplay,
    '--editable-font-body': t.fontBody,
    fontFamily: t.fontBody,
  } as CSSProperties
}
