import { AlertTriangle, CalendarClock, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../blocks'
import { Face, MockPanel, MockTag } from './mock'

/* Fictional company: Saltmarsh Labs, five people across five time zones. Offsets are fixed (no daylight saving in these cities). */

export interface Teammate {
  name: string
  role: string
  city: string
  /** Hours ahead of GMT */
  offset: number
  i: number
  presence: 'online' | 'busy' | 'away' | 'offline'
  status: string
}

export const TEAM: Teammate[] = [
  { name: 'Amy Owens', role: 'Product lead', city: 'Accra', offset: 0, i: 1, presence: 'online', status: 'Writing the release notes' },
  { name: 'Charlie Evans', role: 'Mobile engineer', city: 'Lagos', offset: 1, i: 3, presence: 'busy', status: 'In a session until 11:00' },
  { name: 'Isaac Kemp', role: 'Data engineer', city: 'Helsinki', offset: 2, i: 7, presence: 'online', status: 'Export job running' },
  { name: 'Will Lambert', role: 'Product designer', city: 'Singapore', offset: 8, i: 5, presence: 'offline', status: 'Signed off at 18:00' },
  { name: 'Tiago Rocha', role: 'Backend engineer', city: 'São Paulo', offset: -3, i: 2, presence: 'offline', status: 'Starts at 09:00 local' },
]

/** Working hours are 09:00–17:30 local for everyone. */
export const WORK_START = 9
export const WORK_END = 17.5
/** "Now" in the mockups: 10:20 at GMT+0 */
export const NOW_GMT = 10 + 20 / 60

export function fmtHour(h: number) {
  const m = Math.round((((h % 24) + 24) % 24) * 60)
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

export function gmtLabel(offset: number) {
  if (offset === 0) return 'GMT+0'
  const sign = offset > 0 ? '+' : '−'
  const abs = Math.abs(offset)
  return `GMT${sign}${Math.floor(abs)}${abs % 1 ? `:${String(Math.round((abs % 1) * 60)).padStart(2, '0')}` : ''}`
}

/** Working hours of one person as segments on a 0–24 GMT axis (may wrap past midnight). */
function workSegments(offset: number) {
  const start = WORK_START - offset
  const end = WORK_END - offset
  const norm = (h: number) => ((h % 24) + 24) % 24
  const s = norm(start)
  const e = norm(end)
  return s < e ? [[s, e]] : [[s, 24], [0, e]]
}

const PRESENCE: Record<Teammate['presence'], { dot: string; label: string }> = {
  online: { dot: 'bg-good', label: 'Online' },
  busy: { dot: 'bg-critical', label: 'Busy' },
  away: { dot: 'bg-warn', label: 'Away' },
  offline: { dot: 'bg-ink-3/50', label: 'Offline' },
}

function HourTrack({ offset, className }: { offset: number; className?: string }) {
  return (
    <span className={cn('relative block h-2.5 rounded-full bg-line-soft', className)}>
      {workSegments(offset).map(([a, b]) => (
        <span key={a} className="absolute inset-y-0 rounded-full bg-night/70" style={{ left: `${(a! / 24) * 100}%`, width: `${((b! - a!) / 24) * 100}%` }} />
      ))}
      <span className="absolute -inset-y-1.5 w-0.5 rounded-full bg-dawn" style={{ left: `${(NOW_GMT / 24) * 100}%` }} />
    </span>
  )
}

/** Hero: the People directory as a team clock, with local times and working hours on one axis. */
export function TeamClockMock() {
  return (
    <AppFrame path="/app/team">
      <div className="flex items-center justify-between gap-3 border-b border-line-soft px-4 py-2.5">
        <p className="text-[12.5px] font-semibold text-ink">Saltmarsh Labs</p>
        <p className="tnum text-[11.5px] text-ink-3">
          Shown in GMT+0, now <span className="font-semibold text-ink">10:20</span>
        </p>
      </div>
      <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-4 border-b border-line-soft px-4 pb-1.5 pt-2.5 sm:grid">
        <span className="text-[11px] text-ink-3">Person and local time</span>
        <span className="tnum flex justify-between text-[10px] text-ink-3">
          <span>00</span>
          <span>06</span>
          <span>12</span>
          <span>18</span>
          <span>24</span>
        </span>
      </div>
      <ul className="divide-y divide-line-soft">
        {TEAM.map((t) => (
          <li key={t.name} className="grid grid-cols-1 gap-2.5 px-4 py-3 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] sm:items-center sm:gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="relative shrink-0">
                <Face name={t.name} i={t.i} size={30} />
                <span className={cn('absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-surface', PRESENCE[t.presence].dot)} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[12.5px] font-semibold text-ink">{t.name}</span>
                  <span className="tnum shrink-0 text-[13px] font-semibold text-ink">{fmtHour(NOW_GMT + t.offset)}</span>
                </p>
                <p className="flex items-baseline justify-between gap-2 text-[11px] text-ink-3">
                  <span className="truncate">{t.status}</span>
                  <span className="tnum shrink-0">
                    {t.city}, {gmtLabel(t.offset)}
                  </span>
                </p>
              </div>
            </div>
            <HourTrack offset={t.offset} />
          </li>
        ))}
      </ul>
    </AppFrame>
  )
}

/** One session, seen in three display zones. */
export function DisplayZoneMock() {
  const views = [
    { who: 'Amy Owens', i: 1, zone: 'GMT+0', note: 'Workspace default', time: '14:00', day: 'Thursday', outside: false },
    { who: 'Tiago Rocha', i: 2, zone: 'GMT−3, São Paulo', note: 'Switched in Settings', time: '11:00', day: 'Thursday', outside: false },
    { who: 'Will Lambert', i: 5, zone: 'GMT+8, Singapore', note: 'Switched in Settings', time: '22:00', day: 'Thursday', outside: true },
  ]
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      <div className="rounded-[var(--radius-panel)] border border-line bg-surface px-4 py-3">
        <p className="text-[11.5px] text-ink-3">Meet session</p>
        <p className="text-[14px] font-semibold text-ink">Sprint review</p>
        <p className="tnum text-[12px] text-ink-2">One moment in time, 45 minutes</p>
      </div>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {views.map((v) => (
          <li key={v.who} className="rounded-[var(--radius-panel)] border border-line bg-surface p-3.5">
            <div className="flex items-center gap-2">
              <Face name={v.who} i={v.i} size={22} />
              <span className="truncate text-[12px] font-medium text-ink">{v.who}</span>
            </div>
            <p className="tnum mt-3 text-[28px] font-bold leading-none text-ink stretch-cond">{v.time}</p>
            <p className="mt-1 text-[11.5px] text-ink-3">{v.day}</p>
            <p className="tnum mt-2 text-[11.5px] text-ink-2">{v.zone}</p>
            <p className="text-[11px] text-ink-3">{v.note}</p>
            {v.outside && (
              <MockTag tone="warn" className="mt-2">
                <AlertTriangle className="size-3" />
                After 17:30 local
              </MockTag>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Everyone's working hours on one GMT axis, with the overlap windows marked. */
export function OverlapMock() {
  const windows = [
    { from: 9, to: 12, label: 'Accra, Lagos, Helsinki' },
    { from: 12, to: 16.5, label: 'Accra, Lagos, São Paulo' },
  ]
  return (
    <div className="rounded-[var(--radius-showcase)] border border-line bg-surface p-5 sm:p-6" aria-hidden>
      <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
        <span />
        <div className="relative mb-2 h-4">
          {[0, 6, 12, 18, 24].map((h) => (
            <span key={h} className="tnum absolute -translate-x-1/2 text-[10.5px] text-ink-3" style={{ left: `${(h / 24) * 100}%` }}>
              {String(h).padStart(2, '0')}
            </span>
          ))}
        </div>
        {TEAM.map((t) => (
          <div key={t.name} className="contents">
            <span className="flex items-center gap-2 py-2">
              <Face name={t.name} i={t.i} size={20} />
              <span className="truncate text-[12px] text-ink">{t.city}</span>
            </span>
            <div className="relative flex items-center py-2">
              {windows.map((w) => (
                <span key={w.from} className="absolute inset-y-0 bg-night-soft" style={{ left: `${(w.from / 24) * 100}%`, width: `${((w.to - w.from) / 24) * 100}%` }} />
              ))}
              <span className="relative block h-3 w-full rounded-full bg-line-soft">
                {workSegments(t.offset).map(([a, b]) => (
                  <span key={a} className="absolute inset-y-0 rounded-full bg-night-fill" style={{ left: `${(a! / 24) * 100}%`, width: `${((b! - a!) / 24) * 100}%` }} />
                ))}
              </span>
            </div>
          </div>
        ))}
      </div>
      <ul className="mt-5 flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:gap-8">
        {windows.map((w) => (
          <li key={w.from} className="flex items-center gap-2.5 text-[12px] text-ink-2">
            <span className="h-3 w-5 shrink-0 rounded-sm bg-night-soft ring-1 ring-inset ring-night/30" />
            <span>
              <span className="tnum font-semibold text-ink">
                {fmtHour(w.from)}–{fmtHour(w.to)}
              </span>{' '}
              {w.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Reports arriving across the day, in the order the sun reaches each desk. */
export function AsyncReportsMock() {
  const rows = [
    { n: 'Will Lambert', i: 5, gmt: '01:12', local: '09:12 Singapore', text: 'Checkout screens finished. Isaac gets them at the end of my day.', blocked: false },
    { n: 'Isaac Kemp', i: 7, gmt: '07:11', local: '09:11 Helsinki', text: 'Nightly export moved to the new schema, 0 rows lost.', blocked: false },
    { n: 'Charlie Evans', i: 3, gmt: '08:05', local: '09:05 Lagos', text: 'Android build 4.2 ready for review.', blocked: true },
    { n: 'Amy Owens', i: 1, gmt: '09:02', local: '09:02 Accra', text: 'Release notes drafted, waiting on the API change list.', blocked: false },
  ]
  return (
    <MockPanel title="Daily reports, Wednesday" meta="4 of 5 in, due 12:00 GMT+0">
      <ul className="divide-y divide-line-soft">
        {rows.map((r) => (
          <li key={r.n} className="flex gap-3 px-4 py-3">
            <Face name={r.n} i={r.i} size={26} />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-2 text-[12px]">
                <span className="font-semibold text-ink">{r.n}</span>
                <span className="tnum text-ink-3">
                  {r.gmt}, {r.local}
                </span>
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink-2">{r.text}</p>
              {r.blocked && (
                <p className="mt-1 flex items-start gap-1 text-[12px] text-critical-text">
                  <AlertTriangle className="mt-0.5 size-3 shrink-0" />
                  <span className="text-ink">Blocked on the signing key. Tiago has it.</span>
                </p>
              )}
            </div>
          </li>
        ))}
        <li className="flex items-center gap-3 px-4 py-3 text-[12px] text-ink-3">
          <Face name="Tiago Rocha" i={2} size={26} className="opacity-60" />
          <span className="min-w-0 flex-1">Tiago starts at 12:00 GMT+0. His report is due when his day begins.</span>
        </li>
      </ul>
    </MockPanel>
  )
}

/** Rules a remote team leans on, in the words the builder uses. */
export function RemoteRulesMock() {
  const rules = [
    { icon: Zap, when: 'When reports are missing after 12:00', then: 'Send a direct message to the people who haven’t sent one' },
    { icon: Zap, when: 'When a session starts in 10 minutes', then: 'Notify everyone invited, with the room link' },
    { icon: CalendarClock, when: 'Weekdays at 12:30', then: 'Post the team summary in #general' },
    { icon: Zap, when: 'When a task is past its due date', then: 'Notify the assignee and their manager' },
  ]
  return (
    <ul className="flex flex-col gap-2" aria-hidden>
      {rules.map((r) => (
        <li key={r.when} className="flex gap-3 rounded-[var(--radius-panel)] border border-line bg-surface px-4 py-3">
          <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-night-soft text-night">
            <r.icon className="size-3.5" />
          </span>
          <span className="min-w-0 text-[12.5px] leading-snug">
            <span className="block font-medium text-ink">{r.when}</span>
            <span className="block text-ink-2">{r.then}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

export interface Handoff {
  /** Hour at GMT+0 */
  at: number
  from: number
  to: number
  what: string
}

/** Who hands what to whom as the day moves west to east. Indexes into TEAM. */
export const HANDOFFS: Handoff[] = [
  { at: 9.5, from: 3, to: 2, what: 'Checkout screens and copy, ready for the data labels.' },
  { at: 12, from: 2, to: 0, what: 'A fresh export in the new schema, with row counts in his report.' },
  { at: 16.5, from: 1, to: 4, what: 'Android build 4.2, waiting on the signing key and one API fix.' },
  { at: 17.5, from: 0, to: 4, what: 'Release notes drafted. The API change list is the last gap.' },
  { at: 20.5, from: 4, to: 3, what: 'API changes on staging, with a note on the two new fields.' },
]

/** Dark band: everyone's day as lanes on one GMT axis, with handoffs drawn between them. */
export function HandoffLanesMock() {
  return (
    <div className="hidden rounded-[var(--radius-showcase)] border border-white/10 bg-white/[0.03] p-5 md:block" aria-hidden>
      <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-4">
        <span />
        <div className="relative mb-3 h-4">
          {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => (
            <span key={h} className="tnum absolute -translate-x-1/2 text-[10.5px] text-white/50" style={{ left: `${(h / 24) * 100}%` }}>
              {String(h).padStart(2, '0')}
            </span>
          ))}
        </div>
        {TEAM.map((t, row) => (
          <div key={t.name} className="contents">
            <span className="flex items-center gap-2 py-2.5">
              <Face name={t.name} i={t.i} size={20} />
              <span className="truncate text-[12px] text-white/85">{t.city}</span>
            </span>
            <div className="relative flex items-center py-2.5">
              <span className="relative block h-3 w-full rounded-full bg-white/[0.06]">
                {workSegments(t.offset).map(([a, b]) => (
                  <span key={a} className="absolute inset-y-0 rounded-full bg-white/45" style={{ left: `${(a! / 24) * 100}%`, width: `${((b! - a!) / 24) * 100}%` }} />
                ))}
                {HANDOFFS.filter((x) => x.from === row).map((x) => (
                  <span key={x.at} className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-chrome bg-dawn" style={{ left: `${(x.at / 24) * 100}%` }} />
                ))}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

