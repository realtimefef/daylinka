import {
  BookOpen,
  ChevronDown,
  Circle,
  Columns2,
  Copy,
  Download,
  Eraser,
  Hand,
  Highlighter,
  KeyRound,
  Link2,
  Lock,
  MessageSquare,
  Mic,
  Minus,
  MonitorUp,
  MoveUpRight,
  Pen,
  PenLine,
  PhoneOff,
  Play,
  Plus,
  Printer,
  Search,
  Smile,
  Square,
  SquareCode,
  Type,
  Users,
  Video,
  GraduationCap,
} from 'lucide-react'
import { AppFrame } from '@/features/site/blocks'
import { cn } from '@/lib/utils'
import { Chip, CodeBlock, Face, FaceStack, FloatCard, Initials, Layered, MockSwitch, ON_DARK, RoomControl, VideoTile, type CodeLine } from './primitives'

/* ------------------------------------------------------------------ */
/* Shared room chrome                                                  */
/* ------------------------------------------------------------------ */

function RoomTopBar({ name, kind, icon: Icon, elapsed, count, locked }: { name: string; kind: string; icon: typeof Users; elapsed: string; count: number; locked?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 border-b border-white/10 px-3 py-2.5 text-[12.5px]">
      <span className="truncate font-semibold stretch-wide">{name}</span>
      <span className="hidden shrink-0 items-center gap-1 rounded-md bg-white/[0.08] px-1.5 py-0.5 text-[11px] text-white/80 sm:inline-flex">
        <Icon className="size-3" />
        {kind}
      </span>
      {locked && <Lock className="hidden size-3 shrink-0 text-white/50 sm:block" />}
      <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 text-white/85">
        <span className="size-1.5 rounded-full bg-dawn" />
        <span className="tnum">{elapsed}</span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1 text-white/70">
        <Users className="size-3.5" />
        <span className="tnum">{count}</span>
      </span>
      <span className="hidden shrink-0 items-center gap-1 rounded-md bg-white/[0.08] px-2 py-1 text-[11px] text-white/80 md:inline-flex">
        <Link2 className="size-3" />
        Copy invite link
      </span>
    </div>
  )
}

