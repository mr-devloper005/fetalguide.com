'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, MessageSquare, Search } from 'lucide-react'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'

type StoredComment = {
  id: string
  name: string
  email?: string
  comment: string
  createdAt: string
  articleTitle?: string
  articleSlug?: string
}

const COMMENTS_PER_PAGE = 8
const COMMENT_KEY_PREFIX = 'slot4:article-comments:'
const container = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10'

const timeAgo = (value: string) => {
  const then = new Date(value).getTime()
  if (Number.isNaN(then)) return 'Recently'
  const mins = Math.max(1, Math.floor((Date.now() - then) / 60000))
  if (mins < 60) return `${mins} min ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.floor(hours / 24)
  return `${days} ${days === 1 ? 'day' : 'days'} ago`
}

const readCommentsFromStorage = (): StoredComment[] => {
  const items: StoredComment[] = []
  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index)
    if (!key?.startsWith(COMMENT_KEY_PREFIX)) continue
    const articleSlug = key.replace(COMMENT_KEY_PREFIX, '')
    try {
      const parsed = JSON.parse(window.localStorage.getItem(key) || '[]')
      if (!Array.isArray(parsed)) continue
      for (const item of parsed) {
        if (!item || typeof item !== 'object') continue
        if (typeof item.name !== 'string' || typeof item.comment !== 'string') continue
        items.push({
          id: typeof item.id === 'string' ? item.id : `${articleSlug}-${items.length}`,
          name: item.name,
          email: typeof item.email === 'string' ? item.email : undefined,
          comment: item.comment,
          createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
          articleTitle: typeof item.articleTitle === 'string' ? item.articleTitle : undefined,
          articleSlug: typeof item.articleSlug === 'string' ? item.articleSlug : articleSlug,
        })
      }
    } catch {
      // Ignore corrupted records
    }
  }
  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export default function CommentsPage() {
  const [comments, setComments] = useState<StoredComment[]>([])
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    setComments(readCommentsFromStorage())
  }, [])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return comments
    return comments.filter((item) =>
      [item.name, item.email, item.comment, item.articleTitle, item.articleSlug]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    )
  }, [comments, query])

  const totalPages = Math.max(1, Math.ceil(filtered.length / COMMENTS_PER_PAGE))
  const currentPage = Math.min(page, totalPages)
  const visibleComments = filtered.slice((currentPage - 1) * COMMENTS_PER_PAGE, currentPage * COMMENTS_PER_PAGE)

  const refresh = () => {
    setComments(readCommentsFromStorage())
    setPage(1)
  }

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-cream)] text-[var(--slot4-ink)]">
        <section className={`${container} pt-16 pb-14 sm:pt-24`}>
          <EditableReveal index={0}>
            <p className="editable-mono-label flex items-center gap-2 text-[var(--slot4-muted-text)]">
              <MessageSquare className="h-4 w-4" /> Local comments
            </p>
          </EditableReveal>
          <EditableReveal index={1}>
            <h1 className="editable-display mt-6 max-w-[20ch] text-[42px] font-medium leading-[0.95] tracking-[-0.02em] sm:text-[68px] lg:text-[88px]">
              Reader <span className="editable-accent text-[var(--slot4-accent-fill)]">comments</span>
            </h1>
          </EditableReveal>
          <EditableReveal index={2}>
            <p className="mt-6 max-w-2xl text-[18px] leading-[1.55] text-[var(--slot4-muted-text)]">
              Comments saved in this browser from every piece you&apos;ve read.
            </p>
          </EditableReveal>

          <EditableReveal index={3}>
            <div className="mt-10 flex flex-col gap-4 rounded-[30px] bg-[var(--slot4-panel-bg)] p-6 sm:flex-row sm:items-center sm:justify-between">
              <label className="relative flex w-full items-center gap-3 rounded-full border border-[var(--editable-border-strong)] bg-transparent px-5 py-3 sm:max-w-md">
                <Search className="h-4 w-4 text-[var(--slot4-muted-text)]" />
                <input
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value)
                    setPage(1)
                  }}
                  placeholder="Search comments…"
                  className="min-w-0 flex-1 bg-transparent text-[14px] font-medium text-[var(--slot4-ink)] outline-none placeholder:text-[var(--slot4-muted-text)]"
                />
              </label>
              <div className="flex items-center gap-3">
                <span className="text-[14px] text-[var(--slot4-muted-text)]">
                  {filtered.length} comment{filtered.length === 1 ? '' : 's'}
                </span>
                <button
                  type="button"
                  onClick={refresh}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-4 py-2 text-[13px] font-medium text-[var(--slot4-ink)] transition hover:bg-[var(--slot4-ink)] hover:text-[var(--slot4-cream)]"
                >
                  Refresh
                </button>
              </div>
            </div>
          </EditableReveal>
        </section>

        <section className={`${container} pb-24`}>
          {visibleComments.length ? (
            <div className="grid gap-4">
              {visibleComments.map((item, i) => (
                <EditableReveal key={`${item.articleSlug}-${item.id}`} index={i}>
                  <article className="rounded-[24px] bg-[var(--slot4-panel-bg)] p-6">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="editable-display text-[16px] font-medium text-[var(--slot4-ink)]">{item.name}</p>
                        <p className="mt-1 editable-mono-label text-[var(--slot4-muted-text)]">{timeAgo(item.createdAt)}</p>
                      </div>
                      {item.articleSlug ? (
                        <Link
                          href={`/article/${item.articleSlug}`}
                          className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--slot4-ink)]"
                        >
                          Open piece <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      ) : null}
                    </div>
                    {item.articleTitle ? (
                      <p className="mt-4 editable-display text-[18px] font-medium text-[var(--slot4-ink)]">{item.articleTitle}</p>
                    ) : null}
                    <p className="mt-3 text-[15px] leading-[1.6] text-[var(--slot4-muted-text)]">{item.comment}</p>
                  </article>
                </EditableReveal>
              ))}
            </div>
          ) : (
            <div className="rounded-[30px] bg-[var(--slot4-warm)] p-14 text-center">
              <p className="editable-display text-[28px] font-medium tracking-[-0.02em]">No comments yet</p>
              <p className="mt-3 text-[15px] text-[var(--slot4-muted-text)]">Add a comment on any piece and it&apos;ll appear here.</p>
            </div>
          )}

          {filtered.length > COMMENTS_PER_PAGE ? (
            <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-[var(--slot4-panel-bg)] p-5 text-[14px] text-[var(--slot4-muted-text)]">
              <span>Page {currentPage} of {totalPages}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((v) => Math.max(1, v - 1))}
                  className="rounded-full border border-[var(--editable-border-strong)] px-4 py-2 text-[13px] font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((v) => Math.min(totalPages, v + 1))}
                  className="rounded-full bg-[var(--slot4-ink)] px-4 py-2 text-[13px] font-medium text-[var(--slot4-cream)] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          ) : null}
        </section>
      </main>
    </EditableSiteShell>
  )
}
