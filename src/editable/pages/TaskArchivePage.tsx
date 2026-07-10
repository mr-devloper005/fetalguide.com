import Link from 'next/link'
import { ArrowUpRight, ChevronDown, Download, FileText, Globe, MapPin, Phone, Search, Star, UserRound } from 'lucide-react'
import { buildTaskMetadata } from '@/lib/seo'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { fetchPaginatedTaskPosts, buildPostUrl } from '@/lib/task-data'
import { getTaskConfig, type TaskKey } from '@/lib/site-config'
import { fetchSiteFeed, type SiteFeedPagination, type SitePost } from '@/lib/site-connector'
import { taskPageMetadata } from '@/config/site.content'
import { taskPageVoices } from '@/editable/content/task-pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { displayTaskLabel } from '@/editable/content/siteContent'
import { Ads, getSlotSizes } from '@/lib/ads'

export const revalidate = 3

const pickRandom = (sizes: string[]) => sizes[Math.floor(Math.random() * sizes.length)]

export const taskMetadata = (task: TaskKey, path: string) =>
  buildTaskMetadata(task, {
    path,
    title: taskPageMetadata[task]?.title,
    description: taskPageMetadata[task]?.description,
  })

const getContent = (post: SitePost) => (post.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {})
const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const images = Array.isArray(content.images) ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const image = asText(content.image) || asText(content.featuredImage) || asText(content.thumbnail)
  const logo = asText(content.logo)
  return [...media, ...images, ...(isUrl(image) ? [image] : []), ...(isUrl(logo) ? [logo] : [])].filter(Boolean).slice(0, 8)
}

const placeholder = '/placeholder.svg?height=900&width=1200'
const getImage = (post: SitePost) => getImages(post)[0] || placeholder
const getCategory = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback
const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const getSummary = (post: SitePost) =>
  stripHtml(post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || asText(getContent(post).body))
