import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowLeft, ArrowUpRight, Bookmark, BookOpen, CheckCircle2, Clock3, Download,
  ExternalLink, FileText, Globe2, Library, Mail, MapPin, Phone, ShieldCheck, UserRound,
} from 'lucide-react'
import { buildPostMetadata, buildTaskMetadata } from '@/lib/seo'
import { fetchArticleComments, fetchTaskPostBySlug, fetchTaskPosts } from '@/lib/task-data'
import { getTaskConfig, SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableArticleComments } from '@/editable/components/EditableArticleComments'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { displayTaskLabel } from '@/editable/content/siteContent'
import { pagesContent } from '@/editable/content/pages.content'
import { Ads, getSlotSizes } from '@/lib/ads'

export const revalidate = 3

const pickRandom = (sizes: string[]) => sizes[Math.floor(Math.random() * sizes.length)]

async function fetchBackendProfileBySlug(slug: string) {
  if (!slug) return null
  const siteCode = process.env.NEXT_PUBLIC_SITE_CODE || 'fetalguide'
  const response = await fetch(
    `https://masterpanel.seoparadox.com/api/v1/public/${siteCode}/post/${encodeURIComponent(slug)}?task=profile`,
    { cache: 'no-store', signal: AbortSignal.timeout(5000) }
  ).catch(() => null)
  if (!response?.ok) return null
  const payload = await response.json() as { data?: { post?: SitePost } }
  return payload.data?.post || null
}

async function resolveDetailPost(task: TaskKey, slug: string) {
  const connectedPost = await fetchTaskPostBySlug(task, slug)
  if (connectedPost || task !== 'profile') return connectedPost
  return fetchBackendProfileBySlug(slug)
}

export async function generateEditableDetailMetadata(
  task: TaskKey,
  params: Promise<{ slug?: string; username?: string }>
) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await resolveDetailPost(task, slug)
  return post ? await buildPostMetadata(task, post) : await buildTaskMetadata(task)
}

export async function EditableTaskDetailRoute({
  task,
  params,
}: {
  task: TaskKey
  params: Promise<{ slug?: string; username?: string }>
}) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await resolveDetailPost(task, slug)
  if (!post) notFound()
  const related = (await fetchTaskPosts(task, 7)).filter((item) => item.slug !== post.slug).slice(0, 4)
  const comments = task === 'article' ? await fetchArticleComments(post.slug, 50) : []
  return <TaskDetailView task={task} post={post} related={related} comments={comments} />
}

/* --------------------------- utility helpers --------------------------- */
const getContent = (post: SitePost) => (post.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {})
const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media)
    ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url))
    : []
  const images = Array.isArray(content.images)
    ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url))
    : []
  const singleImages = ['image', 'featuredImage', 'thumbnail', 'logo', 'avatar']
    .map((key) => asText(content[key]))
    .filter((url) => url && isUrl(url))
  return [...media, ...images, ...singleImages].filter(Boolean).slice(0, 12)
}

