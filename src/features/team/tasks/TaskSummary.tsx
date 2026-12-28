import { AlertCircle } from 'lucide-react'
import { Panel } from '@/components/ui'
import { addDays, cn } from '@/lib/utils'
import type { TeamTask } from '@/store/team'
import { isDueThisWeek, isOpen, isOverdue } from '../lib/workload'

/** Hairlines between cells: a 2 x 2 grid on phones, one row from md up. */
const CELL_BORDERS = ['border-b border-r md:border-b-0', 'border-b md:border-b-0 md:border-r', 'border-r', '']

/** Team-wide counts in one panel, split by hairlines. */
export function TaskSummary({ tasks, today }: { tasks: TeamTask[]; today: string }) {
  const weekAgo = addDays(new Date(), -7).toISOString()
  const open = tasks.filter(isOpen)
  const overdue = open.filter((t) => isOverdue(t, today)).length
  const items = [
    { label: 'Open', value: open.length, sub: `${open.filter((t) => !t.assigneeId).length} unassigned` },
    { label: 'Due this week', value: tasks.filter((t) => isDueThisWeek(t)).length, sub: 'Through Sunday' },
    { label: 'Overdue', value: overdue, sub: overdue ? 'Past their due date' : 'Nothing late', alert: overdue > 0 },
    { label: 'Completed, last 7 days', value: tasks.filter((t) => t.status === 'done' && (t.completedAt ?? '') >= weekAgo).length, sub: 'Moved to done' },
  ]
  return (
    <Panel className="mb-5">
      <dl className="grid grid-cols-2 md:grid-cols-4">
        {items.map((i, n) => (
          <div key={i.label} className={cn('border-line-soft px-5 py-4', CELL_BORDERS[n])}>
            <dt className="text-[13px] text-ink-3">{i.label}</dt>
            <dd className={cn('tnum mt-1 flex items-center gap-1.5 text-[24px] font-semibold leading-none stretch-wide', i.alert ? 'text-critical-text' : 'text-ink')}>
              {i.alert && <AlertCircle className="size-5" aria-hidden />}
              {i.value}
            </dd>
            <dd className="mt-1.5 text-[12.5px] text-ink-3">{i.sub}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  )
}
