import type { Bot } from '@/store/compute'
import type { Channel } from '@/store/messages'
import { SUBJECT_BOT, type AutomationAction, type AutomationDraft } from '@/store/automations'

export interface DraftErrors {
  name?: string
  trigger?: string
  actions: Record<number, string>
}

function actionError(a: AutomationAction, channels: Channel[], bots: Bot[], isBotFailed: boolean): string | undefined {
  const channelOk = (id: string) => channels.some((c) => c.id === id)
  switch (a.kind) {
    case 'notify':
      return a.memberIds.length ? undefined : 'Choose who gets notified.'
    case 'message':
      if (!channelOk(a.channelId)) return 'Choose a channel to post in.'
      return a.text.trim() ? undefined : 'Write the message to post.'
    case 'dm':
      if (!a.memberIds.length) return 'Choose who gets the message.'
      return a.text.trim() ? undefined : 'Write the message to send.'
    case 'create-task':
      return a.title.trim() ? undefined : 'Give the task a title.'
    case 'restart-bot':
      if (a.botId === SUBJECT_BOT) return isBotFailed ? undefined : 'The bot that failed only works with the "A bot fails" trigger. Pick a bot.'
      return bots.some((b) => b.id === a.botId) ? undefined : 'Choose a bot to restart.'
    case 'post-summary':
      return channelOk(a.channelId) ? undefined : 'Choose a channel for the summary.'
  }
}

export function validateDraft(d: AutomationDraft, channels: Channel[], bots: Bot[]): DraftErrors {
  const errors: DraftErrors = { actions: {} }
  if (!d.name.trim()) errors.name = 'Give the automation a name, like "Daily report reminder".'
  if (d.trigger.kind === 'schedule' && !d.trigger.days.length) errors.trigger = 'Pick at least one day for it to run.'
  const isBotFailed = d.trigger.kind === 'event' && d.trigger.event === 'bot.failed'
  d.actions.forEach((a, i) => {
    const e = actionError(a, channels, bots, isBotFailed)
    if (e) errors.actions[i] = e
  })
  return errors
}

export function hasErrors(e: DraftErrors) {
  return !!e.name || !!e.trigger || Object.keys(e.actions).length > 0
}
