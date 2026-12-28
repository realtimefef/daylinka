import { ArrowUp } from 'lucide-react'
import { gpaOf, letterGrade, seriesColor } from '@/features/manager/lib'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../../../blocks'
import { Floating, Mock, MockTabs, tint } from '../kit'

const h = (hours: number, mins = 0) => hours * 60 + mins
const FROM = h(8)
const TO = h(18)
const ROW = 22

interface Course {
  code: string
  color: number
  credits: number
  grade: number
  whatIf: number
  /** [weekday, start, end] */
  meetings: [number, number, number][]
}

const courses: Course[] = [
  { code: 'CHEM 221', color: 0, credits: 4, grade: 88, whatIf: 93, meetings: [[1, h(9), h(9, 50)], [3, h(9), h(9, 50)], [5, h(9), h(9, 50)], [4, h(13), h(15, 50)]] },
  { code: 'STAT 140', color: 1, credits: 3, grade: 92, whatIf: 92, meetings: [[2, h(10, 30), h(11, 45)], [4, h(10, 30), h(11, 45)]] },
  { code: 'HIST 215', color: 2, credits: 3, grade: 84, whatIf: 84, meetings: [[1, h(13), h(14, 15)], [3, h(13), h(14, 15)]] },
  { code: 'CS 201', color: 3, credits: 4, grade: 95, whatIf: 95, meetings: [[2, h(14), h(15, 15)], [4, h(16), h(17, 15)], [5, h(11), h(12, 50)]] },
  { code: 'ART 130', color: 4, credits: 2, grade: 79, whatIf: 85, meetings: [[3, h(15, 30), h(18)]] },
]

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

/** Timetable from the student manager, with the GPA what-if calculator over it. */
export function StudentMock() {
  const now = gpaOf(courses.map((c) => ({ credits: c.credits, grade: c.grade }))) ?? 0
  const next = gpaOf(courses.map((c) => ({ credits: c.credits, grade: c.whatIf }))) ?? 0
  const hours = Array.from({ length: (TO - FROM) / 60 }, (_, i) => FROM + i * 60)
  const y = (m: number) => ((m - FROM) / 60) * ROW
  return (
    <div className="relative">
      <AppFrame path="/app/manager?view=timetable">
        <Mock className="p-3.5 sm:p-5">
          <MockTabs items={['Tasks', 'Timetable', 'Assignments', 'Exams', 'Courses and grades']} active="Timetable" />
          <div className="mt-3 grid grid-cols-[2.2rem_repeat(5,minmax(0,1fr))]">
            <span />
            {DAYS.map((d) => (
              <span key={d} className="pb-1 text-center text-[10.5px] text-ink-3">
                {d}
              </span>
            ))}
            <div className="relative" style={{ height: hours.length * ROW }}>
              {hours.map((m) => (
                <span key={m} className="tnum absolute right-1.5 -translate-y-1/2 text-[9.5px] text-ink-3 first:translate-y-0" style={{ top: y(m) }}>
                  {String(m / 60).padStart(2, '0')}:00
                </span>
              ))}
            </div>
            {DAYS.map((d, di) => (
              <div key={d} className="relative border-l border-line-soft" style={{ height: hours.length * ROW }}>
                {hours.map((m) => (
                  <span key={m} className="absolute inset-x-0 border-t border-line-soft" style={{ top: y(m) }} />
                ))}
                {courses.flatMap((c) =>
                  c.meetings
                    .filter(([day]) => day === di + 1)
                    .map(([, start, end]) => {
                      const color = seriesColor(c.color)
                      return (
                        <div
                          key={c.code + start}
                          className="absolute inset-x-0.5 overflow-hidden rounded-[4px] border-l-[3px] px-1 py-0.5"
                          style={{ top: y(start) + 1, height: y(end) - y(start) - 2, background: tint(color, 20), borderLeftColor: color }}
                        >
                          <p className="truncate text-[9.5px] font-semibold leading-tight text-ink">{c.code}</p>
                        </div>
                      )
                    }),
                )}
              </div>
            ))}
          </div>
        </Mock>
      </AppFrame>
      <Mock className="absolute -bottom-16 right-3 hidden w-[270px] sm:block lg:-right-6">
        <Floating className="p-4">
          <p className="heading text-[13.5px] text-ink">What if</p>
          <p className="text-[11px] text-ink-3">Move a grade to see your GPA. Nothing is saved.</p>
          <ul className="mt-2 divide-y divide-line-soft">
            {courses.map((c) => {
              const changed = c.whatIf !== c.grade
              return (
                <li key={c.code} className="py-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5 font-medium text-ink">
                      <span className="size-1.5 rounded-full" style={{ background: seriesColor(c.color) }} />
                      {c.code}
                    </span>
                    <span className={cn('tnum', changed ? 'font-semibold text-night' : 'text-ink-2')}>
                      {c.whatIf}% ({letterGrade(c.whatIf).letter})
                    </span>
                  </div>
                  <span className="relative mt-1 block h-1 rounded-full bg-line-soft">
                    <span className="absolute inset-y-0 left-0 rounded-full bg-night-fill" style={{ width: `${((c.whatIf - 40) / 60) * 100}%` }} />
                    <span className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-night bg-surface" style={{ left: `${((c.whatIf - 40) / 60) * 100}%` }} />
                  </span>
                </li>
              )
            })}
          </ul>
          <div className="mt-2.5 flex items-end justify-between border-t border-line-soft pt-2.5">
            <span className="text-[11px] text-ink-3">
              GPA now <span className="tnum font-medium text-ink-2">{now.toFixed(2)}</span>
            </span>
            <span className="tnum flex items-center gap-1 text-[22px] font-semibold leading-none text-ink stretch-wide">
              {next.toFixed(2)}
              <span className="flex items-center text-[11px] font-medium text-good-text [font-stretch:100%]">
                <ArrowUp className="size-3" />
                {(next - now).toFixed(2)}
              </span>
            </span>
          </div>
        </Floating>
      </Mock>
    </div>
  )
}