const getBody = (post: SitePost) => {
  const content = getContent(post)
  return asText(content.body) || asText(content.description) || asText(content.details) || post.summary || 'Details will appear here once available.'
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const safeUrl = (value: string) => (/^https?:\/\//i.test(value) ? value : '#')

const linkifyMarkdown = (value: string) =>
  value.replace(/\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/gi, (_m, label, url) => `<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${label}</a>`)

const linkifyText = (value: string) =>
  linkifyMarkdown(value).replace(/(^|[\s(>])((https?:\/\/)[^\s<)]+)/gi, (_m, prefix, url) => `${prefix}<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${url}</a>`)

const hardenLinks = (html: string) =>
  html.replace(/<a\s+([^>]*href=["'][^"']+["'][^>]*)>/gi, (_m, attrs) => {
    let next = String(attrs).replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    if (!/\starget=/i.test(next)) next += ' target="_blank"'
    if (!/\srel=/i.test(next)) next += ' rel="nofollow noopener noreferrer"'
    return `<a ${next}>`
  })

const sanitizeHtml = (html: string) =>
  hardenLinks(
    html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<(iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(href|src)=(['"])javascript:[\s\S]*?\2/gi, '$1="#"')
  )

const formatBody = (raw: string) => {
  const value = raw.trim()
  if (!value) return ''
  if (/<[a-z][\s\S]*>/i.test(value)) return sanitizeHtml(linkifyMarkdown(value))
  return value
    .split(/\n{2,}/)
    .map((part) => `<p>${linkifyText(escapeHtml(part).replace(/\n/g, '<br />'))}</p>`)
    .join('')
}

const summaryText = (post: SitePost) => post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || ''
const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const leadText = (post: SitePost) => {
  const summary = summaryText(post)
  if (!summary) return ''
  const lead = stripHtml(summary)
  return lead && lead !== stripHtml(getBody(post)) ? lead : ''
}
const categoryOf = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback
const readTimeOf = (post: SitePost) => {
  const words = stripHtml(getBody(post)).split(/\s+/).length
  return Math.max(3, Math.min(24, Math.round(words / 220)))
}
const mapSrcFor = (post: SitePost) => {
  const address = getField(post, ['address', 'location', 'city'])
  const lat = getField(post, ['lat', 'latitude'])
  const lng = getField(post, ['lng', 'lon', 'longitude'])
  if (lat && lng) return `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&z=14&output=embed`
  if (address) return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=13&output=embed`
  return ''
}

const container = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10'
const readingColumn = 'mx-auto w-full max-w-[760px]'

/** Sanitized body HTML with editorial article typography. */
function BodyContent({ post, compact = false }: { post: SitePost; compact?: boolean }) {
  return (
    <div
      className={`article-content prose prose-lg max-w-none text-[var(--tk-text)] ${compact ? 'text-[15px] leading-[1.65]' : 'text-[18px] leading-[1.8]'}`}
      dangerouslySetInnerHTML={{ __html: formatBody(getBody(post)) }}
    />
  )
}

/* ============================== Root view ============================== */
export function TaskDetailView({
  task,
  post,
  related,
  comments = [],
}: {
  task: TaskKey
  post: SitePost
  related: SitePost[]
  comments?: Array<{ id: string; name: string; comment: string; createdAt: string }>
}) {
  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--slot4-cream)] text-[var(--tk-text)]">
        {task === 'listing' ? <ListingDetail post={post} related={related} /> : null}
        {task === 'classified' ? <ClassifiedDetail post={post} related={related} /> : null}
        {task === 'image' ? <ImageDetail post={post} related={related} /> : null}
        {task === 'sbm' ? <BookmarkDetail post={post} related={related} /> : null}
        {task === 'pdf' ? <PdfDetail post={post} related={related} /> : null}
        {task === 'profile' ? <ProfileDetail post={post} related={related} /> : null}
        {task === 'article' ? <ArticleDetail post={post} related={related} comments={comments} /> : null}
      </main>
    </EditableSiteShell>
  )
}

function Kicker({ task, extra }: { task: TaskKey; extra?: string }) {
  const theme = getTaskTheme(task)
  return (
    <div className="flex flex-wrap items-center gap-2.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--tk-text)]">
      <span className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-cream)] px-4 py-1.5">
        {theme.kicker}
      </span>
      {extra ? (
        <span className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-warm)] px-4 py-1.5 text-[var(--tk-muted)]">
          {extra}
        </span>
      ) : null}
    </div>
  )
}

function BackLink({ task, dark = false }: { task: TaskKey; dark?: boolean }) {
  const taskConfig = getTaskConfig(task)
  const label = displayTaskLabel(task, 'plural')
  // Profile is not publicly discoverable — send readers home instead of to an archive.
  const href = task === 'profile' ? '/' : taskConfig?.route || '/'
  const backLabel = task === 'profile' ? 'Back to home' : `Back to ${label}`
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 text-[14px] font-medium transition ${
        dark ? 'text-[var(--slot4-cream)]/70 hover:text-[var(--slot4-cream)]' : 'text-[var(--tk-muted)] hover:text-[var(--tk-text)]'
      }`}
    >
      <ArrowLeft className="h-4 w-4" /> {backLabel}
    </Link>
  )
}

/* ============ ARTICLE (Reference Library / Insights) — v2 ============= */
/*
  Fully redesigned reading page:
  1. Dark chocolate "book cover" hero — huge display H1 on cream ink,
     yellow chip row, serif italic standfirst below.
  2. Full-width warm cream band with a big hero figure (16/9).
  3. Three-column reading layout: left sticky chapter index, centered
     reading column (max 720px), right sticky author+subscribe rail.
  4. Colophon strip at end (word count · read time · category).
  5. Article-bottom Ads + repeated CTA + comments + related strip.
*/
function ArticleDetail({
  post,
  related,
  comments,
}: {
  post: SitePost
  related: SitePost[]
  comments: Array<{ id: string; name: string; comment: string; createdAt: string }>
}) {
  const images = getImages(post)
  const heroImage = images[0]
  const galleryImages = images.slice(1, 5)
  const category = categoryOf(post, displayTaskLabel('article', 'singular'))
  const readingTime = readTimeOf(post)
  const authorName = getField(post, ['author', 'authorName', 'writer']) || SITE_CONFIG.name
  const authorBio = getField(post, ['authorBio', 'authorSummary']) || `On the editorial desk at ${SITE_CONFIG.name}.`
  const tags = Array.isArray(post.tags) ? post.tags.slice(0, 6) : []
  const bodyHtml = formatBody(getBody(post))
  const wordCount = stripHtml(getBody(post)).split(/\s+/).length
  const subheads = Array.from(bodyHtml.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi))
    .map((m) => stripHtml(m[1] || ''))
    .filter(Boolean)
    .slice(0, 8)

  return (
    <>
      {/* ============= 1. Book-cover hero (dark chocolate) ============= */}
      <section className="relative overflow-hidden bg-[var(--slot4-ink)] text-[var(--slot4-cream)]">
        <div className="editable-blob left-[-8%] top-[-30%] h-[520px] w-[520px] bg-[var(--slot4-accent-fill)]" style={{ opacity: 0.18 }} />
        <div className="editable-blob right-[-15%] bottom-[-40%] h-[420px] w-[420px] bg-[var(--slot4-blossom)]" style={{ opacity: 0.12 }} />

        <div className={`relative ${container} pt-10 pb-20 sm:pt-16 sm:pb-28`}>
          <BackLink task="article" dark />

          <EditableReveal index={0}>
            <div className="mt-10 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--slot4-ink)]">
                <Library className="h-3.5 w-3.5" /> Reference Library
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--slot4-cream)]/25 px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--slot4-cream)]/80">
                {category}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--slot4-cream)]/25 px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--slot4-cream)]/80">
                <Clock3 className="h-3.5 w-3.5" /> {readingTime} min read
              </span>
            </div>
          </EditableReveal>

          <EditableReveal index={1}>
            <h1 className="editable-display mt-10 max-w-[22ch] text-[46px] font-medium leading-[0.98] tracking-[-0.02em] text-[var(--slot4-cream)] sm:text-[72px] lg:text-[104px]">
              {post.title}
            </h1>
          </EditableReveal>

          {leadText(post) ? (
            <EditableReveal index={2}>
              <p className="editable-accent mt-10 max-w-4xl text-[24px] leading-[1.4] text-[var(--slot4-cream)]/90 sm:text-[32px] lg:text-[38px]">
                {leadText(post)}
              </p>
            </EditableReveal>
          ) : null}

          <EditableReveal index={3}>
            <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[var(--slot4-cream)]/15 pt-6 text-[13px] font-medium text-[var(--slot4-cream)]/75">
              <span className="inline-flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)] editable-display text-[14px] font-medium">
                  {authorName.charAt(0)}
                </span>
                <span className="text-[var(--slot4-cream)]">{authorName}</span>
              </span>
              <span className="hidden h-1 w-1 rounded-full bg-[var(--slot4-cream)]/40 sm:inline-block" />
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-4 w-4" /> {wordCount.toLocaleString()} words
              </span>
              <span className="hidden h-1 w-1 rounded-full bg-[var(--slot4-cream)]/40 sm:inline-block" />
              <span className="inline-flex items-center gap-2">
                <Bookmark className="h-4 w-4" /> Shelved under {category}
              </span>
            </div>
          </EditableReveal>
        </div>
      </section>

      {/* ============= 2. Full-bleed hero figure (warm cream) ============= */}
      {heroImage ? (
        <section className="relative bg-[var(--slot4-cream)] pt-0">
          <div className={container}>
            <EditableReveal>
              <figure className="-mt-16 overflow-hidden rounded-[36px] bg-[var(--tk-raised)] shadow-[0_40px_80px_-40px_rgba(49,27,27,0.32)]">
                <img src={heroImage} alt={post.title} className="aspect-[16/9] h-auto w-full object-cover" />
              </figure>
            </EditableReveal>
          </div>
        </section>
      ) : null}

      {/* ============= 3. Reading layout: left index / body / right rail ============= */}
      <section className={`${container} pt-16 pb-16 sm:pt-20`}>
        <div className="grid gap-12 lg:grid-cols-[200px_minmax(0,1fr)_300px]">
          {/* Left sticky chapter index */}
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <p className="editable-mono-label text-[var(--tk-muted)]">In this piece</p>
              {subheads.length ? (
                <ol className="mt-5 space-y-4 border-l border-[var(--editable-border)] pl-4">
                  {subheads.map((h, i) => (
                    <li key={h + i} className="text-[13px] leading-[1.5] text-[var(--tk-text)]">
                      <span className="mr-2 editable-mono-label text-[var(--tk-muted)]">{String(i + 1).padStart(2, '0')}</span>
                      {h}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-5 text-[13px] leading-[1.5] text-[var(--tk-muted)]">
                  A single-sitting read. No chapters — just settle in.
                </p>
              )}

              <div className="mt-10 rounded-[22px] bg-[var(--slot4-warm)] p-5">
                <p className="editable-mono-label text-[var(--tk-muted)]">Colophon</p>
                <p className="mt-3 text-[13px] leading-[1.55] text-[var(--tk-text)]">
                  {wordCount.toLocaleString()} words · {readingTime} min · {category}
                </p>
              </div>
            </div>
          </aside>

          {/* Center reading column */}
          <article className="min-w-0">
            <div className="mx-auto max-w-[720px]">
              <BodyContent post={post} />

              {galleryImages.length ? (
                <div className="mt-14 grid gap-4 sm:grid-cols-2">
                  {galleryImages.map((image, i) => (
                    <figure key={image + i} className="overflow-hidden rounded-[24px] bg-[var(--tk-raised)]">
                      <img src={image} alt="" className="aspect-[4/3] h-auto w-full object-cover" />
                    </figure>
                  ))}
                </div>
              ) : null}

              {tags.length ? (
                <div className="mt-14">
                  <p className="editable-mono-label text-[var(--tk-muted)]">Filed under</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <span key={tag} className="rounded-full bg-[var(--slot4-warm)] px-4 py-2 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--tk-text)]">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Colophon / end-mark strip */}
              <div className="mt-16 flex items-center gap-4">
                <span className="h-px flex-1 bg-[var(--editable-border)]" />
                <span className="editable-mono-label text-[var(--tk-muted)]">§ End of piece</span>
                <span className="h-px flex-1 bg-[var(--editable-border)]" />
              </div>

              {/* Repeated CTA callout */}
              <div className="mt-14 overflow-hidden rounded-[30px] bg-[var(--slot4-ink)] p-8 text-[var(--slot4-cream)] sm:p-10">
                <p className="editable-mono-label text-[var(--slot4-accent-fill)]">Keep reading</p>
                <h3 className="editable-display mt-4 text-[28px] leading-[1.05] tracking-[-0.02em] text-[var(--slot4-cream)] sm:text-[36px]">
                  A shelf of pieces
                  <br />
                  <span className="editable-accent text-[var(--slot4-accent-fill)]">worth returning to</span>.
                </h3>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href={getTaskConfig('article')?.route || '/article'}
                    className="group inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-ink)] transition hover:bg-[var(--slot4-cream)]"
                  >
                    Browse the library
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-ink)] text-[var(--slot4-cream)] transition group-hover:bg-[var(--slot4-ink)]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--slot4-cream)]/30 px-5 py-2.5 text-[14px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--slot4-cream)] hover:text-[var(--slot4-ink)]"
                  >
                    Suggest a piece
                  </Link>
                </div>
              </div>

              {/* Article-bottom ad per contract */}
              <div className="mt-14 rounded-[30px] bg-[var(--slot4-warm)] p-3 sm:p-4">
                <Ads slot="article-bottom" size={pickRandom(getSlotSizes('article-bottom'))} showLabel />
              </div>

              {/* Comments */}
              <div className="mt-14">
                <EditableArticleComments slug={post.slug} comments={comments} />
              </div>
            </div>
          </article>

          {/* Right sticky rail — author + subscribe */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="space-y-6">
              <div className="rounded-[28px] bg-[var(--slot4-warm)] p-7">
                <div className="flex items-center gap-4">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--tk-text)] text-[var(--slot4-cream)] editable-display text-[20px] font-medium">
                    {authorName.charAt(0)}
                  </span>
                  <div>
                    <p className="editable-mono-label text-[var(--tk-muted)]">On the desk</p>
                    <p className="editable-display text-[18px] font-medium text-[var(--tk-text)]">{authorName}</p>
                  </div>
                </div>
                <p className="mt-5 text-[14px] leading-[1.55] text-[var(--tk-muted)]">{authorBio}</p>
              </div>

              <div className="rounded-[28px] bg-[var(--slot4-ink)] p-7 text-[var(--slot4-cream)]">
                <p className="editable-mono-label text-[var(--slot4-accent-fill)]">Stay on the shelf</p>
                <h3 className="editable-display mt-3 text-[24px] leading-[1.1] text-[var(--slot4-cream)]">
                  New pieces every Friday.
                </h3>
                <Link
                  href="/signup"
                  className="group mt-5 inline-flex w-full items-center justify-between gap-2 rounded-full bg-[var(--slot4-accent-fill)] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-ink)] transition hover:bg-[var(--slot4-cream)]"
                >
                  Subscribe
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--slot4-ink)] text-[var(--slot4-cream)]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <RelatedStrip task="article" related={related} />
    </>
  )
}

