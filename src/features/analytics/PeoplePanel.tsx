import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { BarChart, LineChart } from '@/components/charts/Charts'
import { Badge, Panel, PanelHeader, Progress } from '@/components/ui'
import { MOOD_LABEL, type Mood } from '@/store/reports'
import type { TeamMember } from '@/store/team'
import { MemberAvatar } from '@/features/reports/MemberAvatar'
import { completedByPerson, dailyRows, openBlockers, totals, workloads, type DayRow, type Scope, type Totals, type Workload } from './metrics'
import { ChartTitle, Stat, dayLabels } from './parts'
import type { Source } from './source'

interface Props {
  src: Source
  scope: Scope
  me: TeamMember
  dates: string[]
  cur: Totals
  chartRows: DayRow[]
  chartNote?: string
}

function MoodTrend({ rows, note }: { rows: DayRow[]; note?: string }) {
  const days = rows.filter((r) => r.moodCount > 0)
  return (
    <div className="min-w-0 px-5 py-4">
      <ChartTitle title="Average mood per report day" note={note ?? '1 is rough, 5 is great'} />
      {days.length < 2 ? (
        <p className="py-10 text-center text-[13.5px] text-ink-3">Mood shows up here once there are reports on two or more days.</p>
      ) : (
        <LineChart
          ariaLabel="Average mood per report day"
          labels={dayLabels(days.map((r) => r.date))}
          series={[{ name: 'Mood', values: days.map((r) => r.moodSum / r.moodCount) }]}
          yMax={5}
          formatValue={(n) => n.toFixed(1)}
          height={200}
        />
      )}
    </div>
  )
}

function LoadState({ w }: { w: Workload }) {
  if (w.load > 1)
    return (
      <Badge tone="critical">
        <AlertTriangle className="size-3.5" aria-hidden />
        Over capacity
      </Badge>
    )
  if (w.load > 0.8)
    return (
      <Badge tone="warn">
        <AlertTriangle className="size-3.5" aria-hidden />
        Nearly full
      </Badge>
    )
  return (
    <Badge tone="good">
      <CheckCircle2 className="size-3.5" aria-hidden />
      Has room
    </Badge>
  )
}

/** Top of the y-scale keeps 100% of capacity on a gridline. */
function loadMax(values: number[]) {
  const max = Math.max(0, ...values)
  return max <= 100 ? 100 : Math.ceil(max / 200) * 200
}

