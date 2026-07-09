import type { TaskKey } from '@/lib/site-config'
import { SITE_CONFIG } from '@/lib/site-config'
import { taskThemes } from '@/editable/theme/task-themes'

/**
 * Editable display-label map. Task keys (profile/article/…) stay untouched
 * at the routing/data layer; this is the user-facing rename only.
 */
export const editableTaskLabels: Record<TaskKey, { singular: string; plural: string; kicker: string }> = {
  article: { singular: 'Insight', plural: 'Insights', kicker: taskThemes.article.kicker },
  profile: { singular: 'Contributor', plural: 'Contributors', kicker: taskThemes.profile.kicker },
  listing: { singular: 'Place', plural: 'Directory', kicker: taskThemes.listing.kicker },
  classified: { singular: 'Offer', plural: 'Marketplace', kicker: taskThemes.classified.kicker },
  image: { singular: 'Photo', plural: 'Gallery', kicker: taskThemes.image.kicker },
  sbm: { singular: 'Resource', plural: 'Resources', kicker: taskThemes.sbm.kicker },
  pdf: { singular: 'Document', plural: 'Reference Library', kicker: taskThemes.pdf.kicker },
}

export function displayTaskLabel(key: TaskKey, form: 'singular' | 'plural' = 'plural') {
  return editableTaskLabels[key]?.[form] || editableTaskLabels.article[form]
}

export function displayTaskFor(post: { task?: string } | null | undefined, fallback: TaskKey = 'article') {
  const key = (post?.task as TaskKey) || fallback
  return displayTaskLabel(key)
}

/**
 * Task keys that must NEVER appear in public UI surfaces (nav, footer, home,
 * search, archives, related strips). Profile stays functional at data + route
 * level but is fully hidden from discovery.
 */
export const HIDDEN_PUBLIC_TASKS: ReadonlySet<TaskKey> = new Set(['profile'])

export function isPublicTask(key: TaskKey) {
  return !HIDDEN_PUBLIC_TASKS.has(key)
}

export function enabledTasksWithLabels() {
  return SITE_CONFIG.tasks
    .filter((task) => task.enabled)
    .map((task) => ({
      ...task,
      displayLabel: displayTaskLabel(task.key as TaskKey, 'plural'),
    }))
}

/**
 * Public-facing enabled tasks — everything the reader is allowed to discover.
 * Use this everywhere in nav/footer/home/search/archive UI instead of raw
 * SITE_CONFIG.tasks.
 */
export function publicEnabledTasksWithLabels() {
  return enabledTasksWithLabels().filter((task) => isPublicTask(task.key as TaskKey))
}

export function filterPublicPosts<T extends Record<string, unknown>>(posts: T[]): T[] {
  return posts.filter((post) => {
    const task = (post as { task?: unknown }).task
    return typeof task !== 'string' || isPublicTask(task as TaskKey)
  })
}
