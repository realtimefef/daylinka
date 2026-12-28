import { AlertTriangle, Briefcase, CalendarDays, GraduationCap, House, ListChecks, Plus, SignalHigh, SignalLow, SignalMedium, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../../../blocks'
import { AppScene, FakeButton, MockHeader, MockSegmented, MockTabs } from '../kit'

type Priority = 'high' | 'medium' | 'low'

interface Card {
  title: string
  priority: Priority
  due?: { text: string; late?: boolean }
  sub?: [number, number]
  tag?: string
}

const columns: { title: string; cards: Card[] }[] = [
  {
    title: 'To do',
    cards: [
      { title: 'Send revised proposal to Harbor & Pine', priority: 'high', due: { text: 'Today' }, sub: [1, 2], tag: 'sales' },
      { title: 'Chase overdue invoice INV-1038', priority: 'high', due: { text: '2 days late', late: true }, tag: 'finance' },
      { title: 'Book user interviews for Saltmarsh', priority: 'medium', due: { text: 'Thu' }, tag: 'research' },
    ],
  },
  {
    title: 'In progress',
    cards: [
      { title: 'Prepare kickoff deck for Fernhill rebrand phase 2', priority: 'high', due: { text: 'Tomorrow' }, sub: [1, 3], tag: 'fernhill' },
      { title: 'Review Q4 hiring plan with Dana', priority: 'medium', due: { text: 'Wed' }, tag: 'team' },
    ],
  },
  {
    title: 'Done',
    cards: [
      { title: 'Sign contractor agreement with Owen', priority: 'medium', tag: 'team' },
      { title: 'Close September books', priority: 'high', tag: 'finance' },
    ],
  },
]

const PRIORITY: Record<Priority, LucideIcon> = { high: SignalHigh, medium: SignalMedium, low: SignalLow }

function PriorityIcon({ priority }: { priority: Priority }) {
  const Icon = PRIORITY[priority]
  return <Icon className={cn('size-3.5', priority === 'high' ? 'text-critical-text' : 'text-ink-3')} />
}

/** The manager in business mode on its shared task board. */
export function BoardMock() {
  return (
    <AppFrame path="/app/manager">
      <AppScene active="/app/manager" className="p-3.5 sm:p-5">
        <MockHeader
          title="Manager"
          sub="Clients, projects, invoices and the team"
          right={
            <MockSegmented
              active={1}
              items={[
                <><GraduationCap className="size-3.5" /><span className="hidden sm:inline">Student</span></>,
                <><Briefcase className="size-3.5" />Business</>,
                <><House className="size-3.5" /><span className="hidden sm:inline">Personal</span></>,
              ]}
            />
          }
        />
        <MockTabs className="mt-4" items={['Tasks', 'Clients', 'Projects', 'Invoices', 'Team']} active="Tasks" />
        <div className="mt-3 flex items-center gap-2">
          <span className="flex h-7 flex-1 items-center rounded-[var(--radius-control)] border border-line bg-surface px-2.5 text-[12px] text-ink-3">Task title</span>
          <FakeButton variant="primary" icon={Plus}>
            Add
          </FakeButton>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {columns.map((col, ci) => (
            <div key={col.title} className={cn('rounded-[var(--radius-panel)] bg-ink/[0.035] p-2', ci === 2 && 'hidden sm:block')}>
              <p className="flex items-center justify-between px-1 pb-2 text-[11.5px] font-semibold text-ink-2">
                {col.title}
                <span className="tnum font-normal text-ink-3">{col.cards.length}</span>
              </p>
              <ul className="flex flex-col gap-1.5">
                {col.cards.map((c) => (
                  <li key={c.title} className="rounded-[var(--radius-control)] border border-line bg-surface p-2.5 shadow-[0_1px_0_rgba(14,26,43,0.04)]">
                    <p className={cn('text-[11.5px] font-medium leading-snug', col.title === 'Done' ? 'text-ink-3 line-through decoration-ink-3/40' : 'text-ink')}>{c.title}</p>
                    {col.title !== 'Done' && (
                      <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] text-ink-3">
                        <PriorityIcon priority={c.priority} />
                        {c.due && (
                          <span className={cn('inline-flex items-center gap-1', c.due.late && 'font-medium text-critical-text')}>
                            {c.due.late ? <AlertTriangle className="size-3" /> : <CalendarDays className="size-3" />}
                            {c.due.text}
                          </span>
                        )}
                        {c.sub && (
                          <span className="tnum inline-flex items-center gap-1">
                            <ListChecks className="size-3" />
                            {c.sub[0]}/{c.sub[1]}
                          </span>
                        )}
                        {c.tag && <span className="rounded bg-ink/[0.06] px-1 text-ink-2">{c.tag}</span>}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </AppScene>
    </AppFrame>
  )
}
