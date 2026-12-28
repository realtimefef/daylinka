import { Check, Circle, CircleDot, Hand, Mic, MonitorUp, PhoneOff, Video } from 'lucide-react'
import type { DialItem, DialRing } from '@/components/DayDial'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../blocks'
import { Face, MockBar, MockPanel, MockTag, series } from './mock'

/* Fictional student: Lena Olsen, second-year computer science at Harbor State University. */

const COURSES = [
  { code: 'CS 201', name: 'Data structures', c: 1 },
  { code: 'MATH 220', name: 'Linear algebra', c: 7 },
  { code: 'PHYS 150', name: 'Mechanics lab', c: 3 },
  { code: 'ENG 110', name: 'Academic writing', c: 2 },
]

const CLASSES: { day: number; start: number; end: number; course: number; room: string }[] = [
  { day: 0, start: 9, end: 10.5, course: 0, room: 'B12' },
  { day: 0, start: 14, end: 15.5, course: 2, room: 'Lab 3' },
  { day: 1, start: 11, end: 12, course: 1, room: 'A4' },
  { day: 1, start: 15, end: 16, course: 3, room: 'C21' },
  { day: 2, start: 9, end: 10.5, course: 0, room: 'B12' },
  { day: 2, start: 13, end: 14.5, course: 1, room: 'A4' },
  { day: 3, start: 11, end: 12, course: 1, room: 'A4' },
  { day: 3, start: 14, end: 17, course: 2, room: 'Lab 3' },
  { day: 4, start: 10, end: 11, course: 3, room: 'C21' },
]

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const TODAY = 1
const HOUR_PX = 22
const FIRST_HOUR = 8
const LAST_HOUR = 18

function tint(i: number, pct = 16) {
  return `color-mix(in srgb, ${series(i)} ${pct}%, transparent)`
}

