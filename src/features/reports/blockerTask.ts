import { addDays, dateKey } from '@/lib/utils'
import type { DailyReport } from '@/store/reports'
import { useTeam, type TeamMember, type TeamTask } from '@/store/team'
import { firstName } from './download'
import { longDate } from './digest'

export function blockerTaskTitle(member: TeamMember, blocker: string) {
  const text = blocker.trim().replace(/\s+/g, ' ')
  const short = text.length > 72 ? `${text.slice(0, 70).trimEnd()}…` : text
  return `Unblock ${firstName(member.name)}: ${short}`
}

/** The open task already made from this blocker, if any. */
export function findBlockerTask(tasks: TeamTask[], member: TeamMember, report: DailyReport) {
  const title = blockerTaskTitle(member, report.blockers)
  return tasks.find((t) => t.title === title)
}

/** Creates a team task for the reporter's manager (or `fallbackId` when they have none). */
export function createBlockerTask(report: DailyReport, member: TeamMember, fallbackId: string) {
  const assigneeId = member.managerId ?? fallbackId
  return useTeam.getState().addTask({
    title: blockerTaskTitle(member, report.blockers),
    description: `From ${member.name}'s daily report for ${longDate(report.date)}:\n\n${report.blockers.trim()}`,
    assigneeId,
    reporterId: fallbackId,
    status: 'todo',
    priority: 'high',
    due: dateKey(addDays(new Date(), 1)),
    labels: ['blocker'],
  })
}
