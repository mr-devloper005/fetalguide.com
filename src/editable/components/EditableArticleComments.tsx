'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { MessageCircle, Send } from 'lucide-react'

type Comment = { id: string; name: string; comment: string; createdAt: string }

const storageKey = (slug: string) => `editable:article-comments:${slug}`

function timeAgo(value?: string) {
  if (!value) return ''
  const then = new Date(value).getTime()
  if (Number.isNaN(then)) return ''
  const mins = Math.max(1, Math.floor((Date.now() - then) / 60000))
  if (mins < 60) return `${mins} min ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} ${days === 1 ? 'day' : 'days'} ago`
  return new Date(then).toLocaleDateString()
}

function initial(name: string) {
  return (name.trim()[0] || 'G').toUpperCase()
}

export function EditableArticleComments({ slug, comments = [] }: { slug: string; comments?: Comment[] }) {
  const [stored, setStored] = useState<Comment[]>([])
  const [name, setName] = useState('')
  const [text, setText] = useState('')

  // Load this article's comments after mount (initial render stays in sync with
  // the server so there's no hydration mismatch).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey(slug))
      setStored(raw ? (JSON.parse(raw) as Comment[]) : [])
    } catch {
      setStored([])
    }
  }, [slug])

  const persist = (next: Comment[]) => {
    setStored(next)
    try {
      window.localStorage.setItem(storageKey(slug), JSON.stringify(next))
    } catch {
      /* storage unavailable — keep the in-memory list */
    }
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const body = text.trim()
    if (!body) return
    const entry: Comment = {
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: name.trim() || 'Guest',
      comment: body,
      createdAt: new Date().toISOString(),
    }
    persist([entry, ...stored])
    setText('')
  }

  // User comments (newest first) sit above any existing comments.
  const all = useMemo(() => [...stored, ...comments], [stored, comments])

  return (
    <section className="mt-4">
      <div className="flex items-center gap-3 editable-mono-label text-[var(--tk-muted)]">
        <MessageCircle className="h-4 w-4" /> Comments <span className="text-[var(--tk-text)]">({all.length})</span>
      </div>

      <form onSubmit={submit} className="mt-6 rounded-[28px] bg-[var(--slot4-warm)] p-6">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your name (optional)"
          maxLength={60}
          className="h-12 w-full rounded-full border border-[var(--editable-border-strong)] bg-[var(--slot4-cream)] px-5 text-[15px] text-[var(--tk-text)] outline-none transition placeholder:text-[var(--tk-muted)] focus:border-[var(--tk-text)]"
        />
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Share your thoughts…"
          rows={4}
          maxLength={1500}
          className="mt-3 w-full resize-y rounded-[20px] border border-[var(--editable-border-strong)] bg-[var(--slot4-cream)] px-5 py-4 text-[15px] leading-[1.6] text-[var(--tk-text)] outline-none transition placeholder:text-[var(--tk-muted)] focus:border-[var(--tk-text)]"
        />
        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={!text.trim()}
            className="group inline-flex items-center gap-2 rounded-full bg-[var(--tk-text)] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--tk-accent)] hover:text-[var(--tk-text)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-4 w-4" /> Post comment
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--tk-accent)] text-[var(--tk-text)] transition group-hover:bg-[var(--slot4-cream)]" />
          </button>
        </div>
      </form>

      <div className="mt-6 grid gap-3">
        {all.map((comment) => (
          <div key={comment.id} className="rounded-[24px] bg-[var(--slot4-panel-bg)] p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--tk-text)] text-[14px] font-medium text-[var(--slot4-cream)]">
                {initial(comment.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-medium text-[var(--tk-text)]">{comment.name || 'Guest'}</p>
                {comment.createdAt ? <p className="text-[12px] text-[var(--tk-muted)]">{timeAgo(comment.createdAt)}</p> : null}
              </div>
            </div>
            <p className="mt-4 whitespace-pre-line text-[15px] leading-[1.55] text-[var(--tk-text)]">{comment.comment}</p>
          </div>
        ))}
        {!all.length ? <p className="text-[14px] text-[var(--tk-muted)]">Be the first to comment.</p> : null}
      </div>
    </section>
  )
}
