import Link from 'next/link'
import { ArrowUpRight, Clock3 } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { TaskKey } from '@/lib/site-config'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export function getEditablePostImage(post?: SitePost | null) {
  const media = Array.isArray(post?.media) ? post?.media : []
  const mediaUrl = media.find((item) => typeof item?.url === 'string' && item.url)?.url
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  const images = Array.isArray(content.images) ? content.images : []
  const contentImage = images.find((url): url is string => typeof url === 'string' && Boolean(url))
  const logo = typeof content.logo === 'string' ? content.logo : ''
  return mediaUrl || contentImage || logo || '/placeholder.svg?height=900&width=1400'
}

export function getEditableExcerpt(post?: SitePost | null, limit = 150) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  const raw =
    (typeof content.description === 'string' && content.description) ||
    (typeof content.summary === 'string' && content.summary) ||
    post?.summary ||
    ''
  const clean = raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  return clean.length > limit ? `${clean.slice(0, limit).trim()}...` : clean
}

export function getEditableCategory(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  return (typeof content.category === 'string' && content.category) || post?.tags?.[0] || 'Featured'
}

export function postHref(task: TaskKey, post: SitePost, route = `/${task}`) {
  return `${route}/${post.slug}`
}

function readMinutes(post?: SitePost | null) {
  const excerpt = getEditableExcerpt(post, 600)
  const words = excerpt.split(/\s+/).length
  return Math.max(2, Math.min(18, Math.round(words / 40) + 3))
}

/**
 * Editorial feature — the hero card used on home/archive.
 * Warm cream panel with 30px radius, huge display title, pill CTA + circular icon.
 */
export function EditorialFeatureCard({ post, href, label = 'Featured read' }: { post: SitePost; href: string; label?: string }) {
  return (
    <Link href={href} className={`group block overflow-hidden ${dc.surface.card} ${dc.motion.lift}`}>
      <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative overflow-hidden bg-[var(--slot4-media-bg)]">
          <div className="aspect-[16/12] lg:aspect-auto lg:h-full">
            <img
              src={getEditablePostImage(post)}
              alt={post.title}
              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
            />
          </div>
          <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-[var(--slot4-cream)] px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--slot4-ink)]">
            {label}
          </span>
        </div>
        <div className="flex flex-col justify-between gap-6 p-8 sm:p-10 lg:p-12">
          <div>
            <p className="editable-mono-label text-[var(--slot4-muted-text)]">
              {getEditableCategory(post)} · {readMinutes(post)} min read
            </p>
            <h3 className="editable-display mt-6 text-[36px] leading-[1] tracking-[-0.02em] text-[var(--slot4-ink)] sm:text-[46px] lg:text-[54px]">
              {post.title}
            </h3>
            <p className="mt-6 max-w-xl text-[17px] leading-[1.55] text-[var(--slot4-muted-text)]">
              {getEditableExcerpt(post, 180)}
            </p>
          </div>
          <span className="group/btn inline-flex w-fit items-center gap-2 rounded-full bg-[var(--slot4-ink)] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-cream)] transition group-hover:bg-[var(--slot4-accent-fill)] group-hover:text-[var(--slot4-ink)]">
            Read the story
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)] transition group-hover:bg-[var(--slot4-cream)]">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </span>
        </div>
      </div>
    </Link>
  )
}

/**
 * Rail card — used in horizontal snap rails. 30px card with photo top.
 */
export function RailPostCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className={`group ${dc.layout.minRailCard} block overflow-hidden ${dc.surface.card} ${dc.motion.lift}`}>
      <div className="relative aspect-[5/4] overflow-hidden bg-[var(--slot4-media-bg)]">
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
        />
        <span className="absolute left-4 top-4 rounded-full bg-[var(--slot4-cream)] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--slot4-ink)]">
          No. {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <div className="p-6">
        <p className="editable-mono-label text-[var(--slot4-muted-text)]">{getEditableCategory(post)}</p>
        <h3 className="editable-display mt-3 line-clamp-3 text-[22px] font-medium leading-[1.1] text-[var(--slot4-ink)]">
          {post.title}
        </h3>
        <p className="mt-3 line-clamp-2 text-[14px] leading-[1.55] text-[var(--slot4-muted-text)]">
          {getEditableExcerpt(post, 110)}
        </p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--slot4-ink)]">
          Read more <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  )
}

/**
 * Compact index card — used in dense grids and sidebar lists.
 */
export function CompactIndexCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className="group block rounded-[24px] bg-[var(--slot4-warm)] p-6 transition duration-500 hover:bg-[var(--slot4-accent-soft)]">
      <div className="flex items-start gap-5">
        <span className="editable-display flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-ink)] text-[18px] font-medium text-[var(--slot4-cream)]">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--slot4-muted-text)]">
            <Clock3 className="h-3.5 w-3.5" /> {readMinutes(post)} min · {getEditableCategory(post)}
          </p>
          <h3 className="editable-display mt-2 line-clamp-2 text-[22px] font-medium leading-[1.1] text-[var(--slot4-ink)]">
            {post.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-[14px] leading-[1.5] text-[var(--slot4-muted-text)]">
            {getEditableExcerpt(post, 110)}
          </p>
        </div>
      </div>
    </Link>
  )
}

/**
 * Article list card — used in archive listing pages. Photo-left, copy-right.
 */
export function ArticleListCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link
      href={href}
      className={`group grid gap-6 overflow-hidden ${dc.surface.card} p-5 sm:grid-cols-[280px_minmax(0,1fr)] sm:p-6`}
    >
      <div className="relative overflow-hidden rounded-[22px] bg-[var(--slot4-media-bg)]">
        <div className="aspect-[4/3] sm:aspect-auto sm:h-full">
          <img
            src={getEditablePostImage(post)}
            alt={post.title}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
          />
        </div>
      </div>
      <div className="flex min-w-0 flex-col justify-between gap-5">
        <div>
          <p className="editable-mono-label text-[var(--slot4-muted-text)]">
            Story {String(index + 1).padStart(2, '0')} · {getEditableCategory(post)}
          </p>
          <h2 className="editable-display mt-4 line-clamp-3 text-[26px] font-medium leading-[1.05] text-[var(--slot4-ink)] sm:text-[32px]">
            {post.title}
          </h2>
          <p className="mt-4 line-clamp-3 text-[16px] leading-[1.55] text-[var(--slot4-muted-text)]">
            {getEditableExcerpt(post, 200)}
          </p>
        </div>
        <span className="inline-flex items-center gap-2 text-[15px] font-medium text-[var(--slot4-ink)]">
          Read the piece
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)] transition group-hover:bg-[var(--slot4-ink)] group-hover:text-[var(--slot4-cream)]">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </span>
      </div>
    </Link>
  )
}
