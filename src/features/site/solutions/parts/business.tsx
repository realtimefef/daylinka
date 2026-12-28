import { AlertTriangle, CalendarClock, CheckCircle2, RotateCcw, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../blocks'
import { Face, MockBar, MockPanel, MockTag } from './mock'

/* Fictional company: Larkspur Digital, a 22-person product studio. Fictional clients throughout. */

/** Hero: the workspace on a Monday morning, reports, clients and machines side by side. */
export function TeamTodayMock() {
  const faces = [
    { n: 'Odalys Brandt', i: 1 },
    { n: 'Marco Bellini', i: 2 },
    { n: 'Hannah Saunders', i: 7 },
    { n: 'Kyle Ashford', i: 3 },
    { n: 'Ines Duarte', i: 5 },
  ]
  return (
    <AppFrame path="/app">
      <div className="flex items-center gap-3 border-b border-line-soft px-4 py-2.5">
        <p className="min-w-0 truncate text-[12.5px] font-semibold text-ink">Larkspur Digital</p>
        <p className="tnum hidden shrink-0 text-[11.5px] text-ink-3 sm:block">Monday, 09:42</p>
        <div className="ml-auto flex shrink-0 items-center">
          {faces.map((f, i) => (
            <Face key={f.n} name={f.n} i={f.i} size={22} className={cn('ring-2 ring-surface', i > 0 && '-ml-1.5')} />
          ))}
          <span className="tnum ml-1.5 text-[11px] text-ink-3">+17</span>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 p-3.5 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <MockPanel title="Daily reports" meta="18 of 22 in, due 10:30">
          <ul className="divide-y divide-line-soft">
            {[
              { n: 'Hannah Saunders', i: 7, t: '09:04', done: 'Shipped the onboarding copy for Quarry Lane.', next: 'Usability test notes.' },
              { n: 'Kyle Ashford', i: 3, t: '09:21', done: 'Payment form passes the accessibility audit.', next: 'Release checklist.', blocked: 'Waiting on staging keys from the client.' },
              { n: 'Ines Duarte', i: 5, t: '09:37', done: 'Three proposal drafts reviewed.', next: 'Pricing call at 14:30.' },
            ].map((r) => (
              <li key={r.n} className="flex gap-2.5 px-3.5 py-3">
                <Face name={r.n} i={r.i} size={24} />
                <div className="min-w-0 flex-1 text-[11.5px] leading-snug">
                  <p className="text-[12px] font-semibold text-ink">
                    {r.n} <span className="tnum font-normal text-ink-3">{r.t}</span>
                  </p>
                  <p className="mt-1 text-ink-2">{r.done}</p>
                  {r.blocked ? (
                    <p className="mt-1 flex items-start gap-1 text-critical-text">
                      <AlertTriangle className="mt-px size-3 shrink-0" />
                      <span className="text-ink">{r.blocked}</span>
                    </p>
                  ) : (
                    <p className="mt-1 text-ink-3">Next: {r.next}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </MockPanel>
        <div className="flex min-w-0 flex-col gap-3">
          <MockPanel title="Clients" meta="17 open">
            <div className="px-3.5 py-3">
              <div className="flex h-2 overflow-hidden rounded-full">
                {[
                  { v: 4, c: 'bg-night/30' },
                  { v: 3, c: 'bg-night/60' },
                  { v: 9, c: 'bg-night-fill' },
                  { v: 1, c: 'bg-ink-3/40' },
                ].map((s, i) => (
                  <span key={i} className={cn('h-full', s.c, i > 0 && 'ml-0.5')} style={{ flex: s.v }} />
                ))}
              </div>
              <div className="tnum mt-2 grid grid-cols-4 gap-1 text-[10.5px] text-ink-3">
                <span>Lead 4</span>
                <span>Proposal 3</span>
                <span>Active 9</span>
                <span>Paused 1</span>
              </div>
              <p className="mt-3 flex items-center justify-between text-[11.5px]">
                <span className="text-ink-2">Invoices overdue</span>
                <MockTag tone="critical">2, $6,950</MockTag>
              </p>
            </div>
          </MockPanel>
          <MockPanel title="Machines" meta="8 running">
            <ul className="divide-y divide-line-soft text-[11.5px]">
              <li className="flex items-center gap-2 px-3.5 py-2">
                <CheckCircle2 className="size-3.5 shrink-0 text-good-text" />
                <span className="min-w-0 flex-1 truncate text-ink">nightly-backup</span>
                <span className="text-ink-3">Ran 02:00</span>
              </li>
              <li className="flex items-center gap-2 px-3.5 py-2">
                <RotateCcw className="size-3.5 shrink-0 text-warn-text" />
                <span className="min-w-0 flex-1 truncate text-ink">client-status-bot</span>
                <span className="text-ink-3">Restarted 07:02</span>
              </li>
              <li className="flex items-center gap-2 px-3.5 py-2">
                <span className="grid size-3.5 shrink-0 place-items-center">
                  <span className="size-2 rounded-full bg-ink-3/50" />
                </span>
                <span className="min-w-0 flex-1 truncate text-ink">Render box</span>
                <span className="text-ink-3">Starts 08:00 Tue</span>
              </li>
            </ul>
          </MockPanel>
        </div>
      </div>
    </AppFrame>
  )
}

/** People: hours planned against capacity, with one person over. */
export function WorkloadMock() {
  const rows = [
    { n: 'Hannah Saunders', role: 'Product designer', i: 7, h: 34, cap: 36, tasks: 6 },
    { n: 'Marco Bellini', role: 'Frontend engineer', i: 2, h: 46, cap: 40, tasks: 9 },
    { n: 'Kyle Ashford', role: 'QA engineer', i: 3, h: 31, cap: 40, tasks: 5 },
    { n: 'Ines Duarte', role: 'Account lead', i: 5, h: 28, cap: 32, tasks: 7 },
    { n: 'Theo Varga', role: 'Data contractor', i: 1, h: 12, cap: 20, tasks: 2 },
  ]
  return (
    <MockPanel title="Workload this week" meta="Planned hours against capacity">
      <ul className="divide-y divide-line-soft">
        {rows.map((r) => {
          const over = r.h > r.cap
          return (
            <li key={r.n} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
              <Face name={r.n} i={r.i} size={28} />
              <div className="min-w-0">
                <p className="flex items-baseline justify-between gap-2 text-[12.5px]">
                  <span className="truncate font-medium text-ink">{r.n}</span>
                  <span className={cn('tnum shrink-0', over ? 'font-semibold text-critical-text' : 'text-ink-3')}>
                    {r.h}h of {r.cap}h
                  </span>
                </p>
                <MockBar value={(r.h / Math.max(r.h, r.cap)) * 100} tone={over ? 'critical' : 'night'} className="mt-1.5" />
                <p className="mt-1 truncate text-[11px] text-ink-3">{r.role}</p>
              </div>
              <span className="tnum w-14 text-right text-[11.5px] text-ink-3">{r.tasks} tasks</span>
            </li>
          )
        })}
      </ul>
      <p className="border-t border-line-soft px-4 py-2.5 text-[11.5px] text-ink-2">Marco is 6 hours over. Two of his tasks have no due date this week.</p>
    </MockPanel>
  )
}

/** Business manager: clients by stage and the invoices that go with them. */
export function ClientsMock() {
  const stages = [
    { s: 'Lead', n: 4, v: '$38k' },
    { s: 'Proposal', n: 3, v: '$61k' },
    { s: 'Active', n: 9, v: '$214k' },
    { s: 'Paused', n: 1, v: '$12k' },
  ]
  const invoices = [
    { no: 'INV-0142', c: 'Halvorsen Outdoor', a: '$4,200.00', st: 'Sent, due Nov 3', tone: 'night' as const },
    { no: 'INV-0139', c: 'Fernbrook Dental', a: '$2,750.00', st: 'Overdue 6 days', tone: 'critical' as const },
    { no: 'INV-0138', c: 'Quarry Lane Bakery', a: '$4,200.00', st: 'Overdue 2 days', tone: 'critical' as const },
    { no: 'INV-0137', c: 'Marlow & Pike Books', a: '$1,150.00', st: 'Paid Oct 20', tone: 'good' as const },
  ]
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stages.map((s) => (
          <div key={s.s} className="rounded-[var(--radius-panel)] border border-line bg-surface px-3.5 py-3">
            <p className="text-[11.5px] text-ink-3">{s.s}</p>
            <p className="tnum mt-1 text-[20px] font-bold leading-none text-ink stretch-cond">{s.n}</p>
            <p className="tnum mt-1 text-[11px] text-ink-3">{s.v} in deals</p>
          </div>
        ))}
      </div>
      <MockPanel title="Invoices" meta="October">
        <ul className="divide-y divide-line-soft">
          {invoices.map((i) => (
            <li key={i.no} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-2.5 sm:grid-cols-[4.5rem_minmax(0,1fr)_auto_auto]">
              <span className="tnum hidden text-[11.5px] text-ink-3 sm:block">{i.no}</span>
              <span className="truncate text-[12.5px] font-medium text-ink">{i.c}</span>
              <span className="tnum text-right text-[12.5px] text-ink">{i.a}</span>
              <span className="col-span-2 sm:col-span-1 sm:justify-self-end">
                <MockTag tone={i.tone}>{i.st}</MockTag>
              </span>
            </li>
          ))}
        </ul>
      </MockPanel>
    </div>
  )
}

/** Dark band: bots with owners, and the rules that watch them. */
export function MachinesMock() {
  const bots = [
    { n: 'nightly-backup', who: 'Kyle Ashford', i: 3, when: 'Every day at 02:00', st: 'ok', note: 'Ran in 4m 12s' },
    { n: 'client-status-bot', who: 'Marco Bellini', i: 2, when: 'Always on', st: 'warn', note: 'Restarted once today' },
    { n: 'invoice-reminders', who: 'Ines Duarte', i: 5, when: 'Weekdays at 09:00', st: 'ok', note: 'Sent 2 reminders' },
    { n: 'uptime-checker', who: 'Theo Varga', i: 1, when: 'Always on', st: 'ok', note: '14 sites, all up' },
  ]
  return (
    <div className="overflow-hidden rounded-[var(--radius-panel)] border border-white/10 bg-white/[0.04]" aria-hidden>
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-[12.5px]">
        <span className="font-medium text-white">Bots</span>
        <span className="tnum text-white/55">6 of 10 always-on slots used</span>
      </div>
      <ul className="divide-y divide-white/10">
        {bots.map((b) => (
          <li key={b.n} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto]">
            <div className="min-w-0">
              <p className="truncate font-mono text-[12px] text-white">{b.n}</p>
              <p className="truncate text-[11px] text-white/50">{b.when}</p>
            </div>
            <div className="hidden min-w-0 items-center gap-2 sm:flex">
              <Face name={b.who} i={b.i} size={20} />
              <span className="truncate text-[11.5px] text-white/70">{b.who}</span>
            </div>
            <span className={cn('flex items-center gap-1.5 text-[11.5px]', b.st === 'ok' ? 'text-white/70' : 'text-warn')}>
              {b.st === 'ok' ? <CheckCircle2 className="size-3.5" /> : <RotateCcw className="size-3.5" />}
              {b.note}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function RulesMock() {
  const rules = [
    { icon: Zap, when: 'When a bot fails', then: 'Restart it, then message its owner' },
    { icon: CalendarClock, when: 'Weekdays at 08:30', then: 'Post the team summary in #general' },
    { icon: Zap, when: 'When reports are missing after 10:30', then: 'Message the people who haven’t sent one' },
    { icon: Zap, when: 'When a task is past its due date', then: 'Notify the assignee and their manager' },
  ]
  return (
    <ul className="flex flex-col gap-2" aria-hidden>
      {rules.map((r) => (
        <li key={r.when} className="flex gap-3 rounded-[var(--radius-panel)] border border-white/10 bg-white/[0.04] px-4 py-3">
          <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-white/10 text-dawn">
            <r.icon className="size-3.5" />
          </span>
          <span className="min-w-0 text-[12.5px] leading-snug">
            <span className="block font-medium text-white">{r.when}</span>
            <span className="block text-white/65">{r.then}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

