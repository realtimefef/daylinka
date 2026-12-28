import { useAuth, type Persona } from '@/store/auth'
import { useCompute, type Bot } from '@/store/compute'
import { useDaily } from '@/store/daily'
import { invoiceState, useManager } from '@/store/manager'
import { useReports } from '@/store/reports'
import { useTeam, type TeamMember } from '@/store/team'
import { useTracker } from '@/store/tracker'
import { addDays, dateKey, fmtClock, sum } from '@/lib/utils'
import { meetSnapshot, ROOM_KIND_LABEL } from '@/features/calendar/meetAdapter'

/** Read-only views over the stores, shared by the context snapshot, the actions and the on-device engine. */

export function persona(): Persona {
  return useAuth.getState().user?.persona ?? 'personal'
}

/** The signed-in person in the team directory (same rules as useMe, outside React). */
export function meMember(): TeamMember {
  const user = useAuth.getState().user
  const members = useTeam.getState().members
  const found = user ? members.find((m) => m.email.toLowerCase() === user.email.toLowerCase()) : undefined
  if (found) return found
  return {
    id: 'me',
    name: user?.name ?? 'You',
    email: user?.email ?? '',
    title: 'Member',
    department: user?.org ?? 'Workspace',
    access: user?.role ?? 'Owner',
    timezone: user?.timezone ?? 'UTC',
    presence: 'online',
    skills: [],
    capacityHours: 40,
    color: 0,
    joinedAt: user?.createdAt ?? new Date().toISOString(),
  }
}

export function teammates() {
  const me = meMember()
  return useTeam.getState().members.filter((m) => m.id !== me.id)
}

export interface AgendaItem {
  id: string
  start: number
  end: number
  title: string
  kind: string
}

/** Sessions, time blocks and classes on a day, sorted by start time. */
export function agendaFor(day: Date): AgendaItem[] {
  const key = dateKey(day)
  const items: AgendaItem[] = []
  const { rooms, sessions } = meetSnapshot()
  for (const s of sessions) {
    const start = new Date(s.start)
    if (dateKey(start) !== key) continue
    const end = new Date(s.end)
    const kind = rooms.find((r) => r.id === s.roomId)?.kind
    const startMins = start.getHours() * 60 + start.getMinutes()
    items.push({
      id: s.id,
      start: startMins,
      end: dateKey(end) === key ? end.getHours() * 60 + end.getMinutes() : 1440,
      title: s.title,
      kind: kind ? ROOM_KIND_LABEL[kind] : 'Meeting',
    })
  }
  for (const b of useDaily.getState().blocks) {
    if (b.date !== key) continue
    items.push({ id: b.id, start: b.start, end: b.end, title: b.title, kind: b.category === 'meeting' ? 'Meeting' : `${b.category[0]!.toUpperCase()}${b.category.slice(1)} block` })
  }
  if (persona() === 'student') {
    for (const c of useManager.getState().courses) {
      for (const m of c.meetings) {
        if (m.day === day.getDay()) items.push({ id: `${c.id}-${m.start}`, start: m.start, end: m.end, title: `${c.name} (${m.room})`, kind: 'Class' })
      }
    }
  }
  return items.sort((a, b) => a.start - b.start || a.end - b.end)
}

export function agendaLine(a: AgendaItem) {
  return `${fmtClock(a.start)}–${fmtClock(a.end)} ${a.title} (${a.kind.toLowerCase()})`
}

export interface DueItem {
  kind: 'Task' | 'Team task' | 'Assignment' | 'Exam' | 'Bill' | 'Invoice'
  title: string
  /** dateKey */
  due: string
  overdue: boolean
  link: string
}

