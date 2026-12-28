import { useMemo } from 'react'
import { Check, Flame } from 'lucide-react'
import { CalendarHeatmap, SERIES } from '@/components/charts/Charts'
import { addDays, cn } from '@/lib/utils'
import { Card, Meter, Mock } from '../kit'
import { habitHistory } from './data'

const habits = [
  { name: 'Meditate', color: SERIES[6], target: 7, week: [1, 1, 1, 1, 1, 1, 1], streak: 13 },
  { name: 'Morning run', color: SERIES[2], target: 4, week: [1, 0, 1, 0, 0, 1, 1], streak: 2 },
  { name: 'Read 20 pages', color: SERIES[0], target: 6, week: [1, 1, 0, 1, 1, 1, 0], streak: 3 },
  { name: 'Spanish practice', color: SERIES[1], target: 5, week: [0, 1, 1, 1, 1, 1, 0], streak: 5 },
]

/** Habit rows with the last seven days of check-ins, and one habit's history as a heatmap. */
export function HabitsMock() {
  const history = useMemo(() => habitHistory(16 * 7, [0.62, 0.86, 0.86, 0.84, 0.86, 0.8, 0.7], 41, 13), [])
  /** Initials of the last seven days, ending today */
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(new Date(), i - 6).toLocaleDateString(undefined, { weekday: 'narrow' })), [])
  return (
    <Mock className="flex flex-col gap-3">
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-line-soft px-4 py-2.5">
          <p className="text-[12.5px] font-semibold text-ink">Your habits</p>
          <span className="grid grid-cols-7 gap-1 text-center text-[10px] text-ink-3">
            {days.map((d, i) => (
              <span key={i} className="w-5">
                {d}
              </span>
            ))}
          </span>
        </div>
        <ul className="divide-y divide-line-soft">
          {habits.map((h) => {
            const done = h.week.reduce((a, b) => a + b, 0)
            const met = done >= h.target
            return (
              <li key={h.name} className="flex items-center gap-3 px-4 py-2.5">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: h.color }} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[12.5px] font-medium text-ink">
                    <span className="truncate">{h.name}</span>
                    <span className="tnum flex shrink-0 items-center gap-0.5 text-[10.5px] font-normal text-ink-3">
                      <Flame className="size-3" />
                      {h.streak} days
                    </span>
                  </span>
                  <span className="mt-1 flex items-center gap-2">
                    <Meter value={done} max={h.target} color={met ? 'var(--color-good)' : 'var(--color-night)'} className="max-w-[120px]" />
                    <span className="tnum text-[10.5px] text-ink-3">
                      {done} of {h.target} this week
                    </span>
                  </span>
                </span>
                <span className="grid shrink-0 grid-cols-7 gap-1">
                  {h.week.map((v, i) => (
                    <span
                      key={i}
                      className={cn('grid size-5 place-items-center rounded-[5px] border', v ? 'border-transparent text-white' : i === 6 ? 'border-dashed border-dawn' : 'border-line')}
                      style={v ? { background: h.color } : undefined}
                    >
                      {v ? <Check className="size-3" strokeWidth={3} /> : null}
                    </span>
                  ))}
                </span>
              </li>
            )
          })}
        </ul>
      </Card>
      <Card className="p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-[12.5px] font-semibold text-ink">Meditate, last 16 weeks</p>
          <p className="text-[11px] text-ink-3">
            Current streak <span className="tnum font-medium text-ink">13 days</span>, best is <span className="tnum font-medium text-ink">41</span>
          </p>
        </div>
        <div className="mt-3">
          <CalendarHeatmap values={history} weeks={16} max={3} cell={11} ariaLabel="Meditation check-ins over the last 16 weeks" formatValue={(n) => (n ? 'Done' : 'Not done')} />
        </div>
      </Card>
    </Mock>
  )
}
