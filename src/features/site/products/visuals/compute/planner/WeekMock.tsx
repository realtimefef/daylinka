import type { BlockCategory } from '@/store/daily'
import { BLOCK_COLORS } from '../catalog'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../../../blocks'
import { Mock, MockSegmented, tint } from '../kit'
import { h } from './timeline'

const FROM = h(7)
const TO = h(21)
const HEIGHT = 210

type B = [start: number, end: number, category: BlockCategory, title: string]

const days: { name: string; date: number; blocks: B[] }[] = [
  { name: 'Mon', date: 26, blocks: [[h(7, 30), h(8, 15), 'health', 'Run'], [h(9, 30), h(10), 'meeting', 'Standup'], [h(10), h(12), 'focus', 'Saved cards'], [h(13), h(14), 'focus', 'Reviews'], [h(14, 15), h(15, 45), 'focus', 'Tests'], [h(16), h(16, 30), 'meeting', 'Client']] },
  { name: 'Tue', date: 27, blocks: [[h(8), h(10), 'focus', 'Checkout'], [h(11), h(12), 'meeting', 'Interview'], [h(13), h(13, 45), 'break', 'Lunch'], [h(18), h(19), 'personal', 'Call home']] },
  { name: 'Wed', date: 28, blocks: [[h(7, 30), h(8, 15), 'health', 'Run'], [h(9), h(11, 30), 'focus', 'Deep work'], [h(14), h(15), 'meeting', 'Critique'], [h(19), h(20, 30), 'study', 'Course']] },
  { name: 'Thu', date: 29, blocks: [[h(9, 30), h(10), 'meeting', 'Standup'], [h(10), h(12), 'focus', 'Release prep'], [h(15), h(16, 30), 'meeting', 'Kickoff']] },
  { name: 'Fri', date: 30, blocks: [[h(7, 30), h(8, 15), 'health', 'Run'], [h(10), h(12), 'focus', 'Invoices'], [h(16), h(17), 'meeting', 'All-hands']] },
  { name: 'Sat', date: 31, blocks: [[h(9), h(10, 30), 'health', 'Long run'], [h(12), h(14), 'personal', 'Market']] },
  { name: 'Sun', date: 1, blocks: [[h(10), h(11), 'personal', 'Plan week'], [h(19), h(20), 'study', 'Reading']] },
]

const y = (m: number) => ((m - FROM) / (TO - FROM)) * HEIGHT

function total(blocks: B[]) {
  const mins = blocks.reduce((acc, [s, e]) => acc + (e - s), 0)
  const hh = Math.floor(mins / 60)
  const mm = mins % 60
  return mm ? `${hh}h ${mm}m` : `${hh}h`
}

/** The week view: seven days of blocks side by side, totals underneath. */
export function WeekMock() {
  return (
    <AppFrame path="/app/daily?view=week">
      <Mock className="p-3.5 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="tnum text-[13px] font-semibold text-ink">Oct 26 – Nov 1</p>
          <MockSegmented items={['Day', 'Week']} active={1} />
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1.5">
          {days.map((d, i) => (
            <div key={d.name} className={cn('min-w-0 rounded-[var(--radius-control)] border p-1', i === 0 ? 'border-night/40 bg-night-soft/30' : 'border-line')}>
              <p className="text-center text-[10px] text-ink-3">{d.name}</p>
              <p className={cn('tnum mx-auto grid size-6 place-items-center rounded-full text-[12px] font-semibold', i === 0 ? 'bg-night-fill text-white' : 'text-ink')}>{d.date}</p>
              <div className="relative mt-1.5" style={{ height: HEIGHT }}>
                {d.blocks.map(([s, e, c, title]) => (
                  <span
                    key={title + s}
                    className="absolute inset-x-0 overflow-hidden rounded-[4px] border-l-2 px-0.5 text-[8.5px] font-medium leading-tight text-ink"
                    style={{ top: y(s), height: Math.max(6, y(e) - y(s) - 1), background: tint(BLOCK_COLORS[c], 22), borderLeftColor: BLOCK_COLORS[c] }}
                  >
                    {y(e) - y(s) > 14 && <span className="hidden truncate sm:block">{title}</span>}
                  </span>
                ))}
              </div>
              <p className="tnum mt-1 truncate text-center text-[9.5px] text-ink-3">{total(d.blocks)}</p>
            </div>
          ))}
        </div>
      </Mock>
    </AppFrame>
  )
}
