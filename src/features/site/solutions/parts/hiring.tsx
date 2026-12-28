import { Check, Clock, Lock, MessageSquare, Mic, MonitorUp, PenTool, PhoneOff, Search, SquareCode, Users, Video } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Face, MockPanel, MockTag } from './mock'

/* Fictional company: Orrin Bay Robotics, hiring a senior frontend engineer. Candidate: Nora Hadley. */

type Tok = { t: string; k?: 'kw' | 'fn' | 'str' | 'num' | 'cm' }

const CODE: Tok[][] = [
  [{ t: '# Question: Fewest meeting rooms (medium)', k: 'cm' }],
  [{ t: 'def ', k: 'kw' }, { t: 'min_rooms', k: 'fn' }, { t: '(meetings):' }],
  [{ t: '    starts = ' }, { t: 'sorted', k: 'fn' }, { t: '(m[' }, { t: '0', k: 'num' }, { t: '] ' }, { t: 'for ', k: 'kw' }, { t: 'm ' }, { t: 'in ', k: 'kw' }, { t: 'meetings)' }],
  [{ t: '    ends = ' }, { t: 'sorted', k: 'fn' }, { t: '(m[' }, { t: '1', k: 'num' }, { t: '] ' }, { t: 'for ', k: 'kw' }, { t: 'm ' }, { t: 'in ', k: 'kw' }, { t: 'meetings)' }],
  [{ t: '    rooms = busiest = e = ' }, { t: '0', k: 'num' }],
  [{ t: '    for ', k: 'kw' }, { t: 's ' }, { t: 'in ', k: 'kw' }, { t: 'starts:' }],
  [{ t: '        while ', k: 'kw' }, { t: 'e < ' }, { t: 'len', k: 'fn' }, { t: '(ends) ' }, { t: 'and ', k: 'kw' }, { t: 'ends[e] <= s:' }],
  [{ t: '            rooms -= ' }, { t: '1', k: 'num' }, { t: '; e += ' }, { t: '1', k: 'num' }],
  [{ t: '        rooms += ' }, { t: '1', k: 'num' }],
  [{ t: '        busiest = ' }, { t: 'max', k: 'fn' }, { t: '(busiest, rooms)' }],
  [{ t: '    return ', k: 'kw' }, { t: 'busiest' }],
]

const TOK_CLASS: Record<NonNullable<Tok['k']>, string> = {
  kw: 'text-s5',
  fn: 'text-s3',
  str: 'text-s4',
  num: 'text-s4',
  cm: 'text-white/40',
}

