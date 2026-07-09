'use client'

import { FormEvent, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, CheckCircle2, FileText, ImageIcon, Lock, PlusCircle, Send, Sparkles } from 'lucide-react'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { displayTaskLabel, isPublicTask } from '@/editable/content/siteContent'

type DraftPost = {
  id: string
  task: TaskKey
  title: string
  category: string
  summary: string
  url: string
  image: string
  body: string
  createdAt: string
}

const STORE_KEY = 'slot4:created-posts'
const container = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10'

const taskIcon: Record<string, typeof FileText> = {
  article: FileText,
  listing: Sparkles,
  classified: PlusCircle,
  image: ImageIcon,
  profile: Sparkles,
  pdf: FileText,
  sbm: ArrowUpRight,
}

const fieldClass =
  'w-full rounded-full border border-[var(--editable-border-strong)] bg-[var(--slot4-cream)] px-6 py-3.5 text-[15px] font-medium text-[var(--slot4-ink)] outline-none transition placeholder:text-[var(--slot4-muted-text)] focus:border-[var(--slot4-ink)]'

const areaClass =
  'w-full rounded-[24px] border border-[var(--editable-border-strong)] bg-[var(--slot4-cream)] px-6 py-4 text-[15px] font-medium text-[var(--slot4-ink)] outline-none transition placeholder:text-[var(--slot4-muted-text)] focus:border-[var(--slot4-ink)]'

const saveDraft = (draft: DraftPost) => {
  try {
    const existing = JSON.parse(window.localStorage.getItem(STORE_KEY) || '[]')
    const list = Array.isArray(existing) ? existing : []
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft, ...list].slice(0, 50)))
  } catch {
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft]))
  }
}

