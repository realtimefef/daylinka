import { useId, useMemo } from 'react'
import { BarChart, CalendarHeatmap, SERIES } from '@/components/charts/Charts'
import { Panel, PanelHeader, Select } from '@/components/ui'
import { habitStreak, startOfWeek, type Habit } from '@/store/tracker'
import { addDays, dateKey, fmtDate, fmtNumber, parseDateKey } from '@/lib/utils'
import { lastDays } from '../lib'

const WEEKS = 16

function countsByDay(habits: Habit[]) {
  const out: Record<string, number> = {}
  for (const h of habits) for (const k of h.log) out[k] = (out[k] ?? 0) + 1
  return out
}

/** 16-week calendar for one habit or all of them, with the numbers that matter beside it. */
export function HabitInsights({ habits, selected, onSelect }: { habits: Habit[]; selected: Habit | null; onSelect: (id: string | null) => void }) {
  const id = useId()
  const scope = selected ? [selected] : habits
  const values = useMemo(() => countsByDay(scope), [scope])
  const days30 = lastDays(30)
  const done30 = days30.filter((k) => (values[k] ?? 0) > 0).length

  const weekly = useMemo(() => {
    const thisWeek = startOfWeek()
    return Array.from({ length: 12 }, (_, i) => {
      const start = addDays(thisWeek, (i - 11) * 7)
      const keys = new Set(Array.from({ length: 7 }, (_, d) => dateKey(addDays(start, d))))
      const count = scope.reduce((n, h) => n + h.log.filter((k) => keys.has(k)).length, 0)
      return { label: fmtDate(start, { month: 'short', day: 'numeric' }), detail: `Week of ${fmtDate(start, { month: 'short', day: 'numeric' })}`, value: count }
    })
  }, [scope])
  const weeklyTarget = scope.reduce((n, h) => n + h.targetPerWeek, 0)

  const stats = selected
    ? (() => {
        const { current, best } = habitStreak(selected)
        const expected = Math.round((selected.targetPerWeek / 7) * 30)
        return [
          { label: 'Done in the last 30 days', value: `${done30} ${done30 === 1 ? 'day' : 'days'}`, sub: `Target is about ${expected}` },
          { label: 'Current streak', value: `${current} ${current === 1 ? 'day' : 'days'}`, sub: `Best is ${best}` },
          { label: 'Check-ins in total', value: fmtNumber(selected.log.length), sub: `Since ${fmtDate(selected.createdAt, { month: 'short', year: 'numeric' })}` },
        ]
      })()
    : (() => {
        const total = days30.reduce((n, k) => n + (values[k] ?? 0), 0)
        const perfect = days30.filter((k) => habits.length > 0 && (values[k] ?? 0) >= habits.length).length
        const firstKey = Object.keys(values).sort()[0]
        return [
          { label: 'Check-ins in the last 30 days', value: fmtNumber(total), sub: `${fmtNumber(total / 30, 1)} a day on average` },
          { label: 'Days with every habit done', value: `${perfect} ${perfect === 1 ? 'day' : 'days'}`, sub: 'In the last 30 days' },
          {
            label: 'Habits tracked',
            value: fmtNumber(habits.length),
            sub: firstKey ? `Logging since ${fmtDate(parseDateKey(firstKey), { month: 'short', year: 'numeric' })}` : 'Nothing logged yet',
          },
        ]
      })()

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <Panel>
        <PanelHeader
          title={selected ? selected.name : 'All habits'}
          description={`The last ${WEEKS} weeks. Darker days had more check-ins.`}
          actions={
            <>
              <label htmlFor={id} className="sr-only">
                Show habit
              </label>
              <Select id={id} value={selected?.id ?? 'all'} onChange={(e) => onSelect(e.target.value === 'all' ? null : e.target.value)} className="w-[12rem] [&_select]:h-8 [&_select]:text-[13px]">
                <option value="all">All habits</option>
                {habits.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </Select>
            </>
          }
        />
        <div className="p-5">
          <CalendarHeatmap
            values={values}
            weeks={WEEKS}
            max={selected ? 1 : Math.max(1, habits.length)}
            ariaLabel={`Check-ins over the last ${WEEKS} weeks for ${selected ? selected.name : 'all habits'}`}
            formatValue={(n) => (selected ? (n ? 'Done' : 'Not done') : `${n} of ${habits.length} habits done`)}
          />
        </div>
        <dl className="grid grid-cols-1 divide-y divide-line-soft border-t border-line-soft sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {stats.map((s) => (
            <div key={s.label} className="px-5 py-3.5">
              <dt className="text-[12.5px] text-ink-3">{s.label}</dt>
              <dd className="tnum mt-0.5 text-[18px] font-semibold text-ink">{s.value}</dd>
              <dd className="text-[12px] text-ink-3">{s.sub}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel>
        <PanelHeader title="Check-ins per week" description={`Weekly target ${selected ? 'for this habit' : 'across all habits'} is ${weeklyTarget}.`} />
        <div className="px-5 pb-4 pt-4">
          <BarChart
            ariaLabel={`Check-ins per week over the last 12 weeks for ${selected ? selected.name : 'all habits'}`}
            data={weekly}
            height={220}
            color={selected ? SERIES[selected.color % SERIES.length] : SERIES[0]}
            formatValue={(n) => `${Math.round(n)}`}
          />
        </div>
      </Panel>
    </div>
  )
}
