import { BarChart, LineChart } from '@/components/charts/Charts'
import { Panel, PanelHeader } from '@/components/ui'
import { dateKey, fmtMinutes, fmtNumber } from '@/lib/utils'
import { BLOCK_LABELS } from '@/store/daily'
import type { TeamMember } from '@/store/team'
import { hoursByCategory, meetingSourceFor, type DayRow, type Scope, type Totals } from './metrics'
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

const hours = (n: number) => `${fmtNumber(n, n < 10 ? 1 : 0)}h`

export function TimePanel({ src, scope, me, dates, cur, prev, previousLabel, chartRows, chartNote }: Props) {
  const source = meetingSourceFor(src, dates, scope, me)
  const categories = hoursByCategory(src, dates)
  const meetingNote = {
    meet: scope === 'team' ? 'Meet sessions across the team' : 'Meet sessions you were part of',
    planner: 'Meeting blocks in your planner (no Meet sessions in this range)',
    both: 'Meet sessions you joined, plus planner meeting blocks on other days',
  }[source]
  const share = cur.meetingMinutes + cur.focusMinutes ? cur.meetingMinutes / (cur.meetingMinutes + cur.focusMinutes) : null
  const dateSet = new Set(dates)
  const held = src.sessions.filter((s) => dateSet.has(dateKey(new Date(s.start))) && new Date(s.start).getTime() <= Date.now()).length

  return (
    <Panel>
      <PanelHeader title="Time" description="Focus time and time blocks come from your daily planner. Meetings come from Meet." />
      <dl className="grid grid-cols-2 divide-line-soft border-b border-line-soft sm:grid-cols-4 sm:divide-x">
        <Stat label="Focus time" value={fmtMinutes(cur.focusMinutes)} sub={delta(cur.focusMinutes, prev.focusMinutes, previousLabel)} />
        <Stat label="Meetings" value={fmtMinutes(cur.meetingMinutes)} sub={meetingNote} />
        <Stat label="Planned in time blocks" value={fmtMinutes(cur.blockMinutes)} sub="Every category, up to today" />
        {scope === 'me' ? (
          <Stat label="Meetings vs focus" value={share === null ? 'None' : `${Math.round(share * 100)}%`} sub="Your meeting time as a share of meetings plus focus" />
        ) : (
          <Stat label="Meet sessions held" value={held} sub="Started in this range" />
        )}
      </dl>
      <div className="grid grid-cols-1 divide-y divide-line-soft lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:divide-x lg:divide-y-0">
        <div className="min-w-0 px-5 py-4">
          <ChartTitle title="Focus and meeting hours per day" note={chartNote} />
          <LineChart
            ariaLabel="Focus hours and meeting hours per day"
            labels={dayLabels(chartRows.map((r) => r.date))}
            series={[
              { name: 'Focus', values: chartRows.map((r) => r.focusMinutes / 60) },
              { name: 'Meetings', values: chartRows.map((r) => r.meetingMinutes / 60) },
            ]}
            formatValue={hours}
            height={220}
          />
        </div>
        <div className="min-w-0 px-5 py-4">
          <ChartTitle title="Time blocks by category" note="Planned hours in this range" />
          <BarChart
            ariaLabel="Planned hours in time blocks by category"
            data={categories.map((c) => ({ label: BLOCK_LABELS[c.category], value: c.hours, detail: `${BLOCK_LABELS[c.category]} blocks` }))}
            formatValue={hours}
            height={248}
          />
        </div>
      </div>
    </Panel>
  )
}
