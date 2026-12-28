import {
  Box,
  CalendarClock,
  ChartCandlestick,
  Hash,
  MessagesSquare,
  ScanSearch,
  Send,
  Webhook,
  type LucideIcon,
} from 'lucide-react'
import { SERIES } from '@/components/charts/Charts'
import type { Status } from '@/components/ui'
import { BOT_BUILD_MS, type Bot, type BotRuntime, type BotSchedule, type BotTemplate } from '@/store/compute'
import { addDays, fmtUptime, relativeTime } from '@/lib/utils'
import { hash01, describeWhen } from '@/features/pcs/pcMeta'
import { cronActiveOn, currentRunStart, describeCron, nextCronRun, parseCron, runsPerActiveDay, type Cron } from './cron'

export interface TemplateInfo {
  label: string
  description: string
  icon: LucideIcon
  color: string
  runtime: BotRuntime
  /** Default schedule for a new bot of this kind */
  schedule: 'always' | 'daily' | 'interval'
  /** Variables the starter code reads; values are filled in by the person deploying */
  env: { key: string; secret: boolean; value?: string }[]
}

export const TEMPLATE_ORDER: BotTemplate[] = ['discord', 'telegram', 'slack', 'scraper', 'cron', 'api', 'trading', 'custom']

export const TEMPLATES: Record<BotTemplate, TemplateInfo> = {
  discord: {
    label: 'Discord bot',
    description: 'Slash commands, moderation and support tickets for a community server.',
    icon: MessagesSquare,
    color: SERIES[6],
    runtime: 'node22',
    schedule: 'always',
    env: [{ key: 'DISCORD_TOKEN', secret: true }],
  },
  telegram: {
    label: 'Telegram bot',
    description: 'Answers messages and commands in chats and groups.',
    icon: Send,
    color: SERIES[0],
    runtime: 'python313',
    schedule: 'always',
    env: [{ key: 'TELEGRAM_BOT_TOKEN', secret: true }],
  },
  slack: {
    label: 'Slack app',
    description: 'Mentions, slash commands and stand-up reminders in your workspace.',
    icon: Hash,
    color: SERIES[4],
    runtime: 'node22',
    schedule: 'always',
    env: [
      { key: 'SLACK_BOT_TOKEN', secret: true },
      { key: 'SLACK_SIGNING_SECRET', secret: true },
    ],
  },
  scraper: {
    label: 'Web scraper',
    description: 'Visits pages on a schedule and saves what changed.',
    icon: ScanSearch,
    color: SERIES[2],
    runtime: 'python313',
    schedule: 'interval',
    env: [{ key: 'TARGET_URL', secret: false }],
  },
  cron: {
    label: 'Scheduled job',
    description: 'Backups, reports and clean-ups that run at set times.',
    icon: CalendarClock,
    color: SERIES[3],
    runtime: 'python313',
    schedule: 'daily',
    env: [],
  },
  api: {
    label: 'API or webhook',
    description: 'A small server that receives webhooks or serves an API.',
    icon: Webhook,
    color: SERIES[1],
    runtime: 'node22',
    schedule: 'always',
    env: [{ key: 'PORT', secret: false, value: '8080' }],
  },
  trading: {
    label: 'Trading bot',
    description: 'Watches markets and places orders by your rules. Starts in paper mode.',
    icon: ChartCandlestick,
    color: SERIES[5],
    runtime: 'python313',
    schedule: 'always',
    env: [
      { key: 'EXCHANGE_KEY', secret: true },
      { key: 'EXCHANGE_SECRET', secret: true },
      { key: 'PAPER_TRADING', secret: false, value: 'true' },
    ],
  },
  custom: {
    label: 'Custom',
    description: 'Bring any code or container. You set the start command.',
    icon: Box,
    color: SERIES[7],
    runtime: 'docker',
    schedule: 'always',
    env: [],
  },
}

export const RUNTIMES: Record<BotRuntime, string> = {
  node22: 'Node.js 22',
  python313: 'Python 3.13',
  go124: 'Go 1.24',
  docker: 'Docker image',
}

export const RUNTIME_ORDER: BotRuntime[] = ['node22', 'python313', 'go124', 'docker']

export const MEMORY_OPTIONS = [256, 512, 1024, 2048, 4096]
export const CPU_OPTIONS = [0.25, 0.5, 1, 2]

export function fmtMemory(mb: number) {
  return mb >= 1024 ? `${mb / 1024} GB` : `${mb} MB`
}

export function fmtCpu(share: number) {
  return `${share} vCPU`
}

export function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'bot'
  )
}

