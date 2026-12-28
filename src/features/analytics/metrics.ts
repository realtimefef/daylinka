import { addDays, dateKey, parseDateKey } from '@/lib/utils'
import { activeHoursPerMonth, type Bot, type CloudPc } from '@/store/compute'
import { BLOCK_CATEGORIES, type BlockCategory } from '@/store/daily'
import { expectedReporterIds, isPastDue, isReportDay, type DailyReport } from '@/store/reports'
import type { TeamMember, TeamTask } from '@/store/team'
import { attended, sessionMinutesOn } from './meetSource'
import type { Source } from './source'

export type RangeKey = 'today' | '7d' | '30d' | '90d'
export type Scope = 'me' | 'team'

export const RANGE_DAYS: Record<RangeKey, number> = { today: 1, '7d': 7, '30d': 30, '90d': 90 }

export const RANGE_LABEL: Record<RangeKey, string> = { today: 'Today', '7d': '7 days', '30d': '30 days', '90d': '90 days' }

/** How to say the current and previous window in a sentence. */
export const PERIOD: Record<RangeKey, { current: string; previous: string }> = {
  today: { current: 'today', previous: 'yesterday' },
  '7d': { current: 'this week', previous: 'the week before' },
  '30d': { current: 'in the last 30 days', previous: 'the 30 days before' },
  '90d': { current: 'in the last 90 days', previous: 'the 90 days before' },
}

/** dateKeys oldest first: `days` days ending today, shifted back by `windowsBack` whole windows. */
export function windowDates(days: number, windowsBack = 0, now = new Date()) {
  const end = addDays(now, -days * windowsBack)
  return Array.from({ length: days }, (_, i) => dateKey(addDays(end, i - days + 1)))
}

export interface DayRow {
  date: string
  opened: number
  completed: number
  focusMinutes: number
  meetingMinutes: number
  /** Planned minutes in time blocks of any category */
  blockMinutes: number
  reportsSent: number
  reportsExpected: number
  moodSum: number
  moodCount: number
  blockers: number
}

const dayOf = (iso: string) => dateKey(new Date(iso))

function taskInScope(t: TeamTask, scope: Scope, me: TeamMember) {
  return scope === 'team' || t.assigneeId === me.id
}

export type MeetingSource = 'meet' | 'planner' | 'both'

/**
 * Where meeting time comes from. Team: Meet sessions, or planner meeting blocks when the range has
 * no sessions at all. Me: per day, sessions you were part of, else your planner's meeting blocks.
 */
export function meetingSourceFor(src: Source, dates: string[], scope: Scope, me: TeamMember): MeetingSource {
  const meetDays = new Set(src.sessions.filter((s) => scope === 'team' || attended(s, me)).map((s) => dayOf(s.start)))
  const withMeet = dates.filter((d) => meetDays.has(d))
  if (scope === 'team' || !withMeet.length) return withMeet.length ? 'meet' : 'planner'
  const plannerDays = dates.some((d) => !meetDays.has(d) && src.blocks.some((b) => b.date === d && b.category === 'meeting'))
  return plannerDays ? 'both' : 'meet'
}

/** The first day anyone sent a report: days before it don't count as missed. */
function reportingStart(reports: DailyReport[]) {
  let first: string | undefined
  for (const r of reports) if (!first || r.date < first) first = r.date
  return first
}

function meetingMinutes(source: MeetingSource, sessionMins: number, blocks: Source['blocks']) {
  const planner = () => blocks.filter((b) => b.category === 'meeting').reduce((a, b) => a + (b.end - b.start), 0)
  if (source === 'meet') return sessionMins
  if (source === 'planner') return planner()
  return sessionMins || planner()
}

export function dailyRows(src: Source, dates: string[], scope: Scope, me: TeamMember, now = new Date()): DayRow[] {
  const meetingSource = meetingSourceFor(src, dates, scope, me)
  const started = reportingStart(src.reports)
  const ids = src.members.map((m) => m.id)
  const expectedIds = expectedReporterIds(ids, src.settings)
  const sessions = src.sessions.filter((s) => new Date(s.start).getTime() <= now.getTime() && (scope === 'team' || attended(s, me)))
  return dates.map((date) => {
    const reports = src.reports.filter((r) => r.date === date && (scope === 'team' || r.memberId === me.id))
    const blocks = src.blocks.filter((b) => b.date === date)
    const reportDay = isReportDay(src.settings, parseDateKey(date)) && !!started && date >= started
    const due = isPastDue(src.settings, date, now)
    const expectedCount = scope === 'team' ? expectedIds.length : expectedIds.includes(me.id) ? 1 : 0
    return {
      date,
      opened: src.tasks.filter((t) => dayOf(t.createdAt) === date && (scope === 'team' || t.assigneeId === me.id || t.reporterId === me.id)).length,
      completed: src.tasks.filter((t) => t.completedAt && dayOf(t.completedAt) === date && taskInScope(t, scope, me)).length,
      focusMinutes: src.focusSessions.filter((f) => f.date === date).reduce((a, f) => a + f.minutes, 0),
      meetingMinutes: meetingMinutes(meetingSource, sessions.reduce((a, s) => a + sessionMinutesOn(s, date), 0), blocks),
      blockMinutes: blocks.reduce((a, b) => a + (b.end - b.start), 0),
      reportsSent: reports.length,
      reportsExpected: reportDay ? (due ? Math.max(expectedCount, reports.length) : reports.length) : reports.length,
      moodSum: reports.reduce((a, r) => a + r.mood, 0),
      moodCount: reports.length,
      blockers: reports.filter((r) => r.blockers.trim()).length,
    }
  })
}

