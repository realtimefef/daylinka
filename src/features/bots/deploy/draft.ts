import { regionsByLatency, type Bot, type BotEnvVar, type BotRuntime, type BotSchedule, type BotTemplate, type NewBotInput } from '@/store/compute'
import { fmtClock, parseClock } from '@/lib/utils'
import { envErrors } from '../EnvEditor'
import { TEMPLATES, defaultStartCommand } from '../botMeta'
import { cronTimesOfDay, dailyExpression, intervalExpression, nextCronRun, parseCron } from '../cron'

export type SourceKind = 'git' | 'upload' | 'template'
export type ScheduleMode = 'always' | 'daily' | 'interval' | 'cron'

export interface BotDraft {
  template: BotTemplate | null
  name: string
  sourceKind: SourceKind
  repo: string
  branch: string
  fileName: string
  fileSize: number
  runtime: BotRuntime
  startCommand: string
  /** Once edited by hand, template and runtime changes stop overwriting it */
  startCommandEdited: boolean
  scheduleMode: ScheduleMode
  /** "HH:MM" */
  dailyTimes: string[]
  intervalHours: number
  intervalFirstHour: number
  cron: string
  durationMins: number
  autoRestart: boolean
  envVars: BotEnvVar[]
  memoryMb: number
  cpuShare: number
  region: string
  ownerId?: string
  alertMemberIds: string[]
  alertChannel: boolean
  tags: string[]
}

export const STEPS = [
  { id: 'template', label: 'Template' },
  { id: 'code', label: 'Name and code' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'resources', label: 'Variables and resources' },
  { id: 'ownership', label: 'Owner and alerts' },
  { id: 'review', label: 'Review' },
] as const

export type StepId = (typeof STEPS)[number]['id']

export function emptyDraft(ownerId?: string): BotDraft {
  return {
    template: null,
    name: '',
    sourceKind: 'git',
    repo: '',
    branch: 'main',
    fileName: '',
    fileSize: 0,
    runtime: 'node22',
    startCommand: '',
    startCommandEdited: false,
    scheduleMode: 'always',
    dailyTimes: ['06:00'],
    intervalHours: 4,
    intervalFirstHour: 0,
    cron: '0 9 * * 1-5',
    durationMins: 15,
    autoRestart: true,
    envVars: [],
    memoryMb: 512,
    cpuShare: 0.5,
    region: regionsByLatency()[0]?.name ?? 'Frankfurt',
    ownerId,
    alertMemberIds: [],
    alertChannel: true,
    tags: [],
  }
}

/** Applying a template fills in its runtime, schedule, variables and start command. */
export function withTemplate(draft: BotDraft, template: BotTemplate): BotDraft {
  const info = TEMPLATES[template]
  const keep = draft.envVars.filter((v) => v.key && v.value)
  const added = info.env.filter((e) => !keep.some((k) => k.key === e.key)).map((e) => ({ key: e.key, value: e.value ?? '', secret: e.secret }))
  return {
    ...draft,
    template,
    runtime: info.runtime,
    startCommand: draft.startCommandEdited ? draft.startCommand : defaultStartCommand(template, info.runtime, draft.name),
    scheduleMode: info.schedule,
    durationMins: template === 'scraper' ? 30 : 15,
    memoryMb: template === 'scraper' || template === 'trading' ? 1024 : template === 'cron' ? 256 : 512,
    envVars: [...keep, ...added],
  }
}

export function draftSchedule(d: BotDraft): BotSchedule {
  if (d.scheduleMode === 'always') return { kind: 'always' }
  const expression =
    d.scheduleMode === 'daily'
      ? dailyExpression(d.dailyTimes.filter(Boolean).map(parseClock))
      : d.scheduleMode === 'interval'
        ? intervalExpression(d.intervalHours, d.intervalFirstHour)
        : d.cron.trim()
  const parsed = parseCron(expression)
  return { kind: 'cron', expression, times: parsed.ok ? cronTimesOfDay(parsed.crons) : [], durationMins: d.durationMins }
}

export interface Errors {
  template?: string
  name?: string
  repo?: string
  branch?: string
  file?: string
  startCommand?: string
  schedule?: string
  env?: (string | undefined)[]
  owner?: string
}

