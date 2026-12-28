import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { addDays, dateKey, uid } from '@/lib/utils'
import { syncedJSONStorage, syncStore } from '@/lib/sync'
import { useTeam, type TeamMember } from './team'
import { missingReporterIds, useReports } from './reports'

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type AutomationEvent = 'bot.failed' | 'report.missing' | 'task.overdue' | 'task.completed' | 'pc.stopped' | 'session.starting'

export type AutomationTrigger =
  | { kind: 'schedule'; time: number /* minutes of day */; days: number[] /* 0=Sun */ }
  | { kind: 'event'; event: AutomationEvent }

export type AutomationPriority = 'low' | 'medium' | 'high' | 'urgent'

export type AutomationAction =
  | { kind: 'notify'; memberIds: string[] }
  | { kind: 'message'; channelId: string; text: string }
  | { kind: 'dm'; memberIds: string[]; text: string }
  | { kind: 'create-task'; title: string; assigneeId?: string; priority: AutomationPriority }
  | { kind: 'restart-bot'; botId: string }
  | { kind: 'post-summary'; channelId: string }

export type AutomationActionKind = AutomationAction['kind']

export interface AutomationRun {
  id: string
  at: string
  status: 'success' | 'failed' | 'skipped'
  detail: string
}

export interface Automation {
  id: string
  name: string
  description?: string
  enabled: boolean
  trigger: AutomationTrigger
  actions: AutomationAction[]
  ownerId: string
  /** Runs on a bot from the bot runner, shown for context */
  botId?: string
  createdAt: string
  lastRunAt?: string
  /** Newest first, capped */
  runs: AutomationRun[]
}

/** The editable part of an automation: what the builder produces and templates provide. */
export type AutomationDraft = Pick<Automation, 'name' | 'description' | 'trigger' | 'actions' | 'botId'>

export interface AutomationTemplate extends AutomationDraft {
  id: string
}

/* ------------------------------------------------------------------ */
/* Placeholders resolved when an automation runs                       */
/* ------------------------------------------------------------------ */

/**
 * Recipient placeholders that can stand in for member ids in notify, dm and create-task actions.
 * - `@missing`: people who haven't sent today's daily report
 * - `@subject`: the person the event is about (bot owner, task assignee, room owner)
 * - `@manager`: that person's manager
 */
export const RECIPIENT = { missing: '@missing', subject: '@subject', manager: '@manager' } as const
export type RecipientToken = (typeof RECIPIENT)[keyof typeof RECIPIENT]

export const RECIPIENT_LABEL: Record<RecipientToken, string> = {
  '@missing': "People who haven't sent today's report",
  '@subject': 'The person this is about',
  '@manager': "That person's manager",
}

export function isRecipientToken(id: string): id is RecipientToken {
  return id === RECIPIENT.missing || id === RECIPIENT.subject || id === RECIPIENT.manager
}

/** Stands in for "the bot that failed" in a restart-bot action. */
export const SUBJECT_BOT = '@subject'

/** Text placeholders replaced in messages, DMs and task titles. */
export const TEXT_PLACEHOLDERS: { token: string; meaning: string }[] = [
  { token: '{subject}', meaning: 'what the event is about, like a bot or task' },
  { token: '{people}', meaning: 'the people it concerns' },
  { token: '{name}', meaning: 'the first name of each DM recipient' },
  { token: '{date}', meaning: "today's date" },
  { token: '{time}', meaning: 'the time it ran' },
]

export const EVENT_LABEL: Record<AutomationEvent, string> = {
  'bot.failed': 'A bot fails',
  'report.missing': 'Daily reports are missing after the due time',
  'task.overdue': 'A team task is past its due date',
  'task.completed': 'A team task is marked done',
  'pc.stopped': 'A cloud PC stops',
  'session.starting': 'A session starts in 10 minutes',
}

export const EVENTS = Object.keys(EVENT_LABEL) as AutomationEvent[]

export const ACTION_LABEL: Record<AutomationActionKind, string> = {
  notify: 'Send a notification',
  message: 'Post in a channel',
  dm: 'Send a direct message',
  'create-task': 'Create a team task',
  'restart-bot': 'Restart a bot',
  'post-summary': 'Post the team summary',
}

export const ACTION_KINDS = Object.keys(ACTION_LABEL) as AutomationActionKind[]

/* ------------------------------------------------------------------ */
/* Bot owners                                                           */
/* ------------------------------------------------------------------ */

/** Owners for the bot runner's seeded bots. Bots that carry their own `ownerId` win. */
export const BOT_OWNERS: Record<string, string> = {
  bot_support: 'm9',
  bot_price: 'm3',
  bot_backup: 'm3',
  bot_report: 'm10',
  bot_webhook: 'm2',
  bot_signals: 'm1',
}

/** Who owns a bot: its own ownerId when present, the known owner, or the workspace owner. */
export function botOwnerId(bot: { id: string } & object, members: TeamMember[]): string | undefined {
  const own = 'ownerId' in bot && typeof bot.ownerId === 'string' ? bot.ownerId : undefined
  const id = own ?? BOT_OWNERS[bot.id]
  if (id && members.some((m) => m.id === id)) return id
  return members.find((m) => m.access === 'Owner')?.id
}