export interface Totals {
  opened: number
  completed: number
  focusMinutes: number
  meetingMinutes: number
  blockMinutes: number
  reportsSent: number
  reportsExpected: number
  /** 0..1, null when nothing was expected */
  reportRate: number | null
  avgMood: number | null
  blockers: number
}

export function totals(rows: DayRow[]): Totals {
  const t = rows.reduce(
    (a, r) => ({
      opened: a.opened + r.opened,
      completed: a.completed + r.completed,
      focusMinutes: a.focusMinutes + r.focusMinutes,
      meetingMinutes: a.meetingMinutes + r.meetingMinutes,
      blockMinutes: a.blockMinutes + r.blockMinutes,
      reportsSent: a.reportsSent + r.reportsSent,
      reportsExpected: a.reportsExpected + r.reportsExpected,
      moodSum: a.moodSum + r.moodSum,
      moodCount: a.moodCount + r.moodCount,
      blockers: a.blockers + r.blockers,
    }),
    { opened: 0, completed: 0, focusMinutes: 0, meetingMinutes: 0, blockMinutes: 0, reportsSent: 0, reportsExpected: 0, moodSum: 0, moodCount: 0, blockers: 0 },
  )
  return {
    opened: t.opened,
    completed: t.completed,
    focusMinutes: t.focusMinutes,
    meetingMinutes: t.meetingMinutes,
    blockMinutes: t.blockMinutes,
    reportsSent: t.reportsSent,
    reportsExpected: t.reportsExpected,
    reportRate: t.reportsExpected ? Math.min(1, t.reportsSent / t.reportsExpected) : null,
    avgMood: t.moodCount ? t.moodSum / t.moodCount : null,
    blockers: t.blockers,
  }
}

/** Median days from created to done for tasks finished on these dates. */
export function medianCycleDays(src: Source, dates: string[], scope: Scope, me: TeamMember) {
  const set = new Set(dates)
  const days = src.tasks
    .filter((t) => t.completedAt && set.has(dayOf(t.completedAt)) && taskInScope(t, scope, me))
    .map((t) => (new Date(t.completedAt!).getTime() - new Date(t.createdAt).getTime()) / 86400000)
    .filter((d) => d >= 0)
    .sort((a, b) => a - b)
  if (!days.length) return null
  const mid = Math.floor(days.length / 2)
  return days.length % 2 ? days[mid]! : (days[mid - 1]! + days[mid]!) / 2
}

/** Planned hours per time-block category on these dates, up to today. */
export function hoursByCategory(src: Source, dates: string[], now = new Date()): { category: BlockCategory; hours: number }[] {
  const set = new Set(dates.filter((d) => d <= dateKey(now)))
  return BLOCK_CATEGORIES.map((category) => ({
    category,
    hours: src.blocks.filter((b) => set.has(b.date) && b.category === category).reduce((a, b) => a + (b.end - b.start), 0) / 60,
  }))
}

/** Tasks completed per person on these dates, most first. */
export function completedByPerson(src: Source, dates: string[]) {
  const set = new Set(dates)
  const counts = new Map<string, number>()
  for (const t of src.tasks) {
    if (!t.completedAt || !t.assigneeId || !set.has(dayOf(t.completedAt))) continue
    counts.set(t.assigneeId, (counts.get(t.assigneeId) ?? 0) + 1)
  }
  return Array.from(counts.entries())
    .map(([memberId, count]) => ({ memberId, count }))
    .sort((a, b) => b.count - a.count)
}

export interface Workload {
  member: TeamMember
  openTasks: number
  hours: number
  /** Share of weekly capacity, 0..n */
  load: number
}

/** Open assigned work (estimate hours) against each person's weekly capacity. */
export function workloads(src: Source, members: TeamMember[]): Workload[] {
  return members.map((member) => {
    const open = src.tasks.filter((t) => t.assigneeId === member.id && t.status !== 'done' && t.status !== 'backlog')
    const hours = open.reduce((a, t) => a + (t.estimateHours ?? 2), 0)
    return { member, openTasks: open.length, hours, load: member.capacityHours ? hours / member.capacityHours : 0 }
  })
}

