import Link from 'next/link'
import { ArrowUpRight, SearchX } from 'lucide-react'
import { cn } from '@/lib/utils'

type EmptyStateProps = {
  title?: string
  description?: string
  actionLabel?: string
  actionHref?: string
  className?: string
}

export function EmptyState({
  title = 'Nothing published here yet',
  description = 'Fresh posts will appear here automatically once this section has published content.',
  actionLabel = 'Back to home',
  actionHref = '/',
  className,
}: EmptyStateProps) {
  return (
    <section className={cn('rounded-[30px] bg-[var(--slot4-warm)] p-10 text-center', className)}>
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--slot4-cream)]">
        <SearchX className="h-6 w-6" />
      </div>
      <h2 className="editable-display mt-6 text-[28px] font-medium tracking-[-0.02em]">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-[15px] leading-[1.55] text-current/70">{description}</p>
      <Link href={actionHref} className="group mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--slot4-ink)] pl-5 pr-1.5 py-1.5 text-[14px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--slot4-accent-fill)] hover:text-[var(--slot4-ink)]">
        {actionLabel}
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)] transition group-hover:bg-[var(--slot4-cream)]">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </Link>
    </section>
  )
}

export function TaskEmptyState({ taskLabel = 'posts', className }: { taskLabel?: string; className?: string }) {
  return (
    <EmptyState
      className={className}
      title={`No ${taskLabel} available yet`}
      description={`New ${taskLabel} land here as soon as they're published. The page stays ready either way.`}
      actionLabel="Explore the site"
      actionHref="/"
    />
  )
}

export function ContactSuccessState({ className }: { className?: string }) {
  return (
    <EmptyState
      className={className}
      title="Message received"
      description="Thanks for reaching out. Your request has been saved and routed through the contact workflow."
      actionLabel="Return home"
      actionHref="/"
    />
  )
}