/* ============ PROFILE — v2 (direct URL only, hidden from public UI) ============ */
/*
  Fully redesigned identity page — reachable only by direct URL. No related
  strip, no "back to profiles" link (routes to home), and the renamed
  "Contributor" label is only used here.

  Layout:
  1. Dark chocolate portrait hero — huge display name on cream ink, avatar
     floats bottom-right inside the hero, verified pill, one-line role.
  2. Warm-cream fact band with 4 pastel chips (Location / Role / Website / Verified).
  3. Grid: body reading column + gallery masonry, with a sticky right rail
     for the contact card, sidebar ad, and trust panel.
*/
function ProfileDetail({ post, related: _related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const avatar = images[0]
  const gallery = images.slice(1)
  const role = getField(post, ['role', 'designation', 'company'])
  const location = getField(post, ['location', 'city', 'address'])
  const website = getField(post, ['website', 'url'])
  const email = getField(post, ['email'])
  const phone = getField(post, ['phone', 'telephone'])
  const address = getField(post, ['address', 'location'])
  const linksRaw = getField(post, ['links'])
  const tags = Array.isArray(post.tags) ? post.tags.slice(0, 8) : []
  const mapSrc = mapSrcFor(post)
  const nameFirst = post.title.split(' ')[0] || post.title
  const contributorLabel = displayTaskLabel('profile', 'singular')

  return (
    <>
      {/* ============= 1. Portrait hero (dark chocolate) ============= */}
      <section className="relative overflow-hidden bg-[var(--slot4-ink)] text-[var(--slot4-cream)]">
        <div className="editable-blob left-[-10%] top-[-30%] h-[520px] w-[520px] bg-[var(--slot4-accent-fill)]" style={{ opacity: 0.18 }} />
        <div className="editable-blob right-[-8%] bottom-[-30%] h-[460px] w-[460px] bg-[var(--slot4-blossom)]" style={{ opacity: 0.16 }} />

        <div className={`relative ${container} pt-10 pb-16 sm:pt-16 sm:pb-20`}>
          <BackLink task="profile" dark />

          <EditableReveal index={0}>
            <div className="mt-10 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--slot4-ink)]">
                <ShieldCheck className="h-3.5 w-3.5" /> Verified {contributorLabel}
              </span>
              {role ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-[var(--slot4-cream)]/25 px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--slot4-cream)]/80">
                  {role}
                </span>
              ) : null}
            </div>
          </EditableReveal>

          <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
            <EditableReveal index={1}>
              <h1 className="editable-display text-[54px] font-medium leading-[0.9] tracking-[-0.02em] text-[var(--slot4-cream)] sm:text-[86px] lg:text-[120px]">
                {post.title}
              </h1>
              {leadText(post) ? (
                <p className="editable-accent mt-8 max-w-2xl text-[22px] leading-[1.4] text-[var(--slot4-cream)]/90 sm:text-[28px]">
                  {leadText(post)}
                </p>
              ) : null}
            </EditableReveal>

            <EditableReveal index={2}>
              <div className="relative">
                <div className="aspect-[4/5] overflow-hidden rounded-[36px] bg-[var(--slot4-warm)] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.5)]">
                  {avatar ? (
                    <img src={avatar} alt={post.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <UserRound className="h-24 w-24 text-[var(--tk-muted)]" />
                    </div>
                  )}
                </div>
                <span className="editable-mono-label absolute bottom-4 left-4 rounded-full bg-[var(--slot4-cream)] px-4 py-2 text-[var(--slot4-ink)]">
                  Portrait
                </span>
              </div>
            </EditableReveal>
          </div>
        </div>
      </section>

      {/* ============= 2. Fact band (warm cream) ============= */}
      <section className={`${container} -mt-10 relative z-10`}>
        <EditableReveal>
          <div className="grid gap-3 rounded-[30px] bg-[var(--slot4-panel-bg)] p-4 sm:grid-cols-2 lg:grid-cols-4 lg:p-6">
            <FactChip label="Location" value={location || '—'} Icon={MapPin} tint="bg-[var(--slot4-warm)]" />
            <FactChip label="Role" value={role || contributorLabel} Icon={UserRound} tint="bg-[var(--slot4-mint)]" />
            <FactChip label="Website" value={website ? 'Available' : linksRaw ? 'Linked' : '—'} Icon={Globe2} tint="bg-[var(--slot4-lavender)]" />
            <FactChip label="Status" value="Verified" Icon={CheckCircle2} tint="bg-[var(--slot4-accent-fill)]" />
          </div>
        </EditableReveal>
      </section>

      {/* ============= 3. Body + sidebar ============= */}
      <section className={`${container} pt-16 pb-20 sm:pt-20`}>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
          <article className="min-w-0">
            <EditableReveal>
              <p className="editable-mono-label text-[var(--tk-muted)]">The story</p>
              <h2 className="editable-display mt-4 text-[36px] leading-[1.02] tracking-[-0.02em] text-[var(--tk-text)] sm:text-[52px]">
                About <span className="editable-accent">{nameFirst}</span>
              </h2>
              <div className="mt-8">
                <BodyContent post={post} />
              </div>
            </EditableReveal>

            {tags.length ? (
              <div className="mt-10">
                <p className="editable-mono-label text-[var(--tk-muted)]">Areas of work</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <span key={t} className="rounded-full bg-[var(--slot4-warm)] px-4 py-2 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--tk-text)]">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {gallery.length ? (
              <div className="mt-14">
                <p className="editable-mono-label text-[var(--tk-muted)]">Selected work</p>
                <h3 className="editable-display mt-4 text-[28px] font-medium tracking-[-0.02em] text-[var(--tk-text)] sm:text-[40px]">
                  Gallery
                </h3>
                <div className="mt-6 columns-2 gap-4 [column-fill:_balance] sm:columns-3">
                  {gallery.slice(0, 9).map((image, i) => (
                    <figure
                      key={image + i}
                      className={`mb-4 break-inside-avoid overflow-hidden rounded-[22px] bg-[var(--tk-raised)] ${
                        i % 3 === 0 ? 'aspect-[3/4]' : 'aspect-square'
                      }`}
                    >
                      <img src={image} alt="" className="h-full w-full object-cover transition duration-700 hover:scale-[1.04]" />
                    </figure>
                  ))}
                </div>
              </div>
            ) : null}

            {mapSrc ? (
              <div className="mt-14 overflow-hidden rounded-[28px] bg-[var(--slot4-warm)]">
                <div className="flex items-center gap-2 p-5 text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--tk-text)]">
                  <MapPin className="h-4 w-4" /> {address || post.title}
                </div>
                <iframe src={mapSrc} title="Map" loading="lazy" className="h-72 w-full border-0 sm:h-96" />
              </div>
            ) : null}
          </article>

          {/* Sticky sidebar */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="space-y-6">
              <div className="rounded-[28px] bg-[var(--slot4-panel-bg)] p-7 shadow-[0_18px_44px_-24px_rgba(49,27,27,0.28)]">
                <p className="editable-mono-label text-[var(--tk-muted)]">Contact card</p>
                <div className="mt-5 space-y-3">
                  <ContactRow Icon={MapPin} label="Address" value={address} />
                  <ContactRow Icon={Phone} label="Phone" value={phone} href={phone ? `tel:${phone}` : undefined} />
                  <ContactRow Icon={Mail} label="Email" value={email} href={email ? `mailto:${email}` : undefined} />
                  <ContactRow Icon={Globe2} label="Website" value={website} href={website || undefined} external />
                  <ContactRow Icon={ExternalLink} label="Links" value={linksRaw} />
                </div>
                <div className="mt-7">
                  {website ? (
                    <Link
                      href={website}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex w-full items-center justify-between gap-2 rounded-full bg-[var(--tk-text)] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--tk-accent)] hover:text-[var(--tk-text)]"
                    >
                      {pagesContent.detailPages.profile.visitButton || 'Visit official site'}
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--tk-accent)] text-[var(--tk-text)] transition group-hover:bg-[var(--slot4-cream)]">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </Link>
                  ) : (
                    <Link
                      href="/contact"
                      className="group inline-flex w-full items-center justify-between gap-2 rounded-full bg-[var(--tk-text)] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--tk-accent)] hover:text-[var(--tk-text)]"
                    >
                      Reach out
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--tk-accent)] text-[var(--tk-text)] transition group-hover:bg-[var(--slot4-cream)]">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </Link>
                  )}
                </div>
              </div>

              {/* Sidebar Ad slot per contract */}
              <div className="rounded-[24px] bg-[var(--slot4-warm)] p-3">
                <Ads slot="sidebar" size={pickRandom(getSlotSizes('sidebar'))} showLabel />
              </div>

              <div className="rounded-[28px] bg-[var(--tk-text)] p-7 text-[var(--slot4-cream)]">
                <p className="editable-mono-label text-[var(--tk-accent)]">Trust panel</p>
                <ul className="mt-5 space-y-4">
                  {['Identity verified', 'Contact details confirmed', 'On the editorial roster'].map((row) => (
                    <li key={row} className="flex items-start gap-3 text-[14px] leading-[1.45] text-[var(--slot4-cream)]/90">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--tk-accent)] text-[var(--tk-text)]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </span>
                      {row}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}

