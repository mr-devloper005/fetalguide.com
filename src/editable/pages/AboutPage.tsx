import Link from 'next/link'
import { ArrowUpRight, BookOpen, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { displayTaskLabel } from '@/editable/content/siteContent'

const container = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10'

const valueIcons = [BookOpen, HeartHandshake, ShieldCheck]

export default function AboutPage() {
  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-cream)] text-[var(--slot4-ink)]">
        {/* Hero */}
        <section className="relative overflow-hidden pt-16 pb-14 sm:pt-24 sm:pb-20">
          <div className="editable-blob left-[-10%] top-[-30%] h-[520px] w-[520px] bg-[var(--slot4-accent-fill)]" style={{ opacity: 0.32 }} />
          <div className={`relative ${container}`}>
            <EditableReveal index={0}>
              <p className="editable-mono-label text-[var(--slot4-muted-text)]">{pagesContent.about.badge}</p>
            </EditableReveal>
            <EditableReveal index={1}>
              <h1 className="editable-display mt-6 max-w-[18ch] text-[48px] leading-[0.95] tracking-[-0.02em] sm:text-[80px] lg:text-[104px]">
                {pagesContent.about.title.split(/(clearer|calmer)/i)[0]}
                <span className="editable-accent text-[var(--slot4-accent-fill)]">
                  {pagesContent.about.title.match(/clearer|calmer/i)?.[0] || 'clearer'}
                </span>
                {pagesContent.about.title.split(/(clearer|calmer)/i)[2]}
              </h1>
            </EditableReveal>
            <EditableReveal index={2}>
              <p className="mt-6 max-w-2xl text-[18px] leading-[1.55] text-[var(--slot4-muted-text)] sm:text-[20px]">
                {pagesContent.about.description}
              </p>
            </EditableReveal>
          </div>
        </section>

        {/* Story */}
        <section className={`${container} pb-20`}>
          <div className="grid gap-10 rounded-[36px] bg-[var(--slot4-panel-bg)] p-8 sm:p-12 lg:grid-cols-[1.1fr_0.9fr] lg:p-16">
            <EditableReveal index={0}>
              <p className="editable-mono-label text-[var(--slot4-muted-text)]">Our story</p>
              <h2 className="editable-display mt-4 text-[36px] leading-[1.02] tracking-[-0.02em] text-[var(--slot4-ink)] sm:text-[48px]">
                Made for readers, <span className="editable-accent">by readers</span>.
              </h2>
              <div className="mt-6 space-y-5 text-[17px] leading-[1.65] text-[var(--slot4-muted-text)]">
                {pagesContent.about.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="group inline-flex items-center gap-2 rounded-full bg-[var(--slot4-ink)] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--slot4-accent-fill)] hover:text-[var(--slot4-ink)]"
                >
                  Get in touch
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)] transition group-hover:bg-[var(--slot4-cream)]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-5 py-2.5 text-[14px] font-medium text-[var(--slot4-ink)] transition hover:bg-[var(--slot4-ink)] hover:text-[var(--slot4-cream)]"
                >
                  Browse the shelves
                </Link>
              </div>
            </EditableReveal>
            <EditableReveal index={1}>
              <div className="rounded-[28px] bg-[var(--slot4-warm)] p-8">
                <p className="editable-mono-label text-[var(--slot4-muted-text)]">In a sentence</p>
                <p className="editable-display mt-5 text-[26px] leading-[1.15] tracking-[-0.01em] text-[var(--slot4-ink)] sm:text-[32px]">
                  A quieter reference library for {displayTaskLabel('article', 'plural').toLowerCase()} and the reading around them.
                </p>
                <div className="mt-8 flex items-center gap-3 text-[13px] font-medium text-[var(--slot4-ink)]">
                  <Sparkles className="h-4 w-4" /> {SITE_CONFIG.name}
                </div>
              </div>
            </EditableReveal>
          </div>
        </section>

        {/* Values */}
        <section className={`${container} pb-24`}>
          <div className="mb-12">
            <EditableReveal>
              <p className="editable-mono-label text-[var(--slot4-muted-text)]">What we believe</p>
              <h2 className="editable-display mt-4 text-[36px] leading-[1.02] tracking-[-0.02em] sm:text-[54px]">
                Three <span className="editable-accent">commitments</span> we won't drop.
              </h2>
            </EditableReveal>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {pagesContent.about.values.map((value, i) => {
              const Icon = valueIcons[i % valueIcons.length]
              const tint = ['bg-[var(--slot4-accent-soft)]', 'bg-[var(--slot4-lavender)]', 'bg-[var(--slot4-mint)]'][i % 3]
              return (
                <EditableReveal key={value.title} index={i}>
                  <div className={`h-full rounded-[30px] ${tint} p-8`}>
                    <span className="editable-display text-[36px] font-medium text-[var(--slot4-ink)]">{String(i + 1).padStart(2, '0')}</span>
                    <span className="mt-8 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--slot4-cream)] text-[var(--slot4-ink)]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="editable-display mt-6 text-[22px] font-medium text-[var(--slot4-ink)]">{value.title}</h3>
                    <p className="mt-3 text-[15px] leading-[1.55] text-[var(--slot4-ink)]/70">{value.description}</p>
                  </div>
                </EditableReveal>
              )
            })}
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
