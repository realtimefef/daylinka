import type { ReactNode } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowRightLeft,
  ArrowUp,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronsUpDown,
  ClipboardList,
  Columns3,
  List,
  MessageSquare,
  Minus,
  Plus,
  Search,
  Siren,
  Trash2,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import { Progress } from '@/components/ui'
import { AppFrame } from '@/features/site/blocks'
import { cn } from '@/lib/utils'
import { person, type PersonKey } from './data'
import { Caret, Face, FloatCard, Key, Layered, PresenceDot } from './primitives'

/* ------------------------------------------------------------------ */
/* Shared task pieces                                                  */
/* ------------------------------------------------------------------ */

type Priority = 'urgent' | 'high' | 'medium' | 'low'

const PRIORITY: Record<Priority, { label: string; icon: typeof Siren; className: string }> = {
  urgent: { label: 'Urgent', icon: Siren, className: 'text-critical-text' },
  high: { label: 'High', icon: ArrowUp, className: 'text-warn-text' },
  medium: { label: 'Medium', icon: Minus, className: 'text-ink-3' },
  low: { label: 'Low', icon: ArrowDown, className: 'text-ink-3' },
}

function Prio({ p, iconOnly }: { p: Priority; iconOnly?: boolean }) {
  const meta = PRIORITY[p]
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1 text-[11.5px] font-medium', meta.className)}>
      <meta.icon className="size-3.5" />
      {!iconOnly && meta.label}
    </span>
  )
}

type DueTone = 'overdue' | 'today' | 'normal'

function Due({ text, tone = 'normal' }: { text: string; tone?: DueTone }) {
  if (tone === 'overdue') {
    return (
      <span className="tnum inline-flex shrink-0 items-center gap-1 text-[11.5px] font-medium text-critical-text">
        <AlertCircle className="size-3.5" />
        Overdue, {text}
      </span>
    )
  }
  if (tone === 'today') return <span className="shrink-0 text-[11.5px] font-medium text-dawn-text">Due today</span>
  return <span className="tnum shrink-0 text-[11.5px] text-ink-3">Due {text}</span>
}

interface MockTask {
  key: string
  title: string
  who?: PersonKey
  p: Priority
  due?: string
  dueTone?: DueTone
  est?: number
  labels?: string[]
  comments?: number
}

function Unassigned({ size = 20 }: { size?: number }) {
  return <span className="grid shrink-0 place-items-center rounded-full border border-dashed border-ink-3/60" style={{ width: size, height: size }} />
}

/** A board card, the same parts as the app's: key, priority, title, labels, due, estimate, comments, owner. */
function TaskCard({ t, hideOwner }: { t: MockTask; hideOwner?: boolean }) {
  const showPriority = t.p === 'urgent' || t.p === 'high'
  return (
    <div className="rounded-lg border border-line bg-surface px-2.5 py-2">
      <div className="flex items-center justify-between gap-2">
        <span className="tnum text-[11px] text-ink-3">{t.key}</span>
        <span className="flex items-center gap-1">
          {showPriority && <Prio p={t.p} />}
          <ArrowRightLeft className="size-3 text-ink-3/70" />
        </span>
      </div>
      <p className="mt-0.5 line-clamp-2 text-[12.5px] font-medium leading-snug text-ink">{t.title}</p>
      {t.labels && t.labels.length > 0 && (
        <span className="mt-1.5 flex flex-wrap gap-1">
          {t.labels.map((l) => (
            <span key={l} className="rounded bg-ink/[0.06] px-1.5 text-[10.5px] text-ink-2">
              {l}
            </span>
          ))}
        </span>
      )}
      <div className="mt-2 flex items-center gap-2">
        {t.due && <Due text={t.due} tone={t.dueTone} />}
        {t.est !== undefined && <span className="tnum hidden text-[11px] text-ink-3 sm:inline">{t.est} h</span>}
        {!!t.comments && (
          <span className="tnum inline-flex items-center gap-0.5 text-[11px] text-ink-3">
            <MessageSquare className="size-3" />
            {t.comments}
          </span>
        )}
        {!hideOwner && <span className="ml-auto">{t.who ? <Face who={t.who} size={20} /> : <Unassigned />}</span>}
      </div>
    </div>
  )
}

