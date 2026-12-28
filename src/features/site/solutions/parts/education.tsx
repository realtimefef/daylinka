import { Download, Hand, Mic, MicOff, MonitorUp, PenTool, PhoneOff, Printer, Video, VideoOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../blocks'
import { Face, MockPanel, MockTag, series } from './mock'

/* Fictional teacher: Adele Newsome, physics and chemistry at Westbrook Secondary School. */

/** A free-body diagram on an incline, drawn in the board's pen colors. */
function InclineDrawing({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 180" className={cn('block h-auto w-full', className)}>
      <g fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <g className="text-white/70" stroke="currentColor">
          <path d="M20 160 H300 L20 60 Z" />
        </g>
        <g transform="rotate(-19.6 140 110)">
          <rect x="112" y="78" width="56" height="34" rx="3" stroke={series(1)} />
        </g>
        <path d="M140 102 V160" stroke={series(2)} />
        <path d="M134 152 L140 162 L146 152" stroke={series(2)} />
        <path d="M134 95 L114 41" stroke={series(3)} />
        <path d="M110 51 L113 40 L121 47" stroke={series(3)} />
        <path d="M168 86 L212 70" stroke={series(5)} />
        <path d="M203 66 L213 70 L206 78" stroke={series(5)} />
        <path d="M60 160 A 42 42 0 0 0 58 147" className="text-white/50" stroke="currentColor" />
      </g>
      <g className="text-white/85" fill="currentColor" fontSize="12" fontFamily="inherit">
        <text x="148" y="152">mg</text>
        <text x="96" y="38">N</text>
        <text x="216" y="66">f</text>
        <text x="66" y="152" fontSize="10">θ = 20°</text>
      </g>
    </svg>
  )
}

/** Hero: a classroom on page three of the board, with host controls open. */
export function ClassroomMock() {
  return (
    <div className="on-dark overflow-hidden rounded-[var(--radius-showcase)] bg-chrome p-3 text-white shadow-[0_40px_80px_-40px_rgba(14,26,43,0.55)]" aria-hidden>
      <div className="flex items-center gap-2 px-1.5 pb-3 pt-0.5 text-[12px]">
        <span className="truncate font-medium">Physics 10B, forces on a slope</span>
        <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 text-[10.5px] text-white/75">Classroom</span>
        <span className="tnum ml-auto shrink-0 text-white/55">28 students</span>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[minmax(0,1fr)_11.5rem]">
        <div className="flex min-w-0 flex-col overflow-hidden rounded-xl bg-white/[0.05]">
          <div className="flex items-center gap-1 border-b border-white/10 px-2.5 text-[11.5px]">
            {['Whiteboard', 'Chat', 'People'].map((t, i) => (
              <span key={t} className={i === 0 ? 'border-b-2 border-dawn px-2 py-2 text-white' : 'px-2 py-2 text-white/50'}>
                {t}
              </span>
            ))}
            <span className="ml-auto flex items-center gap-1.5 pr-1 text-white/55">
              <PenTool className="size-3" />
              Pen
            </span>
          </div>
          <div className="px-2 py-2">
            <InclineDrawing />
          </div>
          <div className="flex items-center gap-1.5 border-t border-white/10 px-2.5 py-2 text-[10.5px]">
            {['1', '2', '3', '4'].map((p) => (
              <span key={p} className={cn('tnum grid h-6 w-7 place-items-center rounded', p === '3' ? 'bg-white/15 text-white' : 'bg-white/[0.05] text-white/55')}>
                {p}
              </span>
            ))}
            <span className="ml-auto text-white/50">Page 3 of 4</span>
          </div>
        </div>
        <div className="flex flex-col gap-2 rounded-xl bg-white/[0.05] p-3">
          <p className="text-[11.5px] font-medium">Host controls</p>
          {[
            { icon: MicOff, t: 'Mute all students' },
            { icon: VideoOff, t: 'Turn off student cameras' },
            { icon: Hand, t: 'Lower all hands' },
          ].map((b) => (
            <span key={b.t} className="flex items-center gap-2 rounded-md bg-white/[0.08] px-2.5 py-1.5 text-[11px] text-white/85">
              <b.icon className="size-3 shrink-0" />
              <span className="truncate">{b.t}</span>
            </span>
          ))}
          <div className="mt-1 flex flex-col gap-2 border-t border-white/10 pt-2.5">
            {[
              { t: 'Students can share their screen', on: false },
              { t: 'Students can draw on the board', on: true },
            ].map((s) => (
              <span key={s.t} className="flex items-center justify-between gap-2 text-[10.5px] text-white/75">
                <span className="min-w-0">{s.t}</span>
                <span className={cn('relative h-4 w-7 shrink-0 rounded-full', s.on ? 'bg-dawn' : 'bg-white/20')}>
                  <span className={cn('absolute top-0.5 size-3 rounded-full bg-white', s.on ? 'left-3.5' : 'left-0.5')} />
                </span>
              </span>
            ))}
          </div>
          <p className="mt-auto flex items-center gap-1.5 border-t border-white/10 pt-2.5 text-[10.5px] text-white/60">
            <Hand className="size-3 text-dawn" />3 hands raised
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-center gap-2">
        {[Mic, Video, MonitorUp].map((Icon, i) => (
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

/** Seats as dots: one dot per person the room holds. */
export function SeatDots({ count, cols, size }: { count: number; cols: number; size: number }) {
  return (
    <div className="grid w-fit gap-[3px]" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)` }} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="rounded-full bg-night/55" style={{ width: size, height: size }} />
      ))}
    </div>
  )
}

/** The People panel in a classroom, with hands raised in the order they went up. */
export function RaisedHandsMock() {
  const people = [
    { n: 'Tyler Bell', i: 3, hand: true, muted: false },
    { n: 'Chloé Martin', i: 5, hand: true, muted: true },
    { n: 'Ross Shepherd', i: 7, hand: true, muted: true },
    { n: 'Amelia Harper', i: 2, muted: true },
    { n: 'Lucas Ferreira', i: 1, muted: true },
    { n: 'Molly Lane', i: 4, muted: true },
  ]
  return (
    <div className="on-dark overflow-hidden rounded-[var(--radius-showcase)] bg-chrome text-white shadow-[0_40px_80px_-40px_rgba(14,26,43,0.55)]" aria-hidden>
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-[12.5px]">
        <span className="font-medium">People</span>
        <span className="tnum text-white/55">29 in the room</span>
      </div>
      <div className="border-b border-white/10 px-4 py-3">
        <p className="text-[11.5px] text-white/60">Students muted at 09:05. They can unmute when they want to speak.</p>
      </div>
      <ul className="divide-y divide-white/[0.06]">
        {people.map((p) => (
          <li key={p.n} className="flex items-center gap-3 px-4 py-2.5">
            <Face name={p.n} i={p.i} size={26} />
            <span className="min-w-0 flex-1 truncate text-[12.5px] text-white/90">{p.n}</span>
            {p.hand && <Hand className="size-3.5 text-dawn" />}
            {p.muted ? <MicOff className="size-3.5 text-white/40" /> : <Mic className="size-3.5 text-white/80" />}
          </li>
        ))}
      </ul>
      <p className="tnum border-t border-white/10 px-4 py-2.5 text-[11.5px] text-white/50">and 23 more</p>
    </div>
  )
}

/** Whiteboard pages for one lesson, with the two ways to take them home. */
export function BoardPagesMock() {
  const pages = ['Warm-up', 'Forces recap', 'Slope diagram', 'Your turn', 'Worked answer', 'Lab brief']
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      <div className="overflow-hidden rounded-[var(--radius-panel)] border border-white/10 bg-white/[0.04] p-2">
        <InclineDrawing />
      </div>
      <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {pages.map((p, i) => (
          <li key={p} className={cn('rounded-lg border px-2 py-2', i === 2 ? 'border-dawn/70 bg-white/[0.08]' : 'border-white/10 bg-white/[0.03]')}>
            <span className="block h-8 rounded bg-white/[0.06]">
              <span className="block h-full w-full" style={{ background: `linear-gradient(135deg, transparent 45%, ${series((i % 4) + 1)} 46%, transparent 52%)`, opacity: 0.6 }} />
            </span>
            <span className="tnum mt-1.5 block text-[10px] text-white/50">Page {i + 1}</span>
            <span className="block truncate text-[11px] text-white/85">{p}</span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2 text-[11.5px]">
        <span className="flex items-center gap-1.5 rounded-md bg-white/[0.08] px-2.5 py-1.5 text-white/80">
          <Download className="size-3.5" />
          Export this page as an image
        </span>
        <span className="flex items-center gap-1.5 rounded-md bg-white/[0.08] px-2.5 py-1.5 text-white/80">
          <Printer className="size-3.5" />
          Print every page or save as PDF
        </span>
      </div>
    </div>
  )
}

interface Slot {
  day: number
  start: number
  end: number
  label: string
  kind: 'class' | 'block' | 'meeting'
}

const WEEK: Slot[] = [
  { day: 0, start: 9, end: 10, label: 'Physics 10B', kind: 'class' },
  { day: 0, start: 11, end: 12, label: 'Chemistry 11A', kind: 'class' },
  { day: 0, start: 13.5, end: 15, label: 'Marking', kind: 'block' },
  { day: 1, start: 9, end: 10, label: 'Physics 10C', kind: 'class' },
  { day: 1, start: 10.5, end: 11.5, label: 'Physics 10B', kind: 'class' },
  { day: 1, start: 15.5, end: 16.25, label: 'Department', kind: 'meeting' },
  { day: 2, start: 11, end: 12, label: 'Chemistry 11A', kind: 'class' },
  { day: 2, start: 13, end: 14, label: 'Office hours', kind: 'meeting' },
  { day: 3, start: 9, end: 10, label: 'Physics 10C', kind: 'class' },
  { day: 3, start: 12.5, end: 14, label: 'Lesson planning', kind: 'block' },
  { day: 4, start: 9, end: 10, label: 'Physics 10B', kind: 'class' },
  { day: 4, start: 11, end: 12.5, label: 'Chemistry 11A lab', kind: 'class' },
]

const KIND_COLOR: Record<Slot['kind'], number> = { class: 2, block: 1, meeting: 7 }

/** The teacher's week on the calendar: lessons as sessions, marking and planning as blocks. */
export function TeachingWeekMock() {
  const first = 8
  const last = 17
  const px = 20
  const height = (last - first) * px
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  return (
    <AppFrame path="/app/calendar">
      <div className="flex items-center justify-between gap-3 border-b border-line-soft px-4 py-2.5">
        <p className="text-[12.5px] font-semibold text-ink">Week 9 of the autumn term</p>
        <div className="hidden gap-3 text-[11px] text-ink-3 sm:flex">
          {[
            { k: 'class' as const, l: 'Lessons' },
            { k: 'block' as const, l: 'Time blocks' },
            { k: 'meeting' as const, l: 'Meetings' },
          ].map((x) => (
            <span key={x.k} className="flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: series(KIND_COLOR[x.k]) }} />
              {x.l}
            </span>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-[1.6rem_repeat(5,minmax(0,1fr))] gap-x-1 p-3.5">
        <span />
        {days.map((d) => (
          <span key={d} className="pb-1.5 text-center text-[11px] font-medium text-ink-3">
            {d}
          </span>
        ))}
        <div className="relative" style={{ height }}>
          {[9, 11, 13, 15].map((hr) => (
            <span key={hr} className="tnum absolute -translate-y-1/2 text-[9.5px] text-ink-3" style={{ top: (hr - first) * px }}>
              {String(hr).padStart(2, '0')}
            </span>
          ))}
        </div>
        {days.map((d, di) => (
          <div key={d} className="relative overflow-hidden rounded-md bg-paper" style={{ height }}>
            {WEEK.filter((s) => s.day === di).map((s) => (
              <span
                key={`${s.day}-${s.start}`}
                className="absolute inset-x-0.5 overflow-hidden rounded-[5px] border-l-2 px-1 py-0.5 text-[9.5px] font-medium leading-tight text-ink"
                style={{
                  top: (s.start - first) * px + 1,
                  height: (s.end - s.start) * px - 2,
                  background: `color-mix(in srgb, ${series(KIND_COLOR[s.kind])} 16%, transparent)`,
                  borderColor: series(KIND_COLOR[s.kind]),
                }}
              >
                <span className="block truncate">{s.label}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </AppFrame>
  )
}

/** Setting work at the end of a lesson, and what a student on the free plan sees. */
export function AssignmentMock() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" aria-hidden>
      <div className="on-dark rounded-[var(--radius-panel)] bg-chrome p-4 text-white">
        <p className="text-[11.5px] text-white/55">Room chat, Physics 10B</p>
        <div className="mt-3 flex gap-2.5">
          <Face name="Adele Newsome" i={1} size={26} />
          <div className="min-w-0 text-[12px] leading-relaxed">
            <p className="font-medium">
              Adele Newsome <span className="tnum font-normal text-white/45">09:58</span>
            </p>
            <p className="mt-1 text-white/85">Lab report: friction on a slope. Due Thursday at 23:59. The method and the results table are on page 6 of today’s board.</p>
          </div>
        </div>
      </div>
      <MockPanel title="Assignments" meta="A student’s own workspace">
        <ul className="divide-y divide-line-soft">
          {[
            { t: 'Friction lab report', c: 'PHYS 10B', when: 'Thu 23:59', left: 'In 3 days', tone: 'dawn' as const },
            { t: 'Moles worksheet', c: 'CHEM 11A', when: 'Mon 09:00', left: 'In 7 days', tone: 'neutral' as const },
            { t: 'Revision quiz', c: 'MATH 10', when: 'Fri 12:00', left: 'Submitted', tone: 'good' as const },
          ].map((a) => (
            <li key={a.t} className="px-4 py-2.5">
              <p className="truncate text-[12.5px] font-medium text-ink">{a.t}</p>
              <p className="mt-1 flex items-center justify-between gap-2 text-[11.5px] text-ink-3">
                <span className="tnum truncate">
                  {a.c}, {a.when}
                </span>
                <MockTag tone={a.tone}>{a.left}</MockTag>
              </p>
            </li>
          ))}
        </ul>
      </MockPanel>
    </div>
  )
}
