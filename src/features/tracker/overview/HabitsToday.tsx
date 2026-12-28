import { Check, Repeat } from 'lucide-react'
import { SERIES } from '@/components/charts/Charts'
import { Button, EmptyState, Panel, PanelHeader } from '@/components/ui'
import { habitStreak, useTracker } from '@/store/tracker'
import { cn, dateKey, fmtClock } from '@/lib/utils'

/** Today's check-ins, ordered by the time of day each habit usually happens. */
export function HabitsToday({ onOpen }: { onOpen: () => void }) {
  const habits = useTracker((s) => s.habits)
  const toggleHabit = useTracker((s) => s.toggleHabit)
  const today = dateKey()
  const active = habits.filter((h) => !h.archived).sort((a, b) => (a.time ?? 1441) - (b.time ?? 1441))
  const done = active.filter((h) => h.log.includes(today)).length

  return (
    <Panel>
      <PanelHeader
        title="Habits today"
        description={active.length ? (done === active.length ? 'All done for today' : `${done} of ${active.length} done`) : undefined}
        actions={
          <Button variant="ghost" size="sm" onClick={onOpen}>
            See all habits
          </Button>
        }
      />
      {active.length === 0 ? (
        <EmptyState
          icon={<Repeat className="size-5" />}
          title="No habits to check off"
          description="Add a habit on the Habits tab and it shows up here each day."
          action={
            <Button size="sm" variant="secondary" onClick={onOpen}>
              Go to habits
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-line-soft">
          {active.map((h) => {
            const isDone = h.log.includes(today)
            const { current } = habitStreak(h)
            return (
              <li key={h.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isDone}
                  onClick={() => toggleHabit(h.id, today)}
                  className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-paper"
                >
                  <span className={cn('grid size-5 shrink-0 place-items-center rounded-md border-2', isDone ? 'border-night bg-night-fill text-white' : 'border-line')}>
                    {isDone && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
                  </span>
                  <span className="size-2 shrink-0 rounded-full" style={{ background: SERIES[h.color % SERIES.length] }} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className={cn('block truncate text-[14px]', isDone ? 'text-ink-3 line-through' : 'text-ink')}>{h.name}</span>
                    {h.time !== undefined && <span className="tnum block text-[12px] text-ink-3">Usually at {fmtClock(h.time)}</span>}
                  </span>
                  <span className="tnum shrink-0 text-[12.5px] text-ink-3">{current ? `${current}-day streak` : 'No streak yet'}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </Panel>
  )
}
