import { LineChart } from '@/components/charts/Charts'
import { Panel, PanelHeader } from '@/components/ui'
import type { TeamMember } from '@/store/team'
import { medianCycleDays, type DayRow, type Scope, type Totals } from './metrics'
import { ChartTitle, Stat, dayLabels, delta } from './parts'
import type { Source } from './source'

interface Props {
  src: Source
  scope: Scope
  me: TeamMember
  dates: string[]
  cur: Totals
  prev: Totals
  previousLabel: string
  chartRows: DayRow[]
  chartNote?: string
}

export function DeliveryPanel({ src, scope, me, dates, cur, prev, previousLabel, chartRows, chartNote }: Props) {
  const cycle = medianCycleDays(src, dates, scope, me)
  return (
    <Panel>
      <PanelHeader title="Delivery" description={scope === 'team' ? 'Team tasks opened and completed.' : 'Team tasks assigned to you.'} />
      <div className="grid grid-cols-1 lg:grid-cols-[230px_minmax(0,1fr)]">
        <dl className="grid grid-cols-3 divide-x divide-line-soft border-b border-line-soft lg:grid-cols-1 lg:divide-x-0 lg:divide-y lg:border-b-0 lg:border-r">
          <Stat label="Completed" value={cur.completed} sub={delta(cur.completed, prev.completed, previousLabel)} />
          <Stat label="Opened" value={cur.opened} sub={delta(cur.opened, prev.opened, previousLabel)} />
          <Stat
            label="Median cycle time"
            value={cycle === null ? 'None' : `${cycle < 10 ? cycle.toFixed(1) : Math.round(cycle)} d`}
            sub={cycle === null ? 'Nothing finished' : 'Created to done'}
          />
        </dl>
        <div className="min-w-0 px-5 py-4">
          <ChartTitle title="Tasks per day" note={chartNote} />
          <LineChart
            ariaLabel="Team tasks completed and opened per day"
            labels={dayLabels(chartRows.map((r) => r.date))}
            series={[
              { name: 'Completed', values: chartRows.map((r) => r.completed) },
              { name: 'Opened', values: chartRows.map((r) => r.opened) },
            ]}
            height={220}
          />
        </div>
      </div>
    </Panel>
  )
}
