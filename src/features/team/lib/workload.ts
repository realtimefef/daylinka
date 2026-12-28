import { addDays, dateKey } from '@/lib/utils'
import type { TeamMember, TeamTask } from '@/store/team'

/** Monday to Sunday of the week containing `now`, as date keys. */
export function weekBounds(now = new Date()) {
  const start = addDays(now, -((now.getDay() + 6) % 7))
  return { start: dateKey(start), end: dateKey(addDays(start, 6)), today: dateKey(now) }
}

export const isOpen = (t: TeamTask) => t.status !== 'done'

export function isOverdue(t: TeamTask, today = dateKey()) {
  return isOpen(t) && !!t.due && t.due < today
}

export function isDueThisWeek(t: TeamTask, now = new Date()) {
  const { today, end } = weekBounds(now)
  return isOpen(t) && !!t.due && t.due >= today && t.due <= end
}

/** Counts against this week's capacity: open, out of the backlog, and due by Sunday or undated. */
export function countsThisWeek(t: TeamTask, weekEnd: string) {
  return t.status !== 'done' && t.status !== 'backlog' && (!t.due || t.due <= weekEnd)
}

export interface Workload {
  open: number
  hours: number
  capacity: number
  pct: number
  over: boolean
}

export function workloadFor(member: TeamMember, tasks: TeamTask[], now = new Date()): Workload {
  const { end } = weekBounds(now)
  const mine = tasks.filter((t) => t.assigneeId === member.id)
  const hours = mine.filter((t) => countsThisWeek(t, end)).reduce((a, t) => a + (t.estimateHours ?? 0), 0)
  const capacity = Math.max(1, member.capacityHours)
  return {
    open: mine.filter(isOpen).length,
    hours,
    capacity: member.capacityHours,
    pct: (hours / capacity) * 100,
    over: hours > member.capacityHours,
  }
}

export function workloadMap(members: TeamMember[], tasks: TeamTask[], now = new Date()) {
  return new Map(members.map((m) => [m.id, workloadFor(m, tasks, now)]))
}

export function fmtHours(n: number) {
  return `${Math.round(n * 10) / 10} h`
}