/** The room's bottom bar. Whatever is on stage drops out of the bar, like in the app. */
function RoomControls({ stage, panel }: { stage: 'code' | 'board'; panel?: 'people' }) {
  return (
    <div className="flex items-center justify-center gap-1.5 border-t border-white/10 px-2 py-2.5 sm:gap-2">
      <RoomControl icon={<Mic />} label="Mute" />
      <RoomControl icon={<Video />} label="Camera" />
      <RoomControl icon={<MonitorUp />} label="Share" />
      <span className="hidden sm:block">
        <RoomControl icon={<Hand />} label="Raise" />
      </span>
      <span className="hidden sm:block">
        <RoomControl icon={<Smile />} label="React" />
      </span>
      <span className="mx-1 hidden h-7 w-px bg-white/15 sm:block" />
      <RoomControl icon={<MessageSquare />} label="Chat" />
      <RoomControl icon={<Users />} label="People" active={panel === 'people'} />
      {stage !== 'board' && <RoomControl icon={<PenLine />} label="Board" />}
      {stage !== 'code' && <RoomControl icon={<SquareCode />} label="Code" />}
      <span className="hidden sm:block">
        <RoomControl icon={<Columns2 />} label="Layout" />
      </span>
      <span className="ml-1 flex h-8 items-center gap-1.5 rounded-full bg-critical px-3 text-[11.5px] font-medium text-white sm:h-9">
        <PhoneOff className="size-3.5" />
        <span className="hidden sm:inline">Leave</span>
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Hero: an interview with code on stage                               */
/* ------------------------------------------------------------------ */

const DEBOUNCE: CodeLine[] = [
  [['k', 'function '], ['f', 'debounce'], ['p', '(fn, wait) {']],
  [['k', '  let '], ['p', 'timer']],
  [['k', '  const '], ['p', 'debounced = (...args) => {']],
  [['p', '    '], ['f', 'clearTimeout'], ['p', '(timer)']],
  [['p', '    timer = '], ['f', 'setTimeout'], ['p', '(() => fn(...args), wait)']],
  [['p', '  }']],
  [['p', '  debounced.'], ['f', 'cancel'], ['p', ' = () => '], ['f', 'clearTimeout'], ['p', '(timer)']],
  [['k', '  return '], ['p', 'debounced']],
  [['p', '}']],
  [['p', '']],
  [['k', 'const '], ['p', 'search = '], ['f', 'debounce'], ['p', '((q) => console.'], ['f', 'log'], ['p', '('], ['s', "'search:'"], ['p', ', q), '], ['n', '200'], ['p', ')']],
  [['f', 'search'], ['p', '('], ['s', "'k'"], ['p', '); '], ['f', 'search'], ['p', '('], ['s', "'ka'"], ['p', '); '], ['f', 'search'], ['p', '('], ['s', "'kai'"], ['p', ')']],
]

export function MeetHeroVisual() {
  return (
    <AppFrame path="/room/fnx-ivrw-two" dark>
      <RoomTopBar name="Frontend interview, round 2" kind="Interview" icon={SquareCode} elapsed="24:13" count={3} locked />
      <div className="grid grid-cols-1 gap-2 p-2 sm:grid-cols-[minmax(0,1fr)_128px] lg:grid-cols-[minmax(0,1fr)_116px] xl:grid-cols-[minmax(0,1fr)_132px]">
        <div className="grid grid-cols-3 gap-2 sm:order-2 sm:grid-cols-1 sm:content-start">
          <VideoTile name="Maya Carter" series={7} speaking />
          <VideoTile name="Dana" series={2} you />
          <VideoTile name="Paige" series={4} camera={false} muted avatar={30} />
        </div>
        <div className="min-w-0 overflow-hidden rounded-[10px] border border-white/10 bg-white/[0.03] sm:order-1">
          <div className="flex items-center gap-2 border-b border-white/10 px-2.5 py-1.5 text-[11.5px]">
            <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 text-white/85">
              JavaScript
              <ChevronDown className="size-3 text-white/50" />
            </span>
            <span className="hidden items-center gap-1 rounded-md px-1.5 py-0.5 text-white/70 sm:inline-flex">
              <BookOpen className="size-3" />
              Question bank
            </span>
            <span className="ml-auto inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 font-semibold text-ink-fixed">
              <Play className="size-3" />
              Run
            </span>
          </div>
          <CodeBlock lines={DEBOUNCE} active={7} />
          <div className="border-t border-white/10 px-2.5 pb-2.5 pt-2">
            <div className="flex items-center gap-1 text-[11px]">
              <span className="rounded-md bg-white/10 px-2 py-0.5 text-white">Output</span>
              <span className="px-2 py-0.5 text-white/55">Private notes</span>
              <span className={cn('ml-auto hidden items-center gap-1 sm:inline-flex', ON_DARK.good)}>Finished in 9 ms, run by Maya Carter</span>
            </div>
            <p className="mt-1.5 font-mono text-[11.5px] text-white/85">
              <span className="text-white/40">&gt; </span>search: kai
            </p>
          </div>
        </div>
      </div>
      <RoomControls stage="code" />
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Question bank                                                       */
/* ------------------------------------------------------------------ */

const QUESTIONS: { title: string; level: 1 | 2 | 3; tags: string[]; picked?: boolean }[] = [
  { title: 'Two sum', level: 1, tags: ['arrays', 'hash map'] },
  { title: 'Balanced brackets', level: 1, tags: ['stack', 'strings'] },
  { title: 'Merge meeting times', level: 2, tags: ['sorting', 'arrays'] },
  { title: 'Debounce', level: 2, tags: ['javascript', 'closures', 'timers'], picked: true },
  { title: 'LRU cache', level: 2, tags: ['design', 'hash map'] },
  { title: 'Course order', level: 2, tags: ['graphs', 'topological sort'] },
  { title: 'Token bucket rate limiter', level: 3, tags: ['design', 'concurrency'] },
]

const LEVEL = { 1: 'Easy', 2: 'Medium', 3: 'Hard' } as const

function Difficulty({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span className="inline-flex items-center gap-2 text-[12px] text-ink-2">
      <span className="flex items-end gap-[2px]">
        {[1, 2, 3].map((n) => (
          <span key={n} className={cn('w-[4px] rounded-[1px]', n <= level ? (level === 3 ? 'bg-critical' : level === 2 ? 'bg-warn' : 'bg-good') : 'bg-line')} style={{ height: 4 + n * 3 }} />
        ))}
      </span>
      {LEVEL[level]}
    </span>
  )
}

const INSERTED: CodeLine[] = [
  [['c', '// Question: Debounce (medium)']],
  [['c', '//']],
  [['c', '// Write debounce(fn, wait) that delays calling fn']],
  [['c', '// until wait ms have passed since the last call.']],
  [['c', '// Add a cancel() method.']],
  [['p', '']],
  [['k', 'function '], ['f', 'debounce'], ['p', '(fn, wait) {']],
]

export function QuestionBankVisual() {
  return (
    <Layered
      base={
        <AppFrame path="/app/meet?tab=questions">
          <div className="p-4 sm:p-5">
            <div className="flex gap-5 border-b border-line text-[12.5px]">
              <span className="pb-2 text-ink-3">Sessions and rooms</span>
              <span className="-mb-px border-b-2 border-night pb-2 font-medium text-ink">
                Interview question bank <span className="tnum text-ink-3">12</span>
              </span>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-[var(--radius-control)] border border-line px-2.5 text-[12.5px] text-ink-3">
                <Search className="size-3.5 shrink-0" />
                <span className="truncate">Search by title or tag</span>
              </span>
              <span className="inline-flex h-8 shrink-0 items-center gap-1 rounded-[var(--radius-control)] bg-night-fill px-3 text-[12.5px] font-medium text-white">
                <Plus className="size-3.5" />
                <span className="hidden sm:inline">Add question</span>
              </span>
            </div>
            <ul className="mt-3 divide-y divide-line-soft">
              {QUESTIONS.map((q) => (
                <li key={q.title} className={cn('grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-2 py-2.5 sm:grid-cols-[minmax(0,1.2fr)_92px_minmax(0,1fr)]', q.picked && 'rounded-md bg-night-soft/70')}>
                  <span className="truncate text-[13px] font-medium text-ink">{q.title}</span>
                  <Difficulty level={q.level} />
                  <span className="hidden min-w-0 gap-1 overflow-hidden sm:flex">
                    {q.tags.slice(0, 2).map((t) => (
                      <Chip key={t}>{t}</Chip>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </AppFrame>
      }
      float={
        <div className="overflow-hidden rounded-[var(--radius-panel)] border border-white/10 bg-chrome text-white shadow-[0_24px_48px_-18px_rgba(14,26,43,0.55)]">
          <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2 text-[11.5px]">
            <span className="font-medium">Shared code</span>
            <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-white/75">JavaScript</span>
            <span className={cn('ml-auto truncate', ON_DARK.good)}>Question added to the editor</span>
          </div>
          <CodeBlock lines={INSERTED} />
        </div>
      }
    />
  )
}

/* ------------------------------------------------------------------ */
/* Classroom: whiteboard with pages and host controls                  */
/* ------------------------------------------------------------------ */

const TOOLS = [Pen, Highlighter, Minus, MoveUpRight, Square, Circle, Type, Eraser]
const SWATCH = ['white', 'var(--color-s1)', 'var(--color-s3)', 'var(--color-s5)', 'var(--color-s8)']

/** A min-heap drawn on the board, with an insert being sifted up. */
function HeapDrawing() {
  const nodes: { x: number; y: number; v: string; hot?: boolean }[] = [
    { x: 200, y: 34, v: '1', hot: true },
    { x: 116, y: 92, v: '2', hot: true },
    { x: 284, y: 92, v: '3' },
    { x: 70, y: 150, v: '9' },
    { x: 160, y: 150, v: '5', hot: true },
    { x: 240, y: 150, v: '8' },
    { x: 328, y: 150, v: '4' },
  ]
  const edges: [number, number][] = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
    [2, 6],
  ]
  return (
    <svg viewBox="0 0 400 250" className="h-auto w-full">
      {edges.map(([a, b]) => {
        const hot = nodes[a]!.hot && nodes[b]!.hot
        return <line key={`${a}-${b}`} x1={nodes[a]!.x} y1={nodes[a]!.y} x2={nodes[b]!.x} y2={nodes[b]!.y} stroke={hot ? 'var(--color-s3)' : 'white'} strokeOpacity={hot ? 1 : 0.55} strokeWidth={hot ? 2.5 : 1.6} strokeLinecap="round" />
      })}
      {nodes.map((n) => (
        <g key={n.v}>
          <circle cx={n.x} cy={n.y} r={15} fill="var(--color-chrome)" stroke={n.hot ? 'var(--color-s3)' : 'white'} strokeOpacity={n.hot ? 1 : 0.7} strokeWidth={n.hot ? 2.5 : 1.6} />
          <text x={n.x} y={n.y} dy="0.35em" textAnchor="middle" fill="white" style={{ fontSize: 13, fontWeight: 600 }}>
            {n.v}
          </text>
        </g>
      ))}
      {/* sift-up arrow, drawn by hand */}
      <path d="M182 168 C 150 190, 118 160, 104 112" fill="none" stroke="var(--color-s1)" strokeWidth={2.2} strokeLinecap="round" />
      <path d="M98 122 L104 110 L113 120" fill="none" stroke="var(--color-s1)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      <text x="196" y="190" fill="var(--color-s1)" style={{ fontSize: 13, fontStyle: 'italic' }}>
        insert 1, sift up
      </text>
      {/* the same heap as an array */}
      {['1', '2', '3', '9', '5', '8', '4'].map((v, i) => (
        <g key={i}>
          <rect x={60 + i * 40} y={210} width={36} height={26} rx={4} fill="none" stroke="white" strokeOpacity={0.5} strokeWidth={1.4} />
          <text x={78 + i * 40} y={223} dy="0.35em" textAnchor="middle" fill="white" fillOpacity={0.85} style={{ fontSize: 12 }}>
            {v}
          </text>
        </g>
      ))}
    </svg>
  )
}

const STUDENTS = [
  { name: 'Ana Costa', series: 6, hand: '1 min' },
  { name: 'Leo Brandt', series: 2, hand: 'just now' },
]

export function ClassroomVisual() {
  return (
    <AppFrame path="/room/dsb-clss-hpv" dark>
      <RoomTopBar name="Data structures, section B" kind="Classroom" icon={GraduationCap} elapsed="41:08" count={38} />
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,212px)]">
        <div className="min-w-0 p-2">
          <div className="overflow-hidden rounded-[10px] border border-white/10">
            <div className="flex items-center gap-0.5 overflow-hidden border-b border-white/10 px-1.5 py-1.5">
              {TOOLS.map((T, i) => (
                <span key={i} className={cn('grid size-6 shrink-0 place-items-center rounded-md', i === 0 ? 'bg-white text-ink-fixed' : 'text-white/65', i > 5 && 'hidden sm:grid')}>
                  <T className="size-3.5" />
                </span>
              ))}
              <span className="mx-1 h-4 w-px shrink-0 bg-white/15" />
              {SWATCH.map((c, i) => (
                <span key={c} className={cn('size-3.5 shrink-0 rounded-full', i === 1 && 'ring-2 ring-white/70 ring-offset-1 ring-offset-chrome')} style={{ background: c }} />
              ))}
              <span className="ml-auto hidden shrink-0 items-center gap-1 text-[10.5px] text-white/60 lg:inline-flex">
                <Download className="size-3" />
                PNG
                <Printer className="ml-1.5 size-3" />
                PDF
              </span>
            </div>
            <div className="bg-white/[0.02] px-3 pt-2">
              <HeapDrawing />
            </div>
            <div className="flex items-center gap-1 border-t border-white/10 px-1.5 py-1.5 text-[11px]">
              <span className="rounded-md px-2 py-0.5 text-white/55">Page 1</span>
              <span className="rounded-md bg-white/10 px-2 py-0.5 text-white">Heap insert</span>
              <span className="rounded-md px-2 py-0.5 text-white/55">Page 3</span>
              <span className="grid size-5 place-items-center rounded-md text-white/55">
                <Plus className="size-3" />
              </span>
              <span className="ml-auto text-white/45">Students follow your page</span>
            </div>
          </div>
        </div>
        <aside className="border-t border-white/10 md:border-l md:border-t-0">
          <div className="border-b border-white/10 px-3 py-3">
            <p className="text-[12px] font-medium">Host controls</p>
            <p className="mt-0.5 text-[10.5px] leading-snug text-white/50">Apply to everyone except you.</p>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[10.5px] md:grid-cols-1">
              {['Mute all students', 'Turn off student cameras', 'Lower all hands'].map((b) => (
                <span key={b} className="truncate rounded-md bg-white/10 px-2 py-1 text-center text-white/85">
                  {b}
                </span>
              ))}
            </div>
            <div className="mt-3 flex flex-col gap-2 text-[11px] text-white/80">
              <span className="flex items-center justify-between gap-2">
                Students can share their screen
                <MockSwitch on={false} onDark />
              </span>
              <span className="flex items-center justify-between gap-2">
                Students can draw on the whiteboard
                <MockSwitch on={false} onDark />
              </span>
            </div>
          </div>
          <div className="px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[11.5px] font-medium">
              <Hand className="size-3.5 text-dawn" />
              Raised hands <span className="tnum text-white/50">2</span>
            </p>
            <ul className="mt-1.5 flex flex-col gap-1.5">
              {STUDENTS.map((s) => (
                <li key={s.name} className="flex items-center gap-2 text-[11px]">
                  <Initials name={s.name} series={s.series} size={20} />
                  <span className="min-w-0 flex-1 truncate">{s.name}</span>
                  <span className="tnum text-white/45">{s.hand}</span>
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px]">Lower</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-white/50">
              <span className="tnum">35</span> students, cameras off
            </p>
          </div>
        </aside>
      </div>
      <RoomControls stage="board" panel="people" />
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Scheduling and invites                                              */
/* ------------------------------------------------------------------ */

type Reply = 'accepted' | 'pending' | 'declined'

const AGENDA: { day: string; items: { time: string; title: string; where: string; who: Parameters<typeof FaceStack>[0]['who']; more?: number; state: 'ended' | 'live' | 'later'; replies?: string }[] }[] = [
  {
    day: 'Today',
    items: [
      { time: '09:30', title: 'Product standup', where: 'Meeting in Product standup', who: ['dana', 'ryan', 'megan', 'paige'], state: 'ended' },
      { time: '14:00', title: 'Frontend interview: Maya Carter', where: 'Interview in Frontend interview, round 2', who: ['dana', 'paige'], more: 1, state: 'live' },
      { time: '16:30', title: 'Lecture 14: heaps and priority queues', where: 'Classroom in Data structures, section B', who: ['sam', 'abigail'], more: 36, state: 'later', replies: '31 accepted' },
    ],
  },
  {
    day: 'Tomorrow',
    items: [{ time: '11:00', title: 'Pricing review with sales', where: 'Meeting in Product standup', who: ['lena', 'alex', 'tomas'], state: 'later', replies: '2 waiting' }],
  },
]

const INVITES: { label: string; reply: Reply; who?: Parameters<typeof Face>[0]['who'] }[] = [
  { label: 'Megan Taylor', reply: 'accepted', who: 'megan' },
  { label: 'Sam Oliver', reply: 'accepted', who: 'sam' },
  { label: 'Abigail Brooks', reply: 'pending', who: 'abigail' },
  { label: 'r.kim@harborpine.example', reply: 'declined' },
]

const REPLY_TONE: Record<Reply, 'good' | 'neutral' | 'critical'> = { accepted: 'good', pending: 'neutral', declined: 'critical' }
const REPLY_TEXT: Record<Reply, string> = { accepted: 'Accepted', pending: 'Pending', declined: 'Declined' }

export function ScheduleVisual() {
  return (
    <Layered
      base={
        <AppFrame path="/app/meet">
          <div className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="heading text-[15px] text-ink">Upcoming sessions</p>
                <p className="text-[12px] text-ink-3">9 scheduled, today and ahead</p>
              </div>
              <span className="inline-flex h-8 items-center gap-1 rounded-[var(--radius-control)] bg-night-fill px-3 text-[12.5px] font-medium text-white">
                <Plus className="size-3.5" />
                Schedule
              </span>
            </div>
            <div className="mt-3 overflow-hidden rounded-[10px] border border-line">
              {AGENDA.map((g) => (
                <div key={g.day}>
                  <p className="border-b border-line-soft bg-paper px-3 py-1 text-[11.5px] font-medium text-ink-2">{g.day}</p>
                  <ul className="divide-y divide-line-soft">
                    {g.items.map((s) => (
                      <li key={s.title} className={cn('grid grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2.5', s.state === 'ended' && 'opacity-60')}>
                        <span className="tnum text-[12.5px] font-medium text-ink">{s.time}</span>
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-medium text-ink">{s.title}</span>
                          <span className="flex items-center gap-2 text-[11.5px] text-ink-3">
                            <span className="hidden truncate sm:inline">{s.where}</span>
                            <span className="sm:hidden">
                              <FaceStack who={s.who} size={16} more={s.more} />
                            </span>
                          </span>
                        </span>
                        <span className="flex items-center gap-2.5">
                          <span className="hidden md:block">
                            <FaceStack who={s.who} size={20} more={s.more} />
                          </span>
                          {s.state === 'live' ? (
                            <span className="inline-flex h-7 items-center gap-1.5 rounded-[var(--radius-control)] bg-dawn px-2.5 text-[12px] font-semibold text-ink-fixed">
                              <span className="size-1.5 rounded-full bg-ink-fixed" />
                              Join
                            </span>
                          ) : s.state === 'later' ? (
                            <span className="hidden text-[11.5px] text-ink-3 sm:inline">{s.replies}</span>
                          ) : (
                            <span className="text-[11.5px] text-ink-3">Ended</span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </AppFrame>
      }
      float={
        <FloatCard className="p-4">
          <p className="heading text-[14px] text-ink">Invite people to Design critique</p>
          <div className="mt-3 flex items-center gap-2 rounded-[var(--radius-control)] border border-line bg-paper px-2.5 py-1.5 text-[11.5px] text-ink-2">
            <span className="min-w-0 flex-1 truncate">daylinka.com/room/dsg-crit-mnb</span>
            <Copy className="size-3.5 shrink-0 text-ink-3" />
          </div>
          <p className="mt-3 text-[11.5px] text-ink-3">Design critique: dark theme, Thursday at 15:00</p>
          <ul className="mt-1.5 divide-y divide-line-soft">
            {INVITES.map((i) => (
              <li key={i.label} className="flex items-center gap-2 py-1.5 text-[12.5px]">
                {i.who ? <Face who={i.who} size={20} /> : <Initials name="R K" series={7} size={20} />}
                <span className="min-w-0 flex-1 truncate text-ink">{i.label}</span>
                <Chip tone={REPLY_TONE[i.reply]}>{REPLY_TEXT[i.reply]}</Chip>
              </li>
            ))}
          </ul>
        </FloatCard>
      }
    />
  )
}

/* ------------------------------------------------------------------ */
/* Lobby and the password gate                                         */
/* ------------------------------------------------------------------ */

export function LobbyVisual() {
  return (
    <Layered
      align="left"
      base={
        <AppFrame path="/room/bkd-loop-gqx">
          <div className="grid grid-cols-1 gap-5 p-4 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] sm:p-5">
            <div>
              <div className="relative overflow-hidden rounded-[12px] bg-chrome">
                <VideoTile name="Ryan Mitchell" series={3} className="rounded-none" />
                <div className="absolute inset-x-0 bottom-2.5 flex justify-center gap-2">
                  <span className="grid size-8 place-items-center rounded-full bg-white/15 text-white">
                    <Mic className="size-3.5" />
                  </span>
                  <span className="grid size-8 place-items-center rounded-full bg-white/15 text-white">
                    <Video className="size-3.5" />
                  </span>
                </div>
              </div>
              <div className="mt-2.5 flex items-center gap-2 text-[11.5px] text-ink-3">
                <Mic className="size-3.5" />
                <span className="flex h-3 flex-1 items-end gap-[3px]">
                  {[3, 6, 9, 7, 11, 8, 5, 9, 12, 6, 4, 3, 2, 2, 1, 1, 1, 1].map((h, i) => (
                    <span key={i} className={cn('flex-1 rounded-[1px]', i < 11 ? 'bg-good' : 'bg-line')} style={{ height: `${Math.max(2, h)}px` }} />
                  ))}
                </span>
              </div>
            </div>
            <div className="min-w-0">
              <p className="heading text-[18px] text-ink">Backend interview loop</p>
              <p className="mt-0.5 text-[12px] text-ink-3">Interview room, hosted by Dana Whitfield</p>
              <p className="mt-2 inline-flex rounded-md bg-night-soft px-2 py-0.5 text-[11.5px] text-night">Backend interview: Go systems, 15:00 to 16:00</p>
              <div className="mt-3 flex flex-col gap-2.5 text-[12px]">
                {[
                  ['Your name', 'Ryan Mitchell'],
                  ['Microphone', 'Built-in microphone'],
                  ['Camera', 'Built-in camera'],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="font-medium text-ink-2">{label}</p>
                    <p className="mt-1 flex items-center justify-between rounded-[var(--radius-control)] border border-line px-2.5 py-1.5 text-ink">
                      <span className="truncate">{value}</span>
                      {label !== 'Your name' && <ChevronDown className="size-3.5 shrink-0 text-ink-3" />}
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-3.5 grid h-9 place-items-center rounded-[var(--radius-control)] bg-night-fill text-[13px] font-medium text-white">Join room</p>
            </div>
          </div>
        </AppFrame>
      }
      float={
        <FloatCard className="p-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-night-soft text-night">
              <KeyRound className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-ink">Backend interview loop</p>
              <p className="truncate text-[11.5px] text-ink-3">Interview room, hosted by Dana Whitfield</p>
            </div>
          </div>
          <p className="mt-3 text-[12px] font-medium text-ink-2">Room password</p>
          <span className="tnum mt-1 flex h-8 items-center rounded-[var(--radius-control)] border border-night px-2.5 text-[13px] tracking-[0.2em] text-ink ring-2 ring-night/15">••••••••</span>
          <p className="mt-1 text-[11px] text-ink-3">It’s in the invite you received.</p>
          <p className="mt-3 flex justify-end">
            <span className="inline-flex h-8 items-center rounded-[var(--radius-control)] bg-night-fill px-3 text-[12.5px] font-medium text-white">Continue to the lobby</span>
          </p>
        </FloatCard>
      }
    />
  )
}
