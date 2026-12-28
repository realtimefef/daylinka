import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** The standard content surface: white, hairline border, no drop shadow. */
export function Panel({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('rounded-[var(--radius-panel)] border border-line bg-surface', className)} {...rest}>
      {children}
    </div>
  )
}

export function PanelHeader({
  title,
  description,
  actions,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-3 border-b border-line-soft px-5 py-4', className)}>
      <div className="min-w-0">
        <h2 className="heading text-[15px] text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-[13px] text-ink-3">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}

export function PageHeader({
  title,
  description,
  actions,
  children,
}: {
  title: string
  description?: ReactNode
  actions?: ReactNode
  children?: ReactNode
}) {
  return (
    <header className="mb-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="heading text-[26px] text-ink sm:text-[30px]">{title}</h1>
          {description && <p className="mt-1 max-w-[68ch] text-[14.5px] text-ink-3">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-12 text-center', className)}>
      {icon && <div className="mb-3 grid size-11 place-items-center rounded-full bg-night-soft text-night">{icon}</div>}
      <p className="heading text-[15px] text-ink">{title}</p>
      {description && <p className="mt-1 max-w-sm text-[13.5px] text-ink-3">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

/** A single headline number. Value in ink, label muted, optional delta with its own sign. */
export function Metric({
  label,
  value,
  sub,
  className,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('min-w-0', className)}>
      <p className="text-[13px] text-ink-3">{label}</p>
      <p className="tnum mt-1 text-[26px] font-semibold leading-none text-ink stretch-wide">{value}</p>
      {sub && <p className="mt-1.5 text-[12.5px] text-ink-3">{sub}</p>}
    </div>
  )
}

export function Progress({ value, className, tone = 'night', label }: { value: number; className?: string; tone?: 'night' | 'dawn' | 'good' | 'critical'; label?: string }) {
  const pct = Math.max(0, Math.min(100, value))
  const fill = { night: 'bg-night-fill', dawn: 'bg-dawn', good: 'bg-good', critical: 'bg-critical' }[tone]
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-line-soft', className)}
    >
      <div className={cn('h-full rounded-full transition-[width] duration-500', fill)} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function Avatar({ name, size = 32, className, color }: { name: string; size?: number; className?: string; color?: string }) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('')
  return (
    <span
      aria-hidden
      className={cn('inline-grid shrink-0 place-items-center rounded-full font-semibold text-white', className)}
      style={{ width: size, height: size, fontSize: size * 0.38, background: color ?? 'var(--color-night-fill)' }}
    >
      {letters}
    </span>
  )
}