/** Sensible start command for a template on a runtime. */
export function defaultStartCommand(template: BotTemplate, runtime: BotRuntime, name = '') {
  const node: Record<BotTemplate, string> = {
    discord: 'node src/index.js',
    telegram: 'node bot.js',
    slack: 'node app.js',
    scraper: 'node scrape.js',
    cron: 'node job.js',
    api: 'node server.js',
    trading: 'node trader.js',
    custom: 'npm start',
  }
  const python: Record<BotTemplate, string> = {
    discord: 'python bot.py',
    telegram: 'python bot.py',
    slack: 'python app.py',
    scraper: 'python -m scraper',
    cron: 'python job.py',
    api: 'uvicorn app:app --host 0.0.0.0 --port 8080',
    trading: 'python trader.py --paper',
    custom: 'python main.py',
  }
  if (runtime === 'node22') return node[template]
  if (runtime === 'python313') return python[template]
  if (runtime === 'go124') return './bot'
  return `docker run ${slugify(name || TEMPLATES[template].label)}:latest`
}

/* ------------------------------------------------------------------ */
/* Schedules                                                            */
/* ------------------------------------------------------------------ */

const cronCache = new Map<string, Cron[] | null>()

export function scheduleCrons(schedule: BotSchedule): Cron[] | null {
  if (schedule.kind !== 'cron') return null
  if (!cronCache.has(schedule.expression)) {
    const parsed = parseCron(schedule.expression)
    cronCache.set(schedule.expression, parsed.ok ? parsed.crons : null)
  }
  return cronCache.get(schedule.expression) ?? null
}

/** "Always on", "Every day at 06:00", "Every 4 hours" */
export function scheduleText(schedule: BotSchedule) {
  if (schedule.kind === 'always') return 'Always on'
  const crons = scheduleCrons(schedule)
  return crons ? describeCron(crons) : `Custom schedule (${schedule.expression})`
}

export function isScheduled(bot: Bot): bot is Bot & { schedule: Extract<BotSchedule, { kind: 'cron' }> } {
  return bot.schedule.kind === 'cron'
}

/** Next start for a scheduled bot that is switched on. */
export function nextRun(bot: Bot, now: Date = new Date()): Date | null {
  if (bot.status === 'stopped' || !isScheduled(bot)) return null
  const crons = scheduleCrons(bot.schedule)
  return crons ? nextCronRun(crons, now) : null
}

export function runInProgress(bot: Bot, now: Date = new Date()): Date | null {
  if (bot.status !== 'running' || !isScheduled(bot)) return null
  const crons = scheduleCrons(bot.schedule)
  return crons ? currentRunStart(crons, now, bot.schedule.durationMins) : null
}

export { describeWhen }

/* ------------------------------------------------------------------ */
/* Health                                                               */
/* ------------------------------------------------------------------ */

const DAY_MS = 86_400_000

export function crashedRecently(bot: Bot, now: number = Date.now()) {
  return !!bot.lastCrashAt && now - new Date(bot.lastCrashAt).getTime() < DAY_MS
}

/** Failed, or crashed in the last day even if it came back. */
export function needsAttention(bot: Bot, now: number = Date.now()) {
  return bot.status === 'failed' || crashedRecently(bot, now)
}

/** A deploy is still building when its newest version shipped moments ago. */
export function isBuilding(bot: Bot, now: number = Date.now()) {
  const latest = bot.deploys[0]
  return bot.status === 'starting' && !!latest && now - new Date(latest.at).getTime() < BOT_BUILD_MS + 1500
}

export function botStatus(bot: Bot, now: Date = new Date()): { status: Status; label: string } {
  const t = now.getTime()
  switch (bot.status) {
    case 'starting':
      return { status: 'starting', label: isBuilding(bot, t) ? 'Building' : 'Starting' }
    case 'failed':
      return { status: 'failed', label: 'Failed' }
    case 'stopped':
      return { status: 'stopped', label: 'Stopped' }
    case 'running':
      if (crashedRecently(bot, t)) return { status: 'warning', label: 'Recovered' }
      if (isScheduled(bot) && !runInProgress(bot, now)) return { status: 'idle', label: 'Scheduled' }
      return { status: 'running', label: 'Running' }
  }
}

