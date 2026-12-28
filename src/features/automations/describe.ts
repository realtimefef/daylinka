import { fmtClock } from '@/lib/utils'
import type { Bot } from '@/store/compute'
import type { Channel } from '@/store/messages'
import type { TeamMember } from '@/store/team'
import {
  RECIPIENT,
  SUBJECT_BOT,
  isRecipientToken,
  type AutomationAction,
  type AutomationDraft,
  type AutomationEvent,
  type AutomationTrigger,
  type RecipientToken,
} from '@/store/automations'
import { describeDays } from '@/features/reports/WeekdayPicker'
import { joinNames } from '@/features/reports/download'

export interface DescribeContext {
  members: TeamMember[]
  channels: Channel[]
  bots: Bot[]
}

const EVENT_CLAUSE: Record<AutomationEvent, string> = {
  'bot.failed': 'When a bot fails',
  'report.missing': 'When daily reports are missing after the due time',
  'task.overdue': 'When a team task is past its due date',
  'task.completed': 'When a team task is marked done',
  'pc.stopped': 'When a cloud PC stops',
  'session.starting': 'When a session is 10 minutes away',
}

const SUBJECT_PERSON: Record<AutomationEvent, string> = {
  'bot.failed': "the bot's owner",
  'report.missing': "people who haven't reported",
  'task.overdue': 'the assignee',
  'task.completed': 'the assignee',
  'pc.stopped': 'the workspace owner',
  'session.starting': 'the room owner',
}

const SUBJECT_MANAGER: Record<AutomationEvent, string> = {
  'bot.failed': "the owner's manager",
  'report.missing': 'their managers',
  'task.overdue': "the assignee's manager",
  'task.completed': "the assignee's manager",
  'pc.stopped': "the owner's manager",
  'session.starting': "the room owner's manager",
}

/** How a recipient placeholder reads for this trigger. */
export function tokenLabel(token: RecipientToken, trigger: AutomationTrigger) {
  if (token === RECIPIENT.missing) return "people who haven't reported today"
  if (trigger.kind === 'schedule') return token === RECIPIENT.subject ? 'the person it’s about' : 'their manager'
  return token === RECIPIENT.subject ? SUBJECT_PERSON[trigger.event] : SUBJECT_MANAGER[trigger.event]
}

/** Placeholders that make sense for a trigger, for the recipient pickers. */
export function tokensFor(trigger: AutomationTrigger): RecipientToken[] {
  if (trigger.kind === 'schedule') return [RECIPIENT.missing]
  if (trigger.event === 'report.missing') return [RECIPIENT.missing, RECIPIENT.manager]
  return [RECIPIENT.subject, RECIPIENT.manager, RECIPIENT.missing]
}

export function describeTrigger(trigger: AutomationTrigger) {
  if (trigger.kind === 'event') return EVENT_CLAUSE[trigger.event]
  const days = describeDays(trigger.days)
  if (!trigger.days.length) return `At ${fmtClock(trigger.time)} on no days yet`
  return days === 'every day' ? `Every day at ${fmtClock(trigger.time)}` : `At ${fmtClock(trigger.time)} on ${days}`
}

function people(ids: string[], trigger: AutomationTrigger, members: TeamMember[]) {
  if (!ids.length) return 'nobody yet'
  const names = ids.map((id) => (isRecipientToken(id) ? tokenLabel(id, trigger) : members.find((m) => m.id === id)?.name.split(' ')[0] ?? 'someone'))
  if (names.length > 4) return `${names.slice(0, 3).join(', ')} and ${names.length - 3} others`
  return joinNames(names)
}

function channelName(id: string, channels: Channel[]) {
  const c = channels.find((x) => x.id === id)
  return c ? `#${c.name}` : 'a deleted channel'
}

/** True when the summary action posts a weekly digest (a schedule on a single day). */
export function isWeeklySummary(trigger: AutomationTrigger) {
  return trigger.kind === 'schedule' && trigger.days.length === 1
}

export function describeAction(action: AutomationAction, trigger: AutomationTrigger, ctx: DescribeContext) {
  switch (action.kind) {
    case 'notify':
      return `notify ${people(action.memberIds, trigger, ctx.members)}`
    case 'message':
      return `post in ${channelName(action.channelId, ctx.channels)}`
    case 'dm':
      return `send a direct message to ${people(action.memberIds, trigger, ctx.members)}`
    case 'create-task': {
      const who = action.assigneeId ? people([action.assigneeId], trigger, ctx.members) : ''
      return `create a ${action.priority}-priority task${who ? ` for ${who}` : ''}`
    }
    case 'restart-bot': {
      if (action.botId === SUBJECT_BOT) return 'restart the bot that failed'
      const bot = ctx.bots.find((b) => b.id === action.botId)
      return bot ? `restart ${bot.name}` : 'restart a bot'
    }
    case 'post-summary':
      return `post the ${isWeeklySummary(trigger) ? 'weekly digest' : 'daily summary'} in ${channelName(action.channelId, ctx.channels)}`
  }
}

/** "When a bot fails, post in #alerts and notify the bot's owner." */
export function describeAutomation(a: Pick<AutomationDraft, 'trigger' | 'actions'>, ctx: DescribeContext) {
  const actions = a.actions.map((x) => describeAction(x, a.trigger, ctx))
  return `${describeTrigger(a.trigger)}, ${actions.length ? joinNames(actions) : 'do nothing yet'}.`
}
