import { CalendarPlus, Video } from 'lucide-react'
import { Button, Panel, PanelHeader } from '@/components/ui'
import { cn, dateKey, fmtClock } from '@/lib/utils'
import { minutesOf } from '../dates'
import { eventsOn, type CalEvent } from '../events'
import { SOURCE_BY_KEY } from '../sources'
import { FlagBadge } from './EventDetails'

const title = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' })

interface Props {
  day: Date
  events: CalEvent[]
  now: Date
  onOpenEvent: (event: CalEvent, el: HTMLElement) => void
  onPlan: () => void
  onSchedule: () => void
}

/** Everything on the selected day, all-day items first. */
export function AgendaList({ day, events, now, onOpenEvent, onPlan, onSchedule }: Props) {
  const list = eventsOn(events, day)
  const isToday = dateKey(day) === dateKey(now)
  return (
    <Panel>
      <PanelHeader title={isToday ? 'Today' : title.format(day)} description={isToday ? title.format(day) : `${list.length || 'No'} item${list.length === 1 ? '' : 's'}`} />
      {list.length === 0 ? (
        <div className="flex flex-col gap-3 px-5 py-5">
          <p className="text-[13.5px] text-ink-3">Nothing planned {isToday ? 'today' : 'on this day'}.</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" icon={<CalendarPlus className="size-3.5" aria-hidden />} onClick={onPlan}>
              Plan a time block
            </Button>
            <Button size="sm" variant="secondary" icon={<Video className="size-3.5" aria-hidden />} onClick={onSchedule}>
              Schedule a session
            </Button>
          </div>
        </div>
      ) : (
        <ol className="divide-y divide-line-soft xl:max-h-[30rem] xl:overflow-y-auto">
          {list.map((e) => {
            const live = !e.allDay && e.start <= now && e.end > now
            const past = !e.allDay && e.end <= now
            return (
              <li key={e.id}>
                <button type="button" onClick={(ev) => onOpenEvent(e, ev.currentTarget)} className="grid w-full grid-cols-[3.25rem_minmax(0,1fr)] gap-3 px-5 py-2.5 text-left hover:bg-ink/[0.03]">
                  <span className={cn('tnum pt-px text-[12.5px]', live ? 'font-semibold text-dawn-text' : 'text-ink-3')}>{e.allDay ? 'All day' : fmtClock(minutesOf(e.start))}</span>
                  <span className="min-w-0">
                    <span className="flex items-start gap-2">
                      <span className="mt-1.5 size-2 shrink-0 rounded-sm" style={{ background: e.color }} aria-hidden />
                      <span className={cn('min-w-0 text-[13.5px]', e.flag === 'done' || past ? 'text-ink-3' : 'text-ink')}>{e.title}</span>
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-2 pl-4 text-[12px] text-ink-3">
                      {live ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-dawn-text">
                          <span className="size-1.5 rounded-full bg-dawn" aria-hidden />
                          Now, until {fmtClock(minutesOf(e.end))}
                        </span>
                      ) : (
                        <span>
                          {SOURCE_BY_KEY[e.source].label}
                          {!e.allDay && `, until ${fmtClock(minutesOf(e.end))}`}
                        </span>
                      )}
                      {e.flag && <FlagBadge flag={e.flag} />}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
    </Panel>
  )
}
