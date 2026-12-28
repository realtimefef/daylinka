import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Row of filters on the left and actions on the right, above a view. */
export function Toolbar({ children, actions, className }: { children?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={cn('mb-4 flex flex-wrap items-center justify-between gap-3', className)}>
      <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/** Inline headline numbers separated by hairlines, instead of a row of identical cards. */
export function StatStrip({ items, className }: { items: { label: string; value: ReactNode; sub?: ReactNode }[]; className?: string }) {
  return (
    <dl
      className={cn(
        'mb-5 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-panel)] border border-line bg-line-soft sm:grid-cols-4',
        className,
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="min-w-0 bg-surface px-5 py-4">
          <dt className="text-[13px] text-ink-3">{item.label}</dt>
          <dd className="tnum mt-1 text-[22px] font-semibold leading-tight text-ink stretch-wide">{item.value}</dd>
          {item.sub && <dd className="mt-1 text-[12.5px] text-ink-3">{item.sub}</dd>}
        </div>
      ))}
    </dl>
  )
}
