import { CalendarPlus, Video } from 'lucide-react'
import { Card, Floating, Mock } from '../kit'
import { TimeGrid, type GridEvent } from './grid'
import { WEEK } from './WeekMock'

const h = (hours: number, mins = 0) => hours * 60 + mins

const events: GridEvent[] = [
  { day: 0, start: h(12, 30), end: h(13, 30), title: 'Lunch and a walk', src: 'blocks' },
  { day: 0, start: h(16), end: h(17), title: 'Client review', src: 'sessions' },
  { day: 1, start: h(14), end: h(15, 30), title: 'Q4 hiring plan', src: 'blocks' },
  { day: 2, start: h(13), end: h(14), title: 'Design critique', src: 'sessions' },
  { day: 4, start: h(12), end: h(13), title: 'Team lunch', src: 'sessions' },
  { day: 4, start: h(16), end: h(17), title: 'All-hands', src: 'sessions' },
]

/** Clicking an empty slot: the slot outlined, and a choice of what to add there. */
export function PlanMock() {
  return (
    <Mock className="relative">
      <Card className="overflow-hidden">
        <TimeGrid days={WEEK.slice(0, 5)} from={h(12)} to={h(18)} events={events} slot={{ day: 3, start: h(14, 30), end: h(15, 30) }} rowPx={34} />
      </Card>
      <Floating className="absolute left-[38%] top-[47%] w-[min(250px,60%)] p-3 sm:left-[46%]">
        <p className="text-[11px] text-ink-3">Add at this time</p>
        <p className="heading tnum mt-0.5 text-[13.5px] text-ink">Thu, Oct 29, 14:30</p>
        <div className="mt-2 flex flex-col">
          {[
            { icon: CalendarPlus, label: 'Plan a time block', hint: 'Daily planner', on: true },
            { icon: Video, label: 'Schedule a session', hint: 'Meet', on: false },
          ].map((m) => (
            <span key={m.label} className={m.on ? 'flex items-center gap-2 rounded-md bg-ink/5 px-2 py-1.5' : 'flex items-center gap-2 px-2 py-1.5'}>
              <m.icon className="size-3.5 shrink-0 text-ink-2" />
              <span className="min-w-0 flex-1 truncate text-[12px] text-ink">{m.label}</span>
              <span className="hidden text-[10.5px] text-ink-3 sm:inline">{m.hint}</span>
            </span>
          ))}
        </div>
      </Floating>
    </Mock>
  )
}
