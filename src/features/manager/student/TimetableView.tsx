import { useState } from 'react'
import { CalendarRange, MapPin, Plus } from 'lucide-react'
import { Badge, Button, EmptyState, Panel, PanelHeader } from '@/components/ui'
import { useNow } from '@/lib/hooks'
import { useManager, type Course, type CourseMeeting } from '@/store/manager'
import { addDays, cn, fmtDate, fmtMinutes, minutesOfDay } from '@/lib/utils'
import { WEEKDAYS, WEEKDAYS_SHORT, fmtMinutesOfDay, seriesColor, startOfDay, tint } from '../lib'
import { CourseDialog } from './CourseDialog'

const PX_PER_MIN = 0.9
const GUTTER = 64

interface Slot extends CourseMeeting {
  key: string
  course: Course
}

export function TimetableView() {
  const courses = useManager((s) => s.courses)
  const now = useNow(30_000)
  const [dialog, setDialog] = useState<{ course?: Course } | null>(null)

  const slots: Slot[] = courses.flatMap((course) => course.meetings.map((m, i) => ({ ...m, course, key: `${course.id}-${i}` })))
  const today = now.getDay()
  const nowMins = minutesOfDay(now)

  if (courses.length === 0) {
    return (
      <>
        <EmptyState
          className="rounded-[var(--radius-panel)] border border-line bg-surface"
          icon={<CalendarRange className="size-5" />}
          title="Your week is empty"
          description="Add a course with its class times and your timetable fills in here."
          action={
            <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => setDialog({})}>
              Add course
            </Button>
          }
        />
        <CourseDialog open={!!dialog} onClose={() => setDialog(null)} course={dialog?.course} />
      </>
    )
  }

  const days = [1, 2, 3, 4, 5, ...(slots.some((s) => s.day === 6) ? [6] : []), ...(slots.some((s) => s.day === 0) ? [0] : [])]
  const monday = addDays(startOfDay(now), -((today + 6) % 7))
  const dateFor = (day: number) => addDays(monday, (day + 6) % 7)
  const startHour = Math.floor(Math.min(8 * 60, ...slots.map((s) => s.start)) / 60)
  const endHour = Math.ceil(Math.max(18 * 60, ...slots.map((s) => s.end)) / 60)
  const hours = Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i)
  const top = (mins: number) => (mins - startHour * 60) * PX_PER_MIN
  const height = (endHour - startHour) * 60 * PX_PER_MIN
  const showNow = days.includes(today) && nowMins >= startHour * 60 && nowMins <= endHour * 60
  const weeklyMinutes = slots.reduce((acc, s) => acc + (s.end - s.start), 0)
  const cols = `${GUTTER}px repeat(${days.length}, minmax(112px, 1fr))`

  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
      <Panel>
        <PanelHeader
          title={`Week of ${fmtDate(monday, { month: 'long', day: 'numeric' })}`}
          description={`${slots.length} classes, ${fmtMinutes(weeklyMinutes)} in class this week`}
          actions={
            <Button variant="secondary" size="sm" icon={<Plus className="size-4" aria-hidden />} onClick={() => setDialog({})}>
              Add course
            </Button>
          }
        />
        <div className="overflow-x-auto" role="region" aria-label="Weekly timetable" tabIndex={0}>
          <div style={{ minWidth: GUTTER + days.length * 112 }}>
            <div className="grid border-b border-line-soft" style={{ gridTemplateColumns: cols }}>
              <div />
              {days.map((d) => {
                const isToday = d === today
                return (
                  <div key={d} className={cn('flex items-baseline justify-center gap-1.5 border-l border-line-soft px-2 py-2.5', isToday && 'bg-night-soft')}>
                    <span className={cn('text-[12.5px]', isToday ? 'font-medium text-night' : 'text-ink-3')}>{WEEKDAYS_SHORT[d]}</span>
                    <span className={cn('tnum text-[15px] font-semibold', isToday ? 'text-night' : 'text-ink')}>{dateFor(d).getDate()}</span>
                    {isToday && <span className="sr-only">(today)</span>}
                  </div>
                )
              })}
            </div>

            <div className="py-3">
              <div className="relative grid" style={{ gridTemplateColumns: cols, height }}>
                <div className="relative" aria-hidden>
                  {hours.map((h) => (
                    <span key={h} className="tnum absolute right-3 -translate-y-1/2 text-[11px] text-ink-3" style={{ top: top(h * 60) }}>
                      {fmtMinutesOfDay(h * 60)}
                    </span>
                  ))}
                  {showNow && (
                    <span className="tnum absolute right-2 z-20 -translate-y-1/2 rounded bg-dawn px-1 text-[11px] font-semibold text-ink-fixed" style={{ top: top(nowMins) }}>
                      {fmtMinutesOfDay(Math.floor(nowMins))}
                    </span>
                  )}
                </div>

                {days.map((d) => {
                  const isToday = d === today
                  const daySlots = slots.filter((s) => s.day === d).sort((a, b) => a.start - b.start)
                  return (
                    <div key={d} className={cn('relative border-l border-line-soft', isToday && 'bg-night-soft/40')}>
                      {hours.map((h) => (
                        <div key={h} className="absolute inset-x-0 border-t border-line-soft" style={{ top: top(h * 60) }} aria-hidden />
                      ))}
                      <ul aria-label={`${WEEKDAYS[d]} classes`}>
                        {daySlots.map((s) => {
                          const color = seriesColor(s.course.color)
                          const h = (s.end - s.start) * PX_PER_MIN
                          const live = isToday && nowMins >= s.start && nowMins < s.end
                          return (
                            <li key={s.key}>
                              <button
                                type="button"
                                onClick={() => setDialog({ course: s.course })}
                                aria-label={`${s.course.code} ${s.course.name}, ${WEEKDAYS[d]} ${fmtMinutesOfDay(s.start)} to ${fmtMinutesOfDay(s.end)}${s.room ? `, ${s.room}` : ''}${live ? ', happening now' : ''}. Edit course`}
                                className={cn(
                                  'absolute inset-x-1 z-10 overflow-hidden rounded-md border-l-[3px] px-2 py-1 text-left text-[12px] leading-tight transition-[filter] hover:brightness-95',
                                  live && 'ring-2 ring-dawn',
                                )}
                                style={{ top: top(s.start) + 1, height: Math.max(20, h - 2), background: tint(color, 0.14), borderLeftColor: color }}
                              >
                                <span className="block truncate font-semibold text-ink">{s.course.code}</span>
                                {h >= 40 && (
                                  <span className="tnum block truncate text-ink-2">
                                    {fmtMinutesOfDay(s.start)} to {fmtMinutesOfDay(s.end)}
                                  </span>
                                )}
                                {h >= 58 && s.room && <span className="block truncate text-ink-3">{s.room}</span>}
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                      {isToday && showNow && (
                        <div className="pointer-events-none absolute inset-x-0 z-20 h-0.5 bg-dawn" style={{ top: top(nowMins) }} aria-hidden>
                          <span className="absolute -left-1 -top-[3px] size-2 rounded-full bg-dawn" />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </Panel>

      <div className="flex flex-col gap-5">
        <TodayClasses slots={slots} now={now} />
        <Panel>
          <PanelHeader title="Courses" description="Colors match the timetable." />
          <ul className="divide-y divide-line-soft">
            {courses.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => setDialog({ course: c })} className="flex w-full items-center gap-3 px-5 py-2.5 text-left hover:bg-paper/60">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: seriesColor(c.color) }} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium text-ink">{c.code}</span>
                    <span className="block truncate text-[12px] text-ink-3">{c.name}</span>
                  </span>
                  <span className="tnum text-[12px] text-ink-3">{fmtMinutes(c.meetings.reduce((acc, m) => acc + m.end - m.start, 0))}/wk</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <CourseDialog open={!!dialog} onClose={() => setDialog(null)} course={dialog?.course} />
    </div>
  )
}

function TodayClasses({ slots, now }: { slots: Slot[]; now: Date }) {
  const today = now.getDay()
  const nowMins = minutesOfDay(now)
  const todays = slots.filter((s) => s.day === today).sort((a, b) => a.start - b.start)

  let nextDay: { day: number; slots: Slot[] } | null = null
  if (todays.every((s) => s.end <= nowMins)) {
    for (let i = 1; i <= 7; i++) {
      const day = (today + i) % 7
      const list = slots.filter((s) => s.day === day).sort((a, b) => a.start - b.start)
      if (list.length) {
        nextDay = { day, slots: list }
        break
      }
    }
  }

  return (
    <Panel>
      <PanelHeader title="Today" description={fmtDate(now, { weekday: 'long', month: 'long', day: 'numeric' })} />
      {todays.length === 0 ? (
        <p className="px-5 py-4 text-[13.5px] text-ink-3">No classes today.</p>
      ) : (
        <ol className="divide-y divide-line-soft">
          {todays.map((s) => {
            const live = nowMins >= s.start && nowMins < s.end
            const past = s.end <= nowMins
            const startsIn = Math.round(s.start - nowMins)
            return (
              <li key={s.key} className={cn('flex gap-3 px-5 py-3', live && 'bg-dawn-soft/60', past && 'opacity-60')}>
                <span className="mt-1 size-2.5 shrink-0 rounded-full" style={{ background: seriesColor(s.course.color) }} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-[13.5px] font-medium text-ink">
                    {s.course.code}
                    {live && (
                      <Badge tone="dawn">
                        <span className="size-1.5 rounded-full bg-dawn" aria-hidden />
                        Now
                      </Badge>
                    )}
                  </p>
                  <p className="tnum text-[12.5px] text-ink-2">
                    {fmtMinutesOfDay(s.start)} to {fmtMinutesOfDay(s.end)}
                  </p>
                  {s.room && (
                    <p className="flex items-center gap-1 text-[12.5px] text-ink-3">
                      <MapPin className="size-3.5" aria-hidden />
                      {s.room}
                    </p>
                  )}
                </div>
                <span className="tnum shrink-0 text-[12px] text-ink-3">
                  {past ? 'Done' : live ? `${fmtMinutes(s.end - nowMins)} left` : startsIn <= 120 ? `In ${fmtMinutes(startsIn)}` : ''}
                </span>
              </li>
            )
          })}
        </ol>
      )}
      {nextDay && (
        <div className="border-t border-line-soft px-5 py-3 text-[13px] text-ink-2">
          Next class: <span className="font-medium text-ink">{nextDay.slots[0]!.course.code}</span> on {WEEKDAYS[nextDay.day]} at{' '}
          <span className="tnum">{fmtMinutesOfDay(nextDay.slots[0]!.start)}</span>
        </div>
      )}
    </Panel>
  )
}