/* ------------------------------------------------------------------ */
/* Templates                                                            */
/* ------------------------------------------------------------------ */

const WEEKDAYS = [1, 2, 3, 4, 5]

export const AUTOMATION_TEMPLATES: AutomationTemplate[] = [
  {
    id: 'tpl-report-reminder',
    name: 'Daily report reminder',
    description: "Sends a direct message to everyone who hasn't sent today's report by 10:30.",
    trigger: { kind: 'schedule', time: 630, days: WEEKDAYS },
    actions: [
      {
        kind: 'dm',
        memberIds: [RECIPIENT.missing],
        text: "Hi {name}, today's daily report is still open. It takes about two minutes: what you did, what's next and anything in your way.",
      },
    ],
  },
  {
    id: 'tpl-daily-summary',
    name: 'Daily summary to #general',
    description: 'Posts the day in a few lines at 18:00: reports, finished work and open blockers.',
    trigger: { kind: 'schedule', time: 1080, days: WEEKDAYS },
    actions: [{ kind: 'post-summary', channelId: 'ch-general' }],
  },
  {
    id: 'tpl-bot-alerts',
    name: 'Bot failure alerts',
    description: "Posts in #alerts and notifies the bot's owner as soon as a bot fails.",
    trigger: { kind: 'event', event: 'bot.failed' },
    actions: [
      { kind: 'message', channelId: 'ch-alerts', text: '{subject} failed at {time}. {people} owns it and has been notified.' },
      { kind: 'notify', memberIds: [RECIPIENT.subject] },
    ],
  },
  {
    id: 'tpl-overdue-followup',
    name: 'Overdue follow-ups',
    description: "Creates a follow-up task for the assignee's manager when a task is a day overdue.",
    trigger: { kind: 'event', event: 'task.overdue' },
    actions: [{ kind: 'create-task', title: 'Follow up on overdue task: {subject}', assigneeId: RECIPIENT.manager, priority: 'high' }],
  },
  {
    id: 'tpl-weekly-digest',
    name: 'Weekly team digest',
    description: 'Posts a summary of the week in #general every Friday at 16:00.',
    trigger: { kind: 'schedule', time: 960, days: [5] },
    actions: [{ kind: 'post-summary', channelId: 'ch-general' }],
  },
  {
    id: 'tpl-session-heads-up',
    name: 'Session heads-up',
    description: 'Tells the room owner 10 minutes before a session starts.',
    trigger: { kind: 'event', event: 'session.starting' },
    actions: [
      { kind: 'dm', memberIds: [RECIPIENT.subject], text: 'Heads-up {name}: {subject} starts at {time}. Open the room a few minutes early to check audio.' },
      { kind: 'notify', memberIds: [RECIPIENT.subject] },
    ],
  },
]

/* ------------------------------------------------------------------ */
/* Seed                                                                 */
/* ------------------------------------------------------------------ */

const RUN_CAP = 40

function atMinutes(daysAgo: number, minutes: number) {
  const d = addDays(new Date(), -daysAgo)
  d.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0)
  return d
}