function FactChip({
  label,
  value,
  Icon,
  tint = 'bg-[var(--slot4-warm)]',
}: {
  label: string
  value: string
  Icon: typeof MapPin
  tint?: string
}) {
  return (
    <div className={`flex items-start gap-3 rounded-[22px] p-5 ${tint}`}>
      <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-cream)] text-[var(--tk-text)]">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <p className="editable-mono-label text-[var(--tk-muted)]">{label}</p>
        <p className="editable-display mt-1 text-[16px] font-medium text-[var(--tk-text)]">{value}</p>
      </div>
    </div>
  )
}

function ContactRow({
  Icon,
  label,
  value,
  href,
  external,
}: {
  Icon: typeof MapPin
  label: string
  value?: string
  href?: string
  external?: boolean
}) {
  if (!value) return null
  const content = (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-cream)] text-[var(--tk-text)]">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="editable-mono-label text-[var(--tk-muted)]">{label}</p>
        <p className="mt-1 truncate text-[14px] font-medium text-[var(--tk-text)]">{value}</p>
      </div>
    </div>
  )
  if (!href) return <div>{content}</div>
  return (
    <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} className="block transition hover:opacity-70">
      {content}
    </a>
  )
}

/* ======================== Other tasks (compact) ======================== */
function ListingDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const logo = images[0]
  const address = getField(post, ['address', 'location', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  const mapSrc = mapSrcFor(post)
  return (
    <>
      <section className={`${container} pt-10 pb-16`}>
        <BackLink task="listing" />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
          <article className="min-w-0">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-[24px] bg-[var(--slot4-warm)]">
                {logo ? <img src={logo} alt="" className="h-full w-full object-cover" /> : <UserRound className="h-12 w-12 text-[var(--tk-muted)]" />}
              </div>
              <div className="min-w-0">
                <Kicker task="listing" extra={getField(post, ['category']) || 'Directory'} />
                <h1 className="editable-display mt-4 text-[40px] leading-[1.02] tracking-[-0.02em] text-[var(--tk-text)] sm:text-[56px]">
                  {post.title}
                </h1>
              </div>
            </div>
            {leadText(post) ? (
              <p className="editable-accent mt-8 max-w-2xl text-[22px] leading-[1.4] text-[var(--tk-text)]">{leadText(post)}</p>
            ) : null}
            <div className="mt-10">
              <BodyContent post={post} />
            </div>
            {images.length > 1 ? (
              <div className="mt-10 grid gap-4 sm:grid-cols-2">
                {images.slice(1, 5).map((img, i) => (
                  <img key={img + i} src={img} alt="" className="aspect-[4/3] w-full rounded-[24px] object-cover" />
                ))}
              </div>
            ) : null}
          </article>
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            {mapSrc ? (
              <div className="overflow-hidden rounded-[28px] bg-[var(--slot4-warm)]">
                <div className="flex items-center gap-2 p-5 text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--tk-text)]">
                  <MapPin className="h-4 w-4" /> {address || post.title}
                </div>
                <iframe src={mapSrc} title="Map" loading="lazy" className="h-72 w-full border-0" />
              </div>
            ) : null}
            <div className="rounded-[28px] bg-[var(--slot4-warm)] p-7">
              <p className="editable-mono-label text-[var(--tk-muted)]">Contact</p>
              <div className="mt-5 space-y-3">
                <ContactRow Icon={MapPin} label="Address" value={address} />
                <ContactRow Icon={Phone} label="Phone" value={phone} href={phone ? `tel:${phone}` : undefined} />
                <ContactRow Icon={Mail} label="Email" value={email} href={email ? `mailto:${email}` : undefined} />
                <ContactRow Icon={Globe2} label="Website" value={website} href={website || undefined} external />
              </div>
            </div>
          </aside>
        </div>
      </section>
      <RelatedStrip task="listing" related={related} />
    </>
  )
}

function ClassifiedDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'availability', 'type'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  return (
    <>
      <section className={`${container} pt-10 pb-16`}>
        <BackLink task="classified" />
        <div className="mt-8 grid gap-10 lg:grid-cols-[360px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[28px] bg-[var(--slot4-warm)] p-7">
              <Kicker task="classified" extra={getField(post, ['category']) || 'Offer'} />
              <h1 className="editable-display mt-4 text-[28px] leading-[1.05] tracking-[-0.02em] text-[var(--tk-text)]">{post.title}</h1>
              <p className="editable-display mt-6 text-[44px] font-medium text-[var(--tk-text)]">{price || 'Open offer'}</p>
              <div className="mt-6 space-y-2">
                {condition ? <BadgeLine label="Condition" value={condition} /> : null}
                {location ? <BadgeLine label="Location" value={location} /> : null}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {phone ? <a href={`tel:${phone}`} className="inline-flex items-center gap-2 rounded-full bg-[var(--tk-text)] px-5 py-2.5 text-[13px] font-medium text-[var(--slot4-cream)]"><Phone className="h-4 w-4" /> Call</a> : null}
                {email ? <a href={`mailto:${email}`} className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-5 py-2.5 text-[13px] font-medium text-[var(--tk-text)]"><Mail className="h-4 w-4" /> Email</a> : null}
              </div>
            </div>
          </aside>
          <article className="min-w-0">
            {images.length ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {images.slice(0, 4).map((img, i) => (
                  <img key={img + i} src={img} alt="" className="aspect-[4/3] w-full rounded-[24px] object-cover" />
                ))}
              </div>
            ) : null}
            <div className="mt-10">
              <BodyContent post={post} />
            </div>
          </article>
        </div>
      </section>
      <RelatedStrip task="classified" related={related} />
    </>
  )
}

function ImageDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const gallery = images.length ? images : ['/placeholder.svg?height=900&width=1200']
  return (
    <>
      <section className={`${container} pt-10 pb-16`}>
        <BackLink task="image" />
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="columns-1 gap-5 [column-fill:_balance] sm:columns-2">
            {gallery.map((image, i) => (
              <figure key={image + i} className="mb-5 break-inside-avoid overflow-hidden rounded-[24px] bg-[var(--slot4-warm)]">
                <img src={image} alt="" className="w-full object-cover" />
              </figure>
            ))}
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <Kicker task="image" extra="Gallery" />
            <h1 className="editable-display mt-4 text-[36px] leading-[1.02] tracking-[-0.02em] text-[var(--tk-text)] sm:text-[52px]">{post.title}</h1>
            {leadText(post) ? <p className="editable-accent mt-6 text-[22px] leading-[1.4] text-[var(--tk-text)]">{leadText(post)}</p> : null}
            <div className="mt-8">
              <BodyContent post={post} compact />
            </div>
          </aside>
        </div>
      </section>
      <RelatedStrip task="image" related={related} />
    </>
  )
}

function BookmarkDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <>
      <section className={`${container} pt-10 pb-16`}>
        <div className={readingColumn}>
          <BackLink task="sbm" />
          <div className="mt-10 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--tk-accent)] text-[var(--tk-text)]"><Bookmark className="h-7 w-7" /></div>
          <div className="mt-6"><Kicker task="sbm" /></div>
          <h1 className="editable-display mt-4 text-[42px] leading-[1] tracking-[-0.02em] text-[var(--tk-text)] sm:text-[64px]">{post.title}</h1>
          {leadText(post) ? <p className="editable-accent mt-6 text-[22px] leading-[1.4] text-[var(--tk-text)]">{leadText(post)}</p> : null}
          {website ? (
            <Link href={website} target="_blank" rel="noreferrer" className="group mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--tk-text)] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--tk-accent)] hover:text-[var(--tk-text)]">
              Open resource
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--tk-accent)] text-[var(--tk-text)] transition group-hover:bg-[var(--slot4-cream)]">
                <ExternalLink className="h-4 w-4" />
              </span>
            </Link>
          ) : null}
          <div className="mt-10">
            <BodyContent post={post} />
          </div>
        </div>
      </section>
      <RelatedStrip task="sbm" related={related} />
    </>
  )
}

