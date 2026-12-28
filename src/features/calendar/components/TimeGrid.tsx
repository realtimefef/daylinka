import { useEffect, useRef } from 'react'
import { Plus } from 'lucide-react'
import { cn, dateKey, fmtClock } from '@/lib/utils'
import { minutesOf } from '../dates'
import { eventsOn, layoutDay, type CalEvent } from '../events'
import { tint } from '../sources'
import { EventChip, FlagIcon } from './EventChip'
import { whenText } from './EventDetails'

const HOUR = 48
const SCALE = HOUR / 60
const HOURS = Array.from({ length: 24 }, (_, h) => h)
const dayHeader = new Intl.DateTimeFormat(undefined, { weekday: 'short' })
const longDay = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' })

interface Props {
  days: Date[]
  events: CalEvent[]
  now: Date
  selectedKey: string
  onSelectDay: (day: Date) => void
  onOpenEvent: (event: CalEvent, el: HTMLElement) => void
  /** Empty slot clicked: start time of the slot and where the click happened */
  onSlot: (at: Date, point: { x: number; y: number }) => void
  onAdd: (day: Date, el: HTMLElement) => void
}

/** Week or day time grid with an all-day row and a line at the current time. */
export function TimeGrid({ days, events, now, selectedKey, onSelectDay, onOpenEvent, onSlot, onAdd }: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  const todayKey = dateKey(now)
  const showsToday = days.some((d) => dateKey(d) === todayKey)
  const single = days.length === 1
  const cols = { gridTemplateColumns: `3.25rem repeat(${days.length}, minmax(0, 1fr))` }
  const allDayMax = single ? 4 : 2
  const rangeKey = days.map(dateKey).join()

  // Start scrolled to the working day, or to just before now when today is visible
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const mins = showsToday ? Math.max(0, minutesOf(new Date()) - 90) : 7 * 60
    el.scrollTop = Math.min(mins, 16 * 60) * SCALE
  }, [rangeKey, showsToday])

  return (
    <div className="flex flex-col">
      {/* Day headers */}
      <div className="grid border-b border-line" style={cols}>
        <div />
        {days.map((day) => {
          const key = dateKey(day)
          const isToday = key === todayKey
          return (
            <div key={key} className="group relative flex items-center justify-center border-l border-line-soft px-1 py-1.5">
              <button
                type="button"
                onClick={() => onSelectDay(day)}
                aria-pressed={key === selectedKey}
                aria-current={isToday ? 'date' : undefined}
                aria-label={`${longDay.format(day)}${isToday ? ', today' : ''}`}
                className={cn('flex min-w-0 flex-col items-center rounded-md px-2 py-0.5 hover:bg-ink/5', single && 'flex-row gap-2', key === selectedKey && !single && 'bg-night-soft')}
              >
                <span className="text-[11.5px] leading-tight text-ink-3">{dayHeader.format(day)}</span>
                <span className={cn('tnum grid size-7 place-items-center rounded-full text-[13.5px]', isToday ? 'bg-dawn font-semibold text-ink-fixed' : 'text-ink')}>{day.getDate()}</span>
              </button>
              <button
                type="button"
                onClick={(e) => onAdd(day, e.currentTarget)}
                aria-label={`Add to ${longDay.format(day)}`}
                className="absolute right-1 top-1 hidden size-6 place-items-center rounded-md text-ink-3 opacity-0 hover:bg-ink/5 hover:text-ink focus-visible:opacity-100 group-hover:opacity-100 md:grid"
              >
                <Plus className="size-3.5" aria-hidden />
              </button>
            </div>
          )
        })}
      </div>

      {/* All-day row */}
      <div className="grid border-b border-line" style={cols}>
        <div className="px-1.5 py-1.5 text-right text-[11px] leading-tight text-ink-3">All day</div>
        {days.map((day) => {
          const list = eventsOn(events, day).filter((e) => e.allDay)
          return (
            <div key={dateKey(day)} className="flex min-w-0 flex-col gap-0.5 border-l border-line-soft p-1">
              {list.slice(0, allDayMax).map((e) => (
                <EventChip key={e.id} event={e} onOpen={onOpenEvent} />
              ))}
              {list.length > allDayMax && (
                <button type="button" onClick={() => onSelectDay(day)} className="self-start rounded px-1 text-[11.5px] font-medium text-ink-2 hover:bg-ink/5">
                  {list.length - allDayMax} more
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* Hours */}
      <div ref={scroller} className="relative max-h-[min(68vh,720px)] min-h-[360px] overflow-y-auto">
        <div className="grid" style={{ ...cols, height: 24 * HOUR }}>
          <div className="relative" aria-hidden>
            {HOURS.map((h) => (
              <span key={h} className="tnum absolute right-1.5 -translate-y-1/2 text-[11px] text-ink-3" style={{ top: h * HOUR }}>
                {h === 0 ? '' : fmtClock(h * 60)}
              </span>
            ))}
          </div>
          {days.map((day) => {
            const key = dateKey(day)
            const placed = layoutDay(eventsOn(events, day), day)
            const isToday = key === todayKey
            return (
              <div
                key={key}
                className="relative cursor-pointer border-l border-line-soft"
                style={{ backgroundImage: `repeating-linear-gradient(to bottom, var(--color-line-soft) 0 1px, transparent 1px ${HOUR}px)` }}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect()
                  const mins = Math.max(0, Math.min(1410, Math.floor((e.clientY - rect.top) / SCALE / 30) * 30))
                  const at = new Date(day)
                  at.setHours(0, mins, 0, 0)
                  onSlot(at, { x: e.clientX, y: e.clientY })
                }}
              >
                {placed.map(({ event, top, height, column, columns }) => {
                  const short = height * SCALE < 34
                  return (
                    <button
                      key={event.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onOpenEvent(event, e.currentTarget)
                      }}
                      aria-label={`${event.title}, ${whenText(event)}${event.flag ? `, ${event.flag === 'failed' ? 'bot failed' : event.flag}` : ''}`}
                      className={cn(
                        'absolute overflow-hidden rounded-[5px] border-l-[3px] px-1.5 text-left leading-tight text-ink hover:z-10 hover:brightness-[0.97] focus-visible:z-10',
                        short ? 'flex items-center gap-1 py-0' : 'py-1',
                        event.flag === 'done' && 'text-ink-3',
                      )}
                      style={{
                        top: top * SCALE + 1,
                        height: Math.max(18, height * SCALE - 2),
                        left: `calc(${(column / columns) * 100}% + 2px)`,
                        width: `calc(${100 / columns}% - 4px)`,
                        borderLeftColor: event.color,
                        background: tint(event.color, 18),
                      }}
                    >
                      <span className="flex min-w-0 items-center gap-1">
                        <FlagIcon flag={event.flag} />
                        <span className="truncate text-[12px] font-medium">{event.title}</span>
                      </span>
                      {!short && (
                        <span className="tnum block truncate text-[11px] text-ink-2">
                          {fmtClock(minutesOf(event.start))}–{fmtClock(minutesOf(event.end))}
                        </span>
                      )}
                    </button>
                  )
                })}
                {isToday && (
                  <div className="pointer-events-none absolute inset-x-0 z-20 flex items-center" style={{ top: minutesOf(now) * SCALE - 1 }} title={`Now ${fmtClock(minutesOf(now))}`} aria-hidden>
                    <span className="-ml-1 size-2.5 rounded-full bg-dawn" />
                    <span className="h-0.5 flex-1 bg-dawn" />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
