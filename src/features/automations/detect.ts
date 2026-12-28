import { addDays, dateKey, fmtClock } from '@/lib/utils'
import type { Bot, CloudPc } from '@/store/compute'
import { isPastDue, missingReporterIds } from '@/store/reports'
import type { TeamMember, TeamTask } from '@/store/team'
import { botOwnerId, type AutomationEvent } from '@/store/automations'
import { joinNames } from '@/features/reports/download'
import { roomOwnerId, type MeetSessionLike } from '@/features/analytics/meetSource'
import type { Source } from '@/features/analytics/source'
import type { RunContext } from './execute'

/** Something that happened, once per subject. `key` is stable for the same occurrence. */
export interface Occurrence {
  event: AutomationEvent
  key: string
  ctx: RunContext
}

const OVERDUE_LOOKBACK_DAYS = 7
const SESSION_LEAD_MINS = 10

const owners = (members: TeamMember[]) => members.filter((m) => m.access === 'Owner').map((m) => m.id)
const nameOf = (members: TeamMember[], id: string) => members.find((m) => m.id === id)?.name ?? 'someone'
const minsOf = (iso: string) => {
  const d = new Date(iso)
  return d.getHours() * 60 + d.getMinutes()
}

/* ------------------------------------------------------------------ */
/* Contexts per subject                                                 */
/* ------------------------------------------------------------------ */

export function botContext(bot: Bot, members: TeamMember[]): RunContext {
  const owner = botOwnerId(bot, members)
  return { reason: 'event', event: 'bot.failed', subject: bot.name, headline: `${bot.name} failed`, people: owner ? [owner] : [], botId: bot.id, to: '/app/bots' }
}

export function taskContext(event: 'task.overdue' | 'task.completed', t: TeamTask): RunContext {
  const label = `${t.key} ${t.title}`
  return {
    reason: 'event',
    event,
    subject: label,
    headline: event === 'task.overdue' ? `${t.key} is past its due date` : `${t.key} was marked done`,
    people: t.assigneeId ? [t.assigneeId] : [],
    link: { kind: 'task', id: t.id, label },
    to: '/app/tasks',
  }
}

export function pcContext(pc: CloudPc, members: TeamMember[]): RunContext {
  return { reason: 'event', event: 'pc.stopped', subject: pc.name, headline: `${pc.name} stopped`, people: owners(members), to: '/app/pcs' }
}

export function sessionContext(s: MeetSessionLike, members: TeamMember[]): RunContext {
  const owner = roomOwnerId(s.roomId, members)
  const time = fmtClock(minsOf(s.start))
  return {
    reason: 'event',
    event: 'session.starting',
    subject: s.title,
    headline: `${s.title} starts at ${time}`,
    people: owner ? [owner] : [],
    time,
    link: { kind: 'room', id: s.roomId, label: s.title },
    to: '/app/meet',
  }
}

export function missingContext(ids: string[], members: TeamMember[], dueBy: number): RunContext {
  const names = joinNames(ids.map((id) => nameOf(members, id)))
  return {
    reason: 'event',
    event: 'report.missing',
    subject: names,
    headline: `${ids.length} daily ${ids.length === 1 ? 'report' : 'reports'} missing after ${fmtClock(dueBy)}`,
    people: ids,
    to: '/app/reports',
  }
}

/* ------------------------------------------------------------------ */
/* Conditions checked on every tick                                     */
/* ------------------------------------------------------------------ */

