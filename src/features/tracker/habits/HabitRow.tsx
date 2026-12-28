import { Archive, Check, CircleCheck, Ellipsis, Pencil } from 'lucide-react'
import { SERIES } from '@/components/charts/Charts'
import { Progress } from '@/components/ui'
import { MenuItem, Popover } from '@/components/ui/Popover'
import { habitStreak, habitWeekCount, useTracker, type Habit } from '@/store/tracker'
import { cn, fmtClock, fmtDate, fmtMinutes, parseDateKey } from '@/lib/utils'

export function habitSchedule(h: Habit) {
  const target = h.targetPerWeek >= 7 ? 'Every day' : `${h.targetPerWeek} ${h.targetPerWeek === 1 ? 'day' : 'days'} a week`
  if (h.time === undefined) return target
  return `${target}, around ${fmtClock(h.time)}${h.durationMins ? ` for ${fmtMinutes(h.durationMins)}` : ''}`
}

/** Fixed column widths so the header and every row line up on wide screens. */
export const HABIT_COLS = {
  days: 'xl:w-[13.75rem]',
  streak: 'xl:w-[7rem]',
  week: 'xl:w-[8.5rem]',
}

export function HabitRow({
  habit,
  days,
  today,
  selected,
  onSelect,
  onEdit,
  onArchive,
}: {
  habit: Habit
  days: string[]
  today: string
  selected: boolean
  onSelect: () => void
  onEdit: () => void
  onArchive: () => void
}) {
  const toggleHabit = useTracker((s) => s.toggleHabit)
  const done = new Set(habit.log)
  const { current, best } = habitStreak(habit)
  const week = habitWeekCount(habit)
  const met = week >= habit.targetPerWeek

  return (
    <li className={cn('relative px-5 py-3', selected && 'bg-night-soft/50')}>
      {selected && <span className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-night-fill" aria-hidden />}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 xl:gap-x-5">
        <button type="button" aria-pressed={selected} onClick={onSelect} className="order-1 flex min-w-0 flex-1 items-center gap-3 rounded-md text-left">
          <span className="size-2.5 shrink-0 rounded-full" style={{ background: SERIES[habit.color % SERIES.length] }} aria-hidden />
          <span className="min-w-0">
            <span className="block truncate text-[14.5px] font-medium text-ink">{habit.name}</span>
            <span className="block truncate text-[12.5px] text-ink-3">{habitSchedule(habit)}</span>
          </span>
        </button>

        <div className="order-2 xl:order-6">
          <Popover
            trigger={({ toggle, open }) => (
              <button
                type="button"
                onClick={toggle}
                aria-expanded={open}
                aria-label={`More actions for ${habit.name}`}
                title="More actions"
                className="grid size-8 place-items-center rounded-md text-ink-3 hover:bg-ink/5 hover:text-ink"
              >
                <Ellipsis className="size-4" />
              </button>
            )}
          >
            {(close) => (
              <>
                <MenuItem icon={<Pencil className="size-4" />} onClick={() => (close(), onEdit())}>
                  Edit habit
                </MenuItem>
                <MenuItem icon={<Archive className="size-4" />} onClick={() => (close(), onArchive())}>
                  Archive habit
                </MenuItem>
              </>
            )}
          </Popover>
        </div>

        <span className="order-3 h-0 basis-full xl:hidden" aria-hidden />

        <div className={cn('order-4 flex gap-1 xl:order-2', HABIT_COLS.days)}>
          {days.map((key) => {
            const isDone = done.has(key)
            const d = parseDateKey(key)
            const label = `${habit.name} on ${fmtDate(d, { weekday: 'long', month: 'short', day: 'numeric' })}`
            return (
              <div key={key} className="flex flex-col items-center gap-0.5">
                <span className={cn('text-[10.5px] xl:hidden', key === today ? 'font-semibold text-ink' : 'text-ink-3')} aria-hidden>
                  {fmtDate(d, { weekday: 'narrow' })}
                </span>
                <button
                  type="button"
                  aria-pressed={isDone}
                  aria-label={label}
                  title={`${label}: ${isDone ? 'done' : 'not done'}`}
                  onClick={() => toggleHabit(habit.id, key)}
                  className={cn(
                    'grid size-7 place-items-center rounded-md border transition-colors',
                    isDone ? 'border-night bg-night-fill text-white' : 'border-line bg-surface text-transparent hover:border-ink-3/50',
                  )}
                >
                  <Check className="size-4" strokeWidth={3} aria-hidden />
                </button>
              </div>
            )
          })}
        </div>

        <div className={cn('order-5 min-w-[6.5rem] xl:order-3', HABIT_COLS.streak)}>
          <p className="tnum text-[13.5px] text-ink">{current ? `${current}-day streak` : 'No streak'}</p>
          <p className="tnum text-[12px] text-ink-3">Best {best} {best === 1 ? 'day' : 'days'}</p>
        </div>

        <div className={cn('order-6 min-w-[8rem] flex-1 xl:order-4 xl:flex-none', HABIT_COLS.week)}>
          <p className="tnum mb-1 flex items-center gap-1 text-[12.5px] text-ink-2">
            {met && <CircleCheck className="size-3.5 text-good-text" aria-hidden />}
            {met ? `Target met, ${week} of ${habit.targetPerWeek}` : `${week} of ${habit.targetPerWeek} this week`}
          </p>
          <Progress value={(week / Math.max(1, habit.targetPerWeek)) * 100} tone={met ? 'good' : 'night'} label={`${habit.name}: ${week} of ${habit.targetPerWeek} this week`} />
        </div>
      </div>
    </li>
  )
}
