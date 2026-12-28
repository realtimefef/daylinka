import type { ReactNode } from 'react'
import { AlertTriangle, Check, ChevronDown, ClipboardPlus, GitFork, List, MessageSquare, PhoneCall, Search, UserPlus } from 'lucide-react'
import { AppFrame } from '@/features/site/blocks'
import { BarChart } from '@/components/charts/Charts'
import { cn } from '@/lib/utils'
import { PRESENCE_TEXT, person, type MockPresence, type PersonKey } from './data'
import { Chip, Face, FloatCard, Layered, MockPanel, PresenceDot } from './primitives'

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

function PresenceText({ presence, className }: { presence: MockPresence; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[11.5px] text-ink-2', className)}>
      <PresenceDot presence={presence} />
      {PRESENCE_TEXT[presence]}
    </span>
  )
}

function Load({ hours, capacity, open, compact }: { hours: number; capacity: number; open?: number; compact?: boolean }) {
  const over = hours > capacity
  return (
    <span className="block min-w-0">
      <span className="block h-1.5 overflow-hidden rounded-full bg-line-soft">
        <span className={cn('block h-full rounded-full', over ? 'bg-critical' : 'bg-night-fill')} style={{ width: `${Math.min(100, (hours / capacity) * 100)}%` }} />
      </span>
      <span className={cn('tnum mt-1 flex items-center gap-1 truncate text-[11px]', over ? 'font-medium text-critical-text' : 'text-ink-3')}>
        {over && <AlertTriangle className="size-3 shrink-0" />}
        {!compact && open !== undefined && <span className="hidden sm:inline">{open} open, </span>}
        {hours} h of {capacity} h
      </span>
    </span>
  )
}

function Tabs({ active }: { active: 'directory' | 'org' }) {
  return (
    <div className="flex items-end justify-between gap-3 border-b border-line">
      <div className="flex gap-4 text-[12.5px]">
        <span className={cn('-mb-px inline-flex items-center gap-1.5 pb-2', active === 'directory' ? 'border-b-2 border-night font-medium text-ink' : 'text-ink-3')}>
          <List className="size-3.5" />
          Directory <span className="tnum text-ink-3">10</span>
        </span>
        <span className={cn('-mb-px inline-flex items-center gap-1.5 pb-2', active === 'org' ? 'border-b-2 border-night font-medium text-ink' : 'text-ink-3')}>
          <GitFork className="size-3.5" />
          Reporting lines
        </span>
      </div>
      <span className="mb-1.5 inline-flex h-7 items-center gap-1 rounded-[var(--radius-control)] bg-night-fill px-2.5 text-[11.5px] font-medium text-white">
        <UserPlus className="size-3.5" />
        <span className="hidden sm:inline">Add person</span>
      </span>
    </div>
  )
}

function Select({ children, highlight, className }: { children: string; highlight?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        'h-8 shrink-0 items-center justify-between gap-2 rounded-[var(--radius-control)] border px-2.5 text-[12px]',
        highlight ? 'border-night text-ink ring-2 ring-night/15' : 'border-line text-ink-2',
        className ?? 'flex',
      )}
    >
      {children}
      <ChevronDown className="size-3.5 text-ink-3" />
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Hero: the directory                                                 */
/* ------------------------------------------------------------------ */

interface Row {
  who: PersonKey
  time: string
  diff: string
  open: number
  hours: number
}

const ROWS: Row[] = [
  { who: 'alex', time: '10:42', diff: 'Same time as you', open: 2, hours: 6 },
  { who: 'dana', time: '09:42', diff: '1 h behind', open: 3, hours: 22 },
  { who: 'jordan', time: '04:42', diff: '6 h behind', open: 1, hours: 8 },
  { who: 'megan', time: '17:42', diff: '7 h ahead', open: 4, hours: 30 },
  { who: 'paige', time: '10:42', diff: 'Same time as you', open: 3, hours: 17 },
  { who: 'ryan', time: '14:12', diff: '3 h 30 min ahead', open: 5, hours: 43 },
  { who: 'sam', time: '09:42', diff: '1 h behind', open: 2, hours: 12 },
]

const COLS = 'grid grid-cols-[minmax(0,1fr)_104px] gap-3 sm:grid-cols-[minmax(0,1.3fr)_96px_58px_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.3fr)_92px_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.3fr)_96px_58px_minmax(0,1fr)]'
const ACCESS_COL = 'hidden sm:block lg:hidden xl:block'

