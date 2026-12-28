import { CheckCircle2, Circle, CircleDot, SignalHigh, SignalLow, SignalMedium, type LucideIcon } from 'lucide-react'
import type { Task, TaskPriority, TaskStatus } from '@/store/manager'
import { cn } from '@/lib/utils'
import { daysFromToday, dueInfo } from '../lib'
import { DueFlag } from '../components/DueFlag'

export const COLUMNS: { status: TaskStatus; label: string; Icon: LucideIcon }[] = [
  { status: 'todo', label: 'To do', Icon: Circle },
  { status: 'doing', label: 'In progress', Icon: CircleDot },
  { status: 'done', label: 'Done', Icon: CheckCircle2 },
]

export const STATUS_LABEL: Record<TaskStatus, string> = { todo: 'To do', doing: 'In progress', done: 'Done' }

const PRIORITY: Record<TaskPriority, { label: string; Icon: LucideIcon }> = {
  high: { label: 'High', Icon: SignalHigh },
  medium: { label: 'Medium', Icon: SignalMedium },
  low: { label: 'Low', Icon: SignalLow },
}

export const PRIORITY_RANK: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 }

export function PriorityLabel({ priority, className }: { priority: TaskPriority; className?: string }) {
  const { label, Icon } = PRIORITY[priority]
  return (
    <span className={cn('inline-flex items-center gap-1 text-[12.5px]', priority === 'high' ? 'font-medium text-ink' : 'text-ink-3', className)}>
      <Icon className="size-3.5" aria-hidden />
      {label}
      <span className="sr-only"> priority</span>
    </span>
  )
}

export function TaskDue({ task, badge }: { task: Task; badge?: boolean }) {
  if (!task.due || task.status === 'done') return null
  const info = dueInfo(daysFromToday(task.due))
  return <DueFlag tone={info.tone} text={info.text} badge={badge} />
}

export function parseTags(value: string) {
  return Array.from(
    new Set(
      value
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    ),
  )
}

/** Open tasks first, then by due date (no date last), then priority. */
export function compareTasks(a: Task, b: Task) {
  const doneA = a.status === 'done' ? 1 : 0
  const doneB = b.status === 'done' ? 1 : 0
  if (doneA !== doneB) return doneA - doneB
  const dueA = a.due ?? '9999-12-31'
  const dueB = b.due ?? '9999-12-31'
  if (dueA !== dueB) return dueA < dueB ? -1 : 1
  return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
}
