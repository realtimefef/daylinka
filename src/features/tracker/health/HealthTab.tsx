import { useMemo, useState } from 'react'
import { BarChart, LineChart, SERIES } from '@/components/charts/Charts'
import { Metric, Panel, PanelHeader } from '@/components/ui'
import { DAILY_TARGETS, MOOD_LABELS, useTracker, type Mood } from '@/store/tracker'
import { dateKey, fmtDate, fmtNumber, parseDateKey, sum } from '@/lib/utils'
import { lastDays } from '../lib'
import { HealthLogPanel } from './HealthLogPanel'

const short = (key: string) => fmtDate(parseDateKey(key), { month: 'short', day: 'numeric' })

function average(values: number[]) {
  return values.length ? sum(values) / values.length : 0
}

export function HealthTab() {
  const health = useTracker((s) => s.health)
  const [date, setDate] = useState(() => dateKey())
  const days = lastDays(30)

  const data = useMemo(() => {
    const logs = days.map((k) => health[k])
    const sleep = days.filter((k) => health[k]?.sleepHours !== undefined).map((k) => ({ key: k, value: health[k]!.sleepHours! }))
    const weight = days.filter((k) => health[k]?.weightKg !== undefined).map((k) => ({ key: k, value: health[k]!.weightKg! }))
    const steps = days.map((k) => health[k]?.steps)
    const moods = logs.map((l) => l?.mood).filter((m): m is Mood => m !== undefined)
    const moodCounts = moods.reduce<Record<number, number>>((acc, m) => ({ ...acc, [m]: (acc[m] ?? 0) + 1 }), {})
    const commonMood = (Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null) as `${Mood}` | null
    return { sleep, weight, steps, moods, commonMood }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [health, days[29]])

  const sleepAvg = average(data.sleep.map((s) => s.value))
  const loggedSteps = data.steps.filter((s): s is number => s !== undefined)
  const stepsAvg = average(loggedSteps)
  const stepGoalDays = loggedSteps.filter((s) => s >= DAILY_TARGETS.steps).length
  const firstWeight = data.weight[0]?.value
  const lastWeight = data.weight[data.weight.length - 1]?.value
  const change = firstWeight !== undefined && lastWeight !== undefined ? lastWeight - firstWeight : null

  return (
    <div className="flex flex-col gap-6">
      <HealthLogPanel date={date} onDateChange={setDate} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel>
          <PanelHeader
            title="Sleep"
            description={data.sleep.length ? `${fmtNumber(sleepAvg, 1)} hours a night on average over the last 30 days` : 'No sleep logged in the last 30 days'}
          />
          <div className="px-5 pb-4 pt-4">
            <LineChart
              ariaLabel="Hours of sleep per night over the last 30 days"
              labels={data.sleep.map((s) => short(s.key))}
              series={[{ name: 'Sleep', values: data.sleep.map((s) => s.value), color: SERIES[6] }]}
              yMax={12}
              height={200}
              formatValue={(n) => `${fmtNumber(n, 1)} h`}
            />
          </div>
        </Panel>
        <Panel>
          <PanelHeader
            title="Steps"
            description={
              loggedSteps.length
                ? `${fmtNumber(stepsAvg)} a day on average. ${stepGoalDays} of ${loggedSteps.length} days reached ${fmtNumber(DAILY_TARGETS.steps)}.`
                : 'No steps logged in the last 30 days'
            }
          />
          <div className="px-5 pb-4 pt-4">
            <BarChart
              ariaLabel="Steps per day over the last 30 days"
              data={days.map((k, i) => ({
                label: short(k),
                value: data.steps[i] ?? 0,
                detail: data.steps[i] === undefined ? `${short(k)}, not logged` : short(k),
              }))}
              color={SERIES[2]}
              height={200}
              formatValue={(n) => (n >= 1000 ? `${fmtNumber(n / 1000, 1)}k` : fmtNumber(n))}
            />
          </div>
        </Panel>
      </div>

      <Panel className="grid grid-cols-1 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="flex flex-col gap-5 border-b border-line-soft p-5 lg:border-b-0 lg:border-r">
          <h2 className="heading text-[15px] text-ink">Weight and mood</h2>
          <Metric label="Latest weight" value={lastWeight !== undefined ? `${fmtNumber(lastWeight, 1)} kg` : 'Not logged'} />
          <Metric
            label="Change over 30 days"
            value={change === null ? 'Not enough data' : `${change > 0 ? '+' : change < 0 ? '−' : ''}${fmtNumber(Math.abs(change), 1)} kg`}
            sub={data.weight.length ? `From ${data.weight.length} weigh-ins` : undefined}
          />
          <Metric
            label="Most common mood"
            value={data.commonMood ? MOOD_LABELS[Number(data.commonMood) as Mood] : 'Not logged'}
            sub={data.moods.length ? `Logged on ${data.moods.length} of 30 days` : undefined}
          />
        </div>
        <div className="p-5">
          <p className="mb-3 text-[13px] text-ink-3">Weight in kg on the days you weighed in</p>
          {data.weight.length ? (
            <LineChart
              ariaLabel="Weight over the last 30 days"
              labels={data.weight.map((w) => short(w.key))}
              series={[{ name: 'Weight', values: data.weight.map((w) => w.value), color: SERIES[0] }]}
              height={220}
              yMin="auto"
              formatValue={(n) => `${fmtNumber(n, 1)} kg`}
            />
          ) : (
            <p className="py-10 text-center text-[13.5px] text-ink-3">Log your weight in today's log to start a trend.</p>
          )}
        </div>
      </Panel>
    </div>
  )
}
