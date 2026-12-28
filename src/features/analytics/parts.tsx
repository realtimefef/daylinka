import type { ReactNode } from 'react'
import { cn, fmtDate, parseDateKey } from '@/lib/utils'

/** A headline number inside a divided strip. Proportional figures at this size. */
export function Stat({ label, value, sub, className }: { label: string; value: ReactNode; sub?: ReactNode; className?: string }) {
  return (
    <div className={cn('min-w-0 px-5 py-4', className)}>
      <dt className="text-[13px] text-ink-3">{label}</dt>
      <dd className="mt-1 text-[24px] font-semibold leading-none text-ink stretch-wide">{value}</dd>
      {sub && <dd className="mt-1.5 text-[12.5px] text-ink-3">{sub}</dd>}
    </div>
  )
}

export function ChartTitle({ title, note }: { title: string; note?: string }) {
  return (
    <div className="mb-3">
      <h3 className="text-[13.5px] font-medium text-ink">{title}</h3>
      {note && <p className="text-[12.5px] text-ink-3">{note}</p>}
    </div>
  )
}

/** Short x-axis labels: weekdays for a week, dates for longer windows. */
export function dayLabels(dates: string[]) {
  return dates.map((d) => fmtDate(parseDateKey(d), dates.length <= 7 ? { weekday: 'short' } : { month: 'short', day: 'numeric' }))
}

/** "+12% vs the week before" style comparison, sign included. */
export function delta(current: number, previous: number, previousLabel: string) {
  if (!previous) return current ? `Up from none ${previousLabel}` : `None ${previousLabel} either`
  const diff = Math.round(((current - previous) / previous) * 100)
  if (diff === 0) return `Same as ${previousLabel}`
  return `${diff > 0 ? '+' : '−'}${Math.abs(diff)}% vs ${previousLabel}`
}
