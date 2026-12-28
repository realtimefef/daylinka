import { useState, type FormEvent, type ReactNode } from 'react'
import { BellRing, CheckCircle2 } from 'lucide-react'
import { Button, Field, Input, toast } from '@/components/ui'
import { cn } from '@/lib/utils'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function readSaved(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/**
 * Email subscription box for release notes and status updates. The address is kept in this
 * browser (there's no subscription endpoint), so it remembers that you subscribed.
 */
export function SubscribeBox({
  storageKey,
  title,
  text,
  subscribedText,
  toastTitle,
  className,
  children,
}: {
  storageKey: string
  title: string
  text: ReactNode
  /** Shown once subscribed, after "You’re subscribed as …" */
  subscribedText: string
  toastTitle: string
  className?: string
  /** Extra controls between the email field and the button, e.g. component choices */
  children?: ReactNode
}) {
  const [saved, setSaved] = useState<string | null>(() => readSaved(storageKey))
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | undefined>()

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const value = email.trim()
    if (!value) return setError('Enter your email address.')
    if (!EMAIL.test(value)) return setError('Enter a valid email address, like name@company.com.')
    setError(undefined)
    try {
      localStorage.setItem(storageKey, value)
    } catch {
      // Blocked storage: still confirm for this visit
    }
    setSaved(value)
    setEmail('')
    toast(toastTitle, { tone: 'success', description: `We’ll write to ${value}.` })
  }

  function unsubscribe() {
    try {
      localStorage.removeItem(storageKey)
    } catch {
      // Nothing stored
    }
    setSaved(null)
    toast('Unsubscribed', { description: 'You won’t get these emails any more.' })
  }

  return (
    <section className={cn('rounded-[var(--radius-showcase)] border border-line bg-surface p-6 sm:p-7', className)} aria-label={title}>
      <span className="grid size-10 place-items-center rounded-[10px] bg-dawn-soft text-dawn-text">
        <BellRing className="size-5" aria-hidden />
      </span>
      <h2 className="heading mt-4 text-[21px] text-ink">{title}</h2>
      <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{text}</p>
      {saved ? (
        <div className="mt-5" role="status">
          <p className="flex items-start gap-2 text-[14.5px] text-ink-2">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-good-text" aria-hidden />
            <span>
              You’re subscribed as <strong className="break-all text-ink">{saved}</strong>. {subscribedText}
            </span>
          </p>
          <Button variant="ghost" size="sm" className="mt-3" onClick={unsubscribe}>
            Unsubscribe
          </Button>
        </div>
      ) : (
        <form noValidate onSubmit={onSubmit} className="mt-5 flex flex-col gap-4">
          <Field label="Email address" error={error}>
            {(id) => (
              <Input
                id={id}
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!error}
              />
            )}
          </Field>
          {children}
          <Button type="submit" className="self-start">
            Subscribe
          </Button>
        </form>
      )}
    </section>
  )
}