export function PeoplePanel({ src, scope, me, dates, cur, chartRows, chartNote }: Props) {
  const blockers = openBlockers(src, scope, me)

  if (scope === 'me') {
    const w = workloads(src, [me])[0]!
    return (
      <Panel>
        <PanelHeader title="You" description="Your reports, mood and open work." />
        <dl className="grid grid-cols-2 divide-line-soft border-b border-line-soft sm:grid-cols-4 sm:divide-x">
          <Stat label="Reports sent" value={cur.reportRate === null ? 'None due' : `${Math.round(cur.reportRate * 100)}%`} sub={`${cur.reportsSent} of ${cur.reportsExpected} expected`} />
          <Stat label="Average mood" value={cur.avgMood === null ? 'No reports' : MOOD_LABEL[Math.round(cur.avgMood) as Mood]} sub={cur.avgMood === null ? undefined : `${cur.avgMood.toFixed(1)} of 5`} />
          <Stat label="Open blocker" value={blockers.length ? `${blockers[0]!.ageDays} d` : 'None'} sub={blockers.length ? 'Days since you first raised it' : 'Nothing in your way'} />
          <div className="min-w-0 px-5 py-4">
            <dt className="text-[13px] text-ink-3">Open work</dt>
            <dd className="mt-1 text-[24px] font-semibold leading-none text-ink stretch-wide">{Math.round(w.hours)}h</dd>
            <dd className="mt-2">
              <Progress value={w.load * 100} tone={w.load > 1 ? 'critical' : 'night'} label="Open work as a share of weekly capacity" />
            </dd>
            <dd className="tnum mt-1.5 text-[12.5px] text-ink-3">
              {Math.round(w.load * 100)}% of {me.capacityHours}h a week
            </dd>
          </div>
        </dl>
        <MoodTrend rows={chartRows} note={chartNote} />
      </Panel>
    )
  }

  const people = src.members
  const loads = workloads(src, people)
  const done = new Map(completedByPerson(src, dates).map((d) => [d.memberId, d.count]))
  const blockedIds = new Set(blockers.map((b) => b.report.memberId))
  const loadData = loads.map((w) => ({
    label: w.member.name.split(' ')[0]!,
    value: Math.round(w.load * 100),
    detail: `${w.member.name}: ${Math.round(w.hours)}h of ${w.member.capacityHours}h`,
  }))

  return (
    <Panel>
      <PanelHeader title="People" description="Reports, mood, blockers and workload across the team." />
      <dl className="grid grid-cols-3 divide-x divide-line-soft border-b border-line-soft">
        <Stat label="Report submission rate" value={cur.reportRate === null ? 'None due' : `${Math.round(cur.reportRate * 100)}%`} sub={`${cur.reportsSent} of ${cur.reportsExpected} expected`} />
        <Stat label="Average mood" value={cur.avgMood === null ? 'No reports' : MOOD_LABEL[Math.round(cur.avgMood) as Mood]} sub={cur.avgMood === null ? undefined : `${cur.avgMood.toFixed(1)} of 5`} />
        <Stat label="Blockers raised" value={cur.blockers} sub={`${blockers.length} still open`} />
      </dl>
      <div className="grid grid-cols-1 divide-y divide-line-soft border-b border-line-soft lg:grid-cols-2 lg:divide-x lg:divide-y-0">
        <MoodTrend rows={chartRows} note={chartNote} />
        <div className="min-w-0 px-5 py-4">
          <ChartTitle title="Open work vs weekly capacity" note="Estimated hours of open tasks; 100% is a full week" />
          <BarChart ariaLabel="Open work per person as a share of weekly capacity" data={loadData} yMax={loadMax(loadData.map((d) => d.value))} formatValue={(n) => `${Math.round(n)}%`} height={224} />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <caption className="sr-only">Per-person delivery, reports and workload</caption>
          <thead className="text-[12.5px] text-ink-3">
            <tr className="border-b border-line-soft">
              <th scope="col" className="px-5 py-2.5 font-medium">
                Person
              </th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">
                Tasks done
              </th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">
                Reports
              </th>
              <th scope="col" className="px-3 py-2.5 font-medium">
                Open work
              </th>
              <th scope="col" className="px-5 py-2.5 font-medium">
                State
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {loads.map((w) => {
              const rows = dailyRows(src, dates, 'me', w.member)
              const t = totals(rows)
              return (
                <tr key={w.member.id}>
                  <td className="px-5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <MemberAvatar member={w.member} size={26} />
                      <span className="truncate font-medium text-ink">{w.member.id === me.id ? `${w.member.name} (you)` : w.member.name}</span>
                      {blockedIds.has(w.member.id) && (
                        <span className="inline-flex items-center gap-1 text-[12px] text-warn-text">
                          <AlertTriangle className="size-3.5" aria-hidden />
                          Blocked
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="tnum px-3 py-2.5 text-right text-ink">{done.get(w.member.id) ?? 0}</td>
                  <td className="tnum px-3 py-2.5 text-right text-ink-2">
                    {t.reportsSent} of {t.reportsExpected}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-3">
                      <Progress value={w.load * 100} className="w-24" tone={w.load > 1 ? 'critical' : 'night'} label={`${w.member.name} open work`} />
                      <span className="tnum text-[13px] text-ink-2">
                        {Math.round(w.hours)}h of {w.member.capacityHours}h
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-2.5">
                    <LoadState w={w} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="border-t border-line-soft px-5 py-2.5 text-[12px] text-ink-3">Today counts toward report rates once reports are due. People who aren’t expected to report show 0 of 0.</p>
    </Panel>
  )
}
