import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Small pieces for the HTML mockups on solution pages. Mockups are decorative: the caller
 * wraps them in AppFrame or marks the root aria-hidden, and they never contain controls.
 */

/** Categorical color from the chart series, by 1-based index (s1 to s8). */
export function series(i: number) {
  return `var(--color-s${i})`
}

export function Swatch({ i, className }: { i: number; className?: string }) {
  return <span className={cn('inline-block size-2 shrink-0 rounded-full', className)} style={{ background: series(i) }} />
}

/** A panel inside a mockup: surface, hairline, optional title row. */
export function MockPanel({
  title,
  meta,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode
  meta?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <div className={cn('min-w-0 rounded-[var(--radius-panel)] border border-line bg-surface', className)} aria-hidden>
      {(title || meta) && (
        <div className="flex items-center justify-between gap-3 border-b border-line-soft px-4 py-2.5">
          <p className="min-w-0 truncate text-[12.5px] font-semibold text-ink">{title}</p>
          {meta && <p className="tnum shrink-0 text-[11.5px] text-ink-3">{meta}</p>}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </div>
  )
}

/** Static fill bar for mockups (not a live progress indicator). */
export function MockBar({ value, tone = 'night', className }: { value: number; tone?: 'night' | 'dawn' | 'good' | 'warn' | 'critical' | 'muted'; className?: string }) {
  const fill = { night: 'bg-night-fill', dawn: 'bg-dawn', good: 'bg-good', warn: 'bg-warn', critical: 'bg-critical', muted: 'bg-ink-3/50' }[tone]
  return (
    <span className={cn('block h-1.5 w-full overflow-hidden rounded-full bg-line-soft', className)}>
      <span className={cn('block h-full rounded-full', fill)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </span>
  )
}

/** Initials in a colored circle. Decorative, like the rest of the mockup. */
export function Face({ name, i, size = 28, className }: { name: string; i: number; size?: number; className?: string }) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('')
  return (
    <span
      className={cn('inline-grid shrink-0 place-items-center rounded-full font-semibold text-white', className)}
      style={{ width: size, height: size, fontSize: size * 0.38, background: series(i) }}
    >
      {letters}
    </span>
  )
}

/** Small label used inside mockups. */
export function MockTag({ children, tone = 'neutral', className }: { children: ReactNode; tone?: 'neutral' | 'night' | 'dawn' | 'good' | 'warn' | 'critical'; className?: string }) {
  const tones = {
    neutral: 'bg-ink/[0.06] text-ink-2',
    night: 'bg-night-soft text-night',
    dawn: 'bg-dawn-soft text-dawn-text',
    good: 'bg-good-soft text-good-text',
    warn: 'bg-warn-soft text-warn-text',
    critical: 'bg-critical-soft text-critical-text',
  }
  return <span className={cn('inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium', tones[tone], className)}>{children}</span>
}
