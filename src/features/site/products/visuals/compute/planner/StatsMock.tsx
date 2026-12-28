import { BarChart } from '@/components/charts/Charts'
import type { BlockCategory } from '@/store/daily'
import { BLOCK_COLORS, BLOCK_LABELS } from '../catalog'
import { Card, Meter, Mock, Tick } from '../kit'

const planned: [BlockCategory, number][] = [
  ['focus', 4.5],
  ['meeting', 1],
  ['study', 0],
  ['personal', 0.5],
  ['health', 0.75],
  ['break', 0.75],
]

const priorities = [
  { text: 'Ship the saved cards form', done: true },
  { text: 'Tests for every checkout error state', done: false },
  { text: 'Reply to Dana about the hiring plan', done: false },
]

/** Three priorities for the day, and the day's numbers. */
export function StatsMock() {
  return (
    <Mock className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <Card className="p-4">
        <p className="text-[12.5px] font-semibold text-ink">Top priorities</p>
        <p className="text-[10.5px] text-ink-3">1 of 3 done</p>
        <ul className="mt-3 flex flex-col gap-2.5">
          {priorities.map((p, i) => (
            <li key={p.text} className="flex items-start gap-2.5 text-[12px] leading-snug">
              <span className="tnum w-3 shrink-0 text-ink-3">{i + 1}</span>
              <Tick on={p.done} className="mt-px" />
              <span className={p.done ? 'text-ink-3 line-through decoration-ink-3/40' : 'text-ink'}>{p.text}</span>
            </li>
          ))}
        </ul>
      </Card>
      <Card className="overflow-hidden">
        <div className="px-4 pt-4">
          <p className="text-[12.5px] font-semibold text-ink">Day at a glance</p>
          <p className="text-[10.5px] text-ink-3">7h 30m planned in 6 blocks</p>
        </div>
        <dl className="mt-3 grid grid-cols-2 divide-x divide-line-soft border-y border-line-soft">
          <div className="px-4 py-2.5">
            <dt className="text-[10.5px] text-ink-3">Focus time</dt>
            <dd className="tnum text-[18px] font-semibold text-ink">1h 15m</dd>
            <dd className="tnum text-[10px] text-ink-3">3 full rounds</dd>
          </div>
          <div className="px-4 py-2.5">
            <dt className="text-[10.5px] text-ink-3">Blocks done</dt>
            <dd className="tnum text-[18px] font-semibold text-ink">67%</dd>
            <dd className="tnum text-[10px] text-ink-3">4 of 6</dd>
          </div>
        </dl>
        <div className="px-4 pb-3 pt-3">
          <Meter value={67} />
          <p className="mb-1 mt-3 text-[10.5px] text-ink-3">Planned hours by category</p>
          <BarChart
            data={planned.map(([c, v]) => ({ label: BLOCK_LABELS[c], value: v, color: BLOCK_COLORS[c] }))}
            height={120}
            formatValue={(n) => `${Math.round(n * 10) / 10}h`}
            ariaLabel="Planned hours by category"
          />
        </div>
      </Card>
    </Mock>
  )
}
