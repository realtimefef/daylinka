import { useEffect, useRef, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowUpRight, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Tag } from '../blocks'
import { segmentById, type CustomerStory, type SegmentId } from './customers'

export type Swatch = 'night' | 'dawn' | 'ink' | 'deep'

const swatches: Record<Swatch, string> = {
  night: 'bg-night-soft text-night',
  dawn: 'bg-dawn-soft text-dawn-text',
  ink: 'bg-ink/[0.07] text-ink',
  deep: 'bg-night-fill text-white',
}

export const SEGMENT_SWATCH: Record<SegmentId, Swatch> = {
  university: 'night',
  bootcamp: 'dawn',
  agency: 'ink',
  startup: 'deep',
  household: 'dawn',
  hiring: 'night',
}

export function initials(name: string) {
  return name
    .replace(/^(the|dr\.)\s+/i, '')
    .split(/[\s-]+/)
    .filter((p) => /^[A-Za-zÀ-ž]/.test(p))
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('')
}

/** Round initials avatar for fictional people. Decorative: the name is always written next to it. */
export function InitialsAvatar({ name, size = 56, swatch = 'night', className }: { name: string; size?: number; swatch?: Swatch; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('inline-grid shrink-0 place-items-center rounded-full font-semibold stretch-wide', swatches[swatch], className)}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
    >
      {initials(name)}
    </span>
  )
}

/** Square monogram for a fictional organization. */
export function Monogram({ text, swatch = 'night', size = 48, className }: { text: string; swatch?: Swatch; size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('inline-grid shrink-0 place-items-center rounded-[12px] font-bold stretch-wide', swatches[swatch], className)}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
    >
      {initials(text)}
    </span>
  )
}

/** Toggle buttons for filtering a list. One is always pressed. Wraps on narrow screens. */
export function FilterChips<T extends string>({
  label,
  options,
  value,
  onChange,
  countLabel,
}: {
  label: string
  options: { value: T; label: string; count?: number }[]
  value: T
  onChange: (value: T) => void
  /** Spoken after the count, e.g. "stories" */
  countLabel?: string
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors',
              active ? 'border-night bg-night-fill text-white' : 'border-line bg-surface text-ink-2 hover:border-ink-3/50 hover:text-ink',
            )}
          >
            {o.label}
            {o.count !== undefined && (
              <>
                <span aria-hidden className={cn('tnum rounded-full px-1.5 text-[12px]', active ? 'bg-white/20 text-white' : 'bg-ink/[0.06] text-ink-3')}>
                  {o.count}
                </span>
                {countLabel && (
                  <span className="sr-only">
                    , {o.count} {countLabel}
                  </span>
                )}
              </>
            )}
          </button>
        )
      })}
    </div>
  )
}

/** Card linking to a customer story. The headline is the link; the whole card is clickable. */
export function StoryCard({ story, headingLevel = 'h3' }: { story: CustomerStory; headingLevel?: 'h2' | 'h3' }) {
  const segment = segmentById(story.segment)
  const Heading = headingLevel
  const swatch = SEGMENT_SWATCH[story.segment]
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-night hover:border-ink-3/40">
      <div
        aria-hidden
        className="relative flex h-32 items-end justify-between gap-4 overflow-hidden border-b border-line-soft bg-paper px-6 pb-5"
        style={{ backgroundImage: 'repeating-linear-gradient(90deg, var(--color-line-soft) 0 1px, transparent 1px 28px)' }}
      >
        <Monogram text={story.short} swatch={swatch} size={52} />
        <span className="text-right">
          <span className="tnum block text-[34px] font-bold leading-none text-ink stretch-cond">{story.results[0]!.value}</span>
          <span className="mt-1 block max-w-[22ch] text-[12px] leading-snug text-ink-3">{story.results[0]!.label}</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div>
          <Tag tone={swatch === 'dawn' ? 'dawn' : swatch === 'ink' ? 'neutral' : 'night'}>{segment.label}</Tag>
        </div>
        <Heading className="heading mt-3 text-[19px] leading-snug text-ink">
          <Link to={`/company/customers/${story.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {story.headline}
          </Link>
        </Heading>
        <p className="mt-2 text-[14px] text-ink-3">{story.org}</p>
        <p className="mt-4 text-[14.5px] leading-relaxed text-ink-2">{story.summary}</p>
        <span className="mt-auto inline-flex items-center gap-1 pt-6 text-[14px] font-semibold text-night">
          Read the story
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </article>
  )
}

/**
 * Filters kept in the query string so a filtered list can be linked to. Unlike setSearchParams,
 * updates keep the #hash, so the site layout doesn't scroll back to the top on every change.
 */
export function useFilterParams() {
  const location = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(location.search)
  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(location.search)
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key)
      else next.set(key, value)
    }
    const search = next.toString()
    navigate({ pathname: location.pathname, search: search ? `?${search}` : '', hash: location.hash }, { replace: true, preventScrollReset: true })
  }
  return [params, update] as const
}

// ---------------------------------------------------------------------------
// Forms

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value.trim())
}

/** Accepts "example.com/me" as well as full https:// addresses. */
export function isUrl(value: string) {
  const v = value.trim()
  if (!v || /\s/.test(v)) return false
  try {
    const url = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`)
    return url.hostname.includes('.') && !url.hostname.endsWith('.')
  } catch {
    return false
  }
}

/** A short reference people can quote in a follow-up, e.g. "APP-26-48213". */
export function makeReference(prefix: string) {
  const n = (crypto.getRandomValues(new Uint32Array(1))[0]! % 90000) + 10000
  return `${prefix}-${String(new Date().getFullYear()).slice(2)}-${n}`
}

/** Waits like a network request would, so the sending state is visible. */
export function simulateSend(ms = 900) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}

/** Shown in place of a form once it is sent. Focus moves to its heading so screen readers announce it. */
export function SentPanel({
  title,
  reference,
  headingLevel = 'h2',
  children,
}: {
  title: string
  reference: string
  headingLevel?: 'h2' | 'h3'
  children: ReactNode
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus()
  }, [])
  const Heading = headingLevel
  return (
    <div className="rounded-[var(--radius-panel)] border border-good/30 bg-good-soft p-6 sm:p-8">
      <CheckCircle2 className="size-7 text-good-text" aria-hidden />
      <Heading ref={heading} tabIndex={-1} className="heading mt-4 text-[24px] text-ink focus-visible:outline-none">
        {title}
      </Heading>
      <p className="mt-3 text-[15px] text-ink-2">
        Your reference is{' '}
        <strong className="tnum rounded-md bg-surface px-2 py-0.5 font-mono text-[14px] font-semibold text-ink">{reference}</strong>. Quote it if you write to us about
        this.
      </p>
      <div className="mt-6 text-[15px] leading-relaxed text-ink-2">{children}</div>
    </div>
  )
}

/** A numbered list for "what happens next" and hiring stages. */
export function NumberedList({ items, className }: { items: { title: string; text: ReactNode }[]; className?: string }) {
  return (
    <ol className={cn('flex flex-col', className)}>
      {items.map((item, i) => (
        <li key={item.title} className="relative flex gap-4 pb-6 last:pb-0">
          {i < items.length - 1 && <span aria-hidden className="absolute bottom-0 left-[15px] top-9 w-px bg-line" />}
          <span aria-hidden className="tnum grid size-8 shrink-0 place-items-center rounded-full border border-line bg-surface text-[13px] font-semibold text-night">
            {i + 1}
          </span>
          <div className="pt-1">
            <p className="font-semibold text-ink">{item.title}</p>
            <p className="mt-1 text-[14.5px] leading-relaxed text-ink-2">{item.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
