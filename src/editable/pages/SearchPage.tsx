import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Filter, Search } from 'lucide-react'
import { buildPageMetadata } from '@/lib/seo'
import { fetchSiteFeed } from '@/lib/site-connector'
import { getPostTaskKey } from '@/lib/task-data'
import { getMockPostsForTask } from '@/lib/mock-posts'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { displayTaskLabel, isPublicTask } from '@/editable/content/siteContent'
import { Ads, getSlotSizes } from '@/lib/ads'

export const revalidate = 3

const pickRandom = (sizes: string[]) => sizes[Math.floor(Math.random() * sizes.length)]

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/search',
    title: pagesContent.search.metadata.title,
    description: pagesContent.search.metadata.description,
  })
}

const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ')
const compactText = (value: unknown) => (typeof value === 'string' ? stripHtml(value).replace(/\s+/g, ' ').trim().toLowerCase() : '')
const getContent = (post: SitePost) => (post.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {})
const compactRaw = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const getImage = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.find((item) => typeof item?.url === 'string')?.url : ''
  const images = Array.isArray(content.images) ? (content.images.find((item) => typeof item === 'string') as string | undefined) : ''
  return media || compactRaw(content.featuredImage) || compactRaw(content.image) || compactRaw(content.thumbnail) || images || ''
}
const summaryOf = (post: SitePost) => {
  const raw = post.summary || compactRaw(getContent(post).description) || compactRaw(getContent(post).excerpt) || ''
  return stripHtml(raw).replace(/\s+/g, ' ').trim()
}

const matches = (post: SitePost, query: string, category: string, task: string) => {
  const content = getContent(post)
  const typeText = compactText(content.type)
  if (typeText === 'comment') return false
  const derivedTask = getPostTaskKey(post) || typeText
  // Hide non-public tasks (profile) from all search results, always.
  if (derivedTask && !isPublicTask(derivedTask as TaskKey)) return false
  if (task && derivedTask !== task) return false
  const categoryText = compactText(content.category)
  const tagsText = compactText(Array.isArray(post.tags) ? post.tags.join(' ') : '')
  if (category && !(categoryText || tagsText).includes(category)) return false
  if (!query) return true
  return [post.title, post.summary, content.description, content.body, content.excerpt, content.category, Array.isArray(post.tags) ? post.tags.join(' ') : '']
    .some((value) => compactText(value).includes(query))
}

const container = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10'

