'use client'

import { useState } from 'react'
import { ArrowUpRight, CheckCircle2, Loader2 } from 'lucide-react'

type FormStatus = 'idle' | 'submitting' | 'success' | 'error'

const fieldBase =
  'w-full rounded-full border border-[var(--editable-border-strong)] bg-[var(--slot4-cream)] px-5 py-3.5 text-[15px] font-medium text-[var(--slot4-ink)] outline-none transition placeholder:text-[var(--slot4-muted-text)] focus:border-[var(--slot4-ink)]'

const areaBase =
  'w-full rounded-[24px] border border-[var(--editable-border-strong)] bg-[var(--slot4-cream)] px-5 py-4 text-[15px] font-medium text-[var(--slot4-ink)] outline-none transition placeholder:text-[var(--slot4-muted-text)] focus:border-[var(--slot4-ink)]'

export function EditableContactLeadForm() {
  const [status, setStatus] = useState<FormStatus>('idle')
  const [message, setMessage] = useState('')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('submitting')
    setMessage('')
    const form = event.currentTarget
    const formData = new FormData(form)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(formData.entries())),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data?.message || 'Unable to send your message.')
      setStatus('success')
      setMessage(data?.message || 'Thanks. Your message has been received.')
      form.reset()
    } catch (error) {
      setStatus('error')
      setMessage(error instanceof Error ? error.message : 'Unable to send your message.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Field name="name" label="Full name" placeholder="Your name" required />
        <Field name="email" type="email" label="Email" placeholder="you@example.com" required />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field name="phone" label="Phone" placeholder="Optional" />
        <Field name="subject" label="Subject" placeholder="How can we help?" />
      </div>
      <label className="grid gap-2 editable-mono-label text-[var(--slot4-muted-text)]">
        Message
        <textarea
          name="message"
          required
          rows={6}
          placeholder="Tell us what you need help with…"
          className={areaBase}
        />
      </label>
      <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {message ? (
        <div
          className={`flex items-start gap-3 rounded-full px-5 py-3 text-[13px] font-medium ${
            status === 'success' ? 'bg-[var(--slot4-mint)] text-[var(--slot4-ink)]' : 'bg-[var(--slot4-blossom)] text-[var(--slot4-ink)]'
          }`}
        >
          {status === 'success' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : null}
          <span>{message}</span>
        </div>
      ) : null}
      <button
        type="submit"
        disabled={status === 'submitting'}
        className="group inline-flex w-full items-center justify-between gap-2 rounded-full bg-[var(--slot4-ink)] pl-6 pr-1.5 py-1.5 text-[15px] font-medium text-[var(--slot4-cream)] transition hover:bg-[var(--slot4-accent-fill)] hover:text-[var(--slot4-ink)] disabled:cursor-not-allowed disabled:opacity-70"
      >
        <span className="inline-flex items-center gap-2">
          {status === 'submitting' ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Send message
        </span>
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-ink)] transition group-hover:bg-[var(--slot4-cream)]">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </button>
    </form>
  )
}

function Field({
  name,
  label,
  type = 'text',
  placeholder,
  required = false,
}: {
  name: string
  label: string
  type?: string
  placeholder?: string
  required?: boolean
}) {
  return (
    <label className="grid gap-2 editable-mono-label text-[var(--slot4-muted-text)]">
      {label}
      <input name={name} type={type} required={required} placeholder={placeholder} className={fieldBase} />
    </label>
  )
}
