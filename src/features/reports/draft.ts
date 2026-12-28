import { addDays, dateKey, fmtMinutes } from '@/lib/utils'
import type { FocusSession, TimeBlock } from '@/store/daily'
import type { TeamMember, TeamTask } from '@/store/team'
import { attended, sessionMinutesOn, type MeetSessionLike } from '@/features/analytics/meetSource'

export interface ActivityDraft {
  done: string
  next: string
  /** Rounded to half hours; 0 when nothing was tracked */
  hours: number
  taskIds: string[]
  /** What the draft was built from, in plain words */
  sources: string[]
}

interface DraftInput {
  me: TeamMember
  tasks: TeamTask[]
  blocks: TimeBlock[]
  focusSessions: FocusSession[]
  sessions: MeetSessionLike[]
  now?: Date
}

const WORK_BLOCKS = new Set(['focus', 'meeting', 'study'])

/** Builds a report draft from the signed-in member's activity today and yesterday. */
export function draftFromActivity({ me, tasks, blocks, focusSessions, sessions, now = new Date() }: DraftInput): ActivityDraft {
  const today = dateKey(now)
  const yesterday = dateKey(addDays(now, -1))
  const recent = new Set([today, yesterday])

  const finished = tasks.filter((t) => t.assigneeId === me.id && t.status === 'done' && t.completedAt && recent.has(dateKey(new Date(t.completedAt))))
  const focus = focusSessions.filter((f) => f.date === today)
  const focusMins = focus.reduce((a, f) => a + f.minutes, 0)
  const doneBlocks = blocks.filter((b) => b.date === today && b.done && WORK_BLOCKS.has(b.category) && b.category !== 'meeting')
  const meetings = sessions.filter((s) => attended(s, me) && new Date(s.end).getTime() <= now.getTime() && recent.has(dateKey(new Date(s.start))))
  const meetingMins = meetings.reduce((a, s) => a + sessionMinutesOn(s, dateKey(new Date(s.start))), 0)
  const meetingBlocks = meetings.length ? [] : blocks.filter((b) => b.date === today && b.category === 'meeting' && b.end <= now.getHours() * 60 + now.getMinutes())

  const done: string[] = []
  finished.forEach((t) => done.push(`- Finished ${t.key}: ${t.title}`))
  doneBlocks.forEach((b) => done.push(`- ${b.title} (${fmtMinutes(b.end - b.start)})`))
  if (focus.length) {
    const labels = Array.from(new Set(focus.map((f) => f.label))).slice(0, 3)
    done.push(`- ${fmtMinutes(focusMins)} of focus time across ${focus.length} ${focus.length === 1 ? 'session' : 'sessions'} (${labels.join(', ')})`)
  }
  meetings.forEach((s) => done.push(`- Joined ${s.title}`))
  meetingBlocks.forEach((b) => done.push(`- Attended ${b.title}`))

  const open = tasks
    .filter((t) => t.assigneeId === me.id && t.status !== 'done' && t.status !== 'backlog')
    .sort((a, b) => (a.due ?? '9999').localeCompare(b.due ?? '9999'))
  const nowMins = now.getHours() * 60 + now.getMinutes()
  const upcoming = blocks.filter((b) => b.date === today && !b.done && b.start >= nowMins && WORK_BLOCKS.has(b.category) && b.category !== 'meeting')
  const next: string[] = []
  open.slice(0, 3).forEach((t) => next.push(`- ${t.status === 'in-progress' ? 'Continue' : 'Start'} ${t.key}: ${t.title}`))
  upcoming.slice(0, 2).forEach((b) => next.push(`- ${b.title}`))

  const blockMins = doneBlocks.reduce((a, b) => a + (b.end - b.start), 0)
  const meetingTotal = meetingMins + meetingBlocks.reduce((a, b) => a + (b.end - b.start), 0)
  const tracked = Math.max(blockMins, focusMins) + meetingTotal
  const hours = Math.round((tracked / 60) * 2) / 2

  const sources: string[] = []
  if (finished.length) sources.push(`${finished.length} finished ${finished.length === 1 ? 'task' : 'tasks'}`)
  if (focus.length) sources.push(`${focus.length} focus ${focus.length === 1 ? 'session' : 'sessions'}`)
  if (doneBlocks.length) sources.push(`${doneBlocks.length} completed time ${doneBlocks.length === 1 ? 'block' : 'blocks'}`)
  if (meetings.length + meetingBlocks.length) sources.push(`${meetings.length + meetingBlocks.length} ${meetings.length + meetingBlocks.length === 1 ? 'meeting' : 'meetings'}`)

  return {
    done: done.join('\n'),
    next: next.join('\n'),
    hours,
    taskIds: Array.from(new Set([...finished.map((t) => t.id), ...open.slice(0, 3).map((t) => t.id)])),
    sources,
  }
}
