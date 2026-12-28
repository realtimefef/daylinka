import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import type { BlockCategory } from '@/store/daily'
import { BLOCK_COLORS, BLOCK_LABELS } from '../catalog'
import { cn } from '@/lib/utils'
import { tint } from '../kit'

export interface MockBlock {
  start: number
  end: number
  title: string
  category: BlockCategory
  done?: boolean
}

export const h = (hours: number, mins = 0) => hours * 60 + mins
export const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

/** A time block as the planner draws it: tinted by category, with a check once done. */
export function BlockCard({ b, top, height, className, children }: { b: MockBlock; top: number; height: number; className?: string; children?: ReactNode }) {
  const color = BLOCK_COLORS[b.category]
  return (
    <div
      className={cn('absolute left-1 right-1 overflow-hidden rounded-[6px] border-l-[3px] px-2 py-1', className)}
      style={{ top: top + 1, height: height - 2, background: tint(color, b.done ? 10 : 20), borderLeftColor: color }}
    >
      <p className={cn('flex items-center gap-1.5 truncate text-[11px] font-semibold leading-tight', b.done ? 'text-ink-2' : 'text-ink')}>
        {b.done && (
          <span className="grid size-3 shrink-0 place-items-center rounded-full bg-good text-white">
            <Check className="size-2" strokeWidth={4} />
          </span>
        )}
        <span className="truncate">{b.title}</span>
      </p>
      {height > 34 && (
        <p className="tnum truncate text-[10px] text-ink-3">
          {clock(b.start)} to {clock(b.end)}, {BLOCK_LABELS[b.category]}
        </p>
      )}
      {children}
    </div>
  )
}

/** Hour rail and grid lines for a planner timeline between `from` and `to`. */
export function Timeline({
  from,
  to,
  row,
  blocks,
  now,
  quarterLines,
  children,
}: {
  from: number
  to: number
  row: number
  blocks: MockBlock[]
  now?: number
  quarterLines?: boolean
  children?: (y: (m: number) => number) => ReactNode
}) {
  const hours = Array.from({ length: (to - from) / 60 }, (_, i) => from + i * 60)
  const y = (m: number) => ((m - from) / 60) * row
  const height = hours.length * row
  return (
    <div className="grid grid-cols-[2.6rem_minmax(0,1fr)]">
      <div className="relative" style={{ height }}>
        {hours.map((m) => (
          <span key={m} className="tnum absolute right-2 -translate-y-1/2 text-[10px] text-ink-3 first:translate-y-0" style={{ top: y(m) }}>
            {clock(m)}
          </span>
        ))}
      </div>
      <div className="relative border-l border-line-soft" style={{ height }}>
        {hours.map((m) => (
          <span key={m} className="absolute inset-x-0 border-t border-line-soft" style={{ top: y(m) }} />
        ))}
        {quarterLines &&
          hours.flatMap((m) => [15, 30, 45].map((q) => <span key={m + q} className="absolute inset-x-0 border-t border-dashed border-line-soft/70" style={{ top: y(m + q) }} />))}
        {blocks.map((b) => (
          <BlockCard key={b.title + b.start} b={b} top={y(b.start)} height={y(b.end) - y(b.start)} />
        ))}
        {children?.(y)}
        {now !== undefined && (
          <span className="absolute -left-1 right-0 z-10 flex items-center" style={{ top: y(now) }}>
            <span className="size-2 rounded-full bg-dawn" />
            <span className="h-0.5 flex-1 bg-dawn" />
          </span>
        )}
      </div>
    </div>
  )
}