/** Hero: the student manager on the timetable tab, with what's due and the next exam. */
export function StudentWeekMock() {
  const height = (LAST_HOUR - FIRST_HOUR) * HOUR_PX
  return (
    <AppFrame path="/app/manager">
      <div className="flex items-center gap-1 overflow-hidden border-b border-line-soft px-4 text-[12px]">
        <span className="mr-3 py-2.5 font-semibold text-ink">My studies</span>
        {['Courses', 'Timetable', 'Assignments', 'Exams'].map((t) => (
          <span key={t} className={cn('shrink-0 border-b-2 px-2 py-2.5', t === 'Timetable' ? 'border-night text-ink' : 'border-transparent text-ink-3')}>
            {t}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <div className="grid grid-cols-[1.6rem_repeat(5,minmax(0,1fr))] gap-x-1">
            <span />
            {DAYS.map((d, i) => (
              <span key={d} className={cn('pb-1.5 text-center text-[11px] font-medium', i === TODAY ? 'text-ink' : 'text-ink-3')}>
                {d}
                <span className={cn('mx-auto mt-1 block h-0.5 w-4 rounded-full', i === TODAY ? 'bg-dawn' : 'bg-transparent')} />
              </span>
            ))}
            <div className="relative" style={{ height }}>
              {[8, 10, 12, 14, 16].map((h) => (
                <span key={h} className="tnum absolute -translate-y-1/2 text-[9.5px] text-ink-3" style={{ top: (h - FIRST_HOUR) * HOUR_PX }}>
                  {String(h).padStart(2, '0')}
                </span>
              ))}
            </div>
            {DAYS.map((d, di) => (
              <div key={d} className={cn('relative overflow-hidden rounded-md', di === TODAY ? 'bg-night-soft/50' : 'bg-paper')} style={{ height }}>
                {[10, 12, 14, 16].map((h) => (
                  <span key={h} className="absolute inset-x-0 border-t border-line-soft" style={{ top: (h - FIRST_HOUR) * HOUR_PX }} />
                ))}
                {CLASSES.filter((c) => c.day === di).map((c) => {
                  const course = COURSES[c.course]!
                  return (
                    <span
                      key={`${c.day}-${c.start}`}
                      className="absolute inset-x-0.5 overflow-hidden rounded-[5px] border-l-2 px-1 py-0.5 text-[9.5px] leading-tight text-ink"
                      style={{
                        top: (c.start - FIRST_HOUR) * HOUR_PX + 1,
                        height: (c.end - c.start) * HOUR_PX - 2,
                        background: tint(course.c, 18),
                        borderColor: series(course.c),
                      }}
                    >
                      <span className="block truncate font-semibold">{course.code}</span>
                      <span className="block truncate text-ink-2">{c.room}</span>
                    </span>
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <MockPanel title="Due soon" meta="3 this week">
            <ul className="divide-y divide-line-soft">
              {[
                { title: 'Lab 4: hash maps', course: 0, when: 'Thu 23:59', status: 'In progress', tone: 'night' as const },
                { title: 'Problem set 6', course: 1, when: 'Fri 17:00', status: 'Not started', tone: 'neutral' as const },
                { title: 'Argument essay draft', course: 3, when: 'Mon 09:00', status: 'Outlined', tone: 'neutral' as const },
              ].map((a) => (
                <li key={a.title} className="px-3.5 py-2.5">
                  <p className="flex items-center gap-1.5 truncate text-[12.5px] font-medium text-ink">
                    <span className="size-2 shrink-0 rounded-full" style={{ background: series(COURSES[a.course]!.c) }} />
                    <span className="truncate">{a.title}</span>
                  </p>
                  <p className="mt-1 flex items-center justify-between gap-2 text-[11.5px] text-ink-3">
                    <span className="tnum">{a.when}</span>
                    <MockTag tone={a.tone}>{a.status}</MockTag>
                  </p>
                </li>
              ))}
            </ul>
          </MockPanel>
          <MockPanel title="Next exam" meta="Hall 2, 10:00">
            <div className="px-3.5 py-3">
              <p className="text-[12.5px] text-ink-2">Linear algebra midterm</p>
              <p className="tnum mt-1 text-[30px] font-bold leading-none text-ink stretch-cond">
                9 <span className="text-[14px] font-medium text-ink-3">days</span>
              </p>
              <div className="mt-3 flex items-center justify-between text-[11.5px] text-ink-3">
                <span>Study list</span>
                <span className="tnum">4 of 7 topics</span>
              </div>
              <MockBar value={57} className="mt-1.5" />
            </div>
          </MockPanel>
        </div>
      </div>
    </AppFrame>
  )
}

const WEEK_LOAD = [1, 2, 2, 3, 2, 4, 3, 7, 2, 3, 3, 4, 5, 4, 8]
const NOW_WEEK = 6

/** Items due per week across a 15-week semester, with the exam weeks and this week marked. */
export function SemesterLoadMock() {
  const max = Math.max(...WEEK_LOAD)
  return (
    <div aria-hidden>
      <MockPanel title="Fall semester, items due each week" meta="15 weeks" bodyClassName="px-4 pb-4 pt-6">
        <div className="grid h-[200px] grid-cols-[repeat(15,minmax(0,1fr))] items-end gap-1 sm:gap-1.5">
          {WEEK_LOAD.map((v, i) => {
            const week = i + 1
            const exam = week === 8 || week === 15
            const now = week === NOW_WEEK
            return (
              <div key={week} className="relative flex h-full flex-col justify-end">
                {exam && (
                  <span className="absolute inset-x-0 text-center text-[9.5px] font-medium text-ink-2" style={{ bottom: `calc(${(v / max) * 100}% + 4px)` }}>
                    {week === 8 ? 'Mid' : 'Final'}
                  </span>
                )}
                <span
                  className={cn('block rounded-t-[4px]', now ? 'bg-dawn' : exam ? 'bg-night-fill' : 'bg-night/35')}
                  style={{ height: `${(v / max) * 100}%` }}
                />
              </div>
            )
          })}
        </div>
        <div className="mt-1.5 grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1 border-t border-line pt-1.5 sm:gap-1.5">
          {WEEK_LOAD.map((_, i) => (
            <span key={i} className={cn('tnum text-center text-[9.5px]', i + 1 === NOW_WEEK ? 'font-semibold text-ink' : 'text-ink-3')}>
              {i + 1}
            </span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[11.5px] text-ink-3">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-dawn" />
            This week
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-night-fill" />
            Exam weeks
          </span>
          <span className="tnum ml-auto">Week 8: 2 exams, 3 labs, 2 essays</span>
        </div>
      </MockPanel>
    </div>
  )
}

/** Exam view: countdown, the study list and the what-if grade calculator. */
export function ExamMock() {
  const topics: { t: string; s: 'done' | 'doing' | 'todo' }[] = [
    { t: 'Vector spaces and subspaces', s: 'done' },
    { t: 'Linear maps', s: 'done' },
    { t: 'Matrix inverses', s: 'done' },
    { t: 'Determinants', s: 'done' },
    { t: 'Eigenvalues', s: 'doing' },
    { t: 'Diagonalization', s: 'todo' },
    { t: 'Inner products', s: 'todo' },
  ]
  const grades = [
    { code: 'CS 201', c: 1, v: 88, letter: 'B+' },
    { code: 'MATH 220', c: 7, v: 81, letter: 'B−', changed: true },
    { code: 'PHYS 150', c: 3, v: 91, letter: 'A−' },
    { code: 'ENG 110', c: 2, v: 85, letter: 'B' },
  ]
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" aria-hidden>
      <MockPanel title="Linear algebra midterm" meta="In 9 days">
        <ul className="flex flex-col gap-2 px-4 py-3.5">
          {topics.map((x) => (
            <li key={x.t} className="flex items-center gap-2 text-[12.5px]">
              {x.s === 'done' ? (
                <Check className="size-3.5 shrink-0 text-good-text" />
              ) : x.s === 'doing' ? (
                <CircleDot className="size-3.5 shrink-0 text-night" />
              ) : (
                <Circle className="size-3.5 shrink-0 text-ink-3" />
              )}
              <span className={cn('truncate', x.s === 'done' ? 'text-ink-3 line-through decoration-ink-3/40' : 'text-ink')}>{x.t}</span>
            </li>
          ))}
        </ul>
      </MockPanel>
      <MockPanel title="What if" meta="Nothing is saved">
        <ul className="flex flex-col gap-3 px-4 py-3.5">
          {grades.map((g) => (
            <li key={g.code}>
              <div className="flex items-center justify-between text-[12px]">
                <span className="flex items-center gap-1.5 font-medium text-ink">
                  <span className="size-2 rounded-full" style={{ background: series(g.c) }} />
                  {g.code}
                </span>
                <span className={cn('tnum', g.changed ? 'font-semibold text-night' : 'text-ink-2')}>
                  {g.v}% ({g.letter})
                </span>
              </div>
              <span className="relative mt-1.5 block h-1.5 rounded-full bg-line-soft">
                <span className={cn('absolute inset-y-0 left-0 rounded-full', g.changed ? 'bg-night-fill' : 'bg-ink-3/45')} style={{ width: `${((g.v - 40) / 60) * 100}%` }} />
                <span
                  className={cn('absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-surface', g.changed ? 'border-night' : 'border-ink-3/60')}
                  style={{ left: `${((g.v - 40) / 60) * 100}%` }}
                />
              </span>
            </li>
          ))}
        </ul>
        <div className="flex items-baseline justify-between border-t border-line-soft px-4 py-3">
          <span className="text-[12px] text-ink-3">GPA if this happens</span>
          <span className="tnum text-[20px] font-bold text-ink stretch-cond">
            3.41 <span className="text-[12px] font-normal text-ink-3">now 3.30</span>
          </span>
        </div>
      </MockPanel>
    </div>
  )
}

/** A study room on the whiteboard, with the group and the page strip. Rooms stay dark in both themes. */
export function StudyRoomMock() {
  const people = [
    { n: 'Lena Olsen', i: 1, speaking: true },
    { n: 'Tomás Ibarra', i: 2 },
    { n: 'Yvonne Archer', i: 7 },
    { n: 'Dylan Ramsey', i: 3 },
  ]
  return (
    <div className="on-dark overflow-hidden rounded-[var(--radius-showcase)] bg-chrome p-3 text-white shadow-[0_40px_80px_-40px_rgba(14,26,43,0.55)]" aria-hidden>
      <div className="flex items-center gap-2 px-1.5 pb-3 pt-0.5 text-[12px]">
        <span className="truncate font-medium">CS 201 group project</span>
        <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 text-[10.5px] text-white/75">4 people</span>
        <span className="tnum ml-auto shrink-0 text-white/55">00:41:08</span>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_4.5rem] gap-2.5 sm:grid-cols-[minmax(0,1fr)_6rem]">
        <div className="flex min-w-0 flex-col overflow-hidden rounded-xl bg-white/[0.05]">
          <div className="flex items-center gap-1 border-b border-white/10 px-2.5 text-[11.5px]">
            {['Whiteboard', 'Code', 'Chat'].map((t, i) => (
              <span key={t} className={i === 0 ? 'border-b-2 border-dawn px-2 py-2 text-white' : 'px-2 py-2 text-white/50'}>
                {t}
              </span>
            ))}
          </div>
          <svg viewBox="0 0 320 170" className="block h-auto w-full">
            <g fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="18" y="22" width="78" height="34" rx="6" stroke={series(1)} />
              <rect x="18" y="74" width="78" height="34" rx="6" stroke={series(1)} />
              <rect x="18" y="126" width="78" height="34" rx="6" stroke={series(1)} />
              <g className="text-white/55" stroke="currentColor">
                <path d="M96 39 H150 M96 91 H150 M96 143 H150" />
                <path d="M144 34 L152 39 L144 44 M144 86 L152 91 L144 96 M144 138 L152 143 L144 148" />
                <path d="M220 39 H228" />
              </g>
              <rect x="156" y="24" width="64" height="30" rx="15" stroke={series(2)} />
              <rect x="230" y="24" width="64" height="30" rx="15" stroke={series(2)} />
              <rect x="156" y="76" width="64" height="30" rx="15" stroke={series(2)} />
              <path d="M170 140 C 200 120, 240 160, 290 132" stroke={series(3)} strokeDasharray="4 5" />
            </g>
            <g className="text-white/80" fill="currentColor" fontSize="10" fontFamily="inherit">
              <text x="30" y="43">bucket 0</text>
              <text x="30" y="95">bucket 1</text>
              <text x="30" y="147">bucket 2</text>
              <text x="170" y="43">"cat"</text>
              <text x="244" y="43">"car"</text>
              <text x="168" y="95">"dog"</text>
              <text x="216" y="160">resize at 0.75</text>
            </g>
          </svg>
          <div className="flex items-center gap-1.5 border-t border-white/10 px-2.5 py-2 text-[10.5px]">
            {['1', '2', '3'].map((p) => (
              <span key={p} className={cn('tnum grid h-6 w-8 place-items-center rounded', p === '2' ? 'bg-white/15 text-white' : 'bg-white/[0.05] text-white/55')}>
                {p}
              </span>
            ))}
            <span className="ml-auto text-white/50">Export as PDF</span>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {people.map((p) => (
            <div key={p.n} className={cn('relative grid aspect-[4/3] place-items-center rounded-lg bg-white/[0.07]', p.speaking && 'ring-2 ring-inset ring-dawn')}>
              <Face name={p.n} i={p.i} size={26} />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-center gap-2">
        {[Mic, Video, MonitorUp, Hand].map((Icon, i) => (
          <span key={i} className="grid size-8 place-items-center rounded-full bg-white/10">
            <Icon className="size-3.5" />
          </span>
        ))}
        <span className="grid h-8 w-11 place-items-center rounded-full bg-critical">
          <PhoneOff className="size-3.5" />
        </span>
      </div>
    </div>
  )
}

/** Daily planner: the focus timer mid-round and the day's blocks. */
export function FocusMock() {
  const r = 46
  const circ = 2 * Math.PI * r
  const left = 0.75
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]" aria-hidden>
      <MockPanel title="Focus timer" meta="Round 2 of 3">
        <div className="flex flex-col items-center px-4 py-5">
          <svg viewBox="0 0 120 120" className="size-[132px]">
            <circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-line-soft)" strokeWidth="8" />
            <circle
              cx="60"
              cy="60"
              r={r}
              fill="none"
              stroke="var(--color-night)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${circ * left} ${circ}`}
              transform="rotate(-90 60 60)"
            />
            <text x="60" y="64" textAnchor="middle" className="tnum" fill="var(--color-ink)" style={{ fontSize: 22, fontWeight: 700, fontStretch: '76%' }}>
              18:42
            </text>
          </svg>
          <p className="mt-2 text-center text-[12.5px] text-ink-2">Problem set 6</p>
        </div>
      </MockPanel>
      <MockPanel title="Tuesday" meta="3 of 5 blocks done">
        <ul className="divide-y divide-line-soft">
          {[
            { t: '07:15', n: 'Morning run', c: 3, done: true },
            { t: '09:30', n: 'Read chapter 7 notes', c: 7, done: true },
            { t: '13:00', n: 'Problem set 6', c: 7, now: true },
            { t: '17:00', n: 'Group project room', c: 2 },
            { t: '19:30', n: 'Midterm review', c: 7 },
          ].map((b) => (
            <li key={b.t} className={cn('flex items-center gap-3 px-3.5 py-2.5 text-[12.5px]', b.now && 'bg-dawn-soft/60')}>
              <span className="tnum w-10 shrink-0 text-ink-3">{b.t}</span>
              <span className="h-5 w-1 shrink-0 rounded-full" style={{ background: series(b.c) }} />
              <span className={cn('min-w-0 flex-1 truncate', b.done ? 'text-ink-3 line-through decoration-ink-3/40' : 'text-ink')}>{b.n}</span>
              {b.now && <MockTag tone="dawn">Now</MockTag>}
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between gap-3 border-t border-line-soft px-3.5 py-2.5 text-[11.5px] text-ink-3">
          <span>Running, 12-day streak</span>
          <span className="tnum">Sleep by 23:30, 5 of 7</span>
        </div>
      </MockPanel>
    </div>
  )
}

/** Dark band: a Linux desktop on the monthly hours, and one scheduled job. */
export function StudentComputeMock() {
  return (
    <div className="grid grid-cols-1 gap-4" aria-hidden>
      <div className="rounded-[var(--radius-panel)] border border-white/10 bg-white/[0.04] p-4">
        <div className="flex items-center justify-between gap-3 text-[12.5px]">
          <span className="font-medium text-white">OS course desktop</span>
          <span className="flex items-center gap-1.5 text-white/70">
            <span className="size-1.5 rounded-full bg-good" />
            Running
          </span>
        </div>
        <p className="mt-1 text-[11.5px] text-white/55">Ubuntu 24.04, Starter, 2 vCPU, 4 GB, sleeps after 30 min idle</p>
        <div className="mt-3 rounded-lg bg-chrome px-3 py-2.5 font-mono text-[11px] leading-[1.8] text-white/80">
          <p>
            <span className="text-white/45">lena@os-course:~$</span> make && ./scheduler --rr 4
          </p>
          <p className="text-white/60">round robin, quantum 4: avg wait 6.25 ms</p>
        </div>
        <div className="mt-3 flex items-center justify-between text-[11.5px] text-white/60">
          <span>Cloud PC hours this month</span>
          <span className="tnum text-white/80">7.5 of 20</span>
        </div>
        <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/10">
          <span className="block h-full w-[37.5%] rounded-full bg-white/70" />
        </span>
      </div>
      <div className="rounded-[var(--radius-panel)] border border-white/10 bg-white/[0.04] p-4">
        <div className="flex items-center justify-between gap-3 text-[12.5px]">
          <span className="font-medium text-white">course-page-watcher</span>
          <span className="text-white/60">Every day at 07:00</span>
        </div>
        <ol className="mt-3 font-mono text-[11px] leading-[1.8]">
          <li className="grid grid-cols-[4.2rem_minmax(0,1fr)] gap-2">
            <span className="tnum text-white/40">07:00:01</span>
            <span className="text-white/80">Checked 4 course pages</span>
          </li>
          <li className="grid grid-cols-[4.2rem_minmax(0,1fr)] gap-2">
            <span className="tnum text-white/40">07:00:03</span>
            <span className="text-white/80">2 new announcements, sent to you</span>
          </li>
          <li className="grid grid-cols-[4.2rem_minmax(0,1fr)] gap-2">
            <span className="tnum text-white/40">07:00:04</span>
            <span className="text-white/80">Done in 3.1s, next run tomorrow</span>
          </li>
        </ol>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Day dial                                                            */
/* ------------------------------------------------------------------ */

const h = (hours: number, mins = 0) => hours * 60 + mins

export const STUDENT_RINGS: DialRing[] = [
  { name: 'Classes', color: series(1) },
  { name: 'Group work', color: series(2) },
  { name: 'Study', color: series(7) },
  { name: 'Sleep and habits', color: series(3) },
]

export const STUDENT_DAY: DialItem[] = [
  { ring: 0, start: h(11), end: h(12), label: 'Linear algebra', detail: 'MATH 220, room A4' },
  { ring: 0, start: h(15), end: h(16), label: 'Academic writing', detail: 'ENG 110, room C21' },
  { ring: 1, start: h(17), end: h(18), label: 'Group project room', detail: 'Whiteboard, 4 people' },
  { ring: 2, start: h(9, 30), end: h(10, 30), label: 'Chapter 7 notes', detail: 'Before linear algebra' },
  { ring: 2, start: h(13), end: h(14, 30), label: 'Problem set 6', detail: 'Focus timer, 3 rounds' },
  { ring: 2, start: h(19, 30), end: h(21), label: 'Midterm review', detail: 'Exam in 9 days' },
  { ring: 3, start: h(23, 30), end: h(31), label: 'Sleep', detail: 'Goal: 7 hours' },
  { ring: 3, start: h(7, 15), end: h(7, 45), label: 'Morning run', detail: '12-day streak' },
  { ring: 3, start: h(22, 45), end: h(23, 5), label: 'Journal', detail: 'Plan tomorrow' },
]
