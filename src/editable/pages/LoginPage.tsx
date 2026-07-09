import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalLoginForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableReveal } from '@/editable/shell/EditableReveal'

const container = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/login', title: 'Sign in', description: pagesContent.auth.login.metadataDescription })
}

export default function LoginPage() {
  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-cream)] text-[var(--slot4-ink)]">
        <section className={`${container} relative overflow-hidden py-20 sm:py-28`}>
          <div className="editable-blob left-[-10%] top-[-30%] h-[420px] w-[420px] bg-[var(--slot4-accent-fill)]" style={{ opacity: 0.28 }} />
          <div className="relative grid items-center gap-12 lg:grid-cols-[1fr_0.9fr]">
            <EditableReveal index={0}>
              <p className="editable-mono-label text-[var(--slot4-muted-text)]">{pagesContent.auth.login.badge}</p>
              <h1 className="editable-display mt-6 max-w-[16ch] text-[42px] font-medium leading-[0.95] tracking-[-0.02em] sm:text-[64px] lg:text-[84px]">
                {pagesContent.auth.login.title.split(/(back)/i)[0]}
                <span className="editable-accent text-[var(--slot4-accent-fill)]">back</span>
                {pagesContent.auth.login.title.split(/(back)/i)[2]}
              </h1>
              <p className="mt-6 max-w-lg text-[18px] leading-[1.55] text-[var(--slot4-muted-text)]">
                {pagesContent.auth.login.description}
              </p>
            </EditableReveal>

            <EditableReveal index={1}>
              <div className="rounded-[36px] bg-[var(--slot4-panel-bg)] p-8 sm:p-10">
                <h2 className="editable-display text-[26px] font-medium text-[var(--slot4-ink)]">{pagesContent.auth.login.formTitle}</h2>
                <div className="mt-6">
                  <EditableLocalLoginForm />
                </div>
                <p className="mt-8 text-[14px] text-[var(--slot4-muted-text)]">
                  New here?{' '}
                  <Link href="/signup" className="group inline-flex items-center gap-1 font-medium text-[var(--slot4-ink)] underline decoration-[var(--slot4-accent-fill)] decoration-2 underline-offset-4">
                    {pagesContent.auth.login.createCta} <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </p>
              </div>
            </EditableReveal>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
