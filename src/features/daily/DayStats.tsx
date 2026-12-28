import { BarChart } from '@/components/charts/Charts'
import { Panel, PanelHeader, Progress } from '@/components/ui'
import { BLOCK_CATEGORIES, BLOCK_COLORS, BLOCK_LABELS, useDaily, type TimeBlock } from '@/store/daily'
import { fmtMinutes, fmtNumber, sum } from '@/lib/utils'
import { plannedMinutes } from './lib'

/** Planned hours by category, focus minutes and how much of the plan got done. */
export function DayStats({ date, blocks }: { date: string; blocks: TimeBlock[] }) {
  const sessions = useDaily((s) => s.focusSessions)
  const daySessions = sessions.filter((f) => f.date === date)
  const focusMins = sum(daySessions.map((f) => f.minutes))
  const completedRounds = daySessions.filter((f) => f.completed).length
  const planned = plannedMinutes(blocks)
  const done = blocks.filter((b) => b.done).length
  const pct = blocks.length ? Math.round((done / blocks.length) * 100) : 0

  const data = BLOCK_CATEGORIES.map((c) => {
    const mins = sum(blocks.filter((b) => b.category === c).map((b) => b.end - b.start))
    return { label: BLOCK_LABELS[c], value: mins / 60, color: BLOCK_COLORS[c], detail: `${BLOCK_LABELS[c]}, ${fmtMinutes(mins)}` }
  })

  return (
    <Panel>
      <PanelHeader title="Day at a glance" description={blocks.length ? `${fmtMinutes(planned)} planned in ${blocks.length} blocks` : 'Nothing planned for this day'} />
      <dl className="grid grid-cols-2 divide-x divide-line-soft border-b border-line-soft">
        <div className="px-5 py-3.5">
          <dt className="text-[12.5px] text-ink-3">Focus time</dt>
          <dd className="tnum mt-0.5 text-[20px] font-semibold text-ink">{fmtMinutes(focusMins)}</dd>
          <dd className="tnum text-[12px] text-ink-3">
            {completedRounds} full {completedRounds === 1 ? 'round' : 'rounds'}
          </dd>
        </div>
        <div className="px-5 py-3.5">
          <dt className="text-[12.5px] text-ink-3">Blocks done</dt>
          <dd className="tnum mt-0.5 text-[20px] font-semibold text-ink">{pct}%</dd>
          <dd className="tnum text-[12px] text-ink-3">
            {done} of {blocks.length}
          </dd>
        </div>
      </dl>
      <div className="px-5 pb-4 pt-3">
        {blocks.length > 0 && <Progress value={pct} className="mb-4" label="Blocks completed" />}
        <p className="mb-2 text-[12.5px] text-ink-3">Planned hours by category</p>
        <BarChart ariaLabel="Planned hours by category" data={data} height={150} formatValue={(n) => `${fmtNumber(n, 1)}h`} />
      </div>
    </Panel>
  )
}
