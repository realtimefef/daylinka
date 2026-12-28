import type { TeamTask, TeamTaskPriority } from '@/store/team'
import { isDueThisWeek, isOverdue } from '../lib/workload'

export type QuickFilter = 'all' | 'mine' | 'unassigned' | 'overdue'
export type DueFilter = '' | 'overdue' | 'week'

export interface TaskFilters {
  quick: QuickFilter
  /** member id, or '' for anyone */
  assignee: string
  project: string
  priority: TeamTaskPriority | ''
  label: string
  due: DueFilter
  search: string
}

export const EMPTY_FILTERS: TaskFilters = { quick: 'all', assignee: '', project: '', priority: '', label: '', due: '', search: '' }

export function activeFilterCount(f: TaskFilters) {
  return [f.assignee, f.project, f.priority, f.label, f.due, f.search.trim()].filter(Boolean).length
}

export function applyFilters(tasks: TeamTask[], f: TaskFilters, meId: string, now = new Date()) {
  const q = f.search.trim().toLowerCase()
  return tasks.filter((t) => {
    if (f.quick === 'mine' && t.assigneeId !== meId) return false
    if (f.quick === 'unassigned' && t.assigneeId) return false
    if (f.quick === 'overdue' && !isOverdue(t)) return false
    if (f.assignee && t.assigneeId !== f.assignee) return false
    if (f.project && t.project !== f.project) return false
    if (f.priority && t.priority !== f.priority) return false
    if (f.label && !t.labels.includes(f.label)) return false
    if (f.due === 'overdue' && !isOverdue(t)) return false
    if (f.due === 'week' && !isDueThisWeek(t, now)) return false
    if (q && !`${t.key} ${t.title} ${t.description ?? ''} ${t.project ?? ''} ${t.labels.join(' ')}`.toLowerCase().includes(q)) return false
    return true
  })
}