function PdfDetail({ post, related: _related }: { post: SitePost; related: SitePost[] }) {
  const fileUrl = getField(post, ['fileUrl', 'pdfUrl', 'documentUrl', 'url'])
  return (
    <section className={`${container} pt-10 pb-16`}>
      <BackLink task="pdf" />
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <article className="min-w-0">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[24px] bg-[var(--tk-accent)] text-[var(--tk-text)]"><FileText className="h-9 w-9" /></div>
            <div className="min-w-0">
              <Kicker task="pdf" extra={categoryOf(post, 'Document')} />
              <h1 className="editable-display mt-4 text-[36px] leading-[1.02] tracking-[-0.02em] text-[var(--tk-text)] sm:text-[52px]">{post.title}</h1>
            </div>
          </div>
          <div className="mt-10">
            <BodyContent post={post} />
          </div>
          {fileUrl ? (
            <div className="mt-10 overflow-hidden rounded-[28px] bg-[var(--slot4-warm)]">
              <div className="flex items-center justify-between gap-3 p-4">
                <span className="text-[13px] font-medium">Document preview</span>
                <Link href={fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--tk-text)] px-4 py-2 text-[12px] font-medium text-[var(--slot4-cream)]">Download <Download className="h-4 w-4" /></Link>
              </div>
              <iframe src={`${fileUrl}#toolbar=0&navpanes=0&scrollbar=0`} title={post.title} className="h-[78vh] w-full bg-[var(--tk-raised)]" />
            </div>
          ) : null}
        </article>
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          {fileUrl ? (
            <div className="rounded-[28px] bg-[var(--slot4-warm)] p-7">
              <p className="editable-mono-label text-[var(--tk-muted)]">Get this document</p>
              <p className="mt-3 text-[14px] leading-[1.55] text-[var(--tk-muted)]">Open or download the full file in a new tab.</p>
              <Link href={fileUrl} target="_blank" rel="noreferrer" className="group mt-5 inline-flex w-full items-center justify-between gap-2 rounded-full bg-[var(--tk-text)] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-cream)]">
                Download
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--tk-accent)] text-[var(--tk-text)]"><Download className="h-4 w-4" /></span>
              </Link>
            </div>
          ) : null}
        </aside>
      </div>
    </section>
  )
}

function BadgeLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-full bg-[var(--slot4-cream)] px-4 py-2.5 text-[13px]">
      <span className="editable-mono-label text-[var(--tk-muted)]">{label}</span>
      <span className="font-medium text-[var(--tk-text)]">{value}</span>
    </div>
  )
}

/* ------------------------- Related strip ------------------------- */
function RelatedStrip({ task, related, labelOverride }: { task: TaskKey; related: SitePost[]; labelOverride?: string }) {
  if (!related.length) return null
  const taskConfig = getTaskConfig(task)
  const label = labelOverride || `More ${displayTaskLabel(task, 'plural')}`
  return (
    <section className="bg-[var(--slot4-warm)] py-16 sm:py-20">
      <div className={container}>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="editable-mono-label text-[var(--tk-muted)]">Keep reading</p>
            <h2 className="editable-display mt-3 text-[32px] leading-[1.02] tracking-[-0.02em] text-[var(--tk-text)] sm:text-[46px]">
              {label}
            </h2>
          </div>
          <Link
            href={taskConfig?.route || '/'}
            className="group hidden items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-5 py-2.5 text-[14px] font-medium text-[var(--tk-text)] transition hover:bg-[var(--tk-text)] hover:text-[var(--slot4-cream)] sm:inline-flex"
          >
            View all <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item) => (
            <RelatedCard key={item.id || item.slug} task={task} post={item} />
          ))}
        </div>
      </div>
    </section>
  )
}

function RelatedCard({ task, post }: { task: TaskKey; post: SitePost }) {
  const image = getImages(post)[0]
  const href = `${getTaskConfig(task)?.route || `/${task}`}/${post.slug}`
  return (
    <Link href={href} className="group flex h-full flex-col overflow-hidden rounded-[24px] bg-[var(--slot4-cream)] transition duration-500 hover:-translate-y-1">
      <div className="relative aspect-[16/11] overflow-hidden bg-[var(--tk-raised)]">
        {image ? (
          <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" />
        ) : (
          <div className="flex h-full items-center justify-center"><FileText className="h-7 w-7 text-[var(--tk-muted)]" /></div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="editable-mono-label text-[var(--tk-muted)]">{categoryOf(post, displayTaskLabel(task, 'singular'))}</p>
        <h3 className="editable-display mt-3 line-clamp-2 flex-1 text-[18px] leading-[1.15] text-[var(--tk-text)]">{post.title}</h3>
        <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-[var(--tk-text)]">
          Read <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  )
}