/** The line under a status: live uptime, next run, or what went wrong. */
export function statusDetail(bot: Bot, now: Date = new Date()): string {
  const t = now.getTime()
  if (bot.status === 'starting') return isBuilding(bot, t) ? `Building ${bot.deploys[0]?.version ?? ''}`.trim() : 'Booting'
  if (bot.status === 'failed') return bot.lastCrashAt ? `Crashed ${relativeTime(bot.lastCrashAt)}` : 'Crashed'
  if (bot.status === 'stopped') return 'Not running'
  if (isScheduled(bot)) {
    const started = runInProgress(bot, now)
    if (started) return `Run in progress, ${Math.max(1, Math.round((t - started.getTime()) / 60000))} min in`
    const next = nextRun(bot, now)
    if (crashedRecently(bot, t) && bot.lastCrashAt) return `Crashed ${relativeTime(bot.lastCrashAt)}`
    return next ? `Next run ${describeWhen(next, now)}` : 'No upcoming runs'
  }
  if (crashedRecently(bot, t) && bot.lastCrashAt) return `Up ${uptimeFor(bot, now)}, crashed ${relativeTime(bot.lastCrashAt)}`
  return bot.startedAt ? `Up ${uptimeFor(bot, now)}` : 'Running'
}

export function uptimeFor(bot: Bot, now: Date = new Date()) {
  return bot.startedAt ? fmtUptime((now.getTime() - new Date(bot.startedAt).getTime()) / 1000) : '0s'
}

function monthWindow(bot: Bot, now: Date) {
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime()
  const from = Math.max(monthStart, new Date(bot.createdAt).getTime())
  return { from, to: now.getTime() }
}

/**
 * Share of this month the bot was available when it was meant to be, in percent.
 * Null for bots that are switched off. Short blips per crash plus any time spent failed.
 */
export function uptimePercent(bot: Bot, now: Date = new Date()): number | null {
  if (bot.status === 'stopped') return null
  const { from, to } = monthWindow(bot, now)
  const windowMins = Math.max(1, (to - from) / 60000)
  let down = bot.restarts * (2 + hash01(bot.id) * 4) + hash01(bot.id + 'blip') * 12
  if (bot.status === 'failed') {
    const crashed = bot.lastCrashAt ? new Date(bot.lastCrashAt).getTime() : to - 3600000
    down += (to - Math.max(from, crashed)) / 60000
  }
  return Math.max(0, Math.min(100, 100 * (1 - down / windowMins)))
}

export function fleetUptime(bots: Bot[], now: Date = new Date()): { percent: number | null; counted: number } {
  let weighted = 0
  let total = 0
  let counted = 0
  bots.forEach((b) => {
    const p = uptimePercent(b, now)
    if (p === null) return
    const { from, to } = monthWindow(b, now)
    const w = Math.max(1, to - from)
    weighted += p * w
    total += w
    counted++
  })
  return { percent: total ? weighted / total : null, counted }
}

/** Hours of running time this month (what billing counts). */
export function runtimeHoursThisMonth(bot: Bot, now: Date = new Date()): number {
  const { from, to } = monthWindow(bot, now)
  const r = hash01(bot.id + 'run')
  if (isScheduled(bot)) {
    const crons = scheduleCrons(bot.schedule)
    if (!crons) return 0
    let runs = 0
    for (let d = new Date(from); d.getTime() <= to; d = addDays(d, 1)) if (cronActiveOn(crons, d)) runs += runsPerActiveDay(crons)
    const hours = (runs * bot.schedule.durationMins) / 60
    return bot.status === 'stopped' ? hours * (0.3 + r * 0.4) : hours
  }
  let end = to
  if (bot.status === 'failed' && bot.lastCrashAt) end = Math.max(from, Math.min(to, new Date(bot.lastCrashAt).getTime()))
  const hours = (end - from) / 3600000
  return bot.status === 'stopped' ? hours * (0.25 + r * 0.5) : hours
}

/** Monthly price for the resources while they run: $4 per GB of memory, $10 per vCPU, per 730 hours. */
export function monthlyBotCost(memoryMb: number, cpuShare: number, schedule: BotSchedule) {
  const full = (memoryMb / 1024) * 4 + cpuShare * 10
  if (schedule.kind === 'always') return Math.round(full * 100) / 100
  const crons = scheduleCrons(schedule)
  const runsPerMonth = crons ? runsPerActiveDay(crons) * 30.4 : 30
  const hours = Math.min(730, Math.max(1, (runsPerMonth * schedule.durationMins) / 60))
  return Math.max(0.5, Math.round(((full * hours) / 730) * 100) / 100)
}

export function hourlyBotRate(bot: Bot) {
  return ((bot.memoryMb / 1024) * 4 + bot.cpuShare * 10) / 730
}

/** Where the code comes from, in a few words. */
export function sourceText(bot: Pick<Bot, 'source' | 'template'>) {
  if (bot.source.kind === 'git') return `${bot.source.repo.replace(/^https?:\/\//, '').replace(/\.git$/, '')} (${bot.source.branch})`
  if (bot.source.kind === 'upload') return bot.source.fileName
  return `${TEMPLATES[bot.template].label} starter`
}