/** Hero: an interview room with the shared editor and the interviewer's private notes. */
export function InterviewRoomMock() {
  return (
    <div className="on-dark overflow-hidden rounded-[var(--radius-showcase)] bg-chrome p-3 text-white shadow-[0_40px_80px_-40px_rgba(14,26,43,0.55)]" aria-hidden>
      <div className="flex items-center gap-2 px-1.5 pb-3 pt-0.5 text-[12px]">
        <span className="truncate font-medium">Senior frontend, technical round</span>
        <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 text-[10.5px] text-white/75">Interview</span>
        <span className="tnum ml-auto shrink-0 text-white/55">00:31:46</span>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[7rem_minmax(0,1fr)]">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-1">
          {[
            { n: 'Nora Hadley', i: 2, speaking: true, label: 'Candidate' },
            { n: 'Kevin Mercer', i: 1, label: 'You' },
          ].map((p) => (
            <div key={p.n} className={cn('relative grid aspect-video place-items-center rounded-lg bg-white/[0.07] sm:aspect-[4/3]', p.speaking && 'ring-2 ring-inset ring-dawn')}>
              <Face name={p.n} i={p.i} size={30} />
              <span className="absolute bottom-1.5 left-1.5 rounded bg-chrome/80 px-1.5 py-0.5 text-[10px] text-white/85">{p.label}</span>
            </div>
          ))}
        </div>
        <div className="flex min-w-0 flex-col overflow-hidden rounded-xl bg-white/[0.05]">
          <div className="flex items-center gap-1 border-b border-white/10 px-2.5 text-[11.5px]">
            {['Code', 'Whiteboard', 'Chat'].map((t, i) => (
              <span key={t} className={i === 0 ? 'border-b-2 border-dawn px-2 py-2 text-white' : 'px-2 py-2 text-white/50'}>
                {t}
              </span>
            ))}
            <span className="ml-auto rounded bg-white/10 px-2 py-0.5 text-[10.5px] text-white/70">Python</span>
          </div>
          <pre className="overflow-hidden px-3 py-2.5 font-mono text-[10.5px] leading-[1.75] sm:text-[11px]">
            {CODE.map((line, i) => (
              <div key={i} className="flex">
                <span className="tnum mr-3 w-4 shrink-0 text-right text-white/25">{i + 1}</span>
                <span className="whitespace-pre">
                  {line.map((tok, j) => (
                    <span key={j} className={tok.k ? TOK_CLASS[tok.k] : 'text-white/85'}>
                      {tok.t}
                    </span>
                  ))}
                </span>
              </div>
            ))}
          </pre>
          <div className="border-t border-white/10 px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[10.5px] text-white/55">
              <Lock className="size-3" />
              Private notes, only you can see these
            </p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/85">Sorted both lists without a hint. Caught the equal start and end case on her own. Next: what if meetings arrive as a stream?</p>
          </div>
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

interface Stage {
  name: string
  when: string
  length: string
  room: string
  icon: LucideIcon
  who: { n: string; i: number }
  state: 'done' | 'now' | 'accepted' | 'waiting'
  stateText: string
}

const STAGES: Stage[] = [
  { name: 'Recruiter screen', when: 'Mon 10:00', length: '30 min', room: 'Meeting room', icon: Users, who: { n: 'Sarah Ingram', i: 5 }, state: 'done', stateText: 'Scorecard in' },
  { name: 'Technical', when: 'Tue 14:00', length: '60 min', room: 'Interview, Python', icon: SquareCode, who: { n: 'Kevin Mercer', i: 1 }, state: 'done', stateText: 'Scorecard in' },
  { name: 'System design', when: 'Wed 11:00', length: '45 min', room: 'Whiteboard', icon: PenTool, who: { n: 'Ellen Dempsey', i: 7 }, state: 'now', stateText: 'In progress' },
  { name: 'Team conversation', when: 'Thu 16:00', length: '30 min', room: 'Meeting room', icon: MessageSquare, who: { n: 'Jonas Weber', i: 3 }, state: 'accepted', stateText: 'Accepted' },
  { name: 'Debrief', when: 'Fri 09:30', length: '30 min', room: 'Hiring team', icon: Users, who: { n: 'Kevin Mercer', i: 1 }, state: 'waiting', stateText: 'Needs 2 scorecards' },
]

/** One candidate's loop across a week: five stages, each with a room, an interviewer and a state. */
export function LoopBoardMock() {
  return (
    <div className="overflow-hidden rounded-[var(--radius-showcase)] border border-line bg-surface" aria-hidden>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line-soft px-5 py-4">
        <Face name="Nora Hadley" i={2} size={34} />
        <div className="min-w-0">
          <p className="text-[14px] font-semibold text-ink">Nora Hadley</p>
          <p className="text-[12px] text-ink-3">Senior frontend engineer, loop 1 of 1</p>
        </div>
        <div className="ml-auto flex flex-wrap gap-1.5">
          <MockTag tone="night">HIR-31</MockTag>
          <MockTag>5 stages, 3 hours 15 min</MockTag>
        </div>
      </div>
      <ol className="grid grid-cols-1 divide-y divide-line-soft md:grid-cols-5 md:divide-x md:divide-y-0">
        {STAGES.map((s, i) => (
          <li key={s.name} className={cn('relative flex min-w-0 flex-col gap-3 px-5 py-4', s.state === 'now' && 'bg-dawn-soft/40')}>
            {s.state === 'now' && <span className="absolute inset-x-0 top-0 h-0.5 bg-dawn" />}
            <div className="flex items-center justify-between gap-2">
              <span className="tnum text-[11px] font-medium text-ink-3">Stage {i + 1}</span>
              <s.icon className="size-3.5 text-ink-3" />
            </div>
            <div>
              <p className="heading text-[14px] text-ink">{s.name}</p>
              <p className="tnum mt-0.5 text-[11.5px] text-ink-3">
                {s.when}, {s.length}
              </p>
              <p className="mt-0.5 text-[11.5px] text-ink-3">{s.room}</p>
            </div>
            <div className="mt-auto flex items-center gap-2">
              <Face name={s.who.n} i={s.who.i} size={22} />
              <span className="min-w-0 truncate text-[11.5px] text-ink-2">{s.who.n}</span>
            </div>
            <MockTag tone={s.state === 'done' ? 'good' : s.state === 'now' ? 'dawn' : s.state === 'accepted' ? 'night' : 'warn'} className="self-start">
              {s.state === 'done' && <Check className="size-3" />}
              {s.state === 'waiting' && <Clock className="size-3" />}
              {s.stateText}
            </MockTag>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Difficulty({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span className="flex items-end gap-0.5">
      {[1, 2, 3].map((n) => (
        <span key={n} className={cn('w-1 rounded-sm', n <= level ? 'bg-night-fill' : 'bg-line')} style={{ height: 4 + n * 3 }} />
      ))}
    </span>
  )
}

/** The question bank with search, difficulty and tags. */
export function QuestionBankMock() {
  const qs: { t: string; d: 1 | 2 | 3; tags: string[] }[] = [
    { t: 'Fewest meeting rooms', d: 2, tags: ['sorting', 'intervals'] },
    { t: 'Debounce a search box', d: 1, tags: ['async', 'timers'] },
    { t: 'LRU cache', d: 2, tags: ['hash map', 'linked list'] },
    { t: 'Design a rate limiter', d: 3, tags: ['system design'] },
    { t: 'Flatten nested comments', d: 1, tags: ['recursion', 'trees'] },
  ]
  return (
    <MockPanel title="Question bank" meta="24 questions">
      <div className="flex flex-wrap items-center gap-2 border-b border-line-soft px-4 py-3">
        <span className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-md border border-line bg-surface px-2.5 text-[12px] text-ink-3">
          <Search className="size-3.5 shrink-0" />
          <span className="truncate">Search questions and tags</span>
        </span>
        <span className="flex rounded-md bg-ink/[0.06] p-0.5 text-[11.5px]">
          {['All', 'Easy', 'Medium', 'Hard'].map((f, i) => (
            <span key={f} className={cn('rounded px-2 py-1', i === 0 ? 'bg-surface text-ink shadow-sm' : 'text-ink-3')}>
              {f}
            </span>
          ))}
        </span>
      </div>
      <ul className="divide-y divide-line-soft">
        {qs.map((q) => (
          <li key={q.t} className="flex items-center gap-3 px-4 py-2.5">
            <Difficulty level={q.d} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-medium text-ink">{q.t}</span>
              <span className="mt-1 flex flex-wrap gap-1">
                {q.tags.map((t) => (
                  <MockTag key={t}>{t}</MockTag>
                ))}
              </span>
            </span>
            <span className="hidden shrink-0 text-[11.5px] text-night sm:block">Add to editor</span>
          </li>
        ))}
      </ul>
    </MockPanel>
  )
}

/** A scheduled stage with its invitees and their replies. */
export function ScheduleMock() {
  const invitees = [
    { e: 'nora.haddad@mailbox.example', s: 'Accepted', tone: 'good' as const },
    { e: 'ellen@orrinbay.example', s: 'Accepted', tone: 'good' as const },
    { e: 'jonas@orrinbay.example', s: 'Awaiting a reply', tone: 'warn' as const },
  ]
  return (
    <MockPanel title="System design, Nora Hadley" meta="Wed 11:00–11:45">
      <div className="flex flex-wrap gap-1.5 border-b border-line-soft px-4 py-3">
        <MockTag tone="night">
          <Lock className="size-3" />
          Invite-only
        </MockTag>
        <MockTag>Password required</MockTag>
        <MockTag>Reminder 10 min before</MockTag>
      </div>
      <ul className="divide-y divide-line-soft">
        {invitees.map((x) => (
          <li key={x.e} className="flex items-center justify-between gap-3 px-4 py-2.5">
            <span className="min-w-0 truncate text-[12.5px] text-ink">{x.e}</span>
            <MockTag tone={x.tone}>{x.s}</MockTag>
          </li>
        ))}
      </ul>
      <p className="border-t border-line-soft px-4 py-2.5 text-[11.5px] text-ink-3">Each invitee gets the time and the room link, and their reply shows up here.</p>
    </MockPanel>
  )
}

/** The candidate's task, collecting one scorecard per interviewer. */
export function DebriefTaskMock() {
  const cards = [
    { n: 'Sarah Ingram', i: 5, stage: 'Recruiter screen', call: 'Hire', tone: 'good' as const, text: 'Clear reasons for moving, and the range works. Wants more ownership of design systems.' },
    { n: 'Kevin Mercer', i: 1, stage: 'Technical', call: 'Strong hire', tone: 'good' as const, text: 'Solved it in 25 minutes and tested the edge cases unprompted. Explained trade-offs without jargon.' },
  ]
  return (
    <MockPanel title="HIR-31 Nora Hadley, senior frontend" meta="Due Fri">
      <div className="flex flex-wrap gap-1.5 border-b border-line-soft px-4 py-3">
        <MockTag tone="night">Review</MockTag>
        <MockTag>hiring</MockTag>
        <MockTag>scorecard</MockTag>
        <MockTag>frontend</MockTag>
      </div>
      <ul className="divide-y divide-line-soft">
        {cards.map((c) => (
          <li key={c.n} className="flex gap-3 px-4 py-3">
            <Face name={c.n} i={c.i} size={26} />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]">
                <span className="font-semibold text-ink">{c.n}</span>
                <span className="text-ink-3">{c.stage}</span>
                <MockTag tone={c.tone}>{c.call}</MockTag>
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink-2">{c.text}</p>
            </div>
          </li>
        ))}
        <li className="flex items-center gap-3 px-4 py-3 text-[12px] text-ink-3">
          <Face name="Ellen Dempsey" i={7} size={26} className="opacity-60" />
          <span className="min-w-0 flex-1">System design scorecard due today at 17:00</span>
        </li>
        <li className="flex items-center gap-3 px-4 py-3 text-[12px] text-ink-3">
          <Face name="Jonas Weber" i={3} size={26} className="opacity-60" />
          <span className="min-w-0 flex-1">Team conversation is on Thursday</span>
        </li>
      </ul>
    </MockPanel>
  )
}
