import { CheckCircle2, KeyRound, Lock, Users } from 'lucide-react'
import { REGIONS } from '@/store/computeCatalog'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../blocks'

/* Fictional organization: Calder Freight Group, about 1,300 people. */

const AUDIT = [
  { t: '10:42:07', who: 'SCIM sync', what: 'Removed access', target: 'j.morrow@calder-freight.example', area: 'Access' },
  { t: '10:41:55', who: 'Paula Nash', what: 'Changed role to admin', target: 'Data platform team', area: 'Workspace' },
  { t: '10:39:12', who: 'Owen Castell', what: 'Started cloud PC', target: 'gis-render-03, Frankfurt', area: 'Compute' },
  { t: '10:38:40', who: 'Lea Brandt', what: 'Created room', target: 'Supplier review, invite-only', area: 'Meet' },
]

/** Hero, on dark: identity settings with the live audit log underneath. */
export function AdminConsoleMock() {
  const nav = ['Members', 'Single sign-on', 'Directory sync', 'Audit log', 'Data and regions', 'Compute policy', 'Billing']
  return (
    <AppFrame path="/app/settings" dark>
      <div className="grid grid-cols-1 sm:grid-cols-[10.5rem_minmax(0,1fr)]">
        <ul className="hidden flex-col gap-0.5 border-r border-white/10 p-3 text-[12px] sm:flex">
          {nav.map((n) => (
            <li key={n} className={cn('rounded-md px-2.5 py-1.5', n === 'Single sign-on' ? 'bg-white/10 text-white' : 'text-white/55')}>
              {n}
            </li>
          ))}
        </ul>
        <div className="flex min-w-0 flex-col gap-3 p-4">
          <div className="rounded-[var(--radius-panel)] border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-[13px] font-semibold text-white">
                <KeyRound className="size-4 text-white/70" />
                Single sign-on
              </p>
              <span className="flex items-center gap-1.5 rounded-md bg-white/10 px-2 py-0.5 text-[11px] text-white/85">
                <CheckCircle2 className="size-3 text-good" />
                Connected
              </span>
            </div>
            <dl className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-[11.5px] sm:grid-cols-2">
              {[
                ['Protocol', 'SAML 2.0'],
                ['Email domain', 'calder-freight.example'],
                ['Require SSO for everyone', 'On'],
                ['Two-step for guests', 'Required'],
              ].map(([k, v]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-white/50">{k}</dt>
                  <dd className="truncate text-white/90">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex items-center gap-3 rounded-[var(--radius-panel)] border border-white/10 bg-white/[0.04] px-4 py-3">
            <Users className="size-4 shrink-0 text-white/70" />
            <div className="min-w-0 flex-1 text-[11.5px]">
              <p className="font-medium text-white">Directory sync</p>
              <p className="tnum truncate text-white/55">1,284 people and 46 groups, synced 4 minutes ago</p>
            </div>
          </div>
          <div className="overflow-hidden rounded-[var(--radius-panel)] border border-white/10 bg-white/[0.04]">
            <p className="border-b border-white/10 px-4 py-2 text-[11.5px] font-medium text-white">Audit log</p>
            <ul className="divide-y divide-white/[0.07]">
              {AUDIT.map((a) => (
                <li key={a.t} className="grid grid-cols-[3.8rem_minmax(0,1fr)] gap-2 px-4 py-2 text-[11px]">
                  <span className="tnum text-white/40">{a.t}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-white/90">
                      {a.who}: {a.what.charAt(0).toLowerCase() + a.what.slice(1)}
                    </span>
                    <span className="block truncate text-white/50">
                      {a.target}, {a.area}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </AppFrame>
  )
}

const POLICY = [
  { product: 'Messages and files', region: 'Frankfurt', keys: 'Customer-managed' },
  { product: 'Rooms, chat and whiteboards', region: 'Frankfurt', keys: 'Customer-managed' },
  { product: 'Reports, tasks and analytics', region: 'Frankfurt', keys: 'Customer-managed' },
  { product: 'Bot logs', region: 'London', keys: 'Daylinka-managed' },
  { product: 'Cloud PCs', region: 'Frankfurt, private', keys: 'Customer-managed' },
]

/** Data residency: where each product's data lives, and whose keys encrypt it. */
export function RegionPolicyMock() {
  const used = new Set(['Frankfurt', 'London'])
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface">
        <div className="flex items-center justify-between gap-3 border-b border-line-soft px-4 py-2.5">
          <p className="text-[12.5px] font-semibold text-ink">Data and regions</p>
          <p className="text-[11.5px] text-ink-3">Calder Freight Group</p>
        </div>
        <ul className="divide-y divide-line-soft">
          {POLICY.map((p) => (
            <li key={p.product} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-2.5 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto]">
              <span className="truncate text-[12.5px] font-medium text-ink">{p.product}</span>
              <span className="text-[12px] text-ink-2">{p.region}</span>
              <span className="col-span-2 flex items-center gap-1.5 text-[11.5px] text-ink-3 sm:col-span-1">
                <Lock className="size-3" />
                {p.keys}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {REGIONS.map((r) => (
          <li
            key={r.name}
            className={cn('flex items-center gap-2 rounded-[var(--radius-control)] border px-3 py-2 text-[12px]', used.has(r.name) ? 'border-night/40 bg-night-soft text-ink' : 'border-line bg-surface text-ink-2')}
          >
            <span className={cn('size-2 shrink-0 rounded-full', used.has(r.name) ? 'bg-night-fill' : 'bg-ink-3/40')} />
            <span className="truncate">{r.name}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Compute spend by team against monthly limits, with the policies that apply. */
export function SpendControlsMock() {
  const teams = [
    { n: 'Engineering', spent: 8420, limit: 10000 },
    { n: 'Route planning', spent: 5110, limit: 6000 },
    { n: 'Design', spent: 2940, limit: 3000 },
    { n: 'Customer support', spent: 640, limit: 1500 },
  ]
  const fmt = (n: number) => `$${n.toLocaleString('en-US')}`
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface">
        <div className="flex items-center justify-between gap-3 border-b border-line-soft px-4 py-2.5">
          <p className="text-[12.5px] font-semibold text-ink">Compute spend, October</p>
          <p className="tnum text-[11.5px] text-ink-3">$17,110 of $20,500</p>
        </div>
        <ul className="flex flex-col gap-4 px-4 py-4">
          {teams.map((t) => {
            const pct = (t.spent / t.limit) * 100
            const near = pct >= 90
            return (
              <li key={t.n}>
                <div className="flex items-baseline justify-between gap-3 text-[12.5px]">
                  <span className="truncate text-ink">{t.n}</span>
                  <span className="tnum shrink-0 text-ink-3">
                    <span className={cn('font-medium', near ? 'text-warn-text' : 'text-ink')}>{fmt(t.spent)}</span> of {fmt(t.limit)}
                  </span>
                </div>
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-line-soft">
                  <span className={cn('block h-full rounded-full', near ? 'bg-warn' : 'bg-night-fill')} style={{ width: `${Math.min(100, pct)}%` }} />
                </span>
                {near && <span className="tnum mt-1 block text-[11px] text-warn-text">{Math.round(pct)}% used. Owners were told at 80%.</span>}
              </li>
            )
          })}
        </ul>
      </div>
      <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface">
        <p className="border-b border-line-soft px-4 py-2.5 text-[12.5px] font-semibold text-ink">Compute policy</p>
        <ul className="divide-y divide-line-soft text-[12.5px]">
          {[
            ['GPU workstations', 'Need an admin’s approval'],
            ['New machines', 'Sleep after 60 minutes idle'],
            ['Members', 'Up to 2 machines each'],
            ['Regions allowed', 'Frankfurt, London'],
          ].map(([k, v]) => (
            <li key={k} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="text-ink-2">{k}</span>
              <span className="text-right font-medium text-ink">{v}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

