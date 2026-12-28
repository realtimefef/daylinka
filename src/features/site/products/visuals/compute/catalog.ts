import { Box, CalendarClock, ChartCandlestick, Hash, MessagesSquare, ScanSearch, Send, Webhook, type LucideIcon } from 'lucide-react'
import { SERIES } from '@/components/charts/Charts'
import type { AutomationActionKind, AutomationEvent, AutomationTrigger } from '@/store/automations'
import type { BotRuntime, BotTemplate } from '@/store/compute'
import type { PcOs } from '@/store/compute'
import type { BlockCategory, FocusSettings, Scale } from '@/store/daily'

/**
 * Product vocabulary the public pages show, mirrored from the app so these pages don't
 * load the app's stores (and their seed data) just to read a label. Every map is typed
 * against the store's own types, so a renamed or added key fails the type check here.
 * Keep the values in step with: features/bots/botMeta.ts, features/pcs/pcMeta.ts,
 * store/daily.ts, store/tracker.ts and store/automations.ts.
 */

/* Bot runner ---------------------------------------------------------- */

export const BOT_TEMPLATES = {
  discord: { label: 'Discord bot', icon: MessagesSquare, color: SERIES[6] },
  telegram: { label: 'Telegram bot', icon: Send, color: SERIES[0] },
  slack: { label: 'Slack app', icon: Hash, color: SERIES[4] },
  scraper: { label: 'Web scraper', icon: ScanSearch, color: SERIES[2] },
  cron: { label: 'Scheduled job', icon: CalendarClock, color: SERIES[3] },
  api: { label: 'API or webhook', icon: Webhook, color: SERIES[1] },
  trading: { label: 'Trading bot', icon: ChartCandlestick, color: SERIES[5] },
  custom: { label: 'Custom', icon: Box, color: SERIES[7] },
} satisfies Record<BotTemplate, { label: string; icon: LucideIcon; color: string }>

export const RUNTIMES = {
  node22: 'Node.js 22',
  python313: 'Python 3.13',
  go124: 'Go 1.24',
  docker: 'Docker image',
} satisfies Record<BotRuntime, string>

export const RUNTIME_ORDER: BotRuntime[] = ['node22', 'python313', 'go124', 'docker']

/* Cloud PCs ----------------------------------------------------------- */

export const OS_INFO = {
  windows11: { label: 'Windows 11 Pro', short: 'Windows 11', family: 'windows', tint: '#1b2a6b' },
  ubuntu2404: { label: 'Ubuntu 24.04 Desktop', short: 'Ubuntu 24.04', family: 'linux', tint: '#c2410c' },
  debian12: { label: 'Debian 12', short: 'Debian 12', family: 'linux', tint: '#9d174d' },
  fedora41: { label: 'Fedora Workstation 41', short: 'Fedora 41', family: 'linux', tint: '#1d4ed8' },
} satisfies Record<PcOs, { label: string; short: string; family: 'windows' | 'linux'; tint: string }>

export const OS_ORDER: PcOs[] = ['windows11', 'ubuntu2404', 'debian12', 'fedora41']

/* Daily planner ------------------------------------------------------- */

export const BLOCK_CATEGORIES: BlockCategory[] = ['focus', 'meeting', 'study', 'personal', 'health', 'break']

export const BLOCK_COLORS = {
  focus: SERIES[0],
  meeting: SERIES[1],
  study: SERIES[6],
  personal: SERIES[4],
  health: SERIES[2],
  break: SERIES[5],
} satisfies Record<BlockCategory, string>

export const BLOCK_LABELS = {
  focus: 'Focus',
  meeting: 'Meeting',
  study: 'Study',
  personal: 'Personal',
  health: 'Health',
  break: 'Break',
} satisfies Record<BlockCategory, string>

export const ENERGY_LABELS = { 1: 'Drained', 2: 'Tired', 3: 'Steady', 4: 'Energized', 5: 'Charged' } satisfies Record<Scale, string>

export const MOOD_LABELS = { 1: 'Rough', 2: 'Low', 3: 'Okay', 4: 'Good', 5: 'Great' } satisfies Record<Scale, string>

export const DEFAULT_FOCUS_SETTINGS: FocusSettings = { focusMins: 25, breakMins: 5, longBreakMins: 15, roundsUntilLong: 4, sound: true }

/* Automations --------------------------------------------------------- */

export const EVENTS: AutomationEvent[] = ['bot.failed', 'report.missing', 'task.overdue', 'task.completed', 'pc.stopped', 'session.starting']

export const EVENT_LABEL = {
  'bot.failed': 'A bot fails',
  'report.missing': 'Daily reports are missing after the due time',
  'task.overdue': 'A team task is past its due date',
  'task.completed': 'A team task is marked done',
  'pc.stopped': 'A cloud PC stops',
  'session.starting': 'A session starts in 10 minutes',
} satisfies Record<AutomationEvent, string>

export const ACTION_KINDS: AutomationActionKind[] = ['notify', 'message', 'dm', 'create-task', 'restart-bot', 'post-summary']

export const ACTION_LABEL = {
  notify: 'Send a notification',
  message: 'Post in a channel',
  dm: 'Send a direct message',
  'create-task': 'Create a team task',
  'restart-bot': 'Restart a bot',
  'post-summary': 'Post the team summary',
} satisfies Record<AutomationActionKind, string>

const WEEKDAYS = [1, 2, 3, 4, 5]

/** The ready-made templates in the automations page's template list. */
export const AUTOMATION_TEMPLATES: { id: string; name: string; description: string; trigger: AutomationTrigger }[] = [
  {
    id: 'tpl-report-reminder',
    name: 'Daily report reminder',
    description: 'Sends a direct message to everyone who hasn’t sent today’s report by 10:30.',
    trigger: { kind: 'schedule', time: 630, days: WEEKDAYS },
  },
  {
    id: 'tpl-daily-summary',
    name: 'Daily summary to #general',
    description: 'Posts the day in a few lines at 18:00: reports, finished work and open blockers.',
    trigger: { kind: 'schedule', time: 1080, days: WEEKDAYS },
  },
  {
    id: 'tpl-bot-alerts',
    name: 'Bot failure alerts',
    description: 'Posts in #alerts and notifies the bot’s owner as soon as a bot fails.',
    trigger: { kind: 'event', event: 'bot.failed' },
  },
  {
    id: 'tpl-overdue-followup',
    name: 'Overdue follow-ups',
    description: 'Creates a follow-up task for the assignee’s manager when a task is a day overdue.',
    trigger: { kind: 'event', event: 'task.overdue' },
  },
  {
    id: 'tpl-weekly-digest',
    name: 'Weekly team digest',
    description: 'Posts a summary of the week in #general every Friday at 16:00.',
    trigger: { kind: 'schedule', time: 960, days: [5] },
  },
  {
    id: 'tpl-session-heads-up',
    name: 'Session heads-up',
    description: 'Tells the room owner 10 minutes before a session starts.',
    trigger: { kind: 'event', event: 'session.starting' },
  },
]
