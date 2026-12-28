import { dateKey, fmtClock, minutesOfDay } from '@/lib/utils'
import { useCompute } from '@/store/compute'
import { useMessages, type ChatMessage } from '@/store/messages'
import { useNotifications } from '@/store/notifications'
import { missingReporterIds } from '@/store/reports'
import { useTeam } from '@/store/team'
import { RECIPIENT, SUBJECT_BOT, useAutomations, type Automation, type AutomationAction, type AutomationEvent, type AutomationRun } from '@/store/automations'
import { firstName, joinNames } from '@/features/reports/download'
import { longDate } from '@/features/reports/digest'
import { readSource } from '@/features/analytics/source'
import { dailySummary, weeklyDigest } from '@/features/analytics/summary'
import { isWeeklySummary } from './describe'

export const BOT_AUTHOR = 'bot:Automations'

/** What an automation is running about. */
export interface RunContext {
  reason: 'schedule' | 'event' | 'manual'
  event?: AutomationEvent
  /** Short name for {subject}: a bot, a task, a session */
  subject?: string
  /** Opening sentence for the run log, e.g. "price-watcher failed" */
  headline?: string
  /** Members the event is about, for @subject and {people} */
  people?: string[]
  /** The bot an event is about, for "restart the bot that failed" */
  botId?: string
  /** Overrides {time}, e.g. a session's start */
  time?: string
  link?: ChatMessage['link']
  /** Where a notification leads */
  to?: string
  /** Manual runs of event automations use example details and say so */
  test?: boolean
}

interface Outcome {
  status: 'done' | 'skipped' | 'failed'
  text: string
}

function members() {
  return useTeam.getState().members
}

function nameOf(id: string) {
  return members().find((m) => m.id === id)?.name ?? 'someone'
}

/** Turns member ids and placeholders into real member ids. */
export function resolveMembers(ids: string[], ctx: RunContext): string[] {
  const all = members()
  const out = new Set<string>()
  for (const id of ids) {
    if (id === RECIPIENT.missing) {
      const { reports, settings } = readSource()
      missingReporterIds(all.map((m) => m.id), reports, settings, dateKey()).forEach((x) => out.add(x))
    } else if (id === RECIPIENT.subject) {
      for (const p of ctx.people ?? []) out.add(p)
    } else if (id === RECIPIENT.manager) {
      for (const p of ctx.people ?? []) {
        const manager = all.find((m) => m.id === p)?.managerId
        if (manager) out.add(manager)
      }
    } else if (all.some((m) => m.id === id)) {
      out.add(id)
    }
  }
  return Array.from(out)
}

function fill(text: string, ctx: RunContext, name?: string) {
  const now = new Date()
  const filled = text
    .replaceAll('{subject}', ctx.subject ?? 'this')
    .replaceAll('{people}', ctx.people?.length ? joinNames(ctx.people.map(nameOf)) : 'nobody')
    .replaceAll('{date}', longDate(dateKey(now)))
    .replaceAll('{time}', ctx.time ?? fmtClock(minutesOfDay(now)))
    .replaceAll('{name}', name ?? 'there')
  return ctx.test ? `Test run: ${filled}` : filled
}

function channelLabel(id: string) {
  const c = useMessages.getState().channels.find((x) => x.id === id)
  return c ? `#${c.name}` : null
}

const NOTIFY_TEXT: Record<AutomationEvent, (s: string) => string> = {
  'bot.failed': (s) => `${s} failed. Open it to read the logs.`,
  'report.missing': (s) => `Daily reports are missing: ${s}`,
  'task.overdue': (s) => `${s} is past its due date`,
  'task.completed': (s) => `${s} was marked done`,
  'pc.stopped': (s) => `${s} stopped`,
  'session.starting': (s) => `${s} starts in 10 minutes`,
}

