'use client'

import Link from 'next/link'
import { ArrowUpRight, Mail } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent } from '@/editable/content/global.content'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { displayTaskLabel, isPublicTask } from '@/editable/content/siteContent'
import type { TaskKey } from '@/lib/site-config'

/*
  Warm dark footer — brand pillar + discovery column (renamed task labels) +
  resources + account + a big CTA strip that mirrors adionn's closing panel.
*/

export function EditableFooter() {
  const taskLinks = SITE_CONFIG.tasks.filter((task) => task.enabled && isPublicTask(task.key as TaskKey))
  const year = new Date().getFullYear()
  const { session, logout } = useEditableLocalAuthSession()

  return (
    <footer className="mt-16 bg-[var(--slot4-cream)] px-5 pb-6 sm:px-8 lg:px-10">
      {/* Big CTA panel */}
      <div className="mx-auto max-w-[1280px]">
        <div className="relative overflow-hidden rounded-[36px] bg-[var(--slot4-ink)] px-6 py-14 text-[var(--slot4-cream)] sm:px-14 sm:py-20 lg:px-20 lg:py-24">
          <div className="editable-blob left-[-10%] top-[-30%] h-[420px] w-[420px] bg-[var(--slot4-accent-fill)]" />
          <div className="editable-blob right-[-5%] bottom-[-40%] h-[380px] w-[380px] bg-[var(--slot4-blossom)]" />
          <div className="relative grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <p className="editable-mono-label text-[var(--slot4-accent-fill)]">The Library</p>
              <h2 className="editable-display mt-4 text-[44px] leading-[0.95] tracking-[-0.02em] sm:text-[64px] lg:text-[80px]">
                Slow reading,
                <br />
                <span className="editable-accent text-[var(--slot4-accent-fill)]">well shelved</span>.
              </h2>
            </div>
            <div className="flex flex-col gap-4">
              <p className="text-[18px] leading-[1.5] text-[var(--slot4-cream)]/80">
                {globalContent.footer?.description}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="group inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] pl-6 pr-1.5 py-1.5 text-[15px] font-medium text-[var(--slot4-ink)] transition hover:bg-[var(--slot4-cream)]"
                >
                  Say hello
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-ink)] text-[var(--slot4-cream)] transition group-hover:bg-[var(--slot4-ink)]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
                <Link
                  href="/search"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--slot4-cream)]/30 px-6 py-2.5 text-[15px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--slot4-cream)] hover:text-[var(--slot4-ink)]"
                >
                  Browse the shelves
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Columns */}
        <div className="mt-14 grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--slot4-ink)]">
                <img src="/favicon.png?v=20260413" alt={SITE_CONFIG.name} className="h-10 w-10 object-contain" />
              </span>
              <span className="editable-display text-[22px] font-medium text-[var(--slot4-ink)]">{SITE_CONFIG.name}</span>
            </Link>
            <p className="mt-4 max-w-md text-[15px] leading-[1.55] text-[var(--slot4-muted-text)]">
              {globalContent.footer?.tagline}
            </p>
            
          </div>

          <div>
            <h3 className="editable-mono-label text-[var(--slot4-muted-text)]">Discover</h3>
            <div className="mt-4 grid gap-3">
              {taskLinks.map((task) => (
                <Link
                  key={task.key}
                  href={task.route}
                  className="group inline-flex items-center justify-between gap-3 text-[16px] font-medium text-[var(--slot4-ink)] transition hover:text-[var(--slot4-muted-text)]"
                >
                  {displayTaskLabel(task.key as TaskKey, 'plural')}
                  <ArrowUpRight className="h-4 w-4 opacity-0 transition group-hover:opacity-100" />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="editable-mono-label text-[var(--slot4-muted-text)]">Resources</h3>
            <div className="mt-4 grid gap-3">
              {[
                ['About', '/about'],
                ['Contact', '/contact'],
                ['Search', '/search'],
              ].map(([label, href]) => (
                <Link key={href} href={href} className="text-[16px] font-medium text-[var(--slot4-ink)] transition hover:text-[var(--slot4-muted-text)]">
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="editable-mono-label text-[var(--slot4-muted-text)]">Account</h3>
            <div className="mt-4 grid gap-3">
              {session ? (
                <>
                  <Link href="/create" className="text-[16px] font-medium text-[var(--slot4-ink)] transition hover:text-[var(--slot4-muted-text)]">Submit</Link>
                  <button type="button" onClick={logout} className="text-left text-[16px] font-medium text-[var(--slot4-ink)] transition hover:text-[var(--slot4-muted-text)]">Logout</button>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-[16px] font-medium text-[var(--slot4-ink)] transition hover:text-[var(--slot4-muted-text)]">Sign in</Link>
                  <Link href="/signup" className="text-[16px] font-medium text-[var(--slot4-ink)] transition hover:text-[var(--slot4-muted-text)]">Get started</Link>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[var(--editable-border)] pt-8 text-[13px] text-[var(--slot4-muted-text)] sm:flex-row sm:items-center">
          <span>© {year} {SITE_CONFIG.name}. {globalContent.footer?.bottomNote}</span>
          <span className="editable-mono-label">{SITE_CONFIG.domain}</span>
        </div>
      </div>
    </footer>
  )
}
