import { Flame, Plus } from 'lucide-react'
import { RingProgress, SERIES } from '@/components/charts/Charts'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../../../blocks'
import { AppScene, Card, FakeButton, Meter, MockHeader, MockTabs, Tick } from '../kit'

const habits = [
  { name: 'Meditate', color: SERIES[6], done: true, streak: 13 },
  { name: 'Morning run', color: SERIES[2], done: true, streak: 2 },
  { name: 'Read 20 pages', color: SERIES[0], done: false, streak: 3 },
  { name: 'Spanish practice', color: SERIES[1], done: false, streak: 5 },
]

const health = [
  { label: 'Sleep', value: '7.4 h', of: 'of 8 h', pct: 92 },
  { label: 'Steps', value: '6,210', of: 'of 8,000', pct: 78 },
  { label: 'Water', value: '1,750 ml', of: 'of 2,500 ml', pct: 70 },
]

/** The tracker overview: today's habits, the month's spending, health and the closest goal. */
export function OverviewMock() {
  return (
    <AppFrame path="/app/tracker">
      <AppScene active="/app/tracker" className="p-3.5 sm:p-5">
        <MockHeader title="Tracker" sub="Habits, money, health and goals in one place" right={<FakeButton variant="primary" icon={Plus}>Log transaction</FakeButton>} />
        <MockTabs className="mt-4" items={['Overview', 'Habits', 'Money', 'Health', 'Goals']} active="Overview" />
        <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Card className="p-3.5">
            <p className="text-[12.5px] font-semibold text-ink">Habits today</p>
            <p className="text-[10.5px] text-ink-3">2 of 4 done</p>
            <ul className="mt-2.5 flex flex-col gap-2">
              {habits.map((h) => (
                <li key={h.name} className="flex items-center gap-2.5 text-[12px]">
                  <Tick on={h.done} />
                  <span className="size-2 shrink-0 rounded-full" style={{ background: h.color }} />
                  <span className={cn('min-w-0 flex-1 truncate', h.done ? 'text-ink-3 line-through decoration-ink-3/40' : 'text-ink')}>{h.name}</span>
                  <span className="tnum flex items-center gap-0.5 text-[10.5px] text-ink-3">
                    <Flame className="size-3" />
                    {h.streak}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="p-3.5">
            <p className="text-[12.5px] font-semibold text-ink">Spending in October</p>
            <p className="tnum mt-2 text-[24px] font-semibold leading-none text-ink stretch-wide">
              $2,846<span className="ml-1 text-[12px] font-normal text-ink-3 [font-stretch:100%]">of $3,300</span>
            </p>
            <Meter value={2846} max={3300} className="mt-3" />
            <p className="mt-2 text-[10.5px] text-ink-3">$454 left with 5 days to go</p>
            <div className="mt-3 flex items-end gap-1">
              {[42, 18, 64, 25, 90, 33, 51, 12, 70, 28, 46, 38, 22, 57].map((v, i) => (
                <span key={i} className="flex-1 rounded-t-[2px]" style={{ height: v * 0.36, background: SERIES[0], opacity: i === 13 ? 1 : 0.55 }} />
              ))}
            </div>
          </Card>
          <Card className="p-3.5">
            <p className="text-[12.5px] font-semibold text-ink">Health today</p>
            <ul className="mt-2.5 flex flex-col gap-2.5">
              {health.map((m) => (
                <li key={m.label}>
                  <p className="flex items-baseline justify-between text-[11px]">
                    <span className="text-ink-2">{m.label}</span>
                    <span className="tnum text-ink">
                      <span className="font-semibold">{m.value}</span> <span className="text-ink-3">{m.of}</span>
                    </span>
                  </p>
                  <Meter value={m.pct} className="mt-1" color={SERIES[2]} />
                </li>
              ))}
            </ul>
          </Card>
          <Card className="flex items-center gap-3.5 p-3.5">
            <RingProgress value={0.65} size={72} stroke={7} label="65% of Ship my portfolio site">
              <span className="tnum text-[15px] font-semibold text-ink">65%</span>
            </RingProgress>
            <div className="min-w-0">
              <p className="text-[10.5px] text-ink-3">Closest goal</p>
              <p className="truncate text-[12.5px] font-semibold text-ink">Ship my portfolio site</p>
              <p className="mt-0.5 text-[10.5px] font-medium text-warn-text">12 days left</p>
              <p className="mt-0.5 text-[10.5px] text-ink-3">Next: Build the layout</p>
            </div>
          </Card>
        </div>
      </AppScene>
    </AppFrame>
  )
}
