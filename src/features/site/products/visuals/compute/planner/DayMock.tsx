import { ChevronLeft, ChevronRight, Pause, Plus } from 'lucide-react'
import { RingProgress } from '@/components/charts/Charts'
import { AppFrame } from '../../../../blocks'
import { AppScene, Card, FakeButton, MockHeader, MockSegmented, Tick } from '../kit'
import { Timeline, h, type MockBlock } from './timeline'

const blocks: MockBlock[] = [
  { start: h(9, 30), end: h(10), title: 'Team standup', category: 'meeting', done: true },
  { start: h(10), end: h(12), title: 'Deep work: saved cards form', category: 'focus', done: true },
  { start: h(12), end: h(12, 45), title: 'Lunch and a walk', category: 'break', done: true },
  { start: h(13), end: h(14), title: 'Review pull requests', category: 'focus', done: true },
  { start: h(14, 15), end: h(15, 45), title: 'Write tests for checkout', category: 'focus' },
  { start: h(16), end: h(16, 30), title: 'Client review: Fernhill', category: 'meeting' },
]

const priorities = [
  { text: 'Ship the saved cards form', done: true },
  { text: 'Tests for every checkout error state', done: false },
  { text: 'Reply to Dana about the hiring plan', done: false },
]

/** The planner's day: the timeline with the current block, priorities and the running timer. */
export function DayMock() {
  return (
    <AppFrame path="/app/daily">
      <AppScene active="/app/daily" className="p-3.5 sm:p-5">
        <MockHeader title="Daily planner" sub="Plan your day in time blocks, protect focus time and close the day with a review." right={<MockSegmented items={['Day', 'Week']} active={0} />} />
        <div className="mt-3 flex items-center gap-2">
          <ChevronLeft className="size-4 text-ink-3" />
          <p className="text-[12.5px] font-semibold text-ink">Monday, October 26</p>
          <ChevronRight className="size-4 text-ink-3" />
          <FakeButton variant="primary" icon={Plus} className="ml-auto">
            Plan a block
          </FakeButton>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_190px]">
          <Card className="px-2 py-3">
            <Timeline from={h(9)} to={h(17)} row={34} blocks={blocks} now={h(14, 48)} />
          </Card>
          <div className="hidden flex-col gap-3 md:flex">
            <Card className="p-3">
              <p className="text-[12px] font-semibold text-ink">Top priorities</p>
              <ul className="mt-2 flex flex-col gap-2">
                {priorities.map((p) => (
                  <li key={p.text} className="flex items-start gap-2 text-[11px] leading-snug">
                    <Tick on={p.done} className="mt-px" />
                    <span className={p.done ? 'text-ink-3 line-through decoration-ink-3/40' : 'text-ink'}>{p.text}</span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="flex flex-col items-center p-3">
              <p className="self-start text-[12px] font-semibold text-ink">Focus timer</p>
              <div className="mt-2">
                <RingProgress value={0.36} size={104} stroke={7} color="var(--color-dawn)">
                  <span className="flex flex-col items-center">
                    <span className="tnum text-[22px] font-semibold leading-none text-ink stretch-cond">16:02</span>
                    <span className="mt-0.5 text-[10px] font-medium text-dawn-text">Focus</span>
                  </span>
                </RingProgress>
              </div>
              <p className="tnum mt-2 text-[10px] text-ink-3">Round 2 of 4 before a long break</p>
              <FakeButton icon={Pause} className="mt-2 w-full">
                Pause
              </FakeButton>
            </Card>
          </div>
        </div>
      </AppScene>
    </AppFrame>
  )
}