export interface OpenBlocker {
  report: DailyReport
  /** dateKey the blocker was first reported in this run of reports */
  since: string
  ageDays: number
}

/** Blockers still listed in each person's latest report, with how long they've been open. */
export function openBlockers(src: Source, scope: Scope, me: TeamMember, now = new Date()): OpenBlocker[] {
  const today = parseDateKey(dateKey(now)).getTime()
  const out: OpenBlocker[] = []
  const byMember = new Map<string, DailyReport[]>()
  for (const r of src.reports) {
    if (scope === 'me' && r.memberId !== me.id) continue
    if (!byMember.has(r.memberId)) byMember.set(r.memberId, [])
    byMember.get(r.memberId)!.push(r)
  }
  for (const list of byMember.values()) {
    list.sort((a, b) => (a.date < b.date ? 1 : -1))
    const latest = list[0]
    if (!latest || !latest.blockers.trim()) continue
    let since = latest.date
    for (const r of list) {
      if (!r.blockers.trim()) break
      since = r.date
    }
    out.push({ report: latest, since, ageDays: Math.round((today - parseDateKey(since).getTime()) / 86400000) })
  }
  return out.sort((a, b) => b.ageDays - a.ageDays)
}

/** Open team tasks whose due date has passed. */
export function overdueTasks(src: Source, scope: Scope, me: TeamMember, now = new Date()) {
  const today = dateKey(now)
  return src.tasks.filter((t) => t.status !== 'done' && t.due && t.due < today && taskInScope(t, scope, me))
}

/* ------------------------------------------------------------------ */
/* Systems                                                              */
/* ------------------------------------------------------------------ */

const RESTART_DOWNTIME_MINS = 3

export interface BotStat {
  bot: Bot
  /** 0..1 over the window; null for bots stopped on purpose */
  uptime: number | null
  /** Crashes since the last deploy, counting a current failure */
  crashes: number
}

/** Estimated from status, start time and restart count, since the bot runner keeps no history. */
export function botStats(bots: Bot[], dates: string[], now = new Date()): BotStat[] {
  const windowStart = parseDateKey(dates[0] ?? dateKey(now)).getTime()
  const windowMins = Math.max(1, (now.getTime() - windowStart) / 60000)
  return bots.map((bot) => {
    const crashes = bot.restarts + (bot.status === 'failed' ? 1 : 0)
    if (bot.status === 'stopped') return { bot, uptime: null, crashes }
    if (bot.status === 'failed') {
      const deployAt = bot.deploys.find((d) => d.status === 'live')?.at
      const downSince = Math.max(windowStart, deployAt ? new Date(deployAt).getTime() : windowStart)
      return { bot, uptime: Math.max(0, (downSince - windowStart) / 60000 / windowMins), crashes }
    }
    return { bot, uptime: Math.max(0, 1 - (bot.restarts * RESTART_DOWNTIME_MINS) / windowMins), crashes }
  })
}

function overlapMinutes(aStart: number, aEnd: number, bStart: number, bEnd: number) {
  return Math.max(0, Math.min(aEnd, bEnd) - Math.max(aStart, bStart))
}

/** Hours each cloud PC was on during these dates, from its power settings and current state. */
export function pcHours(pcs: CloudPc[], dates: string[], now = new Date()): { pc: CloudPc; hours: number }[] {
  const today = dateKey(now)
  const nowMins = now.getHours() * 60 + now.getMinutes()
  const windowStart = parseDateKey(dates[0] ?? today).getTime()
  const windowHours = (now.getTime() - windowStart) / 3600000
  return pcs.map((pc) => {
    const p = pc.power
    if (p.mode === 'schedule') {
      let mins = 0
      for (const date of dates) {
        if (date > today) continue
        const d = parseDateKey(date)
        if (!p.days.includes(d.getDay())) continue
        const limit = date === today ? nowMins : 1440
        if (p.end > p.start) mins += overlapMinutes(p.start, p.end, 0, limit)
        else mins += overlapMinutes(p.start, 1440, 0, limit) + overlapMinutes(0, p.end, 0, limit)
      }
      return { pc, hours: mins / 60 }
    }
    if (p.mode === 'always') {
      if (pc.status !== 'running' || !pc.startedAt) return { pc, hours: 0 }
      return { pc, hours: Math.min(windowHours, (now.getTime() - new Date(pc.startedAt).getTime()) / 3600000) }
    }
    return { pc, hours: Math.min(windowHours, (activeHoursPerMonth(p) / 30.4) * (windowHours / 24)) }
  })
}
