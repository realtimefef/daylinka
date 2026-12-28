import { AlertTriangle, CheckCircle2, FileText, Sparkles, type LucideIcon } from 'lucide-react'
import { cn, fmtMoney } from '@/lib/utils'
import { AppFrame } from '../../../../blocks'
import { Floating, Meter, Mock, MockTabs } from '../kit'

const stages: { label: string; icon: LucideIcon; tone: string; rows: { name: string; contact: string; value: number; last: string; stale?: boolean }[] }[] = [
  {
    label: 'Proposal',
    icon: FileText,
    tone: 'text-night',
    rows: [
      { name: 'Willowmere Credit Union', contact: 'Paul Mason', value: 31000, last: '4 days ago' },
      { name: 'Tidewater Architects', contact: 'Marta Kowal', value: 27500, last: 'No contact in 16 days', stale: true },
      { name: 'Harbor & Pine Outfitters', contact: 'Leah Oakley', value: 24000, last: '2 days ago' },
    ],
  },
  {
    label: 'Lead',
    icon: Sparkles,
    tone: 'text-ink-2',
    rows: [
      { name: 'Northgate Freight Co.', contact: 'Simon Hadley', value: 15000, last: '12 days ago' },
      { name: 'Copperline Fitness', contact: 'Rosa Lindgren', value: 12000, last: '3 days ago' },
    ],
  },
  {
    label: 'Active',
    icon: CheckCircle2,
    tone: 'text-good-text',
    rows: [{ name: 'Lumenwell Clinics', contact: 'Dr. Anna Brandt', value: 52000, last: '6 days ago' }],
  },
]

const projects = [
  { name: 'Lumenwell patient portal', progress: 78, spent: 49100, budget: 52000 },
  { name: 'Fernhill rebrand, phase 2', progress: 55, spent: 21400, budget: 38000 },
  { name: 'Internal design system', progress: 70, spent: 11300, budget: 12000 },
]

const usd = (n: number) => fmtMoney(n, 'USD')

/** Business mode: the client pipeline by stage, with project budget burn on top. */
export function BusinessMock() {
  return (
    <div className="relative">
      <AppFrame path="/app/manager?view=clients">
        <Mock className="p-3.5 sm:p-5">
          <MockTabs items={['Tasks', 'Clients', 'Projects', 'Invoices', 'Team']} active="Clients" />
          <div className="mt-3 grid grid-cols-3 divide-x divide-line-soft rounded-[var(--radius-panel)] border border-line">
            {[
              ['Open pipeline', usd(117500), 'Leads and proposals'],
              ['Active contracts', usd(108500), '3 clients'],
              ['Clients', '10', '3 new leads'],
            ].map(([k, v, sub]) => (
              <div key={k} className="min-w-0 px-3 py-2.5">
                <p className="truncate text-[10.5px] text-ink-3">{k}</p>
                <p className="tnum text-[16px] font-semibold text-ink stretch-wide">{v}</p>
                <p className="truncate text-[10px] text-ink-3">{sub}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 overflow-hidden rounded-[var(--radius-panel)] border border-line">
            {stages.map((s) => (
              <div key={s.label}>
                <p className={cn('flex items-center gap-1.5 border-b border-line-soft bg-paper px-3 py-1.5 text-[11px] font-semibold', s.tone)}>
                  <s.icon className="size-3.5" />
                  {s.label}
                </p>
                <ul className="divide-y divide-line-soft">
                  {s.rows.map((r) => (
                    <li key={r.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)_auto]">
                      <span className="min-w-0">
                        <span className="block truncate text-[12px] font-medium text-ink">{r.name}</span>
                        <span className="block truncate text-[10.5px] text-ink-3">{r.contact}</span>
                      </span>
                      <span className={cn('hidden items-center gap-1 truncate text-[10.5px] sm:flex', r.stale ? 'font-medium text-warn-text' : 'text-ink-3')}>
                        {r.stale && <AlertTriangle className="size-3 shrink-0" />}
                        {r.last}
                      </span>
                      <span className="tnum text-right text-[12px] font-semibold text-ink">{usd(r.value)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Mock>
      </AppFrame>
      <Mock className="absolute -bottom-14 -left-2 hidden w-[280px] md:block lg:-left-6">
        <Floating className="p-4">
          <p className="heading text-[13.5px] text-ink">Projects</p>
          <ul className="mt-2 flex flex-col gap-3">
            {projects.map((p) => {
              const pct = Math.round((p.spent / p.budget) * 100)
              const risk = pct >= 90
              return (
                <li key={p.name}>
                  <p className="flex justify-between gap-2 text-[11.5px]">
                    <span className="truncate font-medium text-ink">{p.name}</span>
                    <span className="tnum shrink-0 text-ink-3">{p.progress}% done</span>
                  </p>
                  <Meter value={pct} color={risk ? 'var(--color-warn)' : 'var(--color-night)'} className="mt-1.5" />
                  <p className={cn('tnum mt-1 text-[10.5px]', risk ? 'font-medium text-warn-text' : 'text-ink-3')}>
                    {usd(p.spent)} of {usd(p.budget)}, {pct}% of budget used
                  </p>
                </li>
              )
            })}
          </ul>
        </Floating>
      </Mock>
    </div>
  )
}