function SearchResultCard({ post, index }: { post: SitePost; index: number }) {
  const task = getPostTaskKey(post) as TaskKey | null
  const taskRoute = SITE_CONFIG.tasks.find((item) => item.key === task)?.route
  const href = `${taskRoute || `/${task || 'article'}`}/${post.slug}`
  const image = getImage(post)
  const summary = summaryOf(post)
  const label = task ? displayTaskLabel(task as TaskKey, 'singular') : 'Story'
  const wide = index % 5 === 0

  return (
    <Link
      href={href}
      className={`group flex h-full flex-col overflow-hidden rounded-[28px] bg-[var(--slot4-panel-bg)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_28px_60px_-32px_rgba(49,27,27,0.32)] ${wide ? 'md:col-span-2' : ''}`}
    >
      {image ? (
        <div className={`relative overflow-hidden bg-[var(--slot4-media-bg)] ${wide ? 'aspect-[16/8]' : 'aspect-[16/11]'}`}>
          <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" />
          <span className="absolute left-5 top-5 rounded-full bg-[var(--slot4-cream)] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--slot4-ink)]">{label}</span>
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-6">
        {!image ? <span className="editable-mono-label text-[var(--slot4-muted-text)]">{label}</span> : null}
        <h2 className="editable-display mt-3 line-clamp-3 text-[22px] font-medium leading-[1.1] text-[var(--slot4-ink)]">{post.title}</h2>
        {summary ? <p className="mt-3 line-clamp-3 flex-1 text-[14px] leading-[1.55] text-[var(--slot4-muted-text)]">{summary}</p> : null}
        <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--slot4-ink)]">Open <ArrowUpRight className="h-4 w-4" /></span>
      </div>
    </Link>
  )
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string; category?: string; task?: string; master?: string }>
}) {
  const resolved = (await searchParams) || {}
  const query = (resolved.q || '').trim()
  const normalized = query.toLowerCase()
  const category = (resolved.category || '').trim().toLowerCase()
  const task = (resolved.task || '').trim().toLowerCase()
  const useMaster = resolved.master !== '0'
  const feed = await fetchSiteFeed(useMaster ? 1000 : 300, useMaster ? { fresh: true, category: category || undefined, task: task || undefined } : undefined)
  const posts =
    feed?.posts?.length
      ? feed.posts
      : useMaster
        ? []
        : SITE_CONFIG.tasks.filter((item) => item.enabled).flatMap((item) => getMockPostsForTask(item.key))
  const results = posts.filter((post) => matches(post, normalized, category, task)).slice(0, normalized ? 80 : 36)
  const enabledTasks = SITE_CONFIG.tasks.filter((item) => item.enabled && isPublicTask(item.key as TaskKey))

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-cream)] text-[var(--slot4-ink)]">
        <section className="relative overflow-hidden pt-16 pb-14 sm:pt-24">
          <div className="editable-blob left-[-8%] top-[-30%] h-[420px] w-[420px] bg-[var(--slot4-accent-fill)]" style={{ opacity: 0.28 }} />
          <div className={`relative ${container}`}>
            <EditableReveal index={0}>
              <p className="editable-mono-label text-[var(--slot4-muted-text)]">{pagesContent.search.hero.badge}</p>
            </EditableReveal>
            <EditableReveal index={1}>
              <h1 className="editable-display mt-6 max-w-[18ch] text-[44px] font-medium leading-[0.95] tracking-[-0.02em] sm:text-[72px] lg:text-[96px]">
                {pagesContent.search.hero.title}
              </h1>
            </EditableReveal>
            <EditableReveal index={2}>
              <p className="mt-6 max-w-2xl text-[18px] leading-[1.55] text-[var(--slot4-muted-text)] sm:text-[20px]">
                {pagesContent.search.hero.description}
              </p>
            </EditableReveal>

            <EditableReveal index={3}>
              <form action="/search" className="mt-12 rounded-[36px] bg-[var(--slot4-panel-bg)] p-4 sm:p-6">
                <input type="hidden" name="master" value="1" />
                <label className="flex items-center gap-3 rounded-full border border-[var(--editable-border-strong)] bg-transparent px-6 py-3.5">
                  <Search className="h-5 w-5 text-[var(--slot4-muted-text)]" />
                  <input
                    name="q"
                    defaultValue={query}
                    placeholder={pagesContent.search.hero.placeholder}
                    className="min-w-0 flex-1 bg-transparent text-[17px] font-medium outline-none placeholder:text-[var(--slot4-muted-text)]"
                  />
                </label>
                <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <label className="flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-transparent px-5 py-3">
                    <Filter className="h-4 w-4 text-[var(--slot4-muted-text)]" />
                    <input name="category" defaultValue={category} placeholder="Category" className="min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none placeholder:text-[var(--slot4-muted-text)]" />
                  </label>
                  <select
                    name="task"
                    defaultValue={task}
                    className="rounded-full border border-[var(--editable-border)] bg-transparent px-5 py-3 text-[14px] font-medium outline-none"
                  >
                    <option value="">All content types</option>
                    {enabledTasks.map((item) => (
                      <option key={item.key} value={item.key}>{displayTaskLabel(item.key as TaskKey, 'plural')}</option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="group inline-flex items-center justify-between gap-2 rounded-full bg-[var(--slot4-ink)] pl-6 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--slot4-accent-fill)] hover:text-[var(--slot4-ink)]"
                  >
                    Search
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)] transition group-hover:bg-[var(--slot4-cream)]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </button>
                </div>
              </form>
            </EditableReveal>
          </div>
        </section>

        <section className={`${container} pb-24`}>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="editable-mono-label text-[var(--slot4-muted-text)]">{results.length} results</p>
              <h2 className="editable-display mt-3 text-[32px] leading-[1.02] tracking-[-0.02em] sm:text-[44px]">
                {query ? `Results for "${query}"` : pagesContent.search.resultsTitle}
              </h2>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-5 py-2.5 text-[14px] font-medium text-[var(--slot4-ink)] transition hover:bg-[var(--slot4-ink)] hover:text-[var(--slot4-cream)]"
            >
              Back to home <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {results.length ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {results.map((post, index) => (
                <EditableReveal key={post.id || post.slug} index={index} className={index % 5 === 0 ? 'md:col-span-2 h-full' : 'h-full'}>
                  <SearchResultCard post={post} index={index} />
                </EditableReveal>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-[30px] bg-[var(--slot4-warm)] p-14 text-center">
              <p className="editable-display text-[28px] font-medium tracking-[-0.02em]">No matching stories found.</p>
              <p className="mt-3 text-[15px] font-medium text-[var(--slot4-muted-text)]">Try a different keyword, content type, or category.</p>
            </div>
          )}

          {/* Footer ad slot per contract */}
          <div className="mt-14 rounded-[30px] bg-[var(--slot4-warm)] p-3 sm:p-4">
            <Ads slot="footer" size={pickRandom(getSlotSizes('footer'))} showLabel />
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