const GIT_URL = /^(https?:\/\/[^\s/]+\/\S+|git@[^\s:]+:\S+|ssh:\/\/\S+)$/

export function validateStep(step: StepId, d: BotDraft, existing: Bot[]): Errors {
  const e: Errors = {}
  if (step === 'template') {
    if (!d.template) e.template = 'Pick a template to start from. Choose Custom for your own code.'
  }
  if (step === 'code') {
    const name = d.name.trim()
    if (!name) e.name = 'Give the bot a name, like “support-bot”.'
    else if (existing.some((b) => b.name.toLowerCase() === name.toLowerCase())) e.name = 'Another bot already has this name. Pick a different one.'
    if (d.sourceKind === 'git') {
      if (!d.repo.trim()) e.repo = 'Paste the repository’s clone URL.'
      else if (!GIT_URL.test(d.repo.trim())) e.repo = 'That doesn’t look like a clone URL. It starts with https:// or git@, like https://git.example.com/team/bot.git'
      if (!d.branch.trim()) e.branch = 'Enter the branch to deploy, usually main.'
      else if (/\s/.test(d.branch.trim())) e.branch = 'Branch names can’t contain spaces.'
    }
    if (d.sourceKind === 'upload' && !d.fileName) e.file = 'Choose a file to upload: a .zip, a .tar.gz or a single script.'
    if (!d.startCommand.trim()) e.startCommand = 'Enter the command that starts the bot, like node index.js.'
  }
  if (step === 'schedule' && d.scheduleMode !== 'always') {
    if (d.scheduleMode === 'daily') {
      const times = d.dailyTimes.filter(Boolean)
      if (!times.length) e.schedule = 'Add at least one time of day.'
      else if (new Set(times).size !== times.length) e.schedule = 'Two of the times are the same. Change or remove one.'
    }
    if (d.scheduleMode === 'cron') {
      const parsed = parseCron(d.cron)
      if (!parsed.ok) e.schedule = parsed.error
      else if (cronTimesOfDay(parsed.crons, 1440).length > 288) e.schedule = 'This runs more often than every 5 minutes. Pick a longer interval, or choose Always on.'
      else if (!nextCronRun(parsed.crons)) e.schedule = 'This schedule never runs, because that day doesn’t exist in that month. Check the day and month parts.'
    }
  }
  if (step === 'resources') {
    const env = envErrors(d.envVars)
    if (env.some(Boolean)) e.env = env
  }
  if (step === 'ownership') {
    if (!d.ownerId) e.owner = 'Pick an owner so failures reach someone who can fix them.'
  }
  return e
}

export function hasErrors(e: Errors) {
  const { env, ...rest } = e
  return !!env?.some(Boolean) || Object.values(rest).some(Boolean)
}

export function toInput(d: BotDraft): NewBotInput {
  const source: Bot['source'] =
    d.sourceKind === 'git'
      ? { kind: 'git', repo: d.repo.trim(), branch: d.branch.trim() }
      : d.sourceKind === 'upload'
        ? { kind: 'upload', fileName: d.fileName }
        : { kind: 'template' }
  const owner = d.ownerId
  return {
    name: d.name.trim(),
    template: d.template ?? 'custom',
    runtime: d.runtime,
    region: d.region,
    schedule: draftSchedule(d),
    source,
    startCommand: d.startCommand.trim(),
    envVars: d.envVars.map((v) => ({ ...v, key: v.key.trim() })),
    autoRestart: d.autoRestart,
    memoryMb: d.memoryMb,
    cpuShare: d.cpuShare,
    ownerId: owner,
    alertMemberIds: owner ? [owner, ...d.alertMemberIds.filter((m) => m !== owner)] : d.alertMemberIds,
    alertChannel: d.alertChannel,
    tags: d.tags,
    message: 'First deploy',
  }
}

export const DURATIONS = [5, 15, 30, 60, 120]
export const INTERVALS = [1, 2, 3, 4, 6, 8, 12]

/** Next free half hour after the last time, for "Add a time". */
export function nextDailyTime(times: string[]) {
  const last = times.filter(Boolean).map(parseClock).sort((a, b) => a - b).pop()
  return fmtClock(last === undefined ? 360 : (last + 360) % 1440)
}