function namesList(names: string[]) {
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

/** Past weekdays (most recent first) whose `minutes` time has already passed, up to `count`. */
function pastWeekdayRuns(minutes: number, count: number) {
  const out: { day: Date; ago: number }[] = []
  for (let ago = 0; out.length < count && ago < 30; ago++) {
    const day = atMinutes(ago, minutes)
    if (day.getDay() === 0 || day.getDay() === 6) continue
    if (day.getTime() > Date.now()) continue
    out.push({ day, ago })
  }
  return out
}

function seedAutomations(): Automation[] {
  const members = useTeam.getState().members
  const { reports, settings } = useReports.getState()
  const name = (id: string) => members.find((m) => m.id === id)?.name ?? 'Someone'
  const ids = members.map((m) => m.id)
  const daysAgoIso = (d: number) => addDays(new Date(), -d).toISOString()

  const reminderRuns: AutomationRun[] = pastWeekdayRuns(630, 8).map(({ day }, i) => {
    const missing = missingReporterIds(ids, reports, settings, dateKey(day)).map(name)
    return {
      id: `run-rem-${i}`,
      at: day.toISOString(),
      status: missing.length ? 'success' : 'skipped',
      detail: missing.length ? `Sent ${missing.length} direct ${missing.length === 1 ? 'message' : 'messages'}: ${namesList(missing)}` : 'Everyone had reported, so nothing was sent',
    }
  })

  const summaryRuns: AutomationRun[] = pastWeekdayRuns(1080, 8).map(({ day }, i) =>
    i === 3
      ? { id: `run-sum-${i}`, at: day.toISOString(), status: 'skipped', detail: "Skipped because Daylinka wasn't open at 18:00" }
      : { id: `run-sum-${i}`, at: day.toISOString(), status: 'success', detail: 'Posted the daily summary to #general' },
  )

  const minsAgo = (m: number) => new Date(Date.now() - m * 60000).toISOString()

  const alertRuns: AutomationRun[] = [
    { id: 'run-bot-1', at: minsAgo(18), status: 'success', detail: `price-watcher failed. Posted to #alerts. Notified ${name('m3')}` },
    { id: 'run-bot-2', at: minsAgo(60 * 24 * 9), status: 'success', detail: `Support bot failed. Posted to #alerts. Notified ${name('m9')}` },
    { id: 'run-bot-3', at: minsAgo(60 * 24 * 12), status: 'failed', detail: "Couldn't post: the #ops channel no longer exists. Pick another channel" },
  ]

  const overdueRuns: AutomationRun[] = [
    { id: 'run-od-1', at: minsAgo(60 * 24 * 3 + 40), status: 'success', detail: `Created KAI-186 for ${name('m2')}: Follow up on overdue task: KAI-142 Fix currency rounding` },
    { id: 'run-od-2', at: minsAgo(60 * 24 * 6 + 15), status: 'success', detail: `Created KAI-171 for ${name('m1')}: Follow up on overdue task: KAI-139 Update help article` },
  ]

  const tpl = (id: string) => AUTOMATION_TEMPLATES.find((t) => t.id === id)!
  const make = (templateId: string, id: string, ownerId: string, createdDaysAgo: number, runs: AutomationRun[], enabled = true, botId?: string): Automation => {
    const t = tpl(templateId)
    return {
      id,
      name: t.name,
      description: t.description,
      trigger: t.trigger,
      actions: t.actions,
      botId,
      enabled,
      ownerId,
      createdAt: daysAgoIso(createdDaysAgo),
      lastRunAt: runs[0]?.at,
      runs,
    }
  }

  return [
    make('tpl-report-reminder', 'auto_report_reminder', 'm2', 41, reminderRuns, true, 'bot_webhook'),
    make('tpl-daily-summary', 'auto_daily_summary', 'm1', 38, summaryRuns, true, 'bot_webhook'),
    make('tpl-bot-alerts', 'auto_bot_alerts', 'm3', 60, alertRuns),
    make('tpl-overdue-followup', 'auto_overdue', 'm2', 21, overdueRuns),
    make('tpl-weekly-digest', 'auto_weekly_digest', 'm1', 14, [], false),
  ]
}

/* ------------------------------------------------------------------ */
/* Store                                                                */
/* ------------------------------------------------------------------ */

interface AutomationsState {
  automations: Automation[]
  create: (input: AutomationDraft & { ownerId: string; enabled?: boolean }) => Automation
  update: (id: string, patch: Partial<Omit<Automation, 'id' | 'runs' | 'createdAt'>>) => void
  remove: (id: string) => void
  duplicate: (id: string) => Automation | undefined
  toggle: (id: string, enabled?: boolean) => void
  /** Adds a run to the automation's history (newest first, capped) and updates lastRunAt. */
  recordRun: (id: string, run: Omit<AutomationRun, 'id' | 'at'> & { at?: string }) => AutomationRun | undefined
}

export const useAutomations = create<AutomationsState>()(
  persist(
    (set, get) => ({
      automations: seedAutomations(),
      create: (input) => {
        const automation: Automation = {
          name: input.name,
          description: input.description,
          trigger: input.trigger,
          actions: input.actions,
          botId: input.botId,
          ownerId: input.ownerId,
          enabled: input.enabled ?? true,
          id: uid('auto_'),
          createdAt: new Date().toISOString(),
          runs: [],
        }
        set({ automations: [automation, ...get().automations] })
        return automation
      },
      update: (id, patch) => set({ automations: get().automations.map((a) => (a.id === id ? { ...a, ...patch } : a)) }),
      remove: (id) => set({ automations: get().automations.filter((a) => a.id !== id) }),
      duplicate: (id) => {
        const source = get().automations.find((a) => a.id === id)
        if (!source) return undefined
        const copy: Automation = {
          ...source,
          id: uid('auto_'),
          name: `${source.name} (copy)`,
          enabled: false,
          createdAt: new Date().toISOString(),
          lastRunAt: undefined,
          runs: [],
        }
        const list = get().automations
        const at = list.findIndex((a) => a.id === id)
        set({ automations: [...list.slice(0, at + 1), copy, ...list.slice(at + 1)] })
        return copy
      },
      toggle: (id, enabled) =>
        set({ automations: get().automations.map((a) => (a.id === id ? { ...a, enabled: enabled ?? !a.enabled } : a)) }),
      recordRun: (id, input) => {
        const target = get().automations.find((a) => a.id === id)
        if (!target) return undefined
        const run: AutomationRun = { id: uid('run_'), at: input.at ?? new Date().toISOString(), status: input.status, detail: input.detail }
        set({
          automations: get().automations.map((a) => (a.id === id ? { ...a, lastRunAt: run.at, runs: [run, ...a.runs].slice(0, RUN_CAP) } : a)),
        })
        return run
      },
    }),
    { name: 'kairo:automations', storage: syncedJSONStorage, partialize: (s) => ({ automations: s.automations }) },
  ),
)
syncStore(useAutomations)

// Keep tabs in step: another tab recording a run shouldn't be overwritten by this one
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === 'kairo:automations') void useAutomations.persist.rehydrate()
  })
}