function runAction(a: Automation, action: AutomationAction, ctx: RunContext): Outcome {
  const { sendMessage, openDm } = useMessages.getState()
  switch (action.kind) {
    case 'notify': {
      const ids = resolveMembers(action.memberIds, ctx)
      if (!ids.length) return { status: 'skipped', text: 'No one to notify' }
      const base = ctx.event && ctx.subject ? NOTIFY_TEXT[ctx.event](ctx.subject) : `${a.name} ran`
      useNotifications.getState().push(ctx.test ? `Test run: ${base}` : base, ctx.to ?? '/app/automations')
      return { status: 'done', text: `Notified ${joinNames(ids.map(nameOf))}` }
    }
    case 'message': {
      const label = channelLabel(action.channelId)
      if (!label) return { status: 'failed', text: "Couldn't post: the channel no longer exists. Edit the automation and pick another one" }
      if (!action.text.trim()) return { status: 'skipped', text: 'The message is empty' }
      sendMessage(action.channelId, BOT_AUTHOR, fill(action.text, ctx), ctx.link)
      return { status: 'done', text: `Posted to ${label}` }
    }
    case 'dm': {
      const ids = resolveMembers(action.memberIds, ctx)
      if (!ids.length) return { status: 'skipped', text: 'No one to message' }
      for (const id of ids) {
        const channel = openDm(Array.from(new Set([a.ownerId, id])))
        sendMessage(channel.id, BOT_AUTHOR, fill(action.text, ctx, firstName(nameOf(id))), ctx.link)
      }
      return { status: 'done', text: `Sent ${ids.length === 1 ? 'a direct message' : `${ids.length} direct messages`} to ${joinNames(ids.map(nameOf))}` }
    }
    case 'create-task': {
      const assigneeId = action.assigneeId ? resolveMembers([action.assigneeId], ctx)[0] : undefined
      const task = useTeam.getState().addTask({
        title: fill(action.title, ctx),
        description: `Created by the "${a.name}" automation.${ctx.headline ? ` ${ctx.headline}.` : ''}`,
        assigneeId,
        reporterId: a.ownerId,
        status: 'todo',
        priority: action.priority,
        labels: ['automation'],
      })
      return { status: 'done', text: `Created ${task.key}${assigneeId ? ` for ${nameOf(assigneeId)}` : ', unassigned'}` }
    }
    case 'restart-bot': {
      const id = action.botId === SUBJECT_BOT ? ctx.botId : action.botId
      if (!id) return { status: 'skipped', text: 'No bot to restart' }
      const bot = useCompute.getState().bots.find((b) => b.id === id)
      if (!bot) return { status: 'failed', text: "Couldn't restart: the bot no longer exists" }
      useCompute.getState().restartBot(id)
      return { status: 'done', text: `Restarted ${bot.name}` }
    }
    case 'post-summary': {
      const label = channelLabel(action.channelId)
      if (!label) return { status: 'failed', text: "Couldn't post the summary: the channel no longer exists" }
      const src = readSource()
      const owner = src.members.find((m) => m.id === a.ownerId) ?? src.members[0]
      if (!owner) return { status: 'skipped', text: 'No team members to summarize' }
      const weekly = isWeeklySummary(a.trigger)
      const daily = weekly ? null : dailySummary(src, dateKey(), 'team', owner)
      const body = daily ? `${daily.title}\n${daily.text}` : weeklyDigest(src, owner)
      sendMessage(action.channelId, BOT_AUTHOR, ctx.test ? `Test run: ${body}` : body)
      return { status: 'done', text: `Posted the ${weekly ? 'weekly digest' : 'daily summary'} to ${label}` }
    }
  }
}

/** Runs every action of an automation now and records the run. Never throws. */
export function runAutomation(a: Automation, ctx: RunContext): AutomationRun | undefined {
  const outcomes: Outcome[] = a.actions.map((action) => {
    try {
      return runAction(a, action, ctx)
    } catch (err) {
      return { status: 'failed', text: `Something went wrong: ${err instanceof Error ? err.message : 'unknown error'}` }
    }
  })
  const failed = outcomes.some((o) => o.status === 'failed')
  const done = outcomes.some((o) => o.status === 'done')
  const status: AutomationRun['status'] = failed ? 'failed' : done ? 'success' : 'skipped'
  const lead = ctx.reason === 'manual' ? (ctx.test ? 'Test run with example details' : 'Run by hand') : ctx.headline
  const detail = [lead, ...outcomes.map((o) => o.text)].filter(Boolean).join('. ')
  return useAutomations.getState().recordRun(a.id, { status, detail })
}
