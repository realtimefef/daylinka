import { useMemo, type ReactNode } from 'react'
import {
  AlertTriangle,
  ArrowUp,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Flame,
  Hash,
  MessageSquare,
  Send,
  Settings2,
  Wand2,
  X,
} from 'lucide-react'
import { CalendarHeatmap } from '@/components/charts/Charts'
import { Progress } from '@/components/ui'
import { AppFrame } from '@/features/site/blocks'
import { addDays, cn, dateKey } from '@/lib/utils'
import { person, PEOPLE, type PersonKey } from './data'
import { Chip, Face, FloatCard, Layered } from './primitives'

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

function ReportTabs({ active, sent = 7, mineSent = true }: { active: 'mine' | 'team' | 'history'; sent?: number; mineSent?: boolean }) {
  const items = [
    { v: 'mine', label: mineSent ? 'My report' : 'Write my report' },
    { v: 'team', label: 'Team', count: sent },
    { v: 'history', label: 'History' },
  ] as const
  return (
    <div className="flex gap-4 border-b border-line text-[12.5px]">
      {items.map((i) => (
        <span key={i.v} className={cn('-mb-px inline-flex items-center gap-1.5 pb-2', active === i.v ? 'border-b-2 border-night font-medium text-ink' : 'text-ink-3')}>
          {i.label}
          {'count' in i && <span className="tnum rounded bg-ink/[0.06] px-1 text-[10.5px] text-ink-3">{i.count}</span>}
        </span>
      ))}
    </div>
  )
}

function PageTop({ children }: { children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="heading text-[16px] text-ink">Daily reports</p>
      {children ?? (
        <span className="hidden h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-line px-2.5 text-[12px] text-ink sm:inline-flex">
          <Settings2 className="size-3.5" />
          Report settings
        </span>
      )}
    </div>
  )
}

function Blocked() {
  return (
    <Chip tone="warn">
      <AlertTriangle className="size-3" />
      Blocked
    </Chip>
  )
}

/* ------------------------------------------------------------------ */
/* Hero: the team's day                                                */
/* ------------------------------------------------------------------ */

const COLLAPSED: { who: PersonKey; time: string; line: string }[] = [
  { who: 'paige', time: '09:12', line: 'Finished the saved cards form and wrote tests for the error states.' },
  { who: 'lena', time: '09:20', line: 'Sent the renewal proposal and booked the follow-up call.' },
  { who: 'sam', time: '09:48', line: 'Wrote the regression checklist for release 4.2.' },
  { who: 'megan', time: '10:04', line: 'Ran three usability sessions and shared the notes in #design.' },
]

const STRIP = [
  { label: 'Sent', value: '7', of: 'of 9', progress: 78 },
  { label: 'Not sent', value: '2', sub: 'All late' },
  { label: 'Blockers', value: '1', sub: 'Listed first below' },
  { label: 'Average mood', value: 'Good', sub: '4.1 of 5' },
]