/** Open work that is overdue or due within `horizonDays`, soonest first. */
export function dueItems(now: Date = new Date(), horizonDays = 7): DueItem[] {
  const today = dateKey(now)
  const until = dateKey(addDays(now, horizonDays))
  const mode = persona()
  const me = meMember()
  const m = useManager.getState()
  const out: DueItem[] = []
  const push = (item: Omit<DueItem, 'overdue'>) => {
    if (item.due <= until) out.push({ ...item, overdue: item.due < today })
  }

  for (const t of m.tasks) {
    if (t.persona !== mode || t.status === 'done' || !t.due) continue
    push({ kind: 'Task', title: t.title, due: t.due, link: '/app/manager' })
  }
  for (const t of useTeam.getState().tasks) {
    if (t.assigneeId !== me.id || t.status === 'done' || !t.due) continue
    push({ kind: 'Team task', title: `${t.key} ${t.title}`, due: t.due, link: '/app/tasks' })
  }
  if (mode === 'student') {
    for (const a of m.assignments) {
      if (a.status === 'submitted' || a.status === 'graded') continue
      const course = m.courses.find((c) => c.id === a.courseId)
      push({ kind: 'Assignment', title: course ? `${a.title} (${course.code})` : a.title, due: dateKey(new Date(a.due)), link: '/app/manager?view=assignments' })
    }
    for (const e of m.exams) {
      const due = dateKey(new Date(e.date))
      if (due < today) continue
      const course = m.courses.find((c) => c.id === e.courseId)
      push({ kind: 'Exam', title: course ? `${e.title} (${course.code})` : e.title, due, link: '/app/manager?view=exams' })
    }
  }
  if (mode !== 'student') {
    for (const b of m.bills) {
      if (b.paid) continue
      push({ kind: 'Bill', title: b.name, due: b.due, link: '/app/manager?view=bills' })
    }
  }
  if (mode === 'business') {
    for (const inv of m.invoices) {
      const state = invoiceState(inv, now)
      if (state !== 'sent' && state !== 'overdue') continue
      const client = m.clients.find((c) => c.id === inv.clientId)
      push({ kind: 'Invoice', title: client ? `${inv.number} for ${client.name}` : inv.number, due: inv.due, link: '/app/manager?view=invoices' })
    }
  }
  return out.sort((a, b) => a.due.localeCompare(b.due))
}

export interface BotIssue {
  bot: Bot
  reason: string
}

/** Bots that failed, crashed recently or keep restarting. */
export function botIssues(now: Date = new Date()): BotIssue[] {
  const dayAgo = now.getTime() - 86400000
  const issues: BotIssue[] = []
  for (const bot of useCompute.getState().bots) {
    if (bot.status === 'failed') issues.push({ bot, reason: bot.lastCrashReason ? `failed: ${bot.lastCrashReason}` : 'failed and is not running' })
    else if (bot.lastCrashAt && new Date(bot.lastCrashAt).getTime() > dayAgo) issues.push({ bot, reason: `crashed in the last 24 hours${bot.lastCrashReason ? ` (${bot.lastCrashReason})` : ''}` })
    else if (bot.restarts >= 2 && bot.status !== 'stopped') issues.push({ bot, reason: `restarted ${bot.restarts} times since the last deploy` })
  }
  return issues
}

export const BOT_STATUS_LABEL: Record<Bot['status'], string> = {
  running: 'running',
  starting: 'starting',
  stopped: 'stopped',
  failed: 'failed',
}

export function reportStatus(now: Date = new Date()) {
  const today = dateKey(now)
  const { reports, settings } = useReports.getState()
  const me = meMember()
  const expectedToday = settings.days.includes(now.getDay())
  const members = useTeam.getState().members.filter((m) => !settings.excluded.includes(m.id))
  const submitted = reports.filter((r) => r.date === today)
  return {
    expectedToday,
    mine: submitted.find((r) => r.memberId === me.id),
    submittedCount: submitted.filter((r) => members.some((m) => m.id === r.memberId)).length,
    expectedCount: members.length,
    missing: members.filter((m) => !submitted.some((r) => r.memberId === m.id)),
  }
}

export function habitsToday(now: Date = new Date()) {
  const key = dateKey(now)
  return useTracker
    .getState()
    .habits.filter((h) => !h.archived)
    .map((h) => ({ habit: h, done: h.log.includes(key) }))
}

export function monthSpend(now: Date = new Date()) {
  const { txns, budgets, currency } = useTracker.getState()
  const month = dateKey(now).slice(0, 7)
  const expenses = txns.filter((t) => t.kind === 'expense' && t.date.startsWith(month))
  return {
    spent: Math.round(sum(expenses.map((t) => t.amount)) * 100) / 100,
    budget: sum(budgets.map((b) => b.limit)),
    currency,
    byCategory: (category: string) => ({
      spent: Math.round(sum(expenses.filter((t) => t.category === category).map((t) => t.amount)) * 100) / 100,
      limit: budgets.find((b) => b.category === category)?.limit,
    }),
  }
}

export function focusMinutesOn(day: Date) {
  const key = dateKey(day)
  return sum(useDaily.getState().focusSessions.filter((f) => f.date === key).map((f) => f.minutes))
}
