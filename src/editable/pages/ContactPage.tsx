'use client'

import { ArrowUpRight, Building2, FileText, Image as ImageIcon, Mail, MapPin, Phone, Sparkles, Bookmark } from 'lucide-react'
import { pagesContent } from '@/editable/content/pages.content'
import { getFactoryState } from '@/design/factory/get-factory-state'
import { getProductKind } from '@/design/factory/get-product-kind'
import { EditableContactLeadForm } from '@/editable/components/EditableContactLeadForm'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'

const container = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10'

function getLanes(kind: ReturnType<typeof getProductKind>) {
  if (kind === 'directory') {
    return [
      { icon: Building2, title: 'Onboarding', body: 'Add records, verify operational details, and bring your surface live quickly.' },
      { icon: Phone, title: 'Partnerships', body: 'Talk through bulk publishing, local growth, and operational setup questions.' },
      { icon: MapPin, title: 'Coverage', body: 'Need a new geography or category lane? We can shape it around your ask.' },
    ]
  }
  if (kind === 'editorial') {
    return [
      { icon: FileText, title: 'Editorial pitches', body: 'Pitch essays, columns, and long-form ideas that fit the publication.' },
      { icon: Mail, title: 'Partnerships', body: 'Coordinate sponsorships, collaborations, and issue-level campaigns.' },
      { icon: Sparkles, title: 'Editorial support', body: 'Get help with voice, formatting, and workflow questions.' },
    ]
  }
  if (kind === 'visual') {
    return [
      { icon: ImageIcon, title: 'Creator collabs', body: 'Discuss gallery launches, creator features, and visual campaigns.' },
      { icon: Sparkles, title: 'Licensing', body: 'Reach out about usage rights, commercial requests, and partnerships.' },
      { icon: Mail, title: 'Media kits', body: 'Request creator decks, editorial support, or feature placement.' },
    ]
  }
  return [
    { icon: Bookmark, title: 'Submissions', body: 'Suggest resources, boards, and links that deserve a place here.' },
    { icon: Mail, title: 'Partnerships', body: 'Coordinate curation projects, reference pages, and link programs.' },
    { icon: Sparkles, title: 'Curator support', body: 'Need help organizing shelves, collections, or connected boards?' },
  ]
}

export default function ContactPage() {
  const { recipe } = getFactoryState()
  const productKind = getProductKind(recipe)
  const lanes = getLanes(productKind)

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-cream)] text-[var(--slot4-ink)]">
        <section className="relative overflow-hidden pt-16 pb-14 sm:pt-24">
          <div className="editable-blob right-[-10%] top-[-20%] h-[420px] w-[420px] bg-[var(--slot4-blossom)]" style={{ opacity: 0.32 }} />
          <div className={`relative ${container}`}>
            <EditableReveal index={0}>
              <p className="editable-mono-label text-[var(--slot4-muted-text)]">{pagesContent.contact.eyebrow}</p>
            </EditableReveal>
            <EditableReveal index={1}>
              <h1 className="editable-display mt-6 max-w-[20ch] text-[44px] font-medium leading-[0.95] tracking-[-0.02em] sm:text-[72px] lg:text-[96px]">
                Say hello — <span className="editable-accent text-[var(--slot4-accent-fill)]">let&apos;s talk</span> shop.
              </h1>
            </EditableReveal>
            <EditableReveal index={2}>
              <p className="mt-6 max-w-2xl text-[18px] leading-[1.55] text-[var(--slot4-muted-text)] sm:text-[20px]">
                {pagesContent.contact.description}
              </p>
            </EditableReveal>
          </div>
        </section>

        <section className={`${container} pb-24`}>
          <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <div className="space-y-5">
              {lanes.map((lane, i) => (
                <EditableReveal key={lane.title} index={i}>
                  <div className="rounded-[26px] bg-[var(--slot4-warm)] p-7">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--slot4-cream)] text-[var(--slot4-ink)]">
                      <lane.icon className="h-5 w-5" />
                    </span>
                    <h2 className="editable-display mt-5 text-[22px] font-medium text-[var(--slot4-ink)]">{lane.title}</h2>
                    <p className="mt-3 text-[15px] leading-[1.55] text-[var(--slot4-muted-text)]">{lane.body}</p>
                  </div>
                </EditableReveal>
              ))}
            </div>

            <EditableReveal index={3}>
              <div className="rounded-[36px] bg-[var(--slot4-panel-bg)] p-8 sm:p-10">
                <p className="editable-mono-label text-[var(--slot4-muted-text)]">Send us a note</p>
                <h2 className="editable-display mt-3 text-[32px] leading-[1.05] tracking-[-0.02em] sm:text-[42px]">
                  {pagesContent.contact.formTitle}
                </h2>
                <div className="mt-8">
                  <EditableContactLeadForm />
                </div>
                <div className="mt-8 flex flex-wrap items-center gap-2 rounded-full bg-[var(--slot4-warm)] px-5 py-3 text-[13px] font-medium text-[var(--slot4-muted-text)]">
                  <ArrowUpRight className="h-4 w-4" />
                  We usually reply within one working day.
                </div>
              </div>
            </EditableReveal>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
