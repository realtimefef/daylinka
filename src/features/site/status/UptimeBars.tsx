import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'
import { formatDay } from '../support/format'
import type { DayRecord } from './data'
import { BAR_CLASS, stateLabel } from './StatusBadge'

function describe(day: DayRecord) {
  const base = `${formatDay(day.date)}: ${stateLabel(day.status)}`
  return day.incidents.length ? `${base}. ${day.incidents.map((i) => i.title).join('. ')}.` : `${base}.`
}

/**
 * 90 days of status as bars. One tab stop for the whole strip; arrow keys, Home and End move
 * between days, and the focused or hovered day shows a tooltip with its date and status.
 */
export function UptimeBars({ name, days }: { name: string; days: DayRecord[] }) {
  const hintId = useId()
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const [focusIndex, setFocusIndex] = useState(days.length - 1)
  const [shown, setShown] = useState<number | null>(null)

  function move(to: number) {
    const i = Math.max(0, Math.min(days.length - 1, to))
    setFocusIndex(i)
    setShown(i)
    refs.current[i]?.focus()
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const keys: Record<string, number> = { ArrowLeft: focusIndex - 1, ArrowRight: focusIndex + 1, Home: 0, End: days.length - 1 }
    if (e.key in keys) {
      e.preventDefault()
      move(keys[e.key]!)
    } else if (e.key === 'Escape') {
      setShown(null)
    }
  }

  const tip = shown === null ? null : days[shown]
  const position = shown === null ? 0 : days.length > 1 ? shown / (days.length - 1) : 0.5

  return (
    <div className="relative">
      <p id={hintId} className="sr-only">
        Daily status for the last {days.length} days. Use the left and right arrow keys to move between days, and Home or End to jump to the first or
        last day.
      </p>
      <div
        role="group"
        aria-label={`${name}, last ${days.length} days`}
        aria-describedby={hintId}
        onKeyDown={onKeyDown}
        onMouseLeave={() => setShown(null)}
        className="flex h-10 items-stretch gap-[2px]"
      >
        {days.map((d, i) => {
          const problem = d.status !== 'operational' && d.status !== 'nodata'
          return (
            <button
              key={d.date}
              ref={(el) => {
                refs.current[i] = el
              }}
              type="button"
              tabIndex={i === focusIndex ? 0 : -1}
              aria-label={describe(d)}
              onMouseEnter={() => setShown(i)}
              onFocus={() => {
                setFocusIndex(i)
                setShown(i)
              }}
              onBlur={() => setShown((s) => (s === i ? null : s))}
              onClick={() => setShown(i)}
              className="group relative min-w-0 flex-1 rounded-[2px] focus-visible:outline-offset-1"
            >
              <span
                className={cn(
                  'absolute inset-x-0 bottom-2 top-0 rounded-[2px] transition-opacity group-hover:opacity-80',
                  BAR_CLASS[d.status],
                  d.status === 'nodata' && 'opacity-70',
                )}
                aria-hidden
              />
              {problem && <span className="absolute bottom-0 left-1/2 size-[5px] -translate-x-1/2 rounded-full bg-ink-2" aria-hidden />}
            </button>
          )
        })}
      </div>

      {tip && (
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-full z-20 mb-2 w-max max-w-[260px] rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2 text-left shadow-[0_12px_32px_-12px_rgba(14,26,43,0.35)]"
          style={{
            left: `${position * 100}%`,
            transform: `translateX(${position < 0.15 ? '0' : position > 0.85 ? '-100%' : '-50%'})`,
          }}
        >
          <p className="tnum text-[12.5px] font-semibold text-ink">{formatDay(tip.date)}</p>
          <p className="mt-0.5 text-[12.5px] text-ink-2">{stateLabel(tip.status)}</p>
          {tip.incidents.map((inc) => (
            <p key={inc.id} className="mt-1 text-[12px] leading-snug text-ink-3">
              {inc.title}
            </p>
          ))}
        </div>
      )}

      <div className="mt-2 flex justify-between text-[12px] text-ink-3">
        <span className="tnum">{days.length} days ago</span>
        <span>Today</span>
      </div>
    </div>
  )
}