export function ReportsHeroVisual() {
  return (
    <AppFrame path="/app/reports">
      <div className="p-3.5 sm:p-4">
        <PageTop />
        <div className="mt-3">
          <ReportTabs active="team" />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1">
            <ChevronLeft className="size-4 text-ink-3" />
            <span className="tnum rounded-[var(--radius-control)] border border-line px-2 py-1 text-[11.5px] text-ink">Mon, Oct 26</span>
            <ChevronRight className="size-4 text-ink-3/50" />
          </span>
          <span className="flex items-center gap-1.5 text-[11.5px]">
            <span className="inline-flex h-7 items-center gap-1 rounded-[var(--radius-control)] border border-line px-2 text-ink">
              <Download className="size-3.5" />
              <span className="hidden sm:inline">Download</span>
            </span>
            <span className="inline-flex h-7 items-center gap-1 rounded-[var(--radius-control)] border border-line px-2 text-ink">
              <Send className="size-3.5" />
              Post summary to #general
            </span>
          </span>
        </div>
        <dl className="mt-3 grid grid-cols-2 overflow-hidden rounded-[10px] border border-line sm:grid-cols-4">
          {STRIP.map((s, i) => (
            <div key={s.label} className={cn('border-line-soft px-3 py-2', i % 2 === 1 && 'border-l', i > 1 && 'border-t sm:border-t-0', i === 2 && 'sm:border-l')}>
              <dt className="truncate text-[11px] text-ink-3">{s.label}</dt>
              <dd className="mt-0.5 text-[17px] font-semibold leading-none text-ink stretch-wide">
                <span className="tnum">{s.value}</span> {s.of && <span className="text-[11.5px] font-normal text-ink-3">{s.of}</span>}
              </dd>
              {s.progress !== undefined ? <Progress value={s.progress} className="mt-1.5 h-1" /> : <dd className="tnum mt-1 truncate text-[10.5px] text-ink-3">{s.sub}</dd>}
            </div>
          ))}
        </dl>
        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_178px]">
          <div className="min-w-0 overflow-hidden rounded-[10px] border border-line">
            <p className="border-b border-line-soft px-3 py-2 text-[12px] font-semibold text-ink">Reports for Monday, October 26</p>
            <div className="border-b border-line-soft">
              <div className="flex items-center gap-2.5 px-3 py-2.5">
                <Face who="ryan" size={28} presence />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-medium text-ink">Ryan Mitchell</span>
                  <span className="block truncate text-[11px] text-ink-3">Backend engineer</span>
                </span>
                <Blocked />
                <span className="tnum hidden text-[11px] text-ink-3 sm:inline">09:31</span>
                <ChevronDown className="size-3.5 rotate-180 text-ink-3" />
              </div>
              <div className="flex flex-col gap-2 px-3 pb-3 sm:pl-[50px]">
                <div className="grid grid-cols-1 gap-2 text-[11.5px] sm:grid-cols-2">
                  <div>
                    <p className="font-medium text-ink-3">Done</p>
                    <p className="mt-0.5 leading-snug text-ink-2">Backfilled 70% of order events into the new warehouse schema.</p>
                  </div>
                  <div>
                    <p className="font-medium text-ink-3">Next</p>
                    <p className="mt-0.5 leading-snug text-ink-2">Finish the backfill and verify row counts against production.</p>
                  </div>
                </div>
                <p className="flex items-start gap-1.5 rounded-[var(--radius-control)] border border-warn/40 bg-warn-soft px-2.5 py-1.5 text-[11.5px] leading-snug text-ink">
                  <AlertTriangle className="mt-px size-3.5 shrink-0 text-warn-text" />
                  <span>
                    <span className="font-medium text-warn-text">Blocker: </span>
                    Staging database is slow; the backfill keeps timing out.
                  </span>
                </p>
                <p className="tnum flex flex-wrap gap-x-4 text-[11px]">
                  <span className="text-ink-3">
                    Mood <span className="text-ink">Okay</span>
                  </span>
                  <span className="text-ink-3">
                    Hours <span className="text-ink">8</span>
                  </span>
                  <span className="text-ink-3">
                    Tasks <span className="text-ink">KAI-102</span>
                  </span>
                </p>
              </div>
            </div>
            <ul className="divide-y divide-line-soft">
              {COLLAPSED.map((r) => (
                <li key={r.who} className="flex items-center gap-2.5 px-3 py-2">
                  <Face who={r.who} size={24} presence />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-medium text-ink">{person(r.who).name}</span>
                    <span className="block truncate text-[11px] text-ink-3">{r.line}</span>
                  </span>
                  <span className="tnum hidden text-[11px] text-ink-3 sm:inline">{r.time}</span>
                  <ChevronDown className="size-3.5 shrink-0 text-ink-3" />
                </li>
              ))}
            </ul>
          </div>
          <aside className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 lg:content-start">
            <div className="overflow-hidden rounded-[10px] border border-line">
              <p className="border-b border-line-soft px-3 py-2 text-[12px] font-semibold text-ink">Blockers</p>
              <p className="flex gap-2 px-3 py-2 text-[11.5px] leading-snug">
                <AlertTriangle className="mt-px size-3.5 shrink-0 text-warn-text" />
                <span>
                  <span className="block font-medium text-ink">Ryan Mitchell</span>
                  <span className="text-ink-2">Staging database is slow; the backfill keeps timing out.</span>
                </span>
              </p>
            </div>
            <div className="overflow-hidden rounded-[10px] border border-line">
              <p className="border-b border-line-soft px-3 py-2 text-[12px] font-semibold text-ink">
                Not sent <span className="tnum font-normal text-ink-3">due by 10:30</span>
              </p>
              <ul className="divide-y divide-line-soft">
                {(['tomas', 'abigail'] as const).map((w) => (
                  <li key={w} className="flex items-center gap-2 px-3 py-2">
                    <Face who={w} size={22} presence />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11.5px] font-medium text-ink">{person(w).name}</span>
                      <Chip tone="critical" className="mt-0.5">
                        <Clock className="size-3" />
                        Late
                      </Chip>
                    </span>
                    <span className="text-[11px] font-medium text-ink-2">Remind</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* My report, drafted from activity                                    */
/* ------------------------------------------------------------------ */

const MOODS = ['Rough', 'Low', 'Okay', 'Good', 'Great']

function FieldLabel({ children, extra }: { children: ReactNode; extra?: ReactNode }) {
  return (
    <p className="text-[11.5px] font-medium text-ink-2">
      {children} {extra && <span className="font-normal text-ink-3">{extra}</span>}
    </p>
  )
}

export function MyReportVisual() {
  return (
    <Layered
      base={
        <AppFrame path="/app/reports">
          <div className="p-3.5 sm:p-4">
            <ReportTabs active="mine" sent={6} mineSent={false} />
            <div className="mt-3 flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="heading text-[14px] text-ink">Your report for Monday, October 26</p>
                <p className="tnum text-[11.5px] text-ink-3">Due by 10:30. Takes about two minutes.</p>
              </div>
              <span className="inline-flex h-7 shrink-0 items-center gap-1 rounded-[var(--radius-control)] border border-night bg-night-soft px-2 text-[11.5px] font-medium text-night">
                <Wand2 className="size-3.5" />
                Draft from my activity
              </span>
            </div>
            <p className="mt-3 rounded-[var(--radius-control)] bg-night-soft px-2.5 py-1.5 text-[11.5px] leading-snug text-night">
              Drafted from 1 finished task, 2 focus sessions, 1 meeting. Check it reads the way you’d say it.
            </p>
            <div className="mt-3 flex flex-col gap-2.5">
              <div>
                <FieldLabel>What got done</FieldLabel>
                <div className="mt-1 rounded-[var(--radius-control)] border border-line px-2.5 py-1.5 text-[11.5px] leading-[1.6] text-ink">
                  <p className="truncate">- Finished KAI-101: Checkout: add saved cards to payment step</p>
                  <p className="truncate">- 2h 10m of focus time across 2 sessions (Saved cards, Release notes)</p>
                  <p className="truncate">- Joined Product standup</p>
                </div>
              </div>
              <div>
                <FieldLabel>What’s next</FieldLabel>
                <div className="mt-1 rounded-[var(--radius-control)] border border-line px-2.5 py-1.5 text-[11.5px] leading-[1.6] text-ink">
                  <p className="truncate">- Start KAI-119: Release notes for 4.2</p>
                  <p className="truncate">- Review the checkout PR with Dana</p>
                </div>
              </div>
              <div>
                <FieldLabel extra="(optional)">Blockers</FieldLabel>
                <p className="mt-1 rounded-[var(--radius-control)] border border-line px-2.5 py-1.5 text-[11.5px] text-ink-3/80">Waiting on access to the billing sandbox</p>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[minmax(0,1fr)_86px]">
                <div className="min-w-0">
                  <FieldLabel>How did today feel?</FieldLabel>
                  <span className="mt-1 flex rounded-[var(--radius-control)] bg-ink/[0.05] p-0.5 text-[11px]">
                    {MOODS.map((m) => (
                      <span key={m} className={cn('flex-1 truncate rounded-md px-1 py-1 text-center', m === 'Good' ? 'bg-surface font-medium text-ink shadow-[0_1px_2px_rgba(14,26,43,0.12)]' : 'text-ink-2')}>
                        {m}
                      </span>
                    ))}
                  </span>
                </div>
                <div>
                  <FieldLabel>Hours worked</FieldLabel>
                  <p className="tnum mt-1 rounded-[var(--radius-control)] border border-line px-2.5 py-1 text-[12px] text-ink">7.5</p>
                </div>
              </div>
              <div>
                <FieldLabel extra="(optional)">Linked team tasks</FieldLabel>
                <span className="mt-1 flex flex-wrap gap-1.5">
                  {['KAI-101', 'KAI-119'].map((k) => (
                    <Chip key={k} tone="night">
                      <span className="tnum">{k}</span>
                      <X className="size-3" />
                    </Chip>
                  ))}
                </span>
              </div>
            </div>
            <div className="mt-3 flex justify-end border-t border-line-soft pt-3">
              <span className="rounded-[var(--radius-control)] bg-night-fill px-3 py-1.5 text-[12px] font-medium text-white">Submit report</span>
            </div>
          </div>
        </AppFrame>
      }
      float={
        <FloatCard className="p-4">
          <div className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-night-soft text-night">
              <Flame className="size-[18px]" />
            </span>
            <div>
              <p className="tnum text-[19px] font-semibold leading-none text-ink stretch-wide">12 days</p>
              <p className="mt-1 text-[11.5px] text-ink-3">Your current streak</p>
            </div>
          </div>
          <p className="tnum mt-2.5 text-[12px] text-ink-2">21 of 22 reports sent in the last 30 days.</p>
          <div className="mt-2.5 border-t border-line-soft pt-2.5">
            <p className="text-[11px] font-medium text-ink-3">Your recent reports</p>
            <p className="mt-1 flex items-baseline justify-between gap-2 text-[12px]">
              <span className="font-medium text-ink">Fri, Oct 23</span>
              <span className="text-ink-3">Great</span>
            </p>
            <p className="truncate text-[11.5px] text-ink-3">Shipped the card brand icons and fixed two layout bugs.</p>
          </div>
        </FloatCard>
      }
    />
  )
}

/* ------------------------------------------------------------------ */
/* Blocker to task                                                     */
/* ------------------------------------------------------------------ */

export function BlockerVisual() {
  return (
    <Layered
      align="left"
      base={
        <AppFrame path="/app/reports">
          <div className="p-3.5 sm:p-4">
            <div className="flex items-center gap-2.5">
              <Face who="ryan" size={32} presence />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium text-ink">Ryan Mitchell</span>
                <span className="block truncate text-[11.5px] text-ink-3">Backend engineer</span>
              </span>
              <Blocked />
              <span className="tnum text-[11.5px] text-ink-3">09:31</span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 text-[12px] sm:grid-cols-2 sm:pl-[42px]">
              <div>
                <p className="font-medium text-ink-3">Done</p>
                <p className="mt-0.5 leading-snug text-ink-2">Backfilled 70% of order events into the new warehouse schema.</p>
              </div>
              <div>
                <p className="font-medium text-ink-3">Next</p>
                <p className="mt-0.5 leading-snug text-ink-2">Finish the backfill and verify row counts against production.</p>
              </div>
            </div>
            <div className="mt-3 rounded-[var(--radius-control)] border border-warn/40 bg-warn-soft px-3 py-2.5 sm:ml-[42px]">
              <p className="flex items-start gap-1.5 text-[12px] leading-snug text-ink">
                <AlertTriangle className="mt-px size-3.5 shrink-0 text-warn-text" />
                <span>
                  <span className="font-medium text-warn-text">Blocker: </span>
                  Staging database is slow; the backfill keeps timing out.
                </span>
              </p>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 pl-5 text-[11.5px]">
                <span className="inline-flex items-center gap-1 font-medium text-night underline underline-offset-2">Task KAI-201 created</span>
                <span className="inline-flex items-center gap-1 text-ink-2">
                  <MessageSquare className="size-3.5" />
                  Message Ryan
                </span>
              </p>
            </div>
            <div className="mt-3 border-t border-line-soft pt-2.5 sm:ml-[42px]">
              <p className="text-[11.5px]">
                <span className="font-medium text-ink">Dana Whitfield</span> <span className="text-ink-3">12 minutes ago</span>
              </p>
              <p className="text-[12px] text-ink-2">I’ll get you a bigger staging instance today. Pair at 14:00?</p>
              <div className="mt-2 flex gap-2">
                <span className="flex h-7 min-w-0 flex-1 items-center rounded-[var(--radius-control)] border border-line px-2 text-[11.5px] text-ink-3/80">Add a comment</span>
                <span className="inline-flex h-7 items-center rounded-[var(--radius-control)] border border-line px-2 text-[11.5px] text-ink-3">Comment</span>
              </div>
            </div>
          </div>
        </AppFrame>
      }
      float={
        <FloatCard className="overflow-hidden">
          <p className="flex items-center gap-1.5 border-b border-line-soft bg-good-soft px-3.5 py-2 text-[11.5px] font-medium text-good-text">
            <CheckCircle2 className="size-3.5" />
            Task created. KAI-201 is assigned to Dana Whitfield.
          </p>
          <div className="px-3.5 py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="tnum text-[11px] text-ink-3">KAI-201</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-warn-text">
                <ArrowUp className="size-3.5" />
                High
              </span>
            </div>
            <p className="mt-0.5 text-[12.5px] font-medium leading-snug text-ink">Unblock Ryan: Staging database is slow; the backfill keeps timing out.</p>
            <span className="mt-1.5 inline-flex rounded bg-ink/[0.06] px-1.5 text-[10.5px] text-ink-2">blocker</span>
            <div className="mt-2 flex items-center gap-2">
              <span className="tnum text-[11px] text-ink-3">Due Oct 27</span>
              <span className="text-[11px] text-ink-3">To do</span>
              <span className="ml-auto">
                <Face who="dana" size={20} />
              </span>
            </div>
          </div>
        </FloatCard>
      }
    />
  )
}

/* ------------------------------------------------------------------ */
/* History: heatmap, streaks and rates                                 */
/* ------------------------------------------------------------------ */

/** Deterministic history so the calendar is stable between renders: most of 9 people on weekdays. */
function useReportHistory() {
  return useMemo(() => {
    let seed = 23
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const values: Record<string, number> = {}
    for (let i = 0; i < 12 * 7 + 7; i++) {
      const d = addDays(new Date(), -i)
      const weekend = d.getDay() === 0 || d.getDay() === 6
      values[dateKey(d)] = weekend ? 0 : Math.min(9, 6 + Math.round(rand() * 3.4))
    }
    return values
  }, [])
}

const RATES: { who: PersonKey; streak: number; rate: number; sent: string; mood: string }[] = [
  { who: 'sam', streak: 14, rate: 100, sent: '22 of 22', mood: 'Good' },
  { who: 'paige', streak: 12, rate: 95, sent: '21 of 22', mood: 'Good' },
  { who: 'ryan', streak: 9, rate: 91, sent: '20 of 22', mood: 'Okay' },
  { who: 'megan', streak: 3, rate: 86, sent: '19 of 22', mood: 'Great' },
  { who: 'tomas', streak: 0, rate: 68, sent: '15 of 22', mood: 'Okay' },
]

export function HistoryVisual() {
  const values = useReportHistory()
  return (
    <AppFrame path="/app/reports">
      <div className="p-3.5 sm:p-4">
        <ReportTabs active="history" />
        <div className="mt-3 grid grid-cols-1 overflow-hidden rounded-[10px] border border-line sm:grid-cols-[minmax(0,1fr)_150px]">
          <div className="min-w-0 px-3 py-3">
            <p className="text-[12.5px] font-semibold text-ink">Reports sent per day</p>
            <p className="mb-2.5 text-[11px] text-ink-3">Last 12 weeks. Darker days had more of the team reporting.</p>
            <CalendarHeatmap values={values} weeks={12} max={9} cell={11} ariaLabel="Example calendar of daily reports sent per day" formatValue={(n) => `${n} of 9 sent`} />
          </div>
          <dl className="grid grid-cols-2 gap-px border-t border-line-soft bg-line-soft sm:grid-cols-1 sm:border-l sm:border-t-0">
            <div className="bg-surface px-3 py-2.5">
              <dt className="text-[11px] text-ink-3">Team submission rate</dt>
              <dd className="tnum mt-0.5 text-[19px] font-semibold leading-none text-ink stretch-wide">89%</dd>
              <dd className="tnum mt-1 text-[10.5px] text-ink-3">176 of 198 expected</dd>
            </div>
            <div className="bg-surface px-3 py-2.5">
              <dt className="text-[11px] text-ink-3">Longest current streak</dt>
              <dd className="tnum mt-0.5 text-[19px] font-semibold leading-none text-ink stretch-wide">14 days</dd>
              <dd className="mt-1 text-[10.5px] text-ink-3">Sam Oliver</dd>
            </div>
          </dl>
        </div>
        <div className="mt-3 overflow-hidden rounded-[10px] border border-line">
          <div className="grid grid-cols-[minmax(0,1fr)_44px_92px] gap-2 border-b border-line-soft bg-paper px-3 py-1.5 text-[11px] text-ink-3 sm:grid-cols-[minmax(0,1fr)_48px_150px_60px]">
            <span>Person</span>
            <span className="text-right">Streak</span>
            <span>Submission rate</span>
            <span className="hidden sm:block">Mood</span>
          </div>
          <ul className="divide-y divide-line-soft">
            {RATES.map((r) => (
              <li key={r.who} className="grid grid-cols-[minmax(0,1fr)_44px_92px] items-center gap-2 px-3 py-2 sm:grid-cols-[minmax(0,1fr)_48px_150px_60px]">
                <span className="flex min-w-0 items-center gap-2">
                  <Face who={r.who} size={20} />
                  <span className="truncate text-[12px] font-medium text-ink">{person(r.who).name}</span>
                </span>
                <span className="tnum text-right text-[12px] text-ink">{r.streak}</span>
                <span className="flex items-center gap-2">
                  <Progress value={r.rate} className="hidden w-12 sm:block" />
                  <span className="tnum text-[12px] text-ink">{r.rate}%</span>
                  <span className="tnum truncate text-[10.5px] text-ink-3">{r.sent}</span>
                </span>
                <span className="hidden text-[11.5px] text-ink-2 sm:block">{r.mood}</span>
              </li>
            ))}
          </ul>
          <p className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft px-3 py-2 text-[11px] text-ink-3">
            Not expected to report: Jordan Ellis.
            <span className="font-medium text-ink-2">Change who reports</span>
          </p>
        </div>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Settings and the automated reminder                                 */
/* ------------------------------------------------------------------ */

const DAYS = [
  ['Mon', true],
  ['Tue', true],
  ['Wed', true],
  ['Thu', true],
  ['Fri', true],
  ['Sat', false],
  ['Sun', false],
] as const

const WHO = Object.keys(PEOPLE) as PersonKey[]

export function SettingsVisual() {
  return (
    <Layered
      base={
        <AppFrame path="/app/reports">
          <div className="relative bg-paper p-3 sm:p-5">
            <span className="absolute inset-0 bg-scrim" />
            <div className="relative rounded-[var(--radius-panel)] border border-line bg-surface shadow-[0_24px_48px_-18px_rgba(14,26,43,0.42)]">
              <div className="border-b border-line-soft px-4 py-3">
                <p className="heading text-[15px] text-ink">Report settings</p>
                <p className="mt-0.5 text-[11.5px] text-ink-3">These apply to everyone in the workspace.</p>
              </div>
              <div className="flex flex-col gap-3.5 px-4 py-3.5">
                <div>
                  <p className="text-[11.5px] font-medium text-ink-2">Due by</p>
                  <p className="tnum mt-1 inline-flex rounded-[var(--radius-control)] border border-line px-2.5 py-1 text-[12px] text-ink">10:30</p>
                  <p className="mt-1 text-[10.5px] text-ink-3">After this time, missing reports are marked late and reminders can go out.</p>
                </div>
                <div>
                  <p className="text-[11.5px] font-medium text-ink-2">Days reports are expected</p>
                  <span className="mt-1 flex flex-wrap gap-1">
                    {DAYS.map(([d, on]) => (
                      <span key={d} className={cn('min-w-9 rounded-[var(--radius-control)] border px-1.5 py-1 text-center text-[11px] font-medium', on ? 'border-night bg-night-fill text-white' : 'border-line text-ink-2')}>
                        {d}
                      </span>
                    ))}
                  </span>
                </div>
                <div>
                  <p className="text-[11.5px] font-medium text-ink-2">Who sends reports</p>
                  <ul className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5">
                    {WHO.slice(0, 8).map((w) => {
                      const on = w !== 'jordan'
                      return (
                        <li key={w} className="flex min-w-0 items-center gap-1.5 text-[11.5px] text-ink">
                          <span className={cn('grid size-3.5 shrink-0 place-items-center rounded-[4px] border', on ? 'border-night bg-night-fill text-white' : 'border-ink-3/60')}>
                            {on && <Check className="size-2.5" />}
                          </span>
                          <Face who={w} size={16} />
                          <span className="truncate">{person(w).name}</span>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-line-soft px-4 py-2.5">
                <span className="rounded-[var(--radius-control)] border border-line px-2.5 py-1 text-[11.5px] text-ink">Cancel</span>
                <span className="rounded-[var(--radius-control)] bg-night-fill px-2.5 py-1 text-[11.5px] font-medium text-white">Save settings</span>
              </div>
            </div>
          </div>
        </AppFrame>
      }
      float={
        <FloatCard className="p-3.5">
          <div className="flex items-start gap-2.5">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink/[0.06] text-ink-2">
              <Bot className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-1.5 text-[12px]">
                <span className="font-semibold text-ink">Automations</span>
                <span className="rounded bg-ink/[0.06] px-1 text-[10.5px] font-medium text-ink-3">Bot</span>
                <span className="tnum text-ink-3">10:30</span>
              </p>
              <p className="mt-0.5 text-[12px] leading-snug text-ink-2">
                Hi Tomás, today’s daily report is still open. It takes about two minutes: what you did, what’s next and anything in your way.
              </p>
            </div>
          </div>
        </FloatCard>
      }
    />
  )
}

/* ------------------------------------------------------------------ */
/* The day posted to #general (sits on the dark band)                  */
/* ------------------------------------------------------------------ */

function ChannelMessage({ who, bot, time, children }: { who?: PersonKey; bot?: boolean; time: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 px-4 py-3.5">
      {bot ? (
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-white/80">
          <Bot className="size-4" />
        </span>
      ) : (
        who && <Face who={who} size={32} />
      )}
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-1.5 text-[12.5px]">
          <span className="font-semibold text-white">{bot ? 'Automations' : who ? person(who).name : ''}</span>
          {bot && <span className="rounded bg-white/10 px-1 text-[10.5px] font-medium text-white/60">Bot</span>}
          <span className="tnum text-white/45">{time}</span>
        </p>
        <div className="mt-1 text-[12.5px] leading-relaxed text-white/80">{children}</div>
      </div>
    </div>
  )
}

export function DigestVisual() {
  return (
    <div className="overflow-hidden rounded-[var(--radius-showcase)] border border-white/10 bg-white/[0.04]" aria-hidden>
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3 text-[13px]">
        <Hash className="size-4 text-white/60" />
        <span className="font-semibold text-white">general</span>
        <span className="hidden truncate text-white/45 sm:inline">Company-wide news and questions</span>
      </div>
      <div className="divide-y divide-white/[0.06]">
        <ChannelMessage who="dana" time="11:05">
          <p>Daily reports for Monday, October 26: 7 of 9 sent.</p>
          <p>Not sent yet: Tomás Rivera and Abigail Brooks.</p>
          <p>1 blocker:</p>
          <p>- Ryan Mitchell: Staging database is slow; the backfill keeps timing out.</p>
          <p>Average mood: Good (4.1 of 5).</p>
        </ChannelMessage>
        <ChannelMessage bot time="18:00">
          <p className="font-medium text-white">Team summary for Monday, October 26</p>
          <p>
            8 of 9 people sent their daily report; Abigail Brooks didn’t. The team finished 4 tasks, including KAI-108 Fix flaky login test on Safari, and opened 2. 1 blocker was raised: Ryan
            (Staging database is slow; the backfill keeps timing out). Average mood was Good (4.1 of 5).
          </p>
        </ChannelMessage>
      </div>
    </div>
  )
}
