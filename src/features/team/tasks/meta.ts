import { ArrowDown, ArrowUp, Minus, Siren, type LucideIcon } from 'lucide-react'
import { fmtDate, parseDateKey } from '@/lib/utils'
import type { TeamTask, TeamTaskPriority, TeamTaskStatus } from '@/store/team'

export const STATUS_ORDER: TeamTaskStatus[] = ['backlog', 'todo', 'in-progress', 'review', 'done']
export const PRIORITY_ORDER: TeamTaskPriority[] = ['urgent', 'high', 'medium', 'low']

export const PRIORITY_META: Record<TeamTaskPriority, { label: string; icon: LucideIcon; className: string; rank: number }> = {
  urgent: { label: 'Urgent', icon: Siren, className: 'text-critical-text', rank: 0 },
  high: { label: 'High', icon: ArrowUp, className: 'text-warn-text', rank: 1 },
  medium: { label: 'Medium', icon: Minus, className: 'text-ink-3', rank: 2 },
  low: { label: 'Low', icon: ArrowDown, className: 'text-ink-3', rank: 3 },
}

/** Board order inside a column: priority first, then the nearest due date. */
export function byPriorityThenDue(a: TeamTask, b: TeamTask) {
  const p = PRIORITY_META[a.priority].rank - PRIORITY_META[b.priority].rank
  if (p) return p
  return (a.due ?? '9999').localeCompare(b.due ?? '9999')
}

export function fmtDue(due: string) {
  return fmtDate(parseDateKey(due), { month: 'short', day: 'numeric' })
}

export function allLabels(tasks: TeamTask[]) {
  return Array.from(new Set(tasks.flatMap((t) => t.labels))).sort((a, b) => a.localeCompare(b))
}

export function taskPath(id: string) {
  return `/app/tasks?task=${encodeURIComponent(id)}`
}