/** Overdue tasks, missing reports and sessions about to start. */
export function conditionOccurrences(src: Source, now = new Date()): Occurrence[] {
  const out: Occurrence[] = []
  const today = dateKey(now)
  const oldest = dateKey(addDays(now, -OVERDUE_LOOKBACK_DAYS))

  for (const t of src.tasks) {
    if (t.status === 'done' || !t.due || t.due >= today || t.due < oldest) continue
    out.push({ event: 'task.overdue', key: `${t.id}:${t.due}`, ctx: taskContext('task.overdue', t) })
  }

  if (isPastDue(src.settings, today, now)) {
    const missing = missingReporterIds(src.members.map((m) => m.id), src.reports, src.settings, today)
    if (missing.length) out.push({ event: 'report.missing', key: `day:${today}`, ctx: missingContext(missing, src.members, src.settings.dueBy) })
  }

  const t0 = now.getTime()
  for (const s of src.sessions) {
    const start = new Date(s.start).getTime()
    if (start <= t0 || start - t0 > SESSION_LEAD_MINS * 60000) continue
    out.push({ event: 'session.starting', key: `${s.id}:${s.start}`, ctx: sessionContext(s, src.members) })
  }
  return out
}

/* ------------------------------------------------------------------ */
/* Transitions seen through store subscriptions                         */
/* ------------------------------------------------------------------ */

export function botTransitions(next: Bot[], prev: Bot[], members: TeamMember[]): Occurrence[] {
  const out: Occurrence[] = []
  for (const bot of next) {
    const before = prev.find((b) => b.id === bot.id)
    if (bot.status !== 'failed' || !before || before.status === 'failed') continue
    out.push({ event: 'bot.failed', key: `${bot.id}:${bot.deploys[0]?.id ?? ''}:${bot.restarts}:${Math.floor(Date.now() / 60000)}`, ctx: botContext(bot, members) })
  }
  return out
}

export function pcTransitions(next: CloudPc[], prev: CloudPc[], members: TeamMember[]): Occurrence[] {
  const out: Occurrence[] = []
  for (const pc of next) {
    const before = prev.find((p) => p.id === pc.id)
    if (pc.status !== 'stopped' || !before || before.status === 'stopped') continue
    out.push({ event: 'pc.stopped', key: `${pc.id}:${Math.floor(Date.now() / 60000)}`, ctx: pcContext(pc, members) })
  }
  return out
}

export function taskTransitions(next: TeamTask[], prev: TeamTask[]): Occurrence[] {
  const out: Occurrence[] = []
  for (const t of next) {
    if (t.status !== 'done') continue
    const before = prev.find((p) => p.id === t.id)
    if (!before || before.status === 'done') continue
    out.push({ event: 'task.completed', key: `${t.id}:${t.completedAt ?? ''}`, ctx: taskContext('task.completed', t) })
  }
  return out
}

/* ------------------------------------------------------------------ */
/* Example details for "Run now" on event automations                    */
/* ------------------------------------------------------------------ */

export function sampleContext(event: AutomationEvent, src: Source, botId?: string): RunContext {
  const base = (ctx: RunContext): RunContext => ({ ...ctx, reason: 'manual', test: true })
  switch (event) {
    case 'bot.failed': {
      const bot = src.bots.find((b) => b.id === botId) ?? src.bots.find((b) => b.status === 'failed') ?? src.bots[0]
      return bot ? base(botContext(bot, src.members)) : { reason: 'manual', test: true }
    }
    case 'task.overdue':
    case 'task.completed': {
      const today = dateKey()
      const task =
        event === 'task.overdue'
          ? src.tasks.find((t) => t.status !== 'done' && t.due && t.due < today) ?? src.tasks.find((t) => t.status !== 'done' && t.due)
          : src.tasks.find((t) => t.status === 'done')
      return task ? base(taskContext(event, task)) : { reason: 'manual', test: true }
    }
    case 'pc.stopped': {
      const pc = src.pcs.find((p) => p.status === 'stopped') ?? src.pcs[0]
      return pc ? base(pcContext(pc, src.members)) : { reason: 'manual', test: true }
    }
    case 'session.starting': {
      const next = src.sessions.filter((s) => new Date(s.start).getTime() > Date.now()).sort((a, b) => a.start.localeCompare(b.start))[0] ?? src.sessions[0]
      return next ? base(sessionContext(next, src.members)) : { reason: 'manual', test: true }
    }
    case 'report.missing': {
      const missing = missingReporterIds(src.members.map((m) => m.id), src.reports, src.settings, dateKey())
      return base(missingContext(missing, src.members, src.settings.dueBy))
    }
  }
}
