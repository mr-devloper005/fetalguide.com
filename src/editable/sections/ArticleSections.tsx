import Link from 'next/link'
import { ArrowUpRight, ChevronLeft } from 'lucide-react'
import type { SitePost, SiteFeedPagination } from '@/lib/site-connector'
import { CATEGORY_OPTIONS } from '@/lib/categories'
import { taskPageVoices } from '@/editable/content/task-pages.content'
import { pagesContent } from '@/editable/content/pages.content'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { ArticleListCard, postHref } from '@/editable/cards/PostCards'
import { displayTaskLabel } from '@/editable/content/siteContent'

export function EditableArticleArchive({
  posts,
  pagination,
  category = 'all',
  basePath = '/article',
}: {
  posts: SitePost[]
  pagination: SiteFeedPagination
  category?: string
  basePath?: string
}) {
  const voice = taskPageVoices.article
  const page = pagination.page || 1

  return (
    <main className={dc.shell.page}>
      <section className={`${dc.shell.section} pt-16 sm:pt-24`}>
        <div className="rounded-[36px] bg-[var(--slot4-panel-bg)] p-8 sm:p-12 lg:p-16">
          <p className="editable-mono-label text-[var(--slot4-muted-text)]">{voice.eyebrow}</p>
          <h1 className="editable-display mt-6 max-w-[18ch] text-[46px] leading-[0.95] tracking-[-0.02em] sm:text-[68px] lg:text-[88px]">
            {voice.headline}
          </h1>
          <p className="mt-6 max-w-2xl text-[18px] leading-[1.55] text-[var(--slot4-muted-text)]">{voice.description}</p>
          <form action={basePath} className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
            <select
              name="category"
              defaultValue={category || 'all'}
              className="min-w-0 flex-1 rounded-full border border-[var(--editable-border-strong)] bg-transparent px-5 py-3 text-[14px] font-medium text-[var(--slot4-ink)] outline-none"
            >
              <option value="all">All categories</option>
              {CATEGORY_OPTIONS.map((item) => (
                <option key={item.slug} value={item.slug}>{item.name}</option>
              ))}
            </select>
            <button className="group inline-flex items-center gap-2 rounded-full bg-[var(--slot4-ink)] pl-6 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--slot4-accent-fill)] hover:text-[var(--slot4-ink)]">
              Filter
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>
          </form>
        </div>
      </section>

      <section className={`${dc.shell.section} py-16 sm:py-20`}>
        {posts.length ? (
          <div className="grid gap-6">
            {posts.map((post, index) => (
              <ArticleListCard
                key={post.id}
                post={post}
                href={postHref('article', post, basePath)}
                index={index + (page - 1) * pagination.limit}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-[30px] bg-[var(--slot4-warm)] p-10 text-center">
            <h2 className="editable-display text-[28px] font-medium tracking-[-0.02em]">
              No {displayTaskLabel('article', 'plural')} yet
            </h2>
            <p className="mt-3 text-[15px] text-[var(--slot4-muted-text)]">Try another category or return to the archive.</p>
          </div>
        )}
      </section>
    </main>
  )
}

export function EditableArticleDetailShell({ slug, post }: { slug: string; post: SitePost | null }) {
  const voice = taskPageVoices.article
  return (
    <main className={dc.shell.page}>
      <section className={`${dc.shell.section} pt-14`}>
        <div className="grid gap-8 rounded-[36px] bg-[var(--slot4-panel-bg)] p-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:p-12">
          <div className="min-w-0">
            <Link
              href="/article"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-4 py-2 text-[13px] font-medium text-[var(--slot4-ink)]"
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </Link>
            <p className="editable-mono-label mt-8 text-[var(--slot4-muted-text)]">{voice.eyebrow}</p>
            <h1 className="editable-display mt-4 max-w-4xl text-[46px] leading-[0.95] tracking-[-0.02em] text-[var(--slot4-ink)] sm:text-[64px] lg:text-[92px]">
              {post?.title || pagesContent.detailPages.article.fallbackTitle}
            </h1>
          </div>
          <aside className="rounded-[28px] bg-[var(--slot4-ink)] p-7 text-[var(--slot4-cream)]">
            <p className="editable-mono-label text-[var(--slot4-accent-fill)]">Reading note</p>
            <p className="mt-4 text-[15px] leading-[1.55] text-[var(--slot4-cream)]/80">{voice.secondaryNote}</p>
            <Link
              href="/contact"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] pl-5 pr-1.5 py-1.5 text-[13px] font-medium text-[var(--slot4-ink)]"
            >
              Contact
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--slot4-ink)] text-[var(--slot4-cream)]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </aside>
        </div>
      </section>
      <section className="mx-auto w-full max-w-5xl px-5 pb-24 pt-6 sm:px-8 lg:px-10">
        <div className="rounded-[30px] bg-[var(--slot4-panel-bg)] p-8">
          <p className="text-[15px] leading-[1.7] text-[var(--slot4-muted-text)]">
            {post?.summary || `Detail content for ${slug} will render through the editable detail page.`}
          </p>
        </div>
      </section>
    </main>
  )
}
