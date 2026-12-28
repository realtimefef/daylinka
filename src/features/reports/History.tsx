import { useMemo } from 'react'
import { CalendarHeatmap } from '@/components/charts/Charts'
import { Button, Panel, PanelHeader, Progress } from '@/components/ui'
import { fmtDate, parseDateKey } from '@/lib/utils'
import { MOOD_LABEL, expectedReporterIds, useReports, type Mood } from '@/store/reports'
import { useMe, useTeam } from '@/store/team'
import { joinNames } from './download'
import { MemberAvatar } from './MemberAvatar'
import { personStats, submissionsByDay } from './stats'

/** Streaks, submission rates and a calendar of reports over time. */
export function History({ onOpenSettings }: { onOpenSettings: () => void }) {
  const me = useMe()
  const members = useTeam((s) => s.members)
  const reports = useReports((s) => s.reports)
  const settings = useReports((s) => s.settings)
  const expectedKey = expectedReporterIds(members.map((m) => m.id), settings).join()
  const expectedSet = useMemo(() => new Set(expectedKey ? expectedKey.split(',') : []), [expectedKey])
  const rows = useMemo(
    () =>
      members
        .filter((m) => expectedSet.has(m.id))
        .map((m) => ({ member: m, stats: personStats(m.id, reports, settings) }))
        .sort((a, b) => b.stats.rate - a.stats.rate || b.stats.streak - a.stats.streak || a.member.name.localeCompare(b.member.name)),
    [members, reports, settings, expectedSet],
  )
  const values = useMemo(() => submissionsByDay(reports, expectedSet), [reports, expectedSet])
  const sent = rows.reduce((a, r) => a + r.stats.sent, 0)
  const expected = rows.reduce((a, r) => a + r.stats.expected, 0)
  const teamRate = expected ? sent / expected : 0
  const best = rows.slice().sort((a, b) => b.stats.streak - a.stats.streak)[0]
  const excluded = members.filter((m) => settings.excluded.includes(m.id))

  return (
    <div className="flex flex-col gap-6">
      <Panel className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-w-0 px-5 py-5">
          <h2 className="heading text-[15px] text-ink">Reports sent per day</h2>
          <p className="mb-4 mt-0.5 text-[13px] text-ink-3">Last 12 weeks. Darker days had more of the team reporting.</p>
          <CalendarHeatmap
            values={values}
            weeks={12}
            max={Math.max(1, expectedSet.size)}
            ariaLabel="Calendar of daily reports sent per day over the last 12 weeks"
            formatValue={(n) => `${n} of ${expectedSet.size} sent`}
          />
        </div>
        <dl className="grid grid-cols-2 gap-px border-t border-line-soft bg-line-soft lg:grid-cols-1 lg:border-l lg:border-t-0">
          <div className="bg-surface px-5 py-4">
            <dt className="text-[13px] text-ink-3">Team submission rate</dt>
            <dd className="mt-1 text-[24px] font-semibold leading-none text-ink stretch-wide">{Math.round(teamRate * 100)}%</dd>
            <dd className="tnum mt-1.5 text-[12.5px] text-ink-3">
              {sent} of {expected} expected, last 30 days
            </dd>
          </div>
          <div className="bg-surface px-5 py-4">
            <dt className="text-[13px] text-ink-3">Longest current streak</dt>
            <dd className="mt-1 text-[24px] font-semibold leading-none text-ink stretch-wide">
              {best ? `${best.stats.streak} ${best.stats.streak === 1 ? 'day' : 'days'}` : 'None'}
            </dd>
            <dd className="mt-1.5 text-[12.5px] text-ink-3">{best ? (best.member.id === me.id ? 'You' : best.member.name) : 'No reports yet'}</dd>
          </div>
        </dl>
      </Panel>

      <Panel>
        <PanelHeader title="By person" description="Streaks count report days in a row. Rates cover the last 30 days." />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-[12.5px] text-ink-3">
              <tr className="border-b border-line-soft">
                <th scope="col" className="px-5 py-2.5 font-medium">
                  Person
                </th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">
                  Streak
                </th>
                <th scope="col" className="px-3 py-2.5 font-medium">
                  Submission rate
                </th>
                <th scope="col" className="px-3 py-2.5 font-medium">
                  Average mood
                </th>
                <th scope="col" className="px-5 py-2.5 font-medium">
                  Last report
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {rows.map(({ member, stats }) => (
                <tr key={member.id}>
                  <td className="px-5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <MemberAvatar member={member} size={28} />
                      <span className="truncate font-medium text-ink">{member.id === me.id ? `${member.name} (you)` : member.name}</span>
                    </div>
                  </td>
                  <td className="tnum px-3 py-2.5 text-right text-ink">{stats.streak}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-3">
                      <Progress value={stats.rate * 100} className="w-24" label={`${member.name} submission rate`} />
                      <span className="tnum w-10 text-ink">{Math.round(stats.rate * 100)}%</span>
                      <span className="tnum text-[12.5px] text-ink-3">
                        {stats.sent} of {stats.expected}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-ink-2">{stats.avgMood ? MOOD_LABEL[Math.round(stats.avgMood) as Mood] : 'No reports'}</td>
                  <td className="tnum px-5 py-2.5 text-ink-2">
                    {stats.lastReport ? fmtDate(parseDateKey(stats.lastReport.date), { weekday: 'short', month: 'short', day: 'numeric' }) : 'Never'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {excluded.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft px-5 py-3 text-[13px] text-ink-3">
            <p>Not expected to report: {joinNames(excluded.map((m) => m.name))}.</p>
            <Button size="sm" variant="ghost" onClick={onOpenSettings}>
              Change who reports
            </Button>
          </div>
        )}
      </Panel>
    </div>
  )
}