function DoneRow({ k, title }: { k: string; title: string }) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-line-soft bg-surface py-1 pl-2 pr-1.5">
      <span className="tnum shrink-0 text-[10.5px] text-ink-3">{k}</span>
      <span className="min-w-0 flex-1 truncate text-[11.5px] text-ink-2">{title}</span>
      <ArrowRightLeft className="size-3 shrink-0 text-ink-3/70" />
    </div>
  )
}

function ViewTabs({ active }: { active: 'board' | 'list' | 'people' }) {
  const items = [
    { v: 'board', label: 'Board', icon: Columns3 },
    { v: 'list', label: 'List', icon: List },
    { v: 'people', label: 'By person', icon: Users },
  ] as const
  return (
    <div className="flex gap-4 border-b border-line text-[12.5px]">
      {items.map((i) => (
        <span key={i.v} className={cn('-mb-px inline-flex items-center gap-1.5 pb-2', active === i.v ? 'border-b-2 border-night font-medium text-ink' : 'text-ink-3')}>
          <i.icon className="size-3.5" />
          {i.label}
        </span>
      ))}
    </div>
  )
}

function QuickFilters({ active = 'all' }: { active?: 'all' | 'mine' | 'unassigned' | 'overdue' }) {
  const items = [
    { v: 'all', label: 'All', n: 62 },
    { v: 'mine', label: 'Mine', n: 2 },
    { v: 'unassigned', label: 'Unassigned', n: 2 },
    { v: 'overdue', label: 'Overdue', n: 1 },
  ] as const
  return (
    <span className="inline-flex rounded-[var(--radius-control)] bg-ink/[0.05] p-0.5 text-[12px]">
      {items.map((i) => (
        <span key={i.v} className={cn('rounded-md px-2 py-1', active === i.v ? 'bg-surface font-medium text-ink shadow-[0_1px_2px_rgba(14,26,43,0.12)]' : 'text-ink-2')}>
          {i.label} <span className="tnum text-ink-3">{i.n}</span>
        </span>
      ))}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Hero: the board                                                     */
/* ------------------------------------------------------------------ */

const BOARD: { status: string; hours?: number; tasks: MockTask[]; done?: { k: string; title: string }[]; count: number }[] = [
  {
    status: 'Backlog',
    count: 2,
    hours: 9,
    tasks: [
      { key: 'KAI-112', title: 'Customer interview synthesis, October', p: 'low', est: 4, labels: ['research'] },
      { key: 'KAI-115', title: 'Accessibility audit: settings pages', p: 'medium', est: 5, labels: ['frontend', 'a11y'] },
    ],
  },
  {
    status: 'To do',
    count: 3,
    hours: 10,
    tasks: [
      { key: 'KAI-116', title: 'Escalation: invoice PDF missing tax line', who: 'tomas', p: 'urgent', due: 'Oct 23', dueTone: 'overdue', est: 2, labels: ['bug'] },
      { key: 'KAI-104', title: 'Regression suite for checkout release 4.2', who: 'sam', p: 'high', due: 'Oct 29', est: 5, labels: ['qa'] },
      { key: 'KAI-110', title: 'Bot: alert when price-watcher misses a run', who: 'ryan', p: 'medium', due: 'Oct 31', est: 3, labels: ['bots'] },
    ],
  },
  {
    status: 'In progress',
    count: 3,
    hours: 25,
    tasks: [
      { key: 'KAI-102', title: 'Migrate order events to the new warehouse schema', who: 'ryan', p: 'urgent', due: 'Oct 27', est: 13, labels: ['backend', 'data'], comments: 3 },
      { key: 'KAI-101', title: 'Checkout: add saved cards to payment step', who: 'paige', p: 'high', due: 'Oct 28', est: 8, labels: ['frontend'], comments: 2 },
      { key: 'KAI-120', title: 'Onboarding checklist empty states', who: 'megan', p: 'medium', due: 'Oct 29', est: 4, labels: ['design'] },
    ],
  },
  {
    status: 'In review',
    count: 1,
    hours: 6,
    tasks: [{ key: 'KAI-103', title: 'Usability test: new onboarding flow', who: 'megan', p: 'medium', due: 'today', dueTone: 'today', est: 6, labels: ['design', 'research'], comments: 4 }],
  },
  {
    status: 'Done',
    count: 47,
    tasks: [],
    done: [
      { k: 'KAI-107', title: 'Weekly revenue dashboard refresh' },
      { k: 'KAI-108', title: 'Fix flaky login test on Safari' },
      { k: 'KAI-111', title: 'Design tokens for dark theme' },
      { k: 'KAI-117', title: 'API rate limits for public endpoints' },
    ],
  },
]

const SUMMARY = [
  { label: 'Open', value: '15', sub: '2 unassigned' },
  { label: 'Due this week', value: '9', sub: 'Through Sunday' },
  { label: 'Overdue', value: '1', sub: 'Past their due date', alert: true },
  { label: 'Completed, last 7 days', value: '8', sub: 'Moved to done' },
]

export function TasksHeroVisual() {
  // Like the app's board, columns keep a minimum width and the rest scrolls off to the side.
  return (
    <AppFrame path="/app/tasks">
      <div className="p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="heading text-[16px] text-ink">Team tasks</p>
          <span className="inline-flex h-8 items-center gap-1 rounded-[var(--radius-control)] bg-night-fill px-3 text-[12.5px] font-medium text-white">
            <Plus className="size-3.5" />
            New task
          </span>
        </div>
        <dl className="mt-3 grid grid-cols-2 overflow-hidden rounded-[10px] border border-line sm:grid-cols-4">
          {SUMMARY.map((s, i) => (
            <div key={s.label} className={cn('border-line-soft px-3 py-2', i % 2 === 1 && 'border-l', i > 1 && 'border-t sm:border-t-0', i === 2 && 'sm:border-l')}>
              <dt className="truncate text-[11px] text-ink-3">{s.label}</dt>
              <dd className={cn('tnum mt-0.5 text-[18px] font-semibold leading-none stretch-wide', s.alert ? 'text-critical-text' : 'text-ink')}>{s.value}</dd>
              <dd className="mt-1 hidden truncate text-[10.5px] text-ink-3 sm:block">{s.sub}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3">
          <ViewTabs active="board" />
        </div>
        <div className="mt-3 flex items-center gap-2">
          <QuickFilters />
          <span className="ml-auto hidden h-7 min-w-0 flex-1 items-center gap-1.5 rounded-[var(--radius-control)] border border-line px-2 text-[11.5px] text-ink-3 xl:flex">
            <Search className="size-3.5 shrink-0" />
            <span className="truncate">Search by title, key or label</span>
          </span>
        </div>
        <div className="relative mt-3 overflow-hidden">
          <div className="grid auto-cols-[minmax(158px,1fr)] grid-flow-col gap-2">
            {BOARD.map((col) => (
              <section key={col.status} className="flex min-w-0 flex-col">
                <header className="flex items-center gap-1.5 px-1 pb-1.5">
                  <span className="text-[12px] font-semibold text-ink">{col.status}</span>
                  <span className="tnum rounded bg-ink/[0.06] px-1 text-[10.5px] text-ink-3">{col.count}</span>
                  {col.hours !== undefined && <span className="tnum text-[10.5px] text-ink-3">{col.hours} h</span>}
                  <Plus className="ml-auto size-3.5 text-ink-3" />
                </header>
                <div className="flex flex-1 flex-col gap-1.5 rounded-lg bg-paper p-1.5">
                  {col.tasks.map((t) => (
                    <TaskCard key={t.key} t={t} />
                  ))}
                  {col.done?.map((d) => (
                    <DoneRow key={d.k} k={d.k} title={d.title} />
                  ))}
                  {col.done && <span className="px-1 py-1 text-[11px] font-medium text-night">Show all 47 done tasks</span>}
                </div>
              </section>
            ))}
          </div>
          <span className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-surface to-transparent" />
        </div>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* List view with filters                                              */
/* ------------------------------------------------------------------ */

const LIST: { t: MockTask; status: string }[] = [
  { t: { key: 'KAI-108', title: 'Fix flaky login test on Safari', who: 'sam', p: 'medium', due: 'Oct 24', est: 2 }, status: 'Done' },
  { t: { key: 'KAI-101', title: 'Checkout: add saved cards to payment step', who: 'paige', p: 'high', due: 'Oct 28', est: 8 }, status: 'In progress' },
  { t: { key: 'KAI-104', title: 'Regression suite for checkout release 4.2', who: 'sam', p: 'high', due: 'Oct 29', est: 5 }, status: 'To do' },
  { t: { key: 'KAI-119', title: 'Release notes for 4.2', who: 'paige', p: 'low', due: 'Oct 30', est: 1 }, status: 'To do' },
  { t: { key: 'KAI-115', title: 'Accessibility audit: settings pages', p: 'medium', est: 5 }, status: 'Backlog' },
]

function SortHead({ children, active, className }: { children: ReactNode; active?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1', active && 'text-ink', className)}>
      {children}
      {active ? <ArrowUp className="size-3" /> : <ChevronsUpDown className="size-3 opacity-50" />}
    </span>
  )
}

function FilterSelect({ label, active }: { label: string; active?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex h-7 shrink-0 items-center gap-1 rounded-[var(--radius-control)] border px-2 text-[11.5px]',
        active ? 'border-night bg-night-soft text-night' : 'border-line text-ink-2',
      )}
    >
      {label}
      <ChevronDown className="size-3 opacity-60" />
    </span>
  )
}

export function TaskListVisual() {
  return (
    <AppFrame path="/app/tasks">
      <div className="p-3.5 sm:p-4">
        <ViewTabs active="list" />
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <QuickFilters />
          <span className="flex h-7 min-w-0 flex-1 basis-[140px] items-center gap-1.5 rounded-[var(--radius-control)] border border-line px-2 text-[11.5px] text-ink-3">
            <Search className="size-3.5 shrink-0" />
            <span className="truncate">Search by title, key or label</span>
          </span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <FilterSelect label="Anyone" />
          <FilterSelect label="Mobile checkout" active />
          <span className="hidden sm:contents">
            <FilterSelect label="Any priority" />
            <FilterSelect label="Any label" />
          </span>
          <FilterSelect label="Any due date" />
          <span className="inline-flex h-7 items-center gap-1 px-1.5 text-[11.5px] font-medium text-ink-2">
            <X className="size-3" />
            Clear filters
          </span>
        </div>
        <div className="mt-3 overflow-hidden rounded-[10px] border border-line">
          <div className="grid grid-cols-[56px_minmax(0,1fr)_74px] items-center gap-2 border-b border-line-soft bg-paper px-3 py-1.5 text-[11px] text-ink-3 sm:grid-cols-[58px_minmax(0,1fr)_96px_64px_74px] xl:grid-cols-[58px_minmax(0,1fr)_96px_78px_64px_74px_40px]">
            <SortHead>Key</SortHead>
            <SortHead>Title</SortHead>
            <SortHead className="hidden sm:inline-flex">Assignee</SortHead>
            <SortHead className="hidden xl:inline-flex">Status</SortHead>
            <SortHead className="hidden sm:inline-flex">Priority</SortHead>
            <SortHead active>Due</SortHead>
            <span className="hidden text-right xl:block">Est.</span>
          </div>
          <ul className="divide-y divide-line-soft">
            {LIST.map(({ t, status }) => (
              <li
                key={t.key}
                className="grid grid-cols-[56px_minmax(0,1fr)_74px] items-center gap-2 px-3 py-2 sm:grid-cols-[58px_minmax(0,1fr)_96px_64px_74px] xl:grid-cols-[58px_minmax(0,1fr)_96px_78px_64px_74px_40px]"
              >
                <span className="tnum text-[11.5px] text-ink-3">{t.key}</span>
                <span className="truncate text-[12.5px] font-medium text-ink">{t.title}</span>
                <span className="hidden min-w-0 items-center gap-1.5 sm:flex">
                  {t.who ? <Face who={t.who} size={18} /> : <Unassigned size={18} />}
                  <span className="truncate text-[11.5px] text-ink-2">{t.who ? person(t.who).first : 'Unassigned'}</span>
                </span>
                <span className="hidden truncate text-[11.5px] text-ink-2 xl:block">{status}</span>
                <span className="hidden sm:block">
                  <Prio p={t.p} />
                </span>
                <span>{t.due ? <Due text={t.due} /> : <span className="text-[11.5px] text-ink-3">No date</span>}</span>
                <span className="tnum hidden text-right text-[11.5px] text-ink-2 xl:block">{t.est} h</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-2 text-[11px] text-ink-3">5 tasks in Mobile checkout, sorted by due date</p>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* By person: lanes with workload                                      */
/* ------------------------------------------------------------------ */

const LANES: { who?: PersonKey; hours?: number; capacity?: number; cells: [MockTask[], MockTask[], MockTask[]] }[] = [
  {
    who: 'jordan',
    hours: 22,
    capacity: 20,
    cells: [[{ key: 'KAI-123', title: 'Churn forecast for the board pack', p: 'high', est: 12 }], [{ key: 'KAI-114', title: 'Cohort retention model v2', p: 'medium', est: 10 }], []],
  },
  {
    who: 'megan',
    hours: 10,
    capacity: 36,
    cells: [[], [{ key: 'KAI-120', title: 'Onboarding checklist empty states', p: 'medium', est: 4 }], [{ key: 'KAI-103', title: 'Usability test: new onboarding flow', p: 'medium', est: 6 }]],
  },
  {
    who: 'ryan',
    hours: 16,
    capacity: 40,
    cells: [[{ key: 'KAI-110', title: 'Bot: alert when price-watcher misses a run', p: 'medium', est: 3 }], [{ key: 'KAI-102', title: 'Migrate order events to the new warehouse schema', p: 'urgent', est: 13 }], []],
  },
  {
    cells: [[{ key: 'KAI-121', title: 'Retry logic for webhook deliveries', p: 'high', est: 5 }], [], []],
  },
]

function LaneCard({ t }: { t: MockTask }) {
  return (
    <div className="rounded-md border border-line bg-surface px-2 py-1.5">
      <span className="flex items-center justify-between gap-1">
        <span className="tnum text-[10.5px] text-ink-3">{t.key}</span>
        {(t.p === 'urgent' || t.p === 'high') && <Prio p={t.p} iconOnly />}
      </span>
      <span className="mt-0.5 line-clamp-2 block text-[11.5px] font-medium leading-snug text-ink">{t.title}</span>
      <span className="tnum mt-1 block text-[10.5px] text-ink-3">{t.est} h</span>
    </div>
  )
}

const LANE_GRID = 'grid grid-cols-[76px_repeat(2,minmax(0,1fr))] gap-1.5 sm:grid-cols-[minmax(0,1.15fr)_repeat(3,minmax(0,1fr))]'

export function TaskLanesVisual() {
  return (
    <AppFrame path="/app/tasks">
      <div className="p-3.5 sm:p-4">
        <ViewTabs active="people" />
        <div className={cn(LANE_GRID, 'mt-3 px-1 text-[11px] font-medium text-ink-3')}>
          <span>Person</span>
          <span>To do</span>
          <span>In progress</span>
          <span className="hidden sm:block">In review</span>
        </div>
        <ul className="mt-1.5 divide-y divide-line-soft">
          {LANES.map((lane, i) => {
            const over = lane.hours !== undefined && lane.capacity !== undefined && lane.hours > lane.capacity
            const p = lane.who ? person(lane.who) : undefined
            return (
              <li key={lane.who ?? `unassigned-${i}`} className={cn(LANE_GRID, 'px-1 py-2')}>
                <div className="flex min-w-0 flex-col gap-1.5 pr-1">
                  {lane.who && p ? (
                    <>
                      <span className="flex min-w-0 items-center gap-2">
                        <Face who={lane.who} size={24} presence />
                        <span className="hidden min-w-0 sm:block">
                          <span className="block truncate text-[12px] font-medium text-ink">{p.name}</span>
                          <span className="flex items-center gap-1 text-[10.5px] text-ink-3">
                            <PresenceDot presence={p.presence} className="size-2" />
                            {p.presence === 'online' ? 'Online' : p.presence === 'away' ? 'Away' : p.presence === 'busy' ? 'Busy' : 'Offline'}
                          </span>
                        </span>
                      </span>
                      <Progress value={((lane.hours ?? 0) / (lane.capacity ?? 1)) * 100} tone={over ? 'critical' : 'night'} />
                      <span className={cn('tnum flex items-start gap-1 text-[10.5px] leading-tight', over ? 'font-medium text-critical-text' : 'text-ink-3')}>
                        {over && <AlertTriangle className="size-3 shrink-0" />}
                        <span>
                          {lane.hours} h of {lane.capacity} h<span className="hidden sm:inline">{over ? ', over capacity' : ' this week'}</span>
                        </span>
                      </span>
                    </>
                  ) : (
                    <span className="flex items-center gap-2">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full border border-dashed border-ink-3/60 text-ink-3">
                        <UserRound className="size-3.5" />
                      </span>
                      <span className="hidden min-w-0 sm:block">
                        <span className="block text-[12px] font-medium text-ink">Unassigned</span>
                        <span className="block text-[10.5px] text-ink-3">Drag to a person to assign</span>
                      </span>
                    </span>
                  )}
                </div>
                {lane.cells.map((cell, j) => (
                  <div key={j} className={cn('flex min-h-[54px] flex-col gap-1 rounded-md bg-paper/70 p-1', j === 2 && 'hidden sm:flex')}>
                    {cell.map((t) => (
                      <LaneCard key={t.key} t={t} />
                    ))}
                  </div>
                ))}
              </li>
            )
          })}
        </ul>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Task drawer with fields and comments                                */
/* ------------------------------------------------------------------ */

function DrawerField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium text-ink-2">{label}</p>
      <div className="mt-1 flex h-7 items-center gap-1.5 rounded-[var(--radius-control)] border border-line px-2 text-[12px] text-ink">{children}</div>
    </div>
  )
}

const COMMENTS: { who: PersonKey; when: string; text: string }[] = [
  { who: 'dana', when: '2 hours ago', text: 'Card brand icons look right. Can the CVC field stay visible on small screens?' },
  { who: 'paige', when: '40 minutes ago', text: 'Fixed and pushed. Ready for review after lunch.' },
]

export function TaskDrawerVisual() {
  return (
    <AppFrame path="/app/tasks?task=tt1">
      <div className="relative grid grid-cols-1 sm:grid-cols-[minmax(0,0.32fr)_minmax(0,1fr)]">
        <div className="relative hidden overflow-hidden bg-paper p-2 sm:block">
          <div className="flex flex-col gap-1.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-md border border-line bg-surface p-2">
                <span className="block h-1.5 w-8 rounded bg-line" />
                <span className="mt-1.5 block h-2 w-full rounded bg-line-soft" />
                <span className="mt-1 block h-2 w-2/3 rounded bg-line-soft" />
              </div>
            ))}
          </div>
          <span className="absolute inset-0 bg-scrim" />
        </div>
        <div className="min-w-0 border-line sm:border-l">
          <div className="flex items-start justify-between gap-3 border-b border-line-soft px-4 py-3">
            <div className="min-w-0">
              <p className="heading text-[15px] leading-snug text-ink">Checkout: add saved cards to payment step</p>
              <p className="tnum mt-0.5 text-[11.5px] text-ink-3">KAI-101, in progress, created Oct 20</p>
            </div>
            <X className="mt-0.5 size-4 shrink-0 text-ink-3" />
          </div>
          <div className="px-4 py-3">
            <p className="text-[11px] font-medium text-ink-2">Description</p>
            <p className="mt-1 rounded-[var(--radius-control)] border border-line px-2 py-1.5 text-[12px] leading-relaxed text-ink-2">
              Returning customers pick a saved card instead of typing it again. Cover the expired and declined states.
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <DrawerField label="Assignee">
                <Face who="paige" size={16} />
                <span className="truncate">Paige Sullivan</span>
              </DrawerField>
              <DrawerField label="Status">
                <span className="truncate">In progress</span>
                <ChevronDown className="ml-auto size-3 text-ink-3" />
              </DrawerField>
              <DrawerField label="Priority">
                <Prio p="high" />
                <ChevronDown className="ml-auto size-3 text-ink-3" />
              </DrawerField>
              <DrawerField label="Due date">
                <span className="tnum">Oct 28</span>
              </DrawerField>
              <DrawerField label="Estimate in hours">
                <span className="tnum">8</span>
              </DrawerField>
              <DrawerField label="Project">
                <span className="truncate">Mobile checkout</span>
              </DrawerField>
            </div>
            <div className="mt-3.5 border-t border-line-soft pt-3">
              <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink">
                <MessageSquare className="size-3.5 text-ink-3" />
                Comments <span className="tnum font-normal text-ink-3">2</span>
              </p>
              <ol className="mt-2 flex flex-col gap-2.5">
                {COMMENTS.map((c) => (
                  <li key={c.text} className="flex gap-2">
                    <Face who={c.who} size={22} />
                    <div className="min-w-0">
                      <p className="text-[11.5px]">
                        <span className="font-medium text-ink">{person(c.who).name}</span>
                        <span className="ml-1.5 text-ink-3">{c.when}</span>
                      </p>
                      <p className="text-[12px] leading-snug text-ink-2">{c.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-2.5 rounded-[var(--radius-control)] border border-night px-2 py-1.5 text-[12px] text-ink ring-2 ring-night/15">
                Merged. Moving it to review now
                <Caret />
              </div>
              <p className="mt-1 flex items-center gap-1 text-[10.5px] text-ink-3">
                <Key>Ctrl</Key>+<Key>Enter</Key> posts it
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 border-t border-line-soft px-4 py-2.5">
            <span className="mr-auto inline-flex items-center gap-1 text-[11.5px] font-medium text-critical-text">
              <Trash2 className="size-3.5" />
              <span className="hidden sm:inline">Delete task</span>
            </span>
            <span className="rounded-[var(--radius-control)] border border-line px-2.5 py-1 text-[11.5px] text-ink">Close</span>
            <span className="rounded-[var(--radius-control)] bg-night-fill px-2.5 py-1 text-[11.5px] font-medium text-white opacity-50">Save changes</span>
          </div>
        </div>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Assigning: the dialog, the bell and the direct message              */
/* ------------------------------------------------------------------ */

export function AssignVisual() {
  return (
    <Layered
      base={
        <AppFrame path="/app/tasks?new=1">
          <div className="relative bg-paper p-3 sm:p-5">
            <span className="absolute inset-0 bg-scrim" />
            <div className="relative rounded-[var(--radius-panel)] border border-line bg-surface shadow-[0_24px_48px_-18px_rgba(14,26,43,0.42)]">
              <div className="border-b border-line-soft px-4 py-3">
                <p className="heading text-[15px] text-ink">New team task</p>
                <p className="tnum mt-0.5 text-[11.5px] text-ink-3">This task will be KAI-201.</p>
              </div>
              <div className="flex flex-col gap-2.5 px-4 py-3">
                <div>
                  <p className="text-[11px] font-medium text-ink-2">Title</p>
                  <p className="mt-1 rounded-[var(--radius-control)] border border-line px-2 py-1.5 text-[12px] text-ink">Update the help center for saved cards</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <DrawerField label="Assignee">
                    <Face who="tomas" size={16} />
                    <span className="truncate">Tomás Rivera</span>
                  </DrawerField>
                  <DrawerField label="Priority">
                    <Prio p="medium" />
                  </DrawerField>
                  <DrawerField label="Due date">
                    <span className="tnum">Oct 30</span>
                  </DrawerField>
                  <DrawerField label="Project">
                    <span className="truncate">Support</span>
                  </DrawerField>
                </div>
              </div>
              <div className="flex flex-col gap-2.5 border-t border-line-soft px-4 py-3 sm:flex-row sm:items-center">
                <span className="flex min-w-0 items-center gap-2 text-[11.5px] text-ink-2 sm:mr-auto">
                  <span className="grid size-4 shrink-0 place-items-center rounded-[4px] bg-night-fill text-white">
                    <Check className="size-3" />
                  </span>
                  <span className="truncate">Send Tomás a direct message about this assignment</span>
                </span>
                <span className="flex justify-end gap-2">
                  <span className="rounded-[var(--radius-control)] border border-line px-2.5 py-1 text-[11.5px] text-ink">Cancel</span>
                  <span className="rounded-[var(--radius-control)] bg-night-fill px-2.5 py-1 text-[11.5px] font-medium text-white">Create task</span>
                </span>
              </div>
            </div>
          </div>
        </AppFrame>
      }
      float={
        <FloatCard className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-line-soft px-3.5 py-2">
            <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink">
              <Bell className="size-3.5 text-ink-3" />
              Tomás’s notifications
            </p>
            <span className="text-[11px] font-medium text-night">Mark all as read</span>
          </div>
          <div className="flex gap-2.5 px-3.5 py-2.5">
            <span className="mt-1.5 size-2 shrink-0 rounded-full bg-dawn" />
            <span className="min-w-0">
              <span className="block text-[12.5px] leading-snug text-ink">Alex Morgan assigned you KAI-201: Update the help center for saved cards</span>
              <span className="block text-[11px] text-ink-3">Just now</span>
            </span>
          </div>
          <div className="border-t border-line-soft bg-paper px-3.5 py-2.5">
            <p className="text-[11px] text-ink-3">Direct message from Alex Morgan</p>
            <p className="mt-1 text-[12.5px] text-ink">Assigned you KAI-201: Update the help center for saved cards</p>
            <span className="mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-md border border-line bg-surface px-2 py-1 text-[11.5px] font-medium text-night">
              <ClipboardList className="size-3.5 shrink-0" />
              <span className="truncate">KAI-201 Update the help center for saved cards</span>
            </span>
          </div>
        </FloatCard>
      }
    />
  )
}

/** The five board columns in order, for the dark "how a task moves" band. Decorative. */
export function StatusLadder() {
  const steps = ['Backlog', 'To do', 'In progress', 'In review', 'Done']
  return (
    <ol className="flex flex-wrap items-center gap-1.5 text-[12.5px]" aria-hidden>
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-1.5">
          <span className={cn('rounded-md px-2 py-0.5', i === steps.length - 1 ? 'bg-white text-ink-fixed' : 'bg-white/10 text-white/85')}>
            {i === steps.length - 1 && <CheckCircle2 className="mr-1 inline size-3.5 align-[-2px]" />}
            {s}
          </span>
          {i < steps.length - 1 && <span className="h-px w-3 bg-white/30" />}
        </li>
      ))}
    </ol>
  )
}
