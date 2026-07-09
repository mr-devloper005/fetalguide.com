import Link from 'next/link'
import { ArrowUpRight, BookMarked, BookOpen, Feather, Library, Search, Sparkles } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { HomeTimeSection } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { getEditablePostImage, getEditableExcerpt, getEditableCategory, postHref } from '@/editable/cards/PostCards'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { filterPublicPosts } from '@/editable/content/siteContent'

type HomeSectionProps = {
  primaryTask: TaskKey
  primaryRoute: string
  posts: SitePost[]
  timeSections: HomeTimeSection[]
}

const container = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10'

function dedupePosts(posts: SitePost[]) {
  const seen = new Set<string>()
  const out: SitePost[] = []
  for (const post of filterPublicPosts(posts)) {
    const key = post.slug || post.id || post.title
    if (!key || seen.has(key)) continue
    seen.add(key)
    out.push(post)
  }
  return out
}

function readTime(post: SitePost) {
  const raw = getEditableExcerpt(post, 800)
  const words = raw.split(/\s+/).length
  return Math.max(3, Math.min(18, Math.round(words / 45) + 3))
}

/* ------------------------------- HERO -------------------------------- */
export function EditableHomeHero({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)])
  const spotlight = pool[0]
  const secondary = pool.slice(1, 3)

  return (
    <section className="relative overflow-hidden bg-[var(--slot4-cream)] pt-16 pb-20 sm:pt-24 sm:pb-28 lg:pt-28 lg:pb-32">
      <div className="editable-blob left-[-10%] top-[-10%] h-[520px] w-[520px] bg-[var(--slot4-accent-fill)]" style={{ opacity: 0.35 }} />
      <div className="editable-blob right-[-15%] top-[10%] h-[420px] w-[420px] bg-[var(--slot4-blossom)]" style={{ opacity: 0.28 }} />

      <div className={`relative ${container}`}>
        <EditableReveal index={0}>
          <p className="editable-mono-label text-[var(--slot4-muted-text)]">
            {pagesContent.home.hero.badge}
          </p>
        </EditableReveal>

        <EditableReveal index={1}>
          <h1 className="editable-display mt-6 max-w-[16ch] text-[54px] font-medium leading-[0.95] tracking-[-0.02em] text-[var(--slot4-ink)] sm:text-[86px] lg:text-[110px]">
            A quieter
            <br />
            <span className="editable-accent text-[var(--slot4-accent-fill)]">reference</span> library
            <br />
            for careful
            <br />
            readers.
          </h1>
        </EditableReveal>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
          <EditableReveal index={2}>
            <p className="max-w-md text-[18px] leading-[1.5] text-[var(--slot4-muted-text)] sm:text-[20px]">
              {pagesContent.home.hero.description}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={pagesContent.home.hero.primaryCta.href || primaryRoute}
                className="group inline-flex items-center gap-2 rounded-full bg-[var(--slot4-ink)] pl-6 pr-2 py-2 text-[15px] font-medium text-[var(--slot4-cream)] transition duration-300 hover:bg-[var(--slot4-accent-fill)] hover:text-[var(--slot4-ink)]"
              >
                Enter the library
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)] transition duration-300 group-hover:bg-[var(--slot4-cream)]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
              <Link
                href="/search"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-5 py-2.5 text-[15px] font-medium text-[var(--slot4-ink)] transition duration-300 hover:bg-[var(--slot4-ink)] hover:text-[var(--slot4-cream)]"
              >
                Search the shelves
              </Link>
            </div>
          </EditableReveal>

          <EditableReveal index={3}>
            <form action="/search" className="flex w-full max-w-md items-center gap-2 rounded-full border border-[var(--editable-border-strong)] bg-[var(--slot4-panel-bg)] py-1.5 pl-6 pr-1.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--slot4-muted-text)]" />
              <input
                name="q"
                type="search"
                placeholder={pagesContent.home.hero.searchPlaceholder || 'Search guides, documents, topics…'}
                className="min-w-0 flex-1 bg-transparent py-2 text-[15px] text-[var(--slot4-ink)] outline-none placeholder:text-[var(--slot4-muted-text)]"
              />
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--slot4-ink)] px-4 text-[13px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--slot4-accent-fill)] hover:text-[var(--slot4-ink)]"
              >
                Search
              </button>
            </form>
          </EditableReveal>
        </div>

        {/* Feature preview strip */}
        {spotlight ? (
          <EditableReveal index={4} className="mt-16">
            <div className="grid gap-6 rounded-[36px] bg-[var(--slot4-warm)] p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:p-10">
              <Link
                href={postHref(primaryTask, spotlight, primaryRoute)}
                className="group relative block overflow-hidden rounded-[24px] bg-[var(--slot4-media-bg)]"
              >
                <div className="aspect-[16/11]">
                  <img
                    src={getEditablePostImage(spotlight)}
                    alt={spotlight.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <span className="absolute left-5 top-5 rounded-full bg-[var(--slot4-cream)] px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.12em] text-[var(--slot4-ink)]">
                  {pagesContent.home.hero.featureCardBadge}
                </span>
              </Link>
              <div className="flex flex-col justify-between gap-8">
                <div>
                  <p className="editable-mono-label text-[var(--slot4-muted-text)]">
                    {getEditableCategory(spotlight)} · {readTime(spotlight)} min read
                  </p>
                  <h3 className="editable-display mt-4 text-[28px] leading-[1.05] tracking-[-0.02em] text-[var(--slot4-ink)] sm:text-[34px] lg:text-[42px]">
                    <Link href={postHref(primaryTask, spotlight, primaryRoute)}>{spotlight.title}</Link>
                  </h3>
                  <p className="mt-4 line-clamp-3 text-[16px] leading-[1.55] text-[var(--slot4-muted-text)]">
                    {getEditableExcerpt(spotlight, 180)}
                  </p>
                </div>
                {secondary.length ? (
                  <div className="grid gap-3 border-t border-[var(--editable-border)] pt-6">
                    {secondary.map((post, i) => (
                      <Link
                        key={post.id || post.slug}
                        href={postHref(primaryTask, post, primaryRoute)}
                        className="group flex items-center justify-between gap-4"
                      >
                        <span className="min-w-0">
                          <p className="editable-mono-label text-[var(--slot4-muted-text)]">
                            {String(i + 2).padStart(2, '0')} · {getEditableCategory(post)}
                          </p>
                          <p className="editable-display mt-1 line-clamp-1 text-[18px] font-medium text-[var(--slot4-ink)]">
                            {post.title}
                          </p>
                        </span>
                        <ArrowUpRight className="h-5 w-5 shrink-0 text-[var(--slot4-ink)] transition group-hover:translate-x-1" />
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </EditableReveal>
        ) : null}
      </div>
    </section>
  )
}

/* ------------------------- Services / benefits ------------------------- */
export function EditableStoryRail({ primaryRoute }: HomeSectionProps) {
  const benefits = [
    {
      Icon: Library,
      title: 'A reference library, not a feed',
      body: 'Documents, guides, and reading arranged like shelves — not a bottomless timeline chasing your attention.',
      tint: 'bg-[var(--slot4-accent-soft)]',
    },
    {
      Icon: BookOpen,
      title: 'Deep, edited reads',
      body: 'Long-form pieces that respect the reader — evidence-led, unhurried, and crafted for people who care about detail.',
      tint: 'bg-[var(--slot4-lavender)]',
    },
    {
      Icon: BookMarked,
      title: 'Kept, not consumed',
      body: 'Every piece is written to be returned to — bookmarkable, printable, and worth passing to a friend.',
      tint: 'bg-[var(--slot4-mint)]',
    },
    {
      Icon: Feather,
      title: 'Editorial rhythm',
      body: 'Fewer, sharper pieces a week — with breathing space around every headline.',
      tint: 'bg-[var(--slot4-blossom)]',
    },
  ]

  return (
    <section className="bg-[var(--slot4-cream)] py-20 sm:py-24 lg:py-28">
      <div className={container}>
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <EditableReveal index={0}>
            <p className="editable-mono-label text-[var(--slot4-muted-text)]">What we do</p>
            <h2 className="editable-display mt-5 text-[40px] leading-[1.02] tracking-[-0.02em] text-[var(--slot4-ink)] sm:text-[54px] lg:text-[68px]">
              Publishing built <span className="editable-accent text-[var(--slot4-accent-fill)]">on trust</span>, not volume.
            </h2>
          </EditableReveal>
          <EditableReveal index={1}>
            <p className="max-w-lg text-[18px] leading-[1.55] text-[var(--slot4-muted-text)]">
              Four small commitments shape everything we publish — the same commitments that keep readers coming back.
            </p>
            <Link
              href={primaryRoute}
              className="group mt-6 inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-5 py-2.5 text-[15px] font-medium text-[var(--slot4-ink)] transition hover:bg-[var(--slot4-ink)] hover:text-[var(--slot4-cream)]"
            >
              See how it reads
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </EditableReveal>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {benefits.map((b, i) => (
            <EditableReveal key={b.title} index={i} className="h-full">
              <div className={`group flex h-full flex-col justify-between rounded-[30px] ${b.tint} p-8 transition duration-500 hover:-translate-y-1`}>
                <span className="editable-display text-[32px] font-medium text-[var(--slot4-ink)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <span className="mt-8 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--slot4-cream)] text-[var(--slot4-ink)]">
                    <b.Icon className="h-5 w-5" />
                  </span>
                  <h3 className="editable-display mt-5 text-[22px] leading-[1.15] text-[var(--slot4-ink)]">{b.title}</h3>
                  <p className="mt-3 text-[15px] leading-[1.55] text-[var(--slot4-ink)]/70">{b.body}</p>
                </div>
              </div>
            </EditableReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* --------------------------- Magazine split --------------------------- */
export function EditableMagazineSplit({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const activity = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)]).slice(0, 6)
  if (!activity.length) return null

  const [lead, ...rest] = activity

  return (
    <section className="bg-[var(--slot4-warm)] py-20 sm:py-24 lg:py-28">
      <div className={container}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <EditableReveal index={0}>
            <p className="editable-mono-label text-[var(--slot4-muted-text)]">On the reading desk</p>
            <h2 className="editable-display mt-4 text-[40px] leading-[1.02] tracking-[-0.02em] text-[var(--slot4-ink)] sm:text-[54px] lg:text-[68px]">
              Newest on the <span className="editable-accent text-[var(--slot4-accent-fill)]">shelves</span>
            </h2>
          </EditableReveal>
          <EditableReveal index={1}>
            <Link
              href={primaryRoute}
              className="group inline-flex items-center gap-2 rounded-full bg-[var(--slot4-ink)] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--slot4-accent-fill)] hover:text-[var(--slot4-ink)]"
            >
              Browse the library
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)] transition group-hover:bg-[var(--slot4-cream)]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </EditableReveal>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <EditableReveal index={2}>
            <Link
              href={postHref(primaryTask, lead, primaryRoute)}
              className="group block overflow-hidden rounded-[36px] bg-[var(--slot4-cream)] p-6 transition hover:-translate-y-1 sm:p-8"
            >
              <div className="relative overflow-hidden rounded-[24px] bg-[var(--slot4-media-bg)]">
                <div className="aspect-[16/11]">
                  <img
                    src={getEditablePostImage(lead)}
                    alt={lead.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                  />
                </div>
              </div>
              <p className="editable-mono-label mt-6 text-[var(--slot4-muted-text)]">
                {getEditableCategory(lead)} · {readTime(lead)} min read
              </p>
              <h3 className="editable-display mt-4 text-[32px] leading-[1.05] tracking-[-0.02em] text-[var(--slot4-ink)] sm:text-[42px]">
                {lead.title}
              </h3>
              <p className="mt-4 line-clamp-3 text-[16px] leading-[1.55] text-[var(--slot4-muted-text)]">
                {getEditableExcerpt(lead, 200)}
              </p>
            </Link>
          </EditableReveal>

          <div className="grid gap-5">
            {rest.map((post, i) => (
              <EditableReveal key={post.id || post.slug} index={3 + i}>
                <Link
                  href={postHref(primaryTask, post, primaryRoute)}
                  className="group grid grid-cols-[110px_minmax(0,1fr)] gap-5 rounded-[24px] bg-[var(--slot4-cream)] p-4 transition hover:-translate-y-1 sm:grid-cols-[130px_minmax(0,1fr)] sm:p-5"
                >
                  <div className="relative overflow-hidden rounded-[18px] bg-[var(--slot4-media-bg)]">
                    <div className="aspect-square">
                      <img
                        src={getEditablePostImage(post)}
                        alt={post.title}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]"
                      />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="editable-mono-label text-[var(--slot4-muted-text)]">
                      {String(i + 1).padStart(2, '0')} · {getEditableCategory(post)}
                    </p>
                    <p className="editable-display mt-2 line-clamp-2 text-[19px] leading-[1.15] text-[var(--slot4-ink)] sm:text-[22px]">
                      {post.title}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-[var(--slot4-ink)]/70">
                      {readTime(post)} min read <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </EditableReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* -------------------------- Time collections -------------------------- */
const sectionCopy: Record<string, { eyebrow: string; title: string; accent: string }> = {
  spotlight: { eyebrow: 'This week', title: 'Fresh off the reading desk', accent: 'reading' },
  browse: { eyebrow: 'Trending', title: 'What people are saving now', accent: 'saving' },
  index: { eyebrow: 'From the archive', title: 'Evergreen reads worth revisiting', accent: 'evergreen' },
}

export function EditableTimeCollections({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const sections =
    timeSections.length > 0
      ? timeSections
      : ([
          { key: 'spotlight', posts: posts.slice(0, 8), href: primaryRoute },
          { key: 'browse', posts: posts.slice(8, 16), href: primaryRoute },
          { key: 'index', posts: posts.slice(16, 24), href: primaryRoute },
        ] as Pick<HomeTimeSection, 'key' | 'posts' | 'href'>[])

  const visible = sections.filter((section) => section.posts.length)
  if (!visible.length) return null

  return (
    <>
      {visible.map((section, index) => {
        const copy = sectionCopy[section.key] || { eyebrow: 'Discover', title: 'More to explore', accent: 'explore' }
        const alt = index % 2 === 1
        return (
          <section key={section.key} className={alt ? 'bg-[var(--slot4-warm)] py-20 sm:py-24' : 'bg-[var(--slot4-cream)] py-20 sm:py-24'}>
            <div className={container}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <EditableReveal index={0}>
                  <p className="editable-mono-label text-[var(--slot4-muted-text)]">{copy.eyebrow}</p>
                  <h2 className="editable-display mt-3 text-[36px] leading-[1.02] tracking-[-0.02em] text-[var(--slot4-ink)] sm:text-[48px] lg:text-[58px]">
                    {copy.title.split(copy.accent)[0]}
                    <span className="editable-accent text-[var(--slot4-accent-fill)]">{copy.accent}</span>
                    {copy.title.split(copy.accent)[1]}
                  </h2>
                </EditableReveal>
                <EditableReveal index={1}>
                  <Link
                    href={section.href || primaryRoute}
                    className="group inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-5 py-2.5 text-[14px] font-medium text-[var(--slot4-ink)] transition hover:bg-[var(--slot4-ink)] hover:text-[var(--slot4-cream)]"
                  >
                    See all
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </EditableReveal>
              </div>

              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {section.posts.slice(0, 6).map((post, i) => (
                  <EditableReveal key={post.id || post.slug} index={i}>
                    <Link
                      href={postHref(primaryTask, post, primaryRoute)}
                      className="group flex h-full flex-col overflow-hidden rounded-[28px] bg-[var(--slot4-cream)] transition duration-500 hover:-translate-y-1"
                    >
                      <div className="relative overflow-hidden bg-[var(--slot4-media-bg)]">
                        <div className="aspect-[4/3]">
                          <img
                            src={getEditablePostImage(post)}
                            alt={post.title}
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
                          />
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <p className="editable-mono-label text-[var(--slot4-muted-text)]">
                          {getEditableCategory(post)} · {readTime(post)} min
                        </p>
                        <h3 className="editable-display mt-3 line-clamp-2 text-[22px] leading-[1.15] text-[var(--slot4-ink)]">
                          {post.title}
                        </h3>
                        <p className="mt-3 line-clamp-2 flex-1 text-[15px] leading-[1.55] text-[var(--slot4-muted-text)]">
                          {getEditableExcerpt(post, 130)}
                        </p>
                        <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-medium text-[var(--slot4-ink)]">
                          Read <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </Link>
                  </EditableReveal>
                ))}
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}

/* -------------------------------- CTA --------------------------------- */
export function EditableHomeCta() {
  return (
    <section id="get-app" className="scroll-mt-24 bg-[var(--slot4-cream)] py-16 sm:py-20 lg:py-24">
      <div className={container}>
        <EditableReveal>
          <div className="relative overflow-hidden rounded-[36px] bg-[var(--slot4-accent-fill)] px-6 py-16 text-[var(--slot4-ink)] sm:px-14 sm:py-20 lg:px-20 lg:py-24">
            <div className="editable-blob right-[-10%] top-[-40%] h-[420px] w-[420px] bg-[var(--slot4-blossom)]" style={{ opacity: 0.5 }} />
            <div className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-ink)] px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--slot4-cream)]">
                  <Sparkles className="h-3.5 w-3.5" /> {pagesContent.home.cta.badge}
                </span>
                <h2 className="editable-display mt-6 text-[40px] leading-[1] tracking-[-0.02em] sm:text-[60px] lg:text-[76px]">
                  A shelf worth
                  <br />
                  <span className="editable-accent">returning to</span>.
                </h2>
                <p className="mt-6 max-w-lg text-[18px] leading-[1.5] text-[var(--slot4-ink)]/80">
                  {pagesContent.home.cta.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-4">
                <Link
                  href={pagesContent.home.cta.primaryCta.href}
                  className="group inline-flex items-center gap-2 rounded-full bg-[var(--slot4-ink)] pl-6 pr-1.5 py-1.5 text-[15px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--slot4-cream)] hover:text-[var(--slot4-ink)]"
                >
                  {pagesContent.home.cta.primaryCta.label || 'Start writing'}
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-cream)] text-[var(--slot4-ink)] transition group-hover:bg-[var(--slot4-ink)] group-hover:text-[var(--slot4-cream)]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
                <Link
                  href={pagesContent.home.cta.secondaryCta.href}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--slot4-ink)] px-5 py-2.5 text-[15px] font-medium text-[var(--slot4-ink)] transition hover:bg-[var(--slot4-ink)] hover:text-[var(--slot4-cream)]"
                >
                  {pagesContent.home.cta.secondaryCta.label || 'Get in touch'}
                </Link>
              </div>
            </div>
          </div>
        </EditableReveal>
      </div>
    </section>
  )
}

export type { HomeSectionProps }
