import type { CSSProperties, ReactNode } from 'react'
import { SOURCE_BY_KEY, type SourceKey } from '@/features/calendar/sources'
import { cn } from '@/lib/utils'
import { tint } from '../kit'

export function srcColor(key: SourceKey) {
  return SOURCE_BY_KEY[key].color
}

export interface GridEvent {
  day: number
  /** minutes of day */
  start: number
  end: number
  title: string
  src: SourceKey
  meta?: string
}

export interface AllDay {
  day: number
  title: string
  src: SourceKey
}

export interface GridDay {
  name: string
  date: number
  /** Hidden on phones to keep the columns readable */
  wide?: boolean
}

const hh = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

/** A chip in the calendar's tinted style: soft fill, a solid left edge in the source color. */
export function Chip({ src, children, small, className, style }: { src: SourceKey; children: ReactNode; small?: boolean; className?: string; style?: CSSProperties }) {
  const color = srcColor(src)
  return (
    <span
      className={cn('block truncate rounded-[4px] border-l-[3px] px-1.5 font-medium text-ink', small ? 'text-[9.5px] leading-[15px]' : 'text-[10.5px] leading-[18px]', className)}
      style={{ background: tint(color, 18), borderLeftColor: color, ...style }}
    >
      {children}
    </span>
  )
}

/**
 * Week or day time grid for mockups. Columns marked `wide` drop out below sm so a
 * five-day week still reads on a phone.
 */
export function TimeGrid({
  days,
  from,
  to,
  events,
  allDay = [],
  botRuns = [],
  today,
  now,
  slot,
  rowPx = 26,
  children,
}: {
  days: GridDay[]
  from: number
  to: number
  events: GridEvent[]
  allDay?: AllDay[]
  /** Bot runs drawn as a slim lane on the right of each column */
  botRuns?: { day: number; start: number; end: number }[]
  today?: number
  now?: { day: number; mins: number }
  /** A picked empty slot, drawn dashed */
  slot?: { day: number; start: number; end: number }
  rowPx?: number
  children?: ReactNode
}) {
  const hours = Array.from({ length: (to - from) / 60 }, (_, i) => from + i * 60)
  const height = hours.length * rowPx
  const y = (m: number) => ((m - from) / 60) * rowPx
  const narrowCols = days.filter((d) => !d.wide).length
  const template = (n: number) => `2.4rem repeat(${n}, minmax(0, 1fr))`
  const colStyle = { '--cols-narrow': template(narrowCols), '--cols-wide': template(days.length) } as CSSProperties

  return (
    <div className="relative">
      <div className="grid border-b border-line-soft [grid-template-columns:var(--cols-narrow)] sm:[grid-template-columns:var(--cols-wide)]" style={colStyle}>
        <span />
        {days.map((d, i) => (
          <div key={d.name} className={cn('border-l border-line-soft px-1 pb-1.5 pt-1 text-center', d.wide && 'hidden sm:block')}>
            <p className="text-[10.5px] text-ink-3">{d.name}</p>
            <p className={cn('tnum mx-auto grid size-6 place-items-center rounded-full text-[12.5px] font-semibold', i === today ? 'bg-night-fill text-white' : 'text-ink')}>{d.date}</p>
            <div className="mt-1 flex min-h-[18px] flex-col gap-0.5">
              {allDay
                .filter((a) => a.day === i)
                .map((a) => (
                  <Chip key={a.title} src={a.src} className="text-left">
                    {a.title}
                  </Chip>
                ))}
            </div>
          </div>
        ))}
      </div>
      <div className="grid [grid-template-columns:var(--cols-narrow)] sm:[grid-template-columns:var(--cols-wide)]" style={colStyle}>
        <div className="relative" style={{ height }}>
          {hours.map((h) => (
            <span key={h} className="tnum absolute right-1.5 -translate-y-1/2 text-[10px] text-ink-3 first:translate-y-0" style={{ top: y(h) }}>
              {hh(h)}
            </span>
          ))}
        </div>
        {days.map((d, i) => (
          <div key={d.name} className={cn('relative border-l border-line-soft', d.wide && 'hidden sm:block', i === today && 'bg-night-soft/25')} style={{ height }}>
            {hours.map((h) => (
              <span key={h} className="absolute inset-x-0 border-t border-line-soft" style={{ top: y(h) }} />
            ))}
            {events
              .filter((e) => e.day === i)
              .map((e) => {
                const color = srcColor(e.src)
                return (
                  <div
                    key={e.title + e.start}
                    className="absolute left-0.5 right-2 overflow-hidden rounded-[5px] border-l-[3px] px-1.5 py-0.5"
                    style={{ top: y(e.start) + 1, height: y(e.end) - y(e.start) - 2, background: tint(color, 18), borderLeftColor: color }}
                  >
                    <p className="truncate text-[10.5px] font-semibold leading-tight text-ink">{e.title}</p>
                    {y(e.end) - y(e.start) > 30 && <p className="tnum truncate text-[9.5px] leading-tight text-ink-2">{e.meta ?? `${hh(e.start)} to ${hh(e.end)}`}</p>}
                  </div>
                )
              })}
            {botRuns
              .filter((r) => r.day === i && r.end > from && r.start < to)
              .map((r) => (
                <span
                  key={r.start}
                  className="absolute right-0.5 w-1 rounded-full"
                  style={{ top: y(Math.max(from, r.start)), height: Math.max(4, y(Math.min(to, r.end)) - y(Math.max(from, r.start))), background: srcColor('bots') }}
                />
              ))}
            {slot && slot.day === i && (
              <span className="absolute inset-x-0.5 rounded-[5px] border-2 border-dashed border-night bg-night-soft/50" style={{ top: y(slot.start), height: y(slot.end) - y(slot.start) }} />
            )}
            {now && now.day === i && (
              <span className="absolute -left-1 right-0 z-10 flex items-center" style={{ top: y(now.mins) }}>
                <span className="size-2 rounded-full bg-dawn" />
                <span className="h-0.5 flex-1 bg-dawn" />
              </span>
            )}
          </div>
        ))}
      </div>
      {children}
    </div>
  )
}
