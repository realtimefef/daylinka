import { CalendarHeart, Check, Eye, FileText, Receipt, Sparkles } from 'lucide-react'
import type { DialItem, DialRing } from '@/components/DayDial'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../blocks'
import { MockBar, MockPanel, MockTag, series } from './mock'

/* Fictional person: Rosa Delgado works clinic shifts, has two kids and runs the household paperwork. */

type Kind = 'bill' | 'renewal' | 'birthday' | 'document' | 'other'

const KIND: Record<Kind, { label: string; c: number }> = {
  bill: { label: 'Bill', c: 2 },
  renewal: { label: 'Renewal', c: 7 },
  birthday: { label: 'Birthday', c: 5 },
  document: { label: 'Document', c: 4 },
  other: { label: 'Other', c: 1 },
}

const YEAR: { month: string; items: { day: number; text: string; kind: Kind }[] }[] = [
  { month: 'Nov', items: [{ day: 7, text: 'Car insurance', kind: 'renewal' }, { day: 22, text: 'Mum’s birthday', kind: 'birthday' }] },
  { month: 'Dec', items: [{ day: 1, text: 'Internet contract ends', kind: 'renewal' }] },
  { month: 'Jan', items: [{ day: 15, text: 'Home insurance', kind: 'renewal' }, { day: 31, text: 'Tax documents ready', kind: 'other' }] },
  { month: 'Feb', items: [{ day: 9, text: 'Leo turns 9', kind: 'birthday' }] },
  { month: 'Mar', items: [{ day: 30, text: 'Passport expires', kind: 'document' }] },
  { month: 'Apr', items: [{ day: 12, text: 'Anniversary', kind: 'birthday' }, { day: 30, text: 'Tax return due', kind: 'other' }] },
  { month: 'May', items: [{ day: 3, text: 'Gym membership', kind: 'renewal' }] },
  { month: 'Jun', items: [{ day: 18, text: 'Ana turns 6', kind: 'birthday' }] },
  { month: 'Jul', items: [{ day: 8, text: 'Car service', kind: 'other' }] },
  { month: 'Aug', items: [{ day: 21, text: 'Laptop warranty ends', kind: 'document' }] },
  { month: 'Sep', items: [{ day: 2, text: 'Phone plan', kind: 'renewal' }] },
  { month: 'Oct', items: [{ day: 26, text: 'Electricity, yearly review', kind: 'bill' }] },
]