export function PeopleHeroVisual() {
  return (
    <AppFrame path="/app/team">
      <div className="p-4 sm:p-5">
        <Tabs active="directory" />
        <div className="mt-3 flex gap-2">
          <span className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-[var(--radius-control)] border border-line px-2.5 text-[12px] text-ink-3">
            <Search className="size-3.5 shrink-0" />
            <span className="truncate">Search name, title or skill</span>
          </span>
          <Select className="hidden sm:flex">All departments</Select>
        </div>
        <div className={cn(COLS, 'mt-3 border-b border-line-soft px-1 pb-1.5 text-[11px] text-ink-3')}>
          <span>Person</span>
          <span className="hidden sm:block">Local time</span>
          <span className={ACCESS_COL}>Access</span>
          <span>Workload this week</span>
        </div>
        <ul className="divide-y divide-line-soft">
          {ROWS.map((r) => {
            const p = person(r.who)
            return (
              <li key={r.who} className={cn(COLS, 'items-center px-1 py-2')}>
                <span className="flex min-w-0 items-center gap-2.5">
                  <Face who={r.who} size={30} presence />
                  <span className="min-w-0">
                    <span className="block truncate text-[12.5px] font-medium text-ink">{p.name}</span>
                    <span className="block truncate text-[11px] text-ink-3">{p.status ?? p.title}</span>
                  </span>
                </span>
                <span className="hidden min-w-0 sm:block">
                  <span className="tnum block text-[12.5px] text-ink-2">{r.time}</span>
                  <span className="block truncate text-[11px] text-ink-3">{r.diff}</span>
                </span>
                <span className={ACCESS_COL}>
                  <Chip tone={p.access === 'Owner' ? 'night' : 'neutral'}>{p.access}</Chip>
                </span>
                <Load hours={r.hours} capacity={p.capacity} open={r.open} />
              </li>
            )
          })}
        </ul>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Availability and local time, with your own status                   */
/* ------------------------------------------------------------------ */

const ONLINE: { who: PersonKey; time: string; diff: string; city: string }[] = [
  { who: 'alex', time: '10:42', diff: 'Same time as you', city: 'Berlin' },
  { who: 'paige', time: '10:42', diff: 'Same time as you', city: 'Berlin' },
  { who: 'ryan', time: '03:42', diff: '7 h behind', city: 'Chicago' },
  { who: 'sam', time: '09:42', diff: '1 h behind', city: 'Lagos' },
]

const PRESENCE_ORDER: MockPresence[] = ['online', 'busy', 'away', 'offline']

export function AvailabilityVisual() {
  return (
    <AppFrame path="/app/team">
      <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] sm:p-5">
        <div className="order-2 min-w-0 sm:order-1">
          <div className="flex gap-2">
            <span className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-[var(--radius-control)] border border-line px-2.5 text-[12px] text-ink-3">
              <Search className="size-3.5 shrink-0" />
              <span className="truncate">Search</span>
            </span>
            <Select highlight>Online</Select>
          </div>
          <p className="mt-3 text-[11.5px] text-ink-3">
            <span className="tnum">4</span> people online
          </p>
          <ul className="mt-1.5 divide-y divide-line-soft">
            {ONLINE.map((o) => {
              const p = person(o.who)
              return (
                <li key={o.who} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Face who={o.who} size={30} presence />
                    <span className="min-w-0">
                      <span className="block truncate text-[12.5px] font-medium text-ink">{p.name}</span>
                      <span className="block truncate text-[11px] text-ink-3">{o.city}</span>
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="tnum block text-[17px] font-semibold leading-none text-ink stretch-cond">{o.time}</span>
                    <span className="mt-1 block text-[10.5px] text-ink-3">{o.diff}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="order-1 min-w-0 rounded-[var(--radius-panel)] border border-line p-3.5 sm:order-2 sm:self-start">
          <p className="heading text-[13px] text-ink">Your status</p>
          <p className="text-[10.5px] leading-snug text-ink-3">Shown next to your name in People, Messages and Team tasks.</p>
          <div className="mt-3 flex items-center gap-2.5">
            <Face who="lena" size={32} />
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-medium text-ink">Lena Fischer</span>
              <span className="block truncate text-[11px] text-ink-3">Client call until 11:30</span>
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-0.5 rounded-[var(--radius-control)] bg-ink/[0.06] p-0.5">
            {PRESENCE_ORDER.map((pr) => (
              <span key={pr} className={cn('flex items-center justify-center gap-1.5 rounded-[6px] py-1 text-[11px]', pr === 'busy' ? 'bg-surface font-medium text-ink shadow-sm' : 'text-ink-2')}>
                <PresenceDot presence={pr} />
                {PRESENCE_TEXT[pr]}
              </span>
            ))}
          </div>
          <p className="mt-3 text-[11px] font-medium text-ink-2">Status message</p>
          <span className="mt-1 flex h-8 min-w-0 items-center truncate rounded-[var(--radius-control)] border border-night px-2.5 text-[11.5px] text-ink ring-2 ring-night/15">
            Client call until 11:30
          </span>
          <span className="mt-2 flex justify-end">
            <span className="inline-flex h-7 items-center rounded-[var(--radius-control)] border border-line px-2.5 text-[11.5px] font-medium text-ink">Save</span>
          </span>
        </div>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Workload against capacity                                           */
/* ------------------------------------------------------------------ */

const LOADS: { who: PersonKey; hours: number }[] = [
  { who: 'alex', hours: 6 },
  { who: 'dana', hours: 22 },
  { who: 'ryan', hours: 43 },
  { who: 'megan', hours: 30 },
  { who: 'jordan', hours: 8 },
  { who: 'paige', hours: 17 },
  { who: 'sam', hours: 12 },
  { who: 'lena', hours: 9 },
  { who: 'tomas', hours: 5 },
  { who: 'abigail', hours: 4 },
]

const RAVI_TASKS: { key: string; title: string; tag?: 'Urgent' | 'High'; due: string }[] = [
  { key: 'KAI-102', title: 'Migrate order events to the new warehouse schema', tag: 'Urgent', due: 'Tomorrow' },
  { key: 'KAI-124', title: 'Postgres upgrade rehearsal', tag: 'High', due: 'Wed' },
  { key: 'KAI-121', title: 'Retries for the webhook relay', due: 'Thu' },
  { key: 'KAI-110', title: 'Bot: alert when price-watcher misses a run', due: 'Fri' },
  { key: 'KAI-126', title: 'Dashboards for API rate limits', due: 'No date' },
]

export function WorkloadVisual() {
  const planned = LOADS.reduce((a, l) => a + l.hours, 0)
  const capacity = LOADS.reduce((a, l) => a + person(l.who).capacity, 0)
  return (
    <Layered
      base={
        <AppFrame path="/app/team">
          <div className="p-3 sm:p-4">
            <MockPanel
              title="Workload this week"
              meta={
                <span className="tnum">
                  {planned} h planned of {capacity} h
                </span>
              }
            >
              <div className="px-3 pt-3">
                <BarChart
                  ariaLabel="Example: estimated hours of open work per person this week"
                  height={170}
                  formatValue={(n) => `${Math.round(n)} h`}
                  data={LOADS.map((l) => {
                    const p = person(l.who)
                    const over = l.hours > p.capacity
                    return { label: p.first, value: l.hours, color: over ? 'var(--color-critical)' : undefined, detail: `${p.name}: ${l.hours} h of ${p.capacity} h${over ? ', over capacity' : ''}` }
                  })}
                />
              </div>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line-soft px-4 py-2.5 text-[12px]">
                <span className="flex items-center gap-1.5 font-medium text-critical-text">
                  <AlertTriangle className="size-3.5" />
                  Over capacity
                </span>
                <span className="tnum text-ink-2 underline decoration-line underline-offset-4">Ryan Mitchell, 43 h of 40 h</span>
              </p>
            </MockPanel>
            <div className="mt-4 hidden opacity-50 sm:block">
              <div className="flex gap-4 border-b border-line text-[11.5px]">
                <span className="-mb-px border-b-2 border-night pb-1.5 text-ink">Directory</span>
                <span className="pb-1.5 text-ink-3">Reporting lines</span>
              </div>
              {(['alex', 'dana', 'jordan'] as PersonKey[]).map((w) => (
                <div key={w} className="flex items-center gap-2.5 py-2">
                  <Face who={w} size={22} />
                  <span className="h-2 w-24 rounded-full bg-line" />
                  <span className="ml-auto h-1.5 w-20 rounded-full bg-line" />
                </div>
              ))}
            </div>
          </div>
        </AppFrame>
      }
      float={
        <FloatCard className="p-3.5">
          <p className="flex items-center justify-between gap-2 text-[12.5px] font-semibold text-ink">
            Ryan’s open tasks
            <span className="tnum text-[11px] font-normal text-ink-3">5 open</span>
          </p>
          <ul className="mt-2 divide-y divide-line-soft rounded-md border border-line-soft">
            {RAVI_TASKS.map((t) => (
              <li key={t.key} className="flex items-center gap-2 px-2.5 py-1.5">
                <span className="tnum w-[52px] shrink-0 text-[11px] text-ink-3">{t.key}</span>
                <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-ink">{t.title}</span>
                {t.tag && (
                  <span className="hidden sm:inline">
                    <Chip tone={t.tag === 'Urgent' ? 'critical' : 'warn'}>{t.tag}</Chip>
                  </span>
                )}
                <span className="shrink-0 text-[11px] text-ink-3">{t.due}</span>
              </li>
            ))}
          </ul>
        </FloatCard>
      }
    />
  )
}

/* ------------------------------------------------------------------ */
/* A member profile, and assigning from it                             */
/* ------------------------------------------------------------------ */

function DrawerSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t border-line-soft py-3">
      <p className="mb-2 text-[12px] font-semibold text-ink">{title}</p>
      {children}
    </div>
  )
}

export function ProfileVisual() {
  const ryan = person('ryan')
  return (
    <Layered
      align="left"
      base={
        <AppFrame path="/app/team?person=m3">
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)]">
            <div className="hidden flex-col gap-3.5 bg-paper p-4 opacity-60 sm:flex">
              {(['alex', 'abigail', 'dana', 'jordan', 'lena', 'megan', 'paige', 'ryan', 'sam', 'tomas'] as PersonKey[]).map((w) => (
                <span key={w} className="flex items-center gap-2">
                  <Face who={w} size={22} />
                  <span className="h-2 flex-1 rounded-full bg-line" />
                </span>
              ))}
            </div>
            <div className="min-w-0 border-line px-4 pb-3 pt-4 sm:border-l sm:shadow-[-12px_0_24px_-20px_rgba(14,26,43,0.4)]">
              <p className="heading text-[16px] text-ink">{ryan.name}</p>
              <p className="text-[11.5px] text-ink-3">
                {ryan.title}, {ryan.department}
              </p>
              <div className="mt-3 flex items-start gap-3">
                <Face who="ryan" size={44} />
                <div className="min-w-0">
                  <PresenceText presence="online" />
                  <p className="truncate text-[12px] text-ink-2">Pairing on the backfill until 15:00</p>
                  <p className="tnum text-[11px] text-ink-3">14:12 local time, 3 h 30 min ahead</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="inline-flex h-7 items-center gap-1 rounded-[var(--radius-control)] bg-night-fill px-2.5 text-[11.5px] font-medium text-white">
                  <MessageSquare className="size-3.5" />
                  Message
                </span>
                <span className="inline-flex h-7 items-center gap-1 rounded-[var(--radius-control)] border border-line px-2.5 text-[11.5px] font-medium text-ink">
                  <PhoneCall className="size-3.5" />
                  Call
                </span>
                <span className="inline-flex h-7 items-center gap-1 rounded-[var(--radius-control)] border border-night px-2.5 text-[11.5px] font-medium text-ink ring-2 ring-night/15">
                  <ClipboardPlus className="size-3.5" />
                  Assign task
                </span>
              </div>
              <div className="mt-3">
                <DrawerSection title="Profile">
                  <dl className="grid grid-cols-[76px_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[11.5px]">
                    <dt className="text-ink-3">Access</dt>
                    <dd>
                      <Chip>{ryan.access}</Chip>
                    </dd>
                    <dt className="text-ink-3">Manager</dt>
                    <dd className="text-night">Dana Whitfield</dd>
                    <dt className="text-ink-3">Time zone</dt>
                    <dd className="text-ink-2">{ryan.timezone}</dd>
                    <dt className="text-ink-3">Capacity</dt>
                    <dd className="tnum text-ink-2">{ryan.capacity} h per week</dd>
                  </dl>
                </DrawerSection>
                <DrawerSection title="Skills">
                  <span className="flex flex-wrap gap-1">
                    {['Go', 'PostgreSQL', 'Bots'].map((s) => (
                      <Chip key={s}>{s}</Chip>
                    ))}
                  </span>
                </DrawerSection>
                <DrawerSection title="Recent daily reports">
                  <div className="border-l-2 border-line pl-2.5 text-[11.5px] leading-snug">
                    <p className="tnum text-ink-3">Fri, Oct 23, 8 h, feeling good</p>
                    <p className="mt-0.5 text-ink-2">
                      <span className="font-medium text-ink">Done: </span>
                      Backfilled 70% of order events into the new schema.
                    </p>
                    <p className="mt-0.5 flex gap-1 text-warn-text">
                      <AlertTriangle className="mt-px size-3 shrink-0" />
                      <span>
                        <span className="font-medium">Blocked: </span>
                        Staging database is slow.
                      </span>
                    </p>
                  </div>
                </DrawerSection>
              </div>
            </div>
          </div>
        </AppFrame>
      }
      float={
        <FloatCard className="p-4 sm:max-w-[250px]">
          <p className="heading text-[14px] text-ink">New team task</p>
          <div className="mt-2.5 flex flex-col gap-2 text-[11.5px]">
            <div>
              <p className="font-medium text-ink-2">Title</p>
              <p className="mt-1 truncate rounded-[var(--radius-control)] border border-line px-2.5 py-1.5 text-[12px] text-ink">Load test the new order events pipeline</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="min-w-0">
                <p className="font-medium text-ink-2">Assignee</p>
                <p className="mt-1 flex items-center gap-1.5 truncate rounded-[var(--radius-control)] border border-line px-2 py-1.5 text-[12px] text-ink">
                  <Face who="ryan" size={16} />
                  <span className="truncate">Ryan Mitchell</span>
                </p>
              </div>
              <div className="min-w-0">
                <p className="font-medium text-ink-2">Estimate in hours</p>
                <p className="tnum mt-1 rounded-[var(--radius-control)] border border-line px-2.5 py-1.5 text-[12px] text-ink">5</p>
              </div>
            </div>
            <p className="mt-1 flex items-center gap-2 text-[12px] text-ink">
              <span className="grid size-4 shrink-0 place-items-center rounded border border-night bg-night-fill text-white">
                <Check className="size-3" />
              </span>
              Send Ryan a direct message about this assignment
            </p>
          </div>
          <p className="mt-3 flex justify-end">
            <span className="inline-flex h-8 items-center rounded-[var(--radius-control)] bg-night-fill px-3 text-[12.5px] font-medium text-white">Create task</span>
          </p>
        </FloatCard>
      }
    />
  )
}

/* ------------------------------------------------------------------ */
/* Reporting lines                                                     */
/* ------------------------------------------------------------------ */

interface OrgNode {
  who: PersonKey
  children?: OrgNode[]
}

const ORG: OrgNode = {
  who: 'alex',
  children: [
    { who: 'dana', children: [{ who: 'abigail' }, { who: 'jordan' }, { who: 'paige' }, { who: 'ryan' }, { who: 'sam' }] },
    { who: 'lena' },
    { who: 'megan' },
    { who: 'tomas' },
  ],
}

function OrgRow({ node }: { node: OrgNode }) {
  const p = person(node.who)
  const n = node.children?.length ?? 0
  return (
    <li>
      <span className="flex items-center gap-2.5 rounded-md px-1.5 py-1.5">
        <Face who={node.who} size={26} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12.5px] font-medium text-ink">{p.name}</span>
          <span className="block truncate text-[11px] text-ink-3">
            {p.title}, {p.department}
          </span>
        </span>
        <span className="hidden md:inline lg:hidden xl:inline">
          <PresenceText presence={p.presence} />
        </span>
        <span className="tnum w-16 shrink-0 text-right text-[11px] text-ink-3">{n ? `${n} ${n === 1 ? 'report' : 'reports'}` : ''}</span>
      </span>
      {n > 0 && (
        <ul className="ml-[19px] border-l border-line pl-2.5 sm:pl-4">
          {node.children!.map((c) => (
            <OrgRow key={c.who} node={c} />
          ))}
        </ul>
      )}
    </li>
  )
}

export function OrgVisual() {
  return (
    <AppFrame path="/app/team">
      <div className="p-4 sm:p-5">
        <Tabs active="org" />
        <p className="mt-3 text-[13px] font-semibold text-ink">Reporting lines</p>
        <p className="text-[11.5px] text-ink-3">Who reports to whom. Change someone’s manager from their profile.</p>
        <ul className="mt-2">
          <OrgRow node={ORG} />
        </ul>
      </div>
    </AppFrame>
  )
}
