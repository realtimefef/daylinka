import { CalendarPlus, ChevronLeft, ChevronRight, Download, Video } from 'lucide-react'
import { sourcesFor } from '@/features/calendar/sources'
import { AppFrame } from '../../../../blocks'
import { AppScene, FakeButton, MockHeader, MockSegmented, Swatch } from '../kit'
import { TimeGrid, type AllDay, type GridDay, type GridEvent } from './grid'

const h = (hours: number, mins = 0) => hours * 60 + mins

export const WEEK: GridDay[] = [
  { name: 'Mon', date: 26 },
  { name: 'Tue', date: 27 },
  { name: 'Wed', date: 28 },
  { name: 'Thu', date: 29 },
  { name: 'Fri', date: 30 },
  { name: 'Sat', date: 31, wide: true },
  { name: 'Sun', date: 1, wide: true },
]

const events: GridEvent[] = [
  { day: 0, start: h(9, 30), end: h(10), title: 'Team standup', src: 'sessions' },
  { day: 0, start: h(10, 30), end: h(12, 30), title: 'Deep work: checkout', src: 'blocks' },
  { day: 0, start: h(16), end: h(17), title: 'Client review: Fernhill', src: 'sessions' },
  { day: 1, start: h(11), end: h(12), title: 'Frontend interview', src: 'sessions' },
  { day: 1, start: h(14), end: h(15, 30), title: 'Q4 hiring plan', src: 'blocks' },
  { day: 2, start: h(8, 30), end: h(10), title: 'Harbor & Pine proposal', src: 'blocks' },
  { day: 2, start: h(13), end: h(14), title: 'Design critique', src: 'sessions' },
  { day: 3, start: h(9, 30), end: h(10), title: 'Team standup', src: 'sessions' },
  { day: 3, start: h(14, 30), end: h(16), title: 'Fernhill phase 2 kickoff', src: 'sessions' },
  { day: 4, start: h(10), end: h(12), title: 'Focus: invoices', src: 'blocks' },
  { day: 4, start: h(16), end: h(17), title: 'All-hands', src: 'sessions' },
  { day: 5, start: h(10), end: h(11, 30), title: 'Long run', src: 'blocks' },
]

const allDay: AllDay[] = [
  { day: 0, title: 'Licences renew', src: 'bills' },
  { day: 1, title: 'KAI-101 Saved cards', src: 'team' },
  { day: 2, title: 'Send proposal', src: 'tasks' },
  { day: 3, title: 'KAI-102 Order events', src: 'team' },
  { day: 4, title: 'INV-1044 due', src: 'invoices' },
]

/** price-watcher every four hours, 50 minutes a run, every day. */
const botRuns = Array.from({ length: 7 }, (_, day) => [h(8), h(12), h(16)].map((start) => ({ day, start, end: start + 50 }))).flat()

/** The week view in business mode: every source on one grid, filters above it. */
export function WeekMock() {
  const sources = sourcesFor('business')
  return (
    <AppFrame path="/app/calendar">
      <AppScene active="/app/calendar" className="p-3.5 sm:p-5">
        <MockHeader
          title="Calendar"
          sub="Sessions, team tasks, invoices, bills and bot runs next to your planned blocks."
          right={
            <>
              <span className="hidden md:inline-flex">
                <FakeButton icon={CalendarPlus}>Plan a time block</FakeButton>
              </span>
              <FakeButton variant="primary" icon={Video}>
                Schedule a session
              </FakeButton>
            </>
          }
        />
        <div className="mt-3.5 overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface">
          <div className="flex flex-wrap items-center gap-2 border-b border-line-soft px-3 py-2">
            <ChevronLeft className="size-4 text-ink-3" />
            <ChevronRight className="size-4 text-ink-3" />
            <p className="tnum text-[12.5px] font-semibold text-ink">Oct 26 – Nov 1, 2026</p>
            <span className="ml-auto flex items-center gap-1.5">
              <MockSegmented items={['Month', 'Week', 'Day']} active={1} small />
              <span className="hidden sm:inline-flex">
                <FakeButton icon={Download}>Export .ics</FakeButton>
              </span>
            </span>
          </div>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 border-b border-line-soft px-3 py-2 text-[10.5px] text-ink-2">
            {sources.map((s) => (
              <li key={s.key} className="flex items-center gap-1.5">
                <Swatch color={s.color} small />
                {s.label}
              </li>
            ))}
          </ul>
          <TimeGrid days={WEEK} from={h(8)} to={h(18)} events={events} allDay={allDay} botRuns={botRuns} today={0} now={{ day: 0, mins: h(14, 48) }} rowPx={24} />
        </div>
      </AppScene>
    </AppFrame>
  )
}
