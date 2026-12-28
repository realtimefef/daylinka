import { Plus } from 'lucide-react'
import { cn, dateKey } from '@/lib/utils'
import { WEEKDAY_SHORT } from '../dates'
import { eventsOn, type CalEvent } from '../events'
import { EventChip } from './EventChip'

interface Props {
  days: Date[]
  month: number
  events: CalEvent[]
  selectedKey: string
  todayKey: string
  onSelectDay: (day: Date) => void
  onOpenEvent: (event: CalEvent, el: HTMLElement) => void
  onAdd: (day: Date, el: HTMLElement, point?: { x: number; y: number }) => void
}

const longDay = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
const MAX_CHIPS = 3

/** Six-week month grid. Cells show up to three events and a count of the rest. */
export function MonthView({ days, month, events, selectedKey, todayKey, onSelectDay, onOpenEvent, onAdd }: Props) {
  return (
    <div className="flex flex-col">
      <div className="grid grid-cols-7 border-b border-line" aria-hidden>
        {WEEKDAY_SHORT.map((d) => (
          <div key={d} className="px-2 py-2 text-[12px] font-medium text-ink-3">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day, i) => {
          const key = dateKey(day)
          const list = eventsOn(events, day)
          const outside = day.getMonth() !== month
          const isToday = key === todayKey
          const selected = key === selectedKey
          const more = list.length - MAX_CHIPS
          return (
            <div
              key={key}
              onClick={(e) => {
                onSelectDay(day)
                // On phones a tap shows the day in the agenda; adding goes through the agenda buttons
                if (!window.matchMedia('(max-width: 639px)').matches) onAdd(day, e.currentTarget, { x: e.clientX, y: e.clientY })
              }}
              className={cn(
                'group relative flex min-h-[76px] cursor-pointer flex-col gap-1 border-b border-line-soft p-1 sm:min-h-[118px] sm:p-1.5',
                i % 7 !== 6 && 'border-r',
                outside && 'bg-paper/60',
                selected && 'outline outline-2 -outline-offset-2 outline-night/60',
              )}
            >
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onSelectDay(day)
                  }}
                  aria-label={`${longDay.format(day)}${isToday ? ', today' : ''}, ${list.length ? `${list.length} event${list.length === 1 ? '' : 's'}` : 'no events'}`}
                  aria-pressed={selected}
                  aria-current={isToday ? 'date' : undefined}
                  className={cn(
                    'tnum grid size-7 place-items-center rounded-full text-[12.5px]',
                    isToday ? 'bg-dawn font-semibold text-ink-fixed' : outside ? 'text-ink-3 hover:bg-ink/5' : 'text-ink hover:bg-ink/5',
                  )}
                >
                  {day.getDate()}
                </button>
                <button
                  type="button"
                  aria-label={`Add to ${longDay.format(day)}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    onSelectDay(day)
                    onAdd(day, e.currentTarget)
                  }}
                  className="hidden size-6 place-items-center rounded-md text-ink-3 opacity-0 hover:bg-ink/5 hover:text-ink focus-visible:opacity-100 group-hover:opacity-100 sm:grid"
                >
                  <Plus className="size-3.5" aria-hidden />
                </button>
              </div>
              <div className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                {list.slice(0, MAX_CHIPS).map((e) => (
                  <EventChip key={e.id} event={e} onOpen={onOpenEvent} showTime />
                ))}
                {more > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onSelectDay(day)
                    }}
                    className="self-start rounded px-1.5 py-0.5 text-[12px] font-medium text-ink-2 hover:bg-ink/5"
                    aria-label={`${more} more on ${longDay.format(day)}, show in the agenda`}
                  >
                    {more} more
                  </button>
                )}
              </div>
              {list.length > 0 && (
                <div className="flex flex-wrap gap-0.5 px-1 sm:hidden" aria-hidden>
                  {list.slice(0, 4).map((e) => (
                    <span key={e.id} className="size-1.5 rounded-full" style={{ background: e.color }} />
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
