import { useMemo } from 'react'
import { BarChart, LineChart, SERIES } from '@/components/charts/Charts'
import { cn } from '@/lib/utils'
import { Card, Mock } from '../kit'
import { last30Labels, series } from './data'

const moods = ['Rough', 'Low', 'Okay', 'Good', 'Great']

/** The health tab: today's log, then 30 days of sleep and steps. */
export function HealthMock() {
  const labels = useMemo(() => last30Labels(), [])
  const sleep = useMemo(() => series(30, 7.1, 1.1, 7), [])
  const steps = useMemo(() => series(30, 7600, 3200, 11, 0).map((v) => Math.max(1800, v)), [])
  return (
    <Mock className="flex flex-col gap-3">
      <Card className="p-4">
        <p className="text-[12.5px] font-semibold text-ink">Today</p>
        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ['Water', '1,750 ml'],
            ['Sleep', '7.4 h'],
            ['Steps', '6,210'],
            ['Weight', '68.2 kg'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-[var(--radius-control)] border border-line px-2.5 py-1.5">
              <p className="text-[10px] text-ink-3">{k}</p>
              <p className="tnum text-[13px] font-semibold text-ink">{v}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[10.5px] text-ink-3">Mood</p>
        <div className="mt-1 grid grid-cols-5 gap-1">
          {moods.map((m) => (
            <span key={m} className={cn('rounded-[var(--radius-control)] border py-1 text-center text-[11px]', m === 'Good' ? 'border-night bg-night-soft font-medium text-night' : 'border-line text-ink-2')}>
              {m}
            </span>
          ))}
        </div>
      </Card>
      <Card className="p-4">
        <p className="text-[12.5px] font-semibold text-ink">Sleep, last 30 days</p>
        <p className="text-[10.5px] text-ink-3">7.1 h a night on average, target 8 h</p>
        <div className="mt-2">
          <LineChart
            labels={labels}
            series={[
              { name: 'Sleep', values: sleep, color: SERIES[6] },
              { name: 'Target', values: sleep.map(() => 8), color: SERIES[2] },
            ]}
            height={130}
            yMin={4}
            yMax={10}
            formatValue={(n) => `${n.toFixed(0)} h`}
            ariaLabel="Hours of sleep per night over the last 30 days, against an 8 hour target"
          />
        </div>
      </Card>
      <Card className="p-4">
        <p className="text-[12.5px] font-semibold text-ink">Steps, last 30 days</p>
        <div className="mt-2">
          <BarChart
            data={steps.map((v, i) => ({ label: labels[i] ?? '', value: v }))}
            height={110}
            color={SERIES[0]}
            formatValue={(n) => (n >= 1000 ? `${Math.round(n / 1000)}k` : String(Math.round(n)))}
            ariaLabel="Steps per day over the last 30 days"
          />
        </div>
      </Card>
    </Mock>
  )
}
