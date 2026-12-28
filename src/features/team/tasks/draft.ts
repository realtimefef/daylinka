import type { NewTeamTask, TeamTask, TeamTaskPriority, TeamTaskStatus } from '@/store/team'

/** Editable copy of a task; strings for inputs, converted on save. */
export interface TaskDraft {
  title: string
  description: string
  assigneeId?: string
  reporterId: string
  status: TeamTaskStatus
  priority: TeamTaskPriority
  /** dateKey or '' */
  due: string
  project: string
  estimate: string
  labels: string[]
}

export interface DraftDefaults {
  assigneeId?: string
  status?: TeamTaskStatus
  project?: string
}

export function newDraft(reporterId: string, defaults: DraftDefaults = {}): TaskDraft {
  return {
    title: '',
    description: '',
    assigneeId: defaults.assigneeId,
    reporterId,
    status: defaults.status ?? 'todo',
    priority: 'medium',
    due: '',
    project: defaults.project ?? '',
    estimate: '',
    labels: [],
  }
}

export function draftFromTask(t: TeamTask): TaskDraft {
  return {
    title: t.title,
    description: t.description ?? '',
    assigneeId: t.assigneeId,
    reporterId: t.reporterId,
    status: t.status,
    priority: t.priority,
    due: t.due ?? '',
    project: t.project ?? '',
    estimate: t.estimateHours === undefined ? '' : String(t.estimateHours),
    labels: t.labels,
  }
}

export function draftToInput(d: TaskDraft): NewTeamTask {
  const estimate = Number.parseFloat(d.estimate)
  return {
    title: d.title.trim(),
    description: d.description.trim() || undefined,
    assigneeId: d.assigneeId,
    reporterId: d.reporterId,
    status: d.status,
    priority: d.priority,
    due: d.due || undefined,
    project: d.project || undefined,
    estimateHours: Number.isFinite(estimate) && estimate >= 0 ? estimate : undefined,
    labels: d.labels,
  }
}

export function validateDraft(d: TaskDraft) {
  if (!d.title.trim()) return 'Give the task a title so people know what it is.'
  const estimate = d.estimate.trim() ? Number.parseFloat(d.estimate) : 0
  if (!Number.isFinite(estimate) || estimate < 0) return 'Enter the estimate in hours, for example 2 or 1.5.'
  return ''
}