/** Hero: the personal manager's twelve-month view with the summary strip above it. */
export function YearGlanceMock() {
  return (
    <AppFrame path="/app/manager">
      <div className="grid grid-cols-1 gap-px border-b border-line-soft bg-line-soft sm:grid-cols-3">
        {[
          { icon: Receipt, label: 'Bills this month', value: '$1,284', sub: '1 due today' },
          { icon: CalendarHeart, label: 'Next date', value: '12 days', sub: 'Car insurance renewal' },
          { icon: FileText, label: 'Documents', value: '5 months', sub: 'Until the passport expires' },
        ].map((s) => (
          <div key={s.label} className="flex items-center gap-3 bg-surface px-4 py-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-night-soft text-night">
              <s.icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11.5px] text-ink-3">{s.label}</p>
              <p className="tnum text-[17px] font-semibold leading-tight text-ink">{s.value}</p>
              <p className="truncate text-[11.5px] text-ink-3">{s.sub}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-[12.5px] font-semibold text-ink">The next 12 months</p>
          <div className="hidden flex-wrap gap-3 text-[11px] text-ink-3 sm:flex">
            {(['bill', 'renewal', 'birthday', 'document'] as Kind[]).map((k) => (
              <span key={k} className="flex items-center gap-1.5">
                <span className="size-2 rounded-full" style={{ background: series(KIND[k].c) }} />
                {KIND[k].label}
              </span>
            ))}
          </div>
        </div>
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {YEAR.map((m, i) => (
            <li key={m.month} className={cn('min-h-[92px] rounded-lg border p-2.5', i === 0 ? 'border-dawn/60 bg-dawn-soft/40' : 'border-line-soft bg-paper')}>
              <p className="text-[11.5px] font-semibold text-ink">{m.month}</p>
              <ul className="mt-1.5 flex flex-col gap-1.5">
                {m.items.map((it) => (
                  <li key={it.text} className="flex items-start gap-1.5 text-[11px] leading-snug text-ink-2">
                    <span className="mt-1 size-1.5 shrink-0 rounded-full" style={{ background: series(KIND[it.kind].c) }} />
                    <span className="min-w-0">
                      <span className="tnum text-ink-3">{it.day} </span>
                      {it.text}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </AppFrame>
  )
}

/** Money drawer: this month's bills. */
export function BillsMock() {
  const bills = [
    { n: 'Rent', a: '$1,150.00', when: 'Paid Oct 1', state: 'paid' as const },
    { n: 'Electricity', a: '$64.20', when: 'Due today', state: 'today' as const },
    { n: 'Phone', a: '$25.00', when: 'Nov 18, paid automatically', state: 'auto' as const },
    { n: 'Internet', a: '$44.80', when: 'Nov 22', state: 'later' as const },
  ]
  return (
    <MockPanel title="Bills" meta="October" className="h-full">
      <ul className="divide-y divide-line-soft">
        {bills.map((b) => (
          <li key={b.n} className={cn('flex items-center gap-3 px-4 py-2.5', b.state === 'today' && 'bg-dawn-soft/50')}>
            <span className={cn('grid size-5 shrink-0 place-items-center rounded-full', b.state === 'paid' ? 'bg-good-soft text-good-text' : 'border border-line')}>
              {b.state === 'paid' && <Check className="size-3" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-medium text-ink">{b.n}</span>
              <span className="block truncate text-[11px] text-ink-3">{b.when}</span>
            </span>
            <span className="tnum shrink-0 text-[12.5px] text-ink">{b.a}</span>
          </li>
        ))}
      </ul>
    </MockPanel>
  )
}

/** Paperwork drawer: documents with numbers masked until shown. */
export function DocumentsMock() {
  const docs = [
    { n: 'Passport', no: '•••• 4821', exp: 'Expires in 5 months', tone: 'warn' as const },
    { n: 'Driving license', no: '•••• 0937', exp: 'Valid until 2029', tone: 'neutral' as const },
    { n: 'Car insurance', no: '•••• 1162', exp: 'Renews in 12 days', tone: 'dawn' as const },
    { n: 'Laptop warranty', no: '•••• 7350', exp: 'Ends August 2027', tone: 'neutral' as const },
  ]
  return (
    <MockPanel title="Documents" meta="Numbers hidden" className="h-full">
      <ul className="divide-y divide-line-soft">
        {docs.map((d) => (
          <li key={d.n} className="flex items-center gap-3 px-4 py-2.5">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-medium text-ink">{d.n}</span>
              <span className="tnum block text-[11px] tracking-wide text-ink-3">{d.no}</span>
            </span>
            <MockTag tone={d.tone}>{d.exp}</MockTag>
            <Eye className="size-3.5 shrink-0 text-ink-3" />
          </li>
        ))}
      </ul>
    </MockPanel>
  )
}

/** Dates drawer: countdowns that repeat every year. */
export function DatesMock() {
  const dates = [
    { n: 'Car insurance', d: 'Nov 7', left: 12, kind: 'renewal' as Kind },
    { n: 'Mum’s birthday', d: 'Nov 22', left: 27, kind: 'birthday' as Kind },
    { n: 'Internet contract ends', d: 'Dec 1', left: 36, kind: 'renewal' as Kind },
    { n: 'Leo turns 9', d: 'Feb 9', left: 106, kind: 'birthday' as Kind },
  ]
  return (
    <MockPanel title="Important dates" meta="Repeat yearly" className="h-full">
      <ul className="divide-y divide-line-soft">
        {dates.map((x) => (
          <li key={x.n} className="flex items-center gap-3 px-4 py-2.5">
            <span className="size-2 shrink-0 rounded-full" style={{ background: series(KIND[x.kind].c) }} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-medium text-ink">{x.n}</span>
              <span className="tnum block text-[11px] text-ink-3">{x.d}</span>
            </span>
            <span className="tnum shrink-0 text-right text-[12.5px] font-semibold text-ink">
              {x.left}
              <span className="ml-0.5 text-[11px] font-normal text-ink-3">days</span>
            </span>
          </li>
        ))}
      </ul>
    </MockPanel>
  )
}

/** Tracker: budgets for the month and a habit's last eight weeks. */
export function TrackerMock() {
  const budgets = [
    { n: 'Groceries', spent: 412, limit: 550 },
    { n: 'Eating out', spent: 138, limit: 150 },
    { n: 'Transport', spent: 64, limit: 120 },
    { n: 'Kids’ activities', spent: 95, limit: 140 },
  ]
  // 8 weeks x 7 days of a habit, 1 = done; the last cell is today
  const days = Array.from({ length: 56 }, (_, i) => (i < 35 ? (i * 7 + 3) % 5 !== 0 : true))
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]" aria-hidden>
      <MockPanel title="Budgets" meta="October, 26 of 31 days">
        <ul className="flex flex-col gap-3.5 px-4 py-4">
          {budgets.map((b) => {
            const pct = (b.spent / b.limit) * 100
            return (
              <li key={b.n}>
                <div className="flex items-baseline justify-between gap-2 text-[12.5px]">
                  <span className="truncate text-ink">{b.n}</span>
                  <span className="tnum shrink-0 text-ink-3">
                    <span className={cn('font-medium', pct > 90 ? 'text-critical-text' : 'text-ink')}>${b.spent}</span> of ${b.limit}
                  </span>
                </div>
                <MockBar value={pct} tone={pct > 90 ? 'critical' : 'night'} className="mt-1.5" />
              </li>
            )
          })}
        </ul>
      </MockPanel>
      <MockPanel title="Morning stretch" meta="21-day streak">
        <div className="px-4 py-4">
          <div className="grid grid-cols-7 gap-1">
            {days.map((done, i) => (
              <span
                key={i}
                className={cn('aspect-square rounded-[3px]', i === days.length - 1 ? 'bg-dawn' : done ? 'bg-s3' : 'bg-line-soft')}
                style={done && i !== days.length - 1 ? { opacity: 0.55 + ((i % 4) * 0.15) } : undefined}
              />
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-[11.5px] text-ink-3">
            <span>Last 8 weeks</span>
            <span className="tnum">49 of 56 days</span>
          </div>
        </div>
      </MockPanel>
    </div>
  )
}

/** Daily planner: the end-of-day review. */
export function JournalMock() {
  return (
    <MockPanel title="End of day" meta="Monday" bodyClassName="flex flex-col gap-4 px-4 py-4">
      <div>
        <p className="text-[11.5px] font-medium text-ink-3">Grateful for</p>
        <p className="mt-1 rounded-lg bg-paper px-3 py-2 text-[12.5px] leading-relaxed text-ink">Leo read his whole chapter out loud without stopping. Sun on the walk home.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[
          { l: 'Mood', v: 4 },
          { l: 'Energy', v: 3 },
        ].map((s) => (
          <div key={s.l}>
            <p className="text-[11.5px] font-medium text-ink-3">{s.l}</p>
            <div className="mt-1.5 flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <span key={n} className={cn('h-5 flex-1 rounded', n <= s.v ? 'bg-night-fill' : 'bg-line-soft')} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div>
        <p className="text-[11.5px] font-medium text-ink-3">Notes for tomorrow</p>
        <ul className="mt-1.5 flex flex-col gap-1.5 text-[12.5px] text-ink">
          <li className="flex gap-2">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-ink-3" />
            Call two insurers before 12:30
          </li>
          <li className="flex gap-2">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-ink-3" />
            Ana’s swimming kit is in the car
          </li>
        </ul>
      </div>
    </MockPanel>
  )
}

/** Assistant: one sentence that turns into three changes. */
export function PersonalAssistantMock() {
  return (
    <div className="on-dark rounded-[var(--radius-showcase)] bg-chrome p-5 text-white shadow-[0_40px_80px_-40px_rgba(14,26,43,0.55)]" aria-hidden>
      <p className="flex items-center gap-2 text-[13px] font-semibold">
        <Sparkles className="size-4 text-dawn" />
        Assistant
      </p>
      <div className="mt-4 flex flex-col gap-3 text-[13.5px] leading-relaxed">
        <p className="max-w-[88%] self-end rounded-[12px] rounded-br-sm bg-white/[0.12] px-3.5 py-2">
          Log 86.40 for groceries, tick off my stretch, and find half an hour tomorrow to sort the car insurance.
        </p>
        <div className="max-w-[92%] rounded-[12px] rounded-bl-sm bg-white/[0.06] px-3.5 py-2.5 text-white/85">
          <p>Done. Groceries are at $412 of $550 for October. Your stretch streak is 22 days.</p>
          <p className="mt-2">Tomorrow you’re free between clinic shifts, so I added “Sort car insurance” at 12:30–13:00. The policy renews on Nov 7.</p>
        </div>
        <div className="flex flex-wrap gap-2 text-[11.5px]">
          {['Expense logged', 'Habit checked', 'Time block added'].map((a) => (
            <span key={a} className="flex items-center gap-1.5 rounded-md bg-white/[0.08] px-2 py-1 text-white/75">
              <Check className="size-3 text-dawn" />
              {a}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Dark band: the documents vault with one number revealed. */
export function VaultMock() {
  return (
    <div className="rounded-[var(--radius-panel)] border border-white/10 bg-white/[0.04] p-4" aria-hidden>
      <div className="flex items-center justify-between text-[12.5px]">
        <span className="font-medium text-white">Passport</span>
        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[11px] text-white/70">Expires Mar 30</span>
      </div>
      <p className="tnum mt-3 font-mono text-[20px] tracking-[0.12em] text-white">P 7104 4821</p>
      <div className="mt-3 flex items-center justify-between gap-3 text-[11.5px] text-white/55">
        <span>Shown for 30 seconds, then hidden again</span>
        <span className="tnum text-white/75">0:24</span>
      </div>
      <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-white/10">
        <span className="block h-full w-[80%] rounded-full bg-white/60" />
      </span>
      <ul className="mt-4 divide-y divide-white/10 border-t border-white/10 text-[12.5px]">
        {['Driving license', 'Car insurance', 'Laptop warranty'].map((n) => (
          <li key={n} className="flex items-center justify-between py-2">
            <span className="text-white/80">{n}</span>
            <span className="tnum tracking-wide text-white/45">••••••••</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Day dial                                                            */
/* ------------------------------------------------------------------ */

const h = (hours: number, mins = 0) => hours * 60 + mins

export const PERSONAL_RINGS: DialRing[] = [
  { name: 'Work', color: series(1) },
  { name: 'Home and money', color: series(2) },
  { name: 'Health and habits', color: series(3) },
  { name: 'Running for you', color: series(7) },
]

export const PERSONAL_DAY: DialItem[] = [
  { ring: 0, start: h(8, 30), end: h(12, 20), label: 'Clinic, morning', detail: '7 appointments' },
  { ring: 0, start: h(13, 30), end: h(17), label: 'Clinic, afternoon', detail: '5 appointments' },
  { ring: 1, start: h(12, 30), end: h(12, 45), label: 'Pay electricity', detail: '$64.20, due today' },
  { ring: 1, start: h(17, 30), end: h(18, 30), label: 'Pickup and groceries', detail: '$86.40 logged' },
  { ring: 1, start: h(21), end: h(21, 20), label: 'Car insurance', detail: 'Renews in 12 days' },
  { ring: 2, start: h(6, 30), end: h(6, 50), label: 'Morning stretch', detail: '21-day streak' },
  { ring: 2, start: h(20), end: h(20, 30), label: 'Reading', detail: 'Habit, 4 of 7 this week' },
  { ring: 2, start: h(22, 45), end: h(30, 15), label: 'Sleep', detail: 'Goal: 7.5 hours' },
  { ring: 3, start: 0, end: 1440, label: 'fare-watch bot', detail: 'Alerts under $420' },
]
