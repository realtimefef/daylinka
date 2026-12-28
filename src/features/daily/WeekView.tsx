import { useMemo } from 'react'
import { Legend } from '@/components/charts/Charts'
import { BLOCK_CATEGORIES, BLOCK_COLORS, BLOCK_LABELS, type TimeBlock } from '@/store/daily'
import { useNow } from '@/lib/hooks'
import { cn, dateKey, fmtClock, fmtDate, fmtMinutes, minutesOfDay, parseDateKey } from '@/lib/utils'
import { fmtRange, layoutBlocks, plannedMinutes, weekKeys } from './lib'

const PX_PER_MIN = 0.75

/** Seven days side by side on a shared clock. Click a day to open it, click a block to edit it. */
export function WeekView({
  date,
  blocks,
  onPickDay,
  onEdit,
}: {
  date: string
  blocks: TimeBlock[]
  onPickDay: (date: string) => void
  onEdit: (block: TimeBlock) => void
}) {
  const now = useNow(60000)
  const today = dateKey(now)
  const keys = weekKeys(date)
  const byDay = useMemo(() => {
    const map = new Map<string, TimeBlock[]>()
    for (const k of keys) map.set(k, [])
    for (const b of blocks) map.get(b.date)?.push(b)
    return map
    // keys is derived from date
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocks, date])
  const week = keys.flatMap((k) => byDay.get(k) ?? [])
  const from = Math.min(360, ...week.map((b) => Math.floor(b.start / 60) * 60))
  const to = Math.max(1320, ...week.map((b) => Math.ceil(b.end / 60) * 60))
  const hours = Array.from({ length: (to - from) / 60 + 1 }, (_, i) => from + i * 60)
  const total = keys.reduce((n, k) => n + plannedMinutes(byDay.get(k) ?? []), 0)
  const done = week.filter((b) => b.done).length

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft px-5 py-3 text-[13px] text-ink-3">
        <span className="tnum">
          {fmtMinutes(total)} planned across {week.length} blocks, {done} done
        </span>
        <Legend items={BLOCK_CATEGORIES.map((c) => ({ name: BLOCK_LABELS[c], color: BLOCK_COLORS[c] }))} />
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[760px]">
          <div className="grid grid-cols-[3.25rem_repeat(7,minmax(0,1fr))] border-b border-line-soft">
            <span />
            {keys.map((k) => {
              const d = parseDateKey(k)
              const isToday = k === today
              const selected = k === date
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => onPickDay(k)}
                  aria-label={`Open ${fmtDate(d, { weekday: 'long', month: 'long', day: 'numeric' })} in the day view`}
                  className={cn('flex flex-col items-start border-l border-line-soft px-2.5 py-2 text-left hover:bg-paper', selected && 'bg-night-soft/50')}
                >
                  <span className={cn('flex items-center gap-1.5 text-[12.5px]', isToday ? 'font-semibold text-dawn-text' : 'text-ink-3')}>
                    {isToday && <span className="size-1.5 rounded-full bg-dawn" aria-hidden />}
                    {isToday ? 'Today' : fmtDate(d, { weekday: 'short' })}
                  </span>
                  <span className="tnum text-[17px] font-semibold text-ink">{d.getDate()}</span>
                  <span className="tnum text-[11.5px] text-ink-3">{fmtMinutes(plannedMinutes(byDay.get(k) ?? []))}</span>
                </button>
              )
            })}
          </div>

          <div className="relative grid grid-cols-[3.25rem_repeat(7,minmax(0,1fr))]" style={{ height: (to - from) * PX_PER_MIN + 12 }}>
            {hours.map((m) => (
              <div key={m} className="pointer-events-none absolute inset-x-0 flex" style={{ top: (m - from) * PX_PER_MIN + 6 }}>
                <span className="tnum w-[3.25rem] shrink-0 -translate-y-1/2 pr-2 text-right text-[11px] text-ink-3">{fmtClock(m)}</span>
                <span className="flex-1 border-t border-line-soft" />
              </div>
            ))}
            <span />
            {keys.map((k) => {
              const dayBlocks = byDay.get(k) ?? []
              const placements = layoutBlocks(dayBlocks)
              return (
                <div key={k} className="relative border-l border-line-soft" style={{ marginTop: 6 }}>
                  {dayBlocks.map((b) => {
                    const p = placements.get(b.id) ?? { lane: 0, lanes: 1 }
                    const top = (Math.max(b.start, from) - from) * PX_PER_MIN
                    const height = Math.max(12, (Math.min(b.end, to) - Math.max(b.start, from)) * PX_PER_MIN) - 2
                    const color = BLOCK_COLORS[b.category]
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => onEdit(b)}
                        aria-label={`${b.title}, ${BLOCK_LABELS[b.category]}, ${fmtRange(b.start, b.end)}${b.done ? ', done' : ''}`}
                        title={`${b.title}\n${BLOCK_LABELS[b.category]}, ${fmtRange(b.start, b.end)}`}
                        className={cn('absolute overflow-hidden rounded border-l-[3px] px-1.5 text-left hover:ring-1 hover:ring-ink-3/40', b.done && 'opacity-70')}
                        style={{
                          top: top + 1,
                          height,
                          left: `calc(${(p.lane / p.lanes) * 100}% + 2px)`,
                          width: `calc(${100 / p.lanes}% - 4px)`,
                          background: `color-mix(in oklab, ${color} 15%, var(--color-surface))`,
                          borderLeftColor: color,
                        }}
                      >
                        <span className={cn('block truncate text-[11.5px] font-medium leading-tight text-ink', height > 18 && 'pt-0.5', b.done && 'line-through decoration-ink-3')}>
                          {b.title}
                        </span>
                        {height > 32 && <span className="tnum block truncate text-[10.5px] leading-tight text-ink-2">{BLOCK_LABELS[b.category]}</span>}
                      </button>
                    )
                  })}
                  {k === today && minutesOfDay(now) >= from && minutesOfDay(now) <= to && (
                    <div aria-hidden className="pointer-events-none absolute inset-x-0 z-10 flex items-center" style={{ top: (minutesOfDay(now) - from) * PX_PER_MIN - 3 }}>
                      <span className="size-1.5 rounded-full bg-dawn" />
                      <span className="h-0.5 flex-1 bg-dawn" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
