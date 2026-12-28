import { ChevronLeft, ChevronRight, GraduationCap } from 'lucide-react'
import { sourcesFor, type SourceKey } from '@/features/calendar/sources'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../../../blocks'
import { Mock, MockSegmented, Swatch } from '../kit'
import { Chip } from './grid'

/** October 2026 from Monday Sep 28, six weeks, as the month view lays it out. */
const START = new Date(2026, 8, 28)
const TODAY = '2026-10-26'

const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const items: Record<string, { title: string; src: SourceKey }[]> = {
  '2026-10-05': [{ title: 'CS 201 lab', src: 'classes' }],
  '2026-10-07': [{ title: 'Reading response 3', src: 'coursework' }],
  '2026-10-13': [{ title: 'Problem set 5', src: 'coursework' }],
  '2026-10-15': [{ title: 'Study group', src: 'sessions' }],
  '2026-10-18': [{ title: 'Assignment 4 due', src: 'coursework' }],
  '2026-10-20': [{ title: 'Statistics quiz 3', src: 'coursework' }],
  '2026-10-21': [{ title: 'Poster critique', src: 'coursework' }, { title: 'ART 130', src: 'classes' }],
  '2026-10-23': [{ title: 'Reading response 5', src: 'coursework' }],
  '2026-10-25': [{ title: 'Homework 7', src: 'coursework' }],
  '2026-10-26': [
    { title: 'CHEM 221', src: 'classes' },
    { title: 'Office hours', src: 'tasks' },
    { title: 'Thesis outline', src: 'blocks' },
  ],
  '2026-10-27': [
    { title: 'Map quiz', src: 'coursework' },
    { title: 'Lab report 4', src: 'coursework' },
  ],
  '2026-10-28': [{ title: 'CS 201', src: 'classes' }],
  '2026-10-29': [
    { title: 'Statistics midterm', src: 'coursework' },
    { title: 'Problem set 6', src: 'coursework' },
    { title: 'Study group', src: 'sessions' },
  ],
  '2026-10-30': [{ title: 'Primary source essay', src: 'coursework' }],
  '2026-11-01': [{ title: 'Assignment 5', src: 'coursework' }],
  '2026-11-03': [{ title: 'Chemistry midterm 2', src: 'coursework' }],
  '2026-11-04': [{ title: 'Survey analysis', src: 'coursework' }],
  '2026-11-07': [{ title: 'Midterm portfolio', src: 'coursework' }],
}

const days = Array.from({ length: 42 }, (_, i) => {
  const d = new Date(START)
  d.setDate(START.getDate() + i)
  return d
})

/** The month view in student mode: classes, deadlines and exams on one page. */
export function MonthMock() {
  return (
    <AppFrame path="/app/calendar?view=month">
      <Mock className="p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2 pb-2.5">
          <ChevronLeft className="size-4 text-ink-3" />
          <ChevronRight className="size-4 text-ink-3" />
          <p className="text-[13px] font-semibold text-ink">October 2026</p>
          <span className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-1 rounded-md bg-night-soft px-2 py-0.5 text-[11px] font-medium text-night sm:inline-flex">
              <GraduationCap className="size-3.5" />
              Student mode
            </span>
            <MockSegmented items={['Month', 'Week', 'Day']} active={0} small />
          </span>
        </div>
        <div className="overflow-hidden rounded-[var(--radius-control)] border border-line">
          <div className="grid grid-cols-7 border-b border-line-soft bg-paper text-center text-[10.5px] text-ink-3">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <span key={d} className="py-1">
                {d}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((d, i) => {
              const k = key(d)
              const list = items[k] ?? []
              const inMonth = d.getMonth() === 9
              const isToday = k === TODAY
              return (
                <div key={k} className={cn('min-h-[58px] border-line-soft p-0.5 sm:min-h-[66px] sm:p-1', i % 7 !== 0 && 'border-l', i >= 7 && 'border-t', !inMonth && 'bg-paper/70')}>
                  <p className={cn('tnum mb-0.5 grid size-5 place-items-center rounded-full text-[10.5px]', isToday ? 'bg-night-fill font-semibold text-white' : inMonth ? 'text-ink-2' : 'text-ink-3/70')}>{d.getDate()}</p>
                  <div className="flex flex-col gap-0.5">
                    {list.slice(0, 2).map((e) => (
                      <Chip key={e.title} src={e.src} small>
                        {e.title}
                      </Chip>
                    ))}
                    {list.length > 2 && <span className="px-1 text-[9.5px] text-ink-3">{list.length - 2} more</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <ul className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[10.5px] text-ink-2">
          {sourcesFor('student')
            .filter((s) => s.key !== 'bots')
            .map((s) => (
              <li key={s.key} className="flex items-center gap-1.5">
                <Swatch color={s.color} small />
                {s.label}
              </li>
            ))}
        </ul>
      </Mock>
    </AppFrame>
  )
}
