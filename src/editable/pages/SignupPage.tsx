import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalSignupForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableReveal } from '@/editable/shell/EditableReveal'

const container = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/signup', title: 'Get started', description: pagesContent.auth.signup.metadataDescription })
}

export default function SignupPage() {
  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-cream)] text-[var(--slot4-ink)]">
        <section className={`${container} relative overflow-hidden py-20 sm:py-28`}>
          <div className="editable-blob right-[-10%] top-[-20%] h-[420px] w-[420px] bg-[var(--slot4-blossom)]" style={{ opacity: 0.32 }} />
          <div className="relative grid items-center gap-12 lg:grid-cols-[0.9fr_1fr]">
            <EditableReveal index={0}>
              <div className="rounded-[36px] bg-[var(--slot4-panel-bg)] p-8 sm:p-10">
                <h1 className="editable-display text-[26px] font-medium text-[var(--slot4-ink)]">{pagesContent.auth.signup.formTitle}</h1>
                <div className="mt-6">
                  <EditableLocalSignupForm />
                </div>
                <p className="mt-8 text-[14px] text-[var(--slot4-muted-text)]">
                  Already have an account?{' '}
                  <Link href="/login" className="inline-flex items-center gap-1 font-medium text-[var(--slot4-ink)] underline decoration-[var(--slot4-accent-fill)] decoration-2 underline-offset-4">
                    {pagesContent.auth.signup.loginCta} <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </p>
              </div>
            </EditableReveal>

            <EditableReveal index={1}>
              <p className="editable-mono-label text-[var(--slot4-muted-text)]">{pagesContent.auth.signup.badge}</p>
              <h2 className="editable-display mt-6 max-w-[16ch] text-[42px] font-medium leading-[0.95] tracking-[-0.02em] sm:text-[64px] lg:text-[84px]">
                {pagesContent.auth.signup.title.split(/(publishing|account)/i)[0]}
                <span className="editable-accent text-[var(--slot4-accent-fill)]">
                  {pagesContent.auth.signup.title.match(/publishing|account/i)?.[0] || 'account'}
                </span>
                {pagesContent.auth.signup.title.split(/(publishing|account)/i)[2]}
              </h2>
              <p className="mt-6 max-w-lg text-[18px] leading-[1.55] text-[var(--slot4-muted-text)]">
                {pagesContent.auth.signup.description}
              </p>
            </EditableReveal>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
