import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Panel, PanelHeader } from '@/components/ui'
import { BarChart, SERIES } from '@/components/charts/Charts'
import type { TeamMember } from '@/store/team'
import { firstName } from '../lib/members'
import { fmtHours, type Workload } from '../lib/workload'

/** Planned hours per person this week. One measure, one color; over-capacity bars switch to the critical state color and are listed with an icon and label. */
export function WorkloadPanel({ members, loads, onOpen }: { members: TeamMember[]; loads: Map<string, Workload>; onOpen: (id: string) => void }) {
  const rows = members
    .map((m) => ({ member: m, load: loads.get(m.id)! }))
    .filter((r) => r.load)
    .sort((a, b) => b.load.hours - a.load.hours)
  const over = rows.filter((r) => r.load.over)
  const planned = rows.reduce((a, r) => a + r.load.hours, 0)
  const capacity = rows.reduce((a, r) => a + r.member.capacityHours, 0)

  return (
    <Panel className="flex flex-col">
      <PanelHeader
        title="Workload this week"
        description={
          <span className="tnum">
            {fmtHours(planned)} planned of {capacity} h capacity. Counts open tasks due by Sunday or undated, outside the backlog.
          </span>
        }
      />
      <div className="px-5 pt-4">
        <BarChart
          ariaLabel="Estimated hours of open work per person this week"
          height={190}
          formatValue={(n) => `${Math.round(n * 10) / 10} h`}
          color={SERIES[0]}
          data={rows.map((r) => ({
            label: firstName(r.member.name),
            value: r.load.hours,
            color: r.load.over ? 'var(--color-critical)' : undefined,
            detail: `${r.member.name}: ${fmtHours(r.load.hours)} of ${r.member.capacityHours} h${r.load.over ? ', over capacity' : ''}`,
          }))}
        />
      </div>
      <div className="mt-auto border-t border-line-soft px-5 py-3">
        {over.length === 0 ? (
          <p className="flex items-center gap-1.5 text-[13px] text-good-text">
            <CheckCircle2 className="size-4" aria-hidden />
            Everyone is within capacity this week.
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px]">
            <span className="flex items-center gap-1.5 font-medium text-critical-text">
              <AlertTriangle className="size-4" aria-hidden />
              Over capacity
            </span>
            {over.map((r) => (
              <button key={r.member.id} type="button" onClick={() => onOpen(r.member.id)} className="tnum rounded text-ink-2 underline decoration-line underline-offset-4 hover:text-ink">
                {r.member.name}, {fmtHours(r.load.hours)} of {r.member.capacityHours} h
              </button>
            ))}
          </div>
        )}
      </div>
    </Panel>
  )
}
