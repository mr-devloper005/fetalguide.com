'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, Library, LogIn, LogOut, Menu, PlusCircle, Search, UserPlus, X } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent } from '@/editable/content/global.content'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

/*
  Navbar — v2.
  Contract:
    - No task-archive links (nav is discovery-neutral).
    - Only About + Contact live in the center rail.
    - Search icon + auth CTA sit on the right.
    - Renamed profile display label never appears anywhere in the nav.

  Design:
    - Floating rounded-pill container that sits inset from the top edge; when
      the reader scrolls, the container tightens (padding + shadow shift) so
      the nav feels alive without stealing attention.
    - Dark chocolate ink logo mark + Host-Grotesk wordmark on the left; a small
      "Reference Library" chip appears on md+ screens, right after the mark.
    - Center nav links use a hairline underline sweep on hover / active.
    - Right rail: circular search button + auth pill CTA with signature
      trailing icon chip.
    - Mobile menu opens a full-height cream sheet with display-scale links.
*/

const staticLinks = [
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Collection', href: '/article' },

]

export function EditableNavbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const { session, logout } = useEditableLocalAuthSession()

  // Compress the floating pill after the reader has moved past the fold.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Lock body scroll while the mobile sheet is open.
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header className="sticky top-0 z-50 pointer-events-none">
      {/* Floating pill container */}
      <div
        className={`mx-auto max-w-[1280px] px-4 transition-all duration-500 sm:px-6 lg:px-8 ${scrolled ? 'pt-3' : 'pt-6'}`}
        style={{ transitionTimingFunction: 'var(--ease-premium)' }}
      >
        <div
          className={`pointer-events-auto flex items-center gap-4 rounded-full bg-[var(--slot4-cream)]/95 backdrop-blur-xl transition-all duration-500 ${
            scrolled
              ? 'py-2 pl-3 pr-2 shadow-[0_18px_40px_-24px_rgba(49,27,27,0.28)]'
              : 'py-2.5 pl-4 pr-2.5 shadow-[0_10px_28px_-20px_rgba(49,27,27,0.18)]'
          } border border-[var(--editable-border)]`}
          style={{ transitionTimingFunction: 'var(--ease-premium)' }}
        >
          {/* Logo mark + wordmark */}
          <Link href="/" className="group inline-flex shrink-0 items-center gap-3" aria-label={SITE_CONFIG.name}>
            <span className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-[var(--slot4-ink)] transition duration-500 group-hover:bg-[var(--slot4-accent-fill)]">
              <img
                src="/favicon.png?v=20260413"
                alt=""
                className="h-10 w-10 object-contain invert transition duration-500 group-hover:invert-0"
              />
            </span>
            <span className="hidden min-w-0 md:flex md:flex-col md:items-start">
              <span className="editable-display max-w-[220px] truncate text-[19px] font-medium leading-none tracking-[-0.01em] text-[var(--slot4-ink)]">
                {SITE_CONFIG.name}
              </span>
              <span className="mt-1.5 inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--slot4-muted-text)]">
                <Library className="h-3 w-3" /> Reference Library
              </span>
            </span>
          </Link>

          {/* Divider */}
          <span aria-hidden className="mx-2 hidden h-8 w-px bg-[var(--editable-border)] lg:block" />

          {/* Center rail */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {staticLinks.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative inline-flex items-center rounded-full px-4 py-2 text-[14px] font-medium transition duration-300 ${
                    active
                      ? 'bg-[var(--slot4-warm)] text-[var(--slot4-ink)]'
                      : 'text-[var(--slot4-muted-text)] hover:text-[var(--slot4-ink)]'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-4 right-4 -bottom-0.5 h-[2px] rounded-full bg-[var(--slot4-accent-fill)] transition-all duration-500 ${
                      active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                    style={{ transitionTimingFunction: 'var(--ease-premium)' }}
                  />
                </Link>
              )
            })}
          </nav>

          {/* Right rail */}
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/search"
              aria-label="Search the shelves"
              className="hidden h-11 w-11 items-center justify-center rounded-full border border-[var(--editable-border)] text-[var(--slot4-ink)] transition duration-300 hover:bg-[var(--slot4-ink)] hover:text-[var(--slot4-cream)] sm:inline-flex"
            >
              <Search className="h-4 w-4" />
            </Link>

            {session ? (
              <>
                <Link
                  href="/create"
                  className="group hidden items-center gap-2 rounded-full bg-[var(--slot4-ink)] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-cream)] transition duration-300 hover:bg-[var(--slot4-accent-fill)] hover:text-[var(--slot4-ink)] sm:inline-flex"
                >
                  Submit
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)] transition duration-300 group-hover:bg-[var(--slot4-cream)]">
                    <PlusCircle className="h-4 w-4" />
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Sign out"
                  className="hidden h-11 w-11 items-center justify-center rounded-full text-[var(--slot4-muted-text)] transition hover:bg-[var(--slot4-warm)] hover:text-[var(--slot4-ink)] sm:inline-flex"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden h-11 items-center gap-2 rounded-full px-4 text-[14px] font-medium text-[var(--slot4-ink)] transition hover:bg-[var(--slot4-warm)] sm:inline-flex"
                >
                  <LogIn className="h-4 w-4" /> Sign in
                </Link>
                <Link
                  href="/signup"
                  className="group hidden items-center gap-2 rounded-full bg-[var(--slot4-ink)] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-cream)] transition duration-300 hover:bg-[var(--slot4-accent-fill)] hover:text-[var(--slot4-ink)] sm:inline-flex"
                >
                  Get started
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)] transition duration-300 group-hover:bg-[var(--slot4-cream)]">
                    <UserPlus className="h-4 w-4" />
                  </span>
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--slot4-ink)] text-[var(--slot4-cream)] transition hover:bg-[var(--slot4-accent-fill)] hover:text-[var(--slot4-ink)] lg:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile full-height sheet */}
      <div
        className={`pointer-events-none fixed inset-0 z-40 lg:hidden ${open ? '' : 'invisible'}`}
        aria-hidden={!open}
      >
        {/* Backdrop */}
        <button
          type="button"
          aria-hidden
          tabIndex={-1}
          onClick={() => setOpen(false)}
          className={`pointer-events-auto absolute inset-0 bg-[var(--slot4-ink)]/40 backdrop-blur-sm transition-opacity duration-500 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {/* Sheet */}
        <div
          className={`pointer-events-auto absolute inset-x-3 top-3 rounded-[28px] bg-[var(--slot4-cream)] p-6 shadow-[0_40px_80px_-20px_rgba(49,27,27,0.32)] transition-all duration-500 sm:inset-x-6 sm:top-6 sm:p-8 ${
            open ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3'
          }`}
          style={{ transitionTimingFunction: 'var(--ease-premium)' }}
        >
          <div className="flex items-center justify-between">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-3"
              aria-label={SITE_CONFIG.name}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--slot4-ink)]">
                <img src="/favicon.png?v=20260413" alt="" className="h-6 w-6 object-contain invert" />
              </span>
              <span className="editable-display text-[19px] font-medium text-[var(--slot4-ink)]">{SITE_CONFIG.name}</span>
            </Link>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--slot4-ink)] text-[var(--slot4-cream)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-6 editable-mono-label flex items-center gap-2 text-[var(--slot4-muted-text)]">
            <Library className="h-3 w-3" /> {globalContent.nav?.tagline || SITE_CONFIG.tagline}
          </p>

          <nav aria-label="Mobile" className="mt-6 grid gap-2">
            {[
              ...staticLinks,
              { label: 'Search the shelves', href: '/search' },
              ...(session
                ? [{ label: 'Submit a piece', href: '/create' }]
                : [
                    { label: 'Sign in', href: '/login' },
                    { label: 'Get started', href: '/signup' },
                  ]),
            ].map((item, i) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`group flex items-center justify-between rounded-[22px] px-5 py-4 transition ${
                    active ? 'bg-[var(--slot4-ink)] text-[var(--slot4-cream)]' : 'bg-[var(--slot4-warm)] text-[var(--slot4-ink)] hover:bg-[var(--slot4-accent-fill)]'
                  }`}
                >
                  <span className="editable-display text-[22px] font-medium leading-none tracking-[-0.01em]">
                    <span className="mr-3 editable-mono-label opacity-60">{String(i + 1).padStart(2, '0')}</span>
                    {item.label}
                  </span>
                  <span
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition ${
                      active ? 'bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)]' : 'bg-[var(--slot4-cream)] text-[var(--slot4-ink)] group-hover:bg-[var(--slot4-ink)] group-hover:text-[var(--slot4-cream)]'
                    }`}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              )
            })}

            {session ? (
              <button
                type="button"
                onClick={() => {
                  logout()
                  setOpen(false)
                }}
                className="flex items-center justify-between rounded-[22px] border border-[var(--editable-border-strong)] px-5 py-4 text-left text-[var(--slot4-ink)] transition hover:bg-[var(--slot4-ink)] hover:text-[var(--slot4-cream)]"
              >
                <span className="editable-display text-[22px] font-medium leading-none">Sign out</span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-warm)]">
                  <LogOut className="h-4 w-4" />
                </span>
              </button>
            ) : null}
          </nav>

          <div className="mt-8 flex items-center justify-between rounded-full bg-[var(--slot4-ink)] px-5 py-3 text-[13px] font-medium text-[var(--slot4-cream)]">
            <span className="editable-mono-label text-[var(--slot4-accent-fill)]">The Library</span>
            <span className="text-[var(--slot4-cream)]/70">{SITE_CONFIG.domain}</span>
          </div>
        </div>
      </div>
    </header>
  )
}