const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}
const cleanDomain = (value: string) => value.replace(/^https?:\/\//, '').replace(/\/$/, '')

function pageHref(basePath: string, category: string, page: number) {
  const params = new URLSearchParams()
  if (category && category !== 'all') params.set('category', category)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${basePath}?${query}` : basePath
}

const taskGrid: Record<TaskKey, string> = {
  article: 'grid gap-7 md:grid-cols-2 xl:grid-cols-3',
  listing: 'grid gap-6 md:grid-cols-2',
  classified: 'grid gap-6 sm:grid-cols-2 xl:grid-cols-3',
  image: 'columns-1 gap-6 [column-fill:_balance] sm:columns-2 xl:columns-3',
  sbm: 'grid gap-6 md:grid-cols-2 xl:grid-cols-3',
  pdf: 'grid gap-6 md:grid-cols-2 xl:grid-cols-3',
  profile: 'grid gap-7 sm:grid-cols-2 lg:grid-cols-3',
}

const container = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10'

const cardBase =
  'group block rounded-[30px] bg-[var(--tk-surface)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_28px_60px_-32px_rgba(49,27,27,0.32)]'

async function fetchProfileGallery(page: number, category: string) {
  let feed = await fetchSiteFeed<SitePost>(24, {
    task: 'profile',
    page,
    category: category === 'all' ? undefined : category,
    fresh: true,
    timeoutMs: 5000,
  }).catch(() => null)

  if (!feed) {
    const apiBase = 'https://masterpanel.seoparadox.com'
    const siteCode = process.env.NEXT_PUBLIC_SITE_CODE || 'fetalguide'
    const params = new URLSearchParams({ limit: '24', task: 'profile', page: String(page) })
    if (category !== 'all') params.set('category', category)
    const response = await fetch(
      `${apiBase.replace(/\/$/, '')}/api/v1/public/${siteCode}/feed?${params.toString()}`,
      { cache: 'no-store', signal: AbortSignal.timeout(5000) }
    ).catch(() => null)
    if (response?.ok) {
      const payload = await response.json() as { data?: { posts?: SitePost[]; pagination?: SiteFeedPagination } }
      feed = payload.data
        ? {
            site: { id: '', code: siteCode, name: siteCode },
            posts: payload.data.posts || [],
            pagination: payload.data.pagination,
          }
        : null
    }
  }

  return { posts: feed?.posts || [], pagination: feed?.pagination }
}

export async function EditableTaskArchiveRoute({
  task,
  searchParams,
  basePath,
}: {
  task: TaskKey
  searchParams?: Promise<{ category?: string; page?: string }>
  basePath?: string
}) {
  const resolved = (await searchParams) || {}
  const page = Math.max(1, Math.floor(Number(resolved.page) || 1))
  const category = resolved.category ? normalizeCategory(resolved.category) : 'all'
  const taskConfig = getTaskConfig(task)
  const profileGallery = task === 'profile' ? await fetchProfileGallery(page, category) : null
  const result = task === 'profile' ? null : await fetchPaginatedTaskPosts(task, { page, limit: 24, category })
  const posts = profileGallery?.posts || result?.posts || []
  const pagination = profileGallery?.pagination || result?.pagination || {
        page,
        limit: 24,
        total: posts.length,
        totalPages: 1,
        hasPrevPage: false,
        hasNextPage: false,
      }
  return (
    <TaskArchiveView
      task={task}
      posts={posts}
      pagination={pagination}
      category={category}
      basePath={basePath || taskConfig?.route || `/${task}`}
    />
  )
}

export function TaskArchiveView({
  task,
  posts,
  pagination,
  category,
  basePath,
}: {
  task: TaskKey
  posts: SitePost[]
  pagination: SiteFeedPagination
  category: string
  basePath: string
}) {
  const voice = taskPageVoices[task]
  const theme = getTaskTheme(task)
  const page = pagination.page || 1
  const displayPlural = displayTaskLabel(task, 'plural')
  const displaySingular = displayTaskLabel(task, 'singular')
  const filterCategories = CATEGORY_OPTIONS
  const categoryLabel = category === 'all' ? 'All categories' : filterCategories.find((item) => item.slug === category)?.name || category

  // Ad slot per contract: profile → in-feed; article → header.
  const adSlot: 'in-feed' | 'header' = task === 'profile' ? 'in-feed' : 'header'

  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--slot4-cream)] text-[var(--tk-text)]">
        {/* ---------- Hero ---------- */}
        <header className="relative overflow-hidden pt-16 pb-14 sm:pt-24 sm:pb-16 lg:pt-28">
          <div className="editable-blob left-[-8%] top-[-20%] h-[420px] w-[420px] bg-[var(--tk-accent)]" style={{ opacity: 0.28 }} />
          <div className={`relative ${container}`}>
            <EditableReveal index={0}>
              <p className="editable-mono-label text-[var(--tk-muted)]">
                {theme.kicker} · {displayPlural}
              </p>
            </EditableReveal>

            <EditableReveal index={1}>
              <h1 className="editable-display mt-6 max-w-[18ch] text-[44px] leading-[0.95] tracking-[-0.02em] text-[var(--tk-text)] sm:text-[72px] lg:text-[96px]">
                {voice?.headline?.replace(/Articles|articles/gi, displayPlural).replace(/Profiles|profiles/gi, displayPlural) ||
                  `Every ${displaySingular.toLowerCase()} in one place.`}
              </h1>
            </EditableReveal>

            <EditableReveal index={2}>
              <p className="mt-6 max-w-2xl text-[18px] leading-[1.55] text-[var(--tk-muted)] sm:text-[20px]">
                {voice?.description || theme.note}
              </p>
            </EditableReveal>
          </div>

          {(task === 'article' || task === 'profile') && (
            <div className={`${container} mt-12`}>
              <EditableReveal index={3}>
                <div className="rounded-[24px] bg-[var(--slot4-warm)] p-3 sm:p-4">
                  <Ads slot={adSlot} size={pickRandom(getSlotSizes(adSlot))} showLabel />
                </div>
              </EditableReveal>
            </div>
          )}

          {/* Filter + count strip */}
          <div className={`${container} mt-14`}>
            <div className="flex flex-col gap-5 rounded-[30px] bg-[var(--slot4-panel-bg)] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <p className="text-[15px] text-[var(--tk-muted)]">
                <span className="editable-display text-[22px] font-medium text-[var(--tk-text)]">{posts.length}</span>{' '}
                {posts.length === 1 ? displaySingular.toLowerCase() : displayPlural.toLowerCase()} · {categoryLabel}
              </p>
              <form action={basePath} className="flex items-center gap-2.5">
                <div className="relative">
                  <select
                    name="category"
                    defaultValue={category}
                    className="h-11 appearance-none rounded-full border border-[var(--editable-border-strong)] bg-transparent pl-5 pr-11 text-[14px] font-medium text-[var(--tk-text)] outline-none transition focus:border-[var(--tk-text)]"
                    aria-label={voice?.filterLabel || 'Filter category'}
                  >
                    <option value="all">All categories</option>
                    {filterCategories.map((item) => (
                      <option key={item.slug} value={item.slug}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tk-muted)]" />
                </div>
                <button className="group inline-flex items-center gap-2 rounded-full bg-[var(--tk-text)] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--tk-accent)] hover:text-[var(--tk-text)]">
                  Apply
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--tk-accent)] text-[var(--tk-text)] transition group-hover:bg-[var(--slot4-cream)]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>
              </form>
            </div>
          </div>
        </header>

        {/* ---------- Grid ---------- */}
        <section className={`${container} py-16 sm:py-20`}>
          {posts.length ? (
            <div className={taskGrid[task]}>
              {posts.map((post, index) => (
                <EditableReveal key={post.id || post.slug} index={index} className={task === 'image' ? 'mb-6 break-inside-avoid block' : ''}>
                  <ArchivePostCard post={post} task={task} basePath={basePath} index={index} />
                </EditableReveal>
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-xl rounded-[30px] bg-[var(--slot4-warm)] px-8 py-16 text-center">
              <Search className="mx-auto h-7 w-7 text-[var(--tk-muted)]" />
              <h2 className="editable-display mt-6 text-[28px] font-medium tracking-[-0.02em]">Nothing here yet</h2>
              <p className="mt-3 text-[15px] leading-[1.55] text-[var(--tk-muted)]">
                Try another category, or check back after new {displayPlural.toLowerCase()} are published.
              </p>
            </div>
          )}

          {posts.length ? (
            <nav className="mt-16 flex items-center justify-center gap-3 text-[14px]">
              {pagination.hasPrevPage ? (
                <Link
                  href={pageHref(basePath, category, page - 1)}
                  className="rounded-full border border-[var(--editable-border-strong)] px-5 py-2.5 font-medium transition hover:bg-[var(--tk-text)] hover:text-[var(--slot4-cream)]"
                >
                  Previous
                </Link>
              ) : null}
              <span className="rounded-full bg-[var(--slot4-warm)] px-5 py-2.5 font-medium text-[var(--tk-muted)]">
                Page {page} of {pagination.totalPages || 1}
              </span>
              {pagination.hasNextPage ? (
                <Link
                  href={pageHref(basePath, category, page + 1)}
                  className="group inline-flex items-center gap-2 rounded-full bg-[var(--tk-text)] pl-5 pr-1.5 py-1.5 font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--tk-accent)] hover:text-[var(--tk-text)]"
                >
                  Next
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--tk-accent)] text-[var(--tk-text)] transition group-hover:bg-[var(--slot4-cream)]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              ) : null}
            </nav>
          ) : null}
        </section>
      </main>
    </EditableSiteShell>
  )
}

function ArchivePostCard({ post, task, basePath, index }: { post: SitePost; task: TaskKey; basePath: string; index: number }) {
  const href = `${basePath}/${post.slug}` || buildPostUrl(task, post.slug)
  if (task === 'listing') return <ListingArchiveCard post={post} href={href} />
  if (task === 'classified') return <ClassifiedArchiveCard post={post} href={href} />
  if (task === 'image') return <ImageArchiveCard post={post} href={href} index={index} />
  if (task === 'sbm') return <BookmarkArchiveCard post={post} href={href} index={index} />
  if (task === 'pdf') return <PdfArchiveCard post={post} href={href} />
  if (task === 'profile') return <ProfileArchiveCard post={post} href={href} />
  return <ArticleArchiveCard post={post} href={href} index={index} />
}

function CardArrow({ label }: { label: string }) {
  return (
    <span className="mt-6 inline-flex items-center gap-2 text-[14px] font-medium text-[var(--tk-text)]">
      {label}
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--tk-accent)] text-[var(--tk-text)] transition group-hover:bg-[var(--tk-text)] group-hover:text-[var(--slot4-cream)]">
        <ArrowUpRight className="h-4 w-4" />
      </span>
    </span>
  )
}

function ArticleArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  const category = getCategory(post, 'Insights')
  return (
    <Link href={href} className={`${cardBase} overflow-hidden`}>
      <div className="relative aspect-[16/11] overflow-hidden bg-[var(--tk-raised)]">
        <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" />
        <span className="absolute left-5 top-5 rounded-full bg-[var(--slot4-cream)] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--tk-text)]">
          No. {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <div className="p-7">
        <p className="editable-mono-label text-[var(--tk-muted)]">{category}</p>
        <h2 className="editable-display mt-4 line-clamp-3 text-[24px] font-medium leading-[1.1] text-[var(--tk-text)]">{post.title}</h2>
        <p className="mt-4 line-clamp-2 text-[15px] leading-[1.55] text-[var(--tk-muted)]">{getSummary(post)}</p>
        <CardArrow label="Read the piece" />
      </div>
    </Link>
  )
}

function ListingArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const image = getImage(post)
  const location = getField(post, ['location', 'address', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const website = getField(post, ['website', 'url'])
  return (
    <Link href={href} className={`${cardBase} overflow-hidden`}>
      <div className="grid gap-0 sm:grid-cols-[220px_minmax(0,1fr)]">
        <div className="relative aspect-[4/3] overflow-hidden bg-[var(--tk-raised)] sm:aspect-auto">
          <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" />
        </div>
        <div className="p-6 sm:p-7">
          <p className="editable-mono-label text-[var(--tk-muted)]">{getField(post, ['category']) || 'Place'}</p>
          <h2 className="editable-display mt-3 line-clamp-2 text-[22px] font-medium leading-[1.15] text-[var(--tk-text)]">{post.title}</h2>
          <p className="mt-3 line-clamp-2 text-[14px] leading-[1.55] text-[var(--tk-muted)]">{getSummary(post)}</p>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] font-medium text-[var(--tk-muted)]">
            {location ? <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {location}</span> : null}
            {phone ? <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {phone}</span> : null}
            {website ? <span className="inline-flex items-center gap-1.5"><Globe className="h-3.5 w-3.5" /> Website</span> : null}
          </div>
        </div>
      </div>
    </Link>
  )
}

function ClassifiedArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'type', 'availability'])
  return (
    <Link href={href} className={`${cardBase} flex flex-col p-7`}>
      <div className="flex items-start justify-between gap-4">
        <span className="editable-display text-[34px] font-medium tracking-[-0.02em] text-[var(--tk-text)]">{price || 'Open'}</span>
        {condition ? (
          <span className="rounded-full bg-[var(--tk-accent-soft)] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--tk-text)]">
            {condition}
          </span>
        ) : null}
      </div>
      <h2 className="editable-display mt-5 line-clamp-2 text-[22px] font-medium leading-[1.15] text-[var(--tk-text)]">{post.title}</h2>
      <p className="mt-3 line-clamp-3 flex-1 text-[14px] leading-[1.55] text-[var(--tk-muted)]">{getSummary(post)}</p>
      <div className="mt-6 flex items-center justify-between border-t border-[var(--tk-line)] pt-4 text-[12px] font-medium text-[var(--tk-muted)]">
        <span className="inline-flex items-center gap-1.5">{location ? <><MapPin className="h-3.5 w-3.5" /> {location}</> : 'Details inside'}</span>
        <ArrowUpRight className="h-4 w-4 text-[var(--tk-text)]" />
      </div>
    </Link>
  )
}

function ImageArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  return (
    <Link href={href} className="group block overflow-hidden rounded-[30px] bg-[var(--tk-surface)] transition duration-500 hover:-translate-y-1">
      <div className={`relative overflow-hidden ${index % 3 === 0 ? 'aspect-[3/4]' : 'aspect-[4/3]'}`}>
        <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(49,27,27,0.7))] opacity-90" />
        <div className="absolute inset-x-0 bottom-0 p-6">
          <h2 className="editable-display line-clamp-2 text-[20px] font-medium leading-[1.15] text-white">{post.title}</h2>
          <span className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-medium text-white/80">
            View gallery <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

function BookmarkArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <Link href={href} className={`${cardBase} flex gap-5 p-6`}>
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--tk-text)]">
        <Globe className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <span className="editable-mono-label text-[var(--tk-muted)]">Saved · {String(index + 1).padStart(2, '0')}</span>
        <h2 className="editable-display mt-2 line-clamp-2 text-[18px] font-medium leading-[1.15] text-[var(--tk-text)]">{post.title}</h2>
        <p className="mt-2 line-clamp-2 text-[14px] leading-[1.55] text-[var(--tk-muted)]">{getSummary(post)}</p>
        {website ? <p className="mt-3 truncate text-[12px] font-medium text-[var(--tk-text)]">{cleanDomain(website)}</p> : null}
      </div>
    </Link>
  )
}

function PdfArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const category = getCategory(post, 'Document')
  return (
    <Link href={href} className={`${cardBase} flex flex-col p-7`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--tk-accent-soft)] text-[var(--tk-text)]">
          <FileText className="h-6 w-6" />
        </div>
        <span className="rounded-full border border-[var(--editable-border)] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--tk-muted)]">
          {category}
        </span>
      </div>
      <h2 className="editable-display mt-6 line-clamp-3 text-[22px] font-medium leading-[1.15] text-[var(--tk-text)]">{post.title}</h2>
      <p className="mt-3 line-clamp-3 flex-1 text-[14px] leading-[1.55] text-[var(--tk-muted)]">{getSummary(post)}</p>
      <span className="mt-6 inline-flex items-center gap-2 text-[14px] font-medium text-[var(--tk-text)]">
        Open document
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--tk-accent)] text-[var(--tk-text)] transition group-hover:bg-[var(--tk-text)] group-hover:text-[var(--slot4-cream)]">
          <Download className="h-4 w-4" />
        </span>
      </span>
    </Link>
  )
}

function ProfileArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const avatar = getImages(post)[0]
  const rating = getField(post, ['rating', 'averageRating', 'average_rating'])
  const reviewCount = getField(post, ['reviewCount', 'reviewsCount', 'review_count', 'reviews'])
  return (
    <Link
      href={href}
      className="group flex min-h-[292px] flex-col items-center rounded-[24px] border border-[var(--editable-border)] bg-white p-7 text-center transition duration-300 hover:-translate-y-1 hover:border-[var(--tk-accent)] hover:shadow-[0_18px_40px_-24px_rgba(49,27,27,0.3)]"
    >
      <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-[var(--tk-line)] bg-[var(--tk-raised)]">
        {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : <UserRound className="h-10 w-10 text-[var(--tk-muted)]" />}
      </div>
      <h2 className="editable-display mt-5 text-[20px] font-semibold tracking-[-0.02em] text-[var(--tk-text)]">{post.title}</h2>
      {rating ? <div className="mt-2.5 flex items-center justify-center gap-2">
        <span className="inline-flex items-center gap-[3px]" aria-label={`${rating} out of 5 stars`}>
          {Array.from({ length: 5 }).map((_, index) => (
            <Star key={index} className="h-4 w-4 fill-[var(--tk-accent)] text-[var(--tk-accent)]" />
          ))}
        </span>
        <span className="text-[14px] font-semibold text-[var(--tk-text)]">{rating}</span>
        {reviewCount ? <span className="text-[14px] text-[var(--tk-muted)]">({reviewCount})</span> : null}
      </div> : null}
      <p className="mt-3 line-clamp-2 text-[14px] leading-6 text-[var(--tk-muted)]">{getSummary(post)}</p>
    </Link>
  )
}