export default function CreatePage() {
  const { session } = useEditableLocalAuthSession()
  const enabledTasks = useMemo(
    () => SITE_CONFIG.tasks.filter((task) => task.enabled && isPublicTask(task.key as TaskKey)),
    []
  )
  const [task, setTask] = useState<TaskKey>((enabledTasks[0]?.key || 'article') as TaskKey)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [summary, setSummary] = useState('')
  const [url, setUrl] = useState('')
  const [image, setImage] = useState('')
  const [body, setBody] = useState('')
  const [created, setCreated] = useState<DraftPost | null>(null)

  const _activeTask = enabledTasks.find((item) => item.key === task) || enabledTasks[0]

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const draft: DraftPost = {
      id: `draft-${Date.now()}`,
      task,
      title: title.trim(),
      category: category.trim() || 'uncategorized',
      summary: summary.trim(),
      url: url.trim(),
      image: image.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    }
    saveDraft(draft)
    setCreated(draft)
    setTitle('')
    setCategory('')
    setSummary('')
    setUrl('')
    setImage('')
    setBody('')
  }

  if (!session) {
    return (
      <EditableSiteShell>
        <main className="min-h-screen bg-[var(--slot4-cream)] text-[var(--slot4-ink)]">
          <section className={`${container} py-20 sm:py-28`}>
            <div className="grid gap-10 rounded-[36px] bg-[var(--slot4-panel-bg)] p-8 md:grid-cols-[0.85fr_1.15fr] md:p-14">
              <div className="flex items-center justify-center rounded-[28px] bg-[var(--slot4-ink)] p-14 text-[var(--slot4-cream)]">
                <Lock className="h-20 w-20" />
              </div>
              <div>
                <p className="editable-mono-label text-[var(--slot4-muted-text)]">{pagesContent.create.locked.badge}</p>
                <h1 className="editable-display mt-6 max-w-[16ch] text-[40px] font-medium leading-[0.95] tracking-[-0.02em] sm:text-[64px]">
                  {pagesContent.create.locked.title}
                </h1>
                <p className="mt-6 max-w-lg text-[17px] leading-[1.55] text-[var(--slot4-muted-text)]">
                  {pagesContent.create.locked.description}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/login"
                    className="group inline-flex items-center gap-2 rounded-full bg-[var(--slot4-ink)] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--slot4-accent-fill)] hover:text-[var(--slot4-ink)]"
                  >
                    Sign in
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)] transition group-hover:bg-[var(--slot4-cream)]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </Link>
                  <Link
                    href="/signup"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-5 py-2.5 text-[14px] font-medium text-[var(--slot4-ink)] transition hover:bg-[var(--slot4-ink)] hover:text-[var(--slot4-cream)]"
                  >
                    Get started
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </main>
      </EditableSiteShell>
    )
  }

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-cream)] text-[var(--slot4-ink)]">
        <section className={`${container} py-16 sm:py-20`}>
          <div className="grid gap-8 rounded-[36px] bg-[var(--slot4-panel-bg)] p-6 sm:p-8 lg:grid-cols-[0.85fr_1.15fr] lg:p-12">
            <aside>
              <EditableReveal index={0}>
                <p className="editable-mono-label text-[var(--slot4-muted-text)]">{pagesContent.create.hero.badge}</p>
                <h1 className="editable-display mt-5 text-[36px] font-medium leading-[0.98] tracking-[-0.02em] sm:text-[54px]">
                  {pagesContent.create.hero.title.split(/section/i)[0]}
                  <span className="editable-accent text-[var(--slot4-accent-fill)]">section</span>.
                </h1>
                <p className="mt-6 max-w-md text-[16px] leading-[1.55] text-[var(--slot4-muted-text)]">
                  {pagesContent.create.hero.description}
                </p>
              </EditableReveal>

              <div className="mt-8 grid gap-3">
                {enabledTasks.map((item, i) => {
                  const Icon = taskIcon[item.key] || FileText
                  const active = item.key === task
                  const displayLabel = displayTaskLabel(item.key as TaskKey, 'plural')
                  return (
                    <EditableReveal key={item.key} index={i + 1}>
                      <button
                        type="button"
                        onClick={() => setTask(item.key)}
                        className={`w-full rounded-[20px] p-5 text-left transition ${
                          active
                            ? 'bg-[var(--slot4-ink)] text-[var(--slot4-cream)]'
                            : 'bg-[var(--slot4-warm)] text-[var(--slot4-ink)] hover:-translate-y-1'
                        }`}
                      >
                        <span className={`inline-flex h-9 w-9 items-center justify-center rounded-full ${active ? 'bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)]' : 'bg-[var(--slot4-cream)] text-[var(--slot4-ink)]'}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="editable-display mt-3 block text-[18px] font-medium">{displayLabel}</span>
                        <span className={`mt-1 block text-[13px] leading-[1.45] ${active ? 'text-[var(--slot4-cream)]/70' : 'text-[var(--slot4-muted-text)]'}`}>
                          {item.description}
                        </span>
                      </button>
                    </EditableReveal>
                  )
                })}
              </div>
            </aside>

            <form onSubmit={submit} className="rounded-[28px] bg-[var(--slot4-cream)] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="editable-mono-label text-[var(--slot4-muted-text)]">Submitting a {displayTaskLabel(task, 'singular')}</p>
                  <h2 className="editable-display mt-2 text-[26px] font-medium tracking-[-0.02em]">{pagesContent.create.formTitle}</h2>
                </div>
                <span className="editable-mono-label rounded-full bg-[var(--slot4-warm)] px-4 py-2 text-[var(--slot4-ink)]">
                  {session.name}
                </span>
              </div>

              <div className="mt-8 grid gap-4">
                <input className={fieldClass} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Post title" required />
                <div className="grid gap-4 sm:grid-cols-2">
                  <input className={fieldClass} value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Category" />
                  <input className={fieldClass} value={url} onChange={(event) => setUrl(event.target.value)} placeholder="Website or source URL" />
                </div>
                <input className={fieldClass} value={image} onChange={(event) => setImage(event.target.value)} placeholder="Featured image URL" />
                <textarea className={`${areaClass} min-h-28`} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="Short summary" required />
                <textarea className={`${areaClass} min-h-52`} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Main content, details, notes, or description" required />
              </div>

              {created ? (
                <div className="mt-6 rounded-[22px] bg-[var(--slot4-mint)] p-5">
                  <p className="flex items-center gap-2 text-[14px] font-medium text-[var(--slot4-ink)]">
                    <CheckCircle2 className="h-4 w-4" /> {pagesContent.create.successTitle}
                  </p>
                  <p className="mt-1 text-[14px] text-[var(--slot4-ink)]/80">{created.title}</p>
                </div>
              ) : null}

              <button
                type="submit"
                className="group mt-6 inline-flex w-full items-center justify-between gap-2 rounded-full bg-[var(--slot4-ink)] pl-6 pr-1.5 py-1.5 text-[15px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--slot4-accent-fill)] hover:text-[var(--slot4-ink)]"
              >
                <span className="inline-flex items-center gap-2">
                  <Send className="h-4 w-4" /> {pagesContent.create.submitLabel}
                </span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)] transition group-hover:bg-[var(--slot4-cream)]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </form>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
