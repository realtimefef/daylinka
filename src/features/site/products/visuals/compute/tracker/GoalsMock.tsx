import { CalendarClock, Clock } from 'lucide-react'
import { RingProgress } from '@/components/charts/Charts'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../../../blocks'
import { Meter, Mock, Tick } from '../kit'

const goals = [
  { title: 'Run a half marathon', area: 'Health', current: 16, target: 21.1, unit: 'km', due: 'In 47 days', soon: false, on: true },
  { title: 'Ship my portfolio site', area: 'Career', current: 65, target: 100, unit: '%', due: 'In 12 days', soon: true },
  { title: 'Emergency fund', area: 'Finance', current: 8350, target: 12000, unit: 'USD', due: 'In 160 days', soon: false },
  { title: 'Read 24 books this year', area: 'Personal', current: 19, target: 24, unit: 'books', due: 'In 66 days', soon: false },
]

const milestones = [
  { title: 'Run 10 km without stopping', done: true },
  { title: 'Register for the Riverside Half', done: true },
  { title: 'Run 15 km', done: true },
  { title: 'Run 18 km', done: false },
  { title: 'Taper week', done: false },
]

const fmt = (n: number, unit: string) => (unit === 'USD' ? `$${n.toLocaleString('en-US')}` : unit === '%' ? `${n}%` : `${n} ${unit}`)

/** Goals with progress rings, one opened to its milestones. */
export function GoalsMock() {
  return (
    <AppFrame path="/app/tracker?tab=goals">
      <Mock className="grid grid-cols-1 gap-3 p-3.5 sm:p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <ul className="flex flex-col gap-2">
          {goals.map((g) => {
            const ratio = g.current / g.target
            return (
              <li key={g.title} className={cn('flex items-center gap-3 rounded-[var(--radius-panel)] border p-3', g.on ? 'border-night bg-night-soft/40' : 'border-line')}>
                <RingProgress value={ratio} size={40} stroke={4.5}>
                  <span className="tnum text-[10px] font-semibold text-ink">{Math.round(ratio * 100)}</span>
                </RingProgress>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-semibold text-ink">{g.title}</span>
                  <span className="tnum block text-[10.5px] text-ink-3">
                    {fmt(g.current, g.unit)} of {fmt(g.target, g.unit)}, {g.area.toLowerCase()}
                  </span>
                </span>
                <span className={cn('hidden shrink-0 items-center gap-1 text-[10.5px] sm:flex', g.soon ? 'font-medium text-warn-text' : 'text-ink-3')}>
                  {g.soon ? <Clock className="size-3" /> : <CalendarClock className="size-3" />}
                  {g.due}
                </span>
              </li>
            )
          })}
        </ul>
        <div className="rounded-[var(--radius-panel)] border border-line p-4">
          <p className="text-[10.5px] text-ink-3">Health</p>
          <p className="heading text-[15px] text-ink">Run a half marathon</p>
          <p className="tnum mt-3 text-[26px] font-semibold leading-none text-ink stretch-wide">
            16<span className="ml-1 text-[12px] font-normal text-ink-3 [font-stretch:100%]">of 21.1 km</span>
          </p>
          <Meter value={16} max={21.1} className="mt-2.5" />
          <p className="mt-1.5 flex items-center gap-1 text-[10.5px] text-ink-3">
            <CalendarClock className="size-3" />
            In 47 days, on December 12
          </p>
          <p className="mt-4 text-[11.5px] font-semibold text-ink">Milestones, 3 of 5</p>
          <ul className="mt-2 flex flex-col gap-1.5">
            {milestones.map((m) => (
              <li key={m.title} className="flex items-center gap-2 text-[11.5px]">
                <Tick on={m.done} />
                <span className={m.done ? 'text-ink-3 line-through decoration-ink-3/40' : 'text-ink'}>{m.title}</span>
              </li>
            ))}
          </ul>
        </div>
      </Mock>
    </AppFrame>
  )
}
