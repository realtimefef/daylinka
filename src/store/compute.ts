import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { toast } from '@/components/ui/Toast'
import { uid } from '@/lib/utils'
import { syncedJSONStorage, syncStore } from '@/lib/sync'
import { useAuth } from '@/store/auth'
import { useMessages } from '@/store/messages'
import { useNotifications } from '@/store/notifications'
import { useTeam } from '@/store/team'
import { PC_PLANS, estimateMonthlyCost, planByName, regionsByLatency, type PcPlan, type PcPower, type PcSize } from './computeCatalog'
// The catalog (plans, regions, pricing) lives in its own module so public pages can use it without loading this store
export { REGIONS, PC_PLANS, estimateLatency, regionsByLatency, planByName, activeHoursPerMonth, estimateMonthlyCost } from './computeCatalog'
export type { PcPower, PcSize, Region, PcPlan } from './computeCatalog'

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type BotStatus = 'running' | 'starting' | 'stopped' | 'failed'
export type BotTemplate = 'discord' | 'telegram' | 'slack' | 'scraper' | 'cron' | 'api' | 'trading' | 'custom'
export type BotRuntime = 'node22' | 'python313' | 'go124' | 'docker'
export type BotSchedule =
  | { kind: 'always' }
  | { kind: 'cron'; expression: string; times: number[] /* minutes of day it runs */; durationMins: number }
export type BotSource = { kind: 'git'; repo: string; branch: string } | { kind: 'upload'; fileName: string } | { kind: 'template' }
export interface BotEnvVar {
  key: string
  value: string
  secret: boolean
}
export interface BotDeploy {
  id: string
  at: string
  version: string
  message: string
  status: 'live' | 'superseded' | 'failed'
}
export interface Bot {
  id: string
  name: string
  template: BotTemplate
  runtime: BotRuntime
  region: string
  status: BotStatus
  schedule: BotSchedule
  source: BotSource
  startCommand: string
  envVars: BotEnvVar[]
  autoRestart: boolean
  memoryMb: number
  /** vCPU share: 0.25, 0.5, 1 or 2 */
  cpuShare: number
  startedAt?: string
  /** Automatic restarts after a crash since the last deploy */
  restarts: number
  createdAt: string
  /** Newest first */
  deploys: BotDeploy[]
  /** Team member who answers for this bot */
  ownerId?: string
  /** Team members who get a notification when it fails */
  alertMemberIds: string[]
  /** Post failures to the #alerts channel */
  alertChannel: boolean
  tags: string[]
  lastCrashAt?: string
  lastCrashReason?: string
}

export type PcStatus = 'running' | 'starting' | 'stopping' | 'stopped'
export type PcOs = 'windows11' | 'ubuntu2404' | 'debian12' | 'fedora41'
export interface PcSnapshot {
  id: string
  name: string
  at: string
  sizeGb: number
}
export interface PcAccess {
  clipboard: boolean
  fileTransfer: boolean
  audio: boolean
  multiMonitor: boolean
}
export interface CloudPc {
  id: string
  name: string
  os: PcOs
  size: PcSize
  region: string
  status: PcStatus
  power: PcPower
  startedAt?: string
  createdAt: string
  /** Newest first */
  snapshots: PcSnapshot[]
  ip: string
  monthlyCost: number
  access: PcAccess
  /** Team member who owns the machine */
  ownerId?: string
  /** Team members who can connect besides the owner */
  sharedWith: string[]
}

function planSize(plan: PcPlan): PcSize {
  return { plan: plan.name, vcpu: plan.vcpu, ramGb: plan.ramGb, storageGb: plan.storageGb, ...(plan.gpu ? { gpu: plan.gpu } : {}) }
}

/* ------------------------------------------------------------------ */
/* Seed data, relative to now                                          */
/* ------------------------------------------------------------------ */

const iso = (d: Date = new Date()) => d.toISOString()
const minsAgo = (m: number) => iso(new Date(Date.now() - m * 60000))
const hoursAgo = (h: number) => minsAgo(h * 60)
const daysAgo = (d: number) => minsAgo(d * 1440)

type SeedBot = Omit<Bot, 'alertMemberIds' | 'alertChannel' | 'tags'>

/** Ownership and alert routing for the seeded bots, by id. Also fills these in on older saved data. */
const SEED_BOT_META: Record<string, Pick<Bot, 'ownerId' | 'alertMemberIds' | 'alertChannel' | 'tags'>> = {
  bot_support: { ownerId: 'm9', alertMemberIds: ['m9', 'm6'], alertChannel: true, tags: ['support', 'community'] },
  bot_price: { ownerId: 'm3', alertMemberIds: ['m3', 'm2'], alertChannel: true, tags: ['data', 'pricing'] },
  bot_backup: { ownerId: 'm2', alertMemberIds: ['m2', 'm3'], alertChannel: true, tags: ['ops'] },
  bot_report: { ownerId: 'm10', alertMemberIds: ['m10', 'm1'], alertChannel: true, tags: ['reports', 'data'] },
  bot_webhook: { ownerId: 'm3', alertMemberIds: ['m3', 'm7'], alertChannel: true, tags: ['platform'] },
  bot_signals: { ownerId: 'm1', alertMemberIds: ['m1'], alertChannel: false, tags: ['experiment'] },
}

const SEED_PC_META: Record<string, Pick<CloudPc, 'ownerId' | 'sharedWith'>> = {
  pc_studio: { ownerId: 'm4', sharedWith: ['m1', 'm8'] },
  pc_render: { ownerId: 'm1', sharedWith: ['m4'] },
  pc_sandbox: { ownerId: 'm3', sharedWith: ['m6', 'm7'] },
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
const hasId = (v: unknown): v is { id: string } => isRecord(v) && typeof v.id === 'string'
const stringList = (v: unknown): string[] | undefined => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : undefined)

/** Fill in fields added after a bot was first saved, so older data keeps working. */
function normalizeBot(raw: Partial<Bot> & { id: string }): Bot {
  // Saved before owners and alerts existed: take the seeded routing, or alert the owner only
  const legacy = !Array.isArray(raw.alertMemberIds)
  const meta = legacy ? SEED_BOT_META[raw.id] : undefined
  const ownerId = raw.ownerId ?? meta?.ownerId
  return {
    ...(raw as Bot),
    ownerId,
    alertMemberIds: stringList(raw.alertMemberIds) ?? meta?.alertMemberIds ?? (ownerId ? [ownerId] : []),
    alertChannel: typeof raw.alertChannel === 'boolean' ? raw.alertChannel : (meta?.alertChannel ?? true),
    tags: stringList(raw.tags) ?? meta?.tags ?? [],
    envVars: Array.isArray(raw.envVars) ? raw.envVars : [],
    deploys: Array.isArray(raw.deploys) ? raw.deploys : [],
    restarts: typeof raw.restarts === 'number' ? raw.restarts : 0,
  }
}

function normalizePc(raw: Partial<CloudPc> & { id: string }): CloudPc {
  const legacy = !Array.isArray(raw.sharedWith)
  const meta = legacy ? SEED_PC_META[raw.id] : undefined
  return {
    ...(raw as CloudPc),
    ownerId: raw.ownerId ?? meta?.ownerId,
    sharedWith: stringList(raw.sharedWith) ?? meta?.sharedWith ?? [],
    snapshots: Array.isArray(raw.snapshots) ? raw.snapshots : [],
  }
}

interface PersistedCompute {
  bots: Bot[]
  pcs: CloudPc[]
}

/** Read whatever was saved (any version, local or from the server) into today's shape. */
function normalizePersisted(persisted: unknown): Partial<PersistedCompute> {
  if (!isRecord(persisted)) return {}
  const out: Partial<PersistedCompute> = {}
  if (Array.isArray(persisted.bots)) out.bots = persisted.bots.filter(hasId).map((b) => normalizeBot(b as Partial<Bot> & { id: string }))
  if (Array.isArray(persisted.pcs)) out.pcs = persisted.pcs.filter(hasId).map((p) => normalizePc(p as Partial<CloudPc> & { id: string }))
  return out
}

function seedBots(): Bot[] {
  const base: SeedBot[] = [
    {
      id: 'bot_support',
      name: 'Support bot',
      template: 'discord',
      runtime: 'node22',
      region: regionsByLatency()[1]?.name ?? 'Frankfurt',
      status: 'running',
      schedule: { kind: 'always' },
      source: { kind: 'git', repo: 'https://git.northwind.example/community/support-bot.git', branch: 'main' },
      startCommand: 'node src/index.js',
      envVars: [
        { key: 'DISCORD_TOKEN', value: 'MTA4ODk2.Gx7kPq.z3fT9wLmQe1vYb8N0aRc', secret: true },
        { key: 'GUILD_IDS', value: '1029384756,1092837465,1102938475', secret: false },
        { key: 'TICKET_CHANNEL', value: 'help-desk', secret: false },
        { key: 'LOG_LEVEL', value: 'info', secret: false },
      ],
      autoRestart: true,
      memoryMb: 512,
      cpuShare: 0.5,
      startedAt: hoursAgo(76),
      restarts: 1,
      createdAt: daysAgo(64),
      deploys: [
        { id: 'd_s14', at: hoursAgo(76), version: 'v14', message: 'Add /ticket close command', status: 'live' },
        { id: 'd_s13', at: daysAgo(9), version: 'v13', message: 'Upgrade gateway client to 14.2', status: 'failed' },
        { id: 'd_s12', at: daysAgo(9.1), version: 'v12', message: 'Cache member roles between restarts', status: 'superseded' },
        { id: 'd_s11', at: daysAgo(21), version: 'v11', message: 'Escalate unanswered tickets after 2 hours', status: 'superseded' },
        { id: 'd_s10', at: daysAgo(33), version: 'v10', message: 'Move FAQ answers into a JSON file', status: 'superseded' },
      ],
    },
    {
      id: 'bot_price',
      name: 'price-watcher',
      template: 'scraper',
      runtime: 'python313',
      region: 'US East',
      status: 'running',
      schedule: { kind: 'cron', expression: '0 */4 * * *', times: [0, 240, 480, 720, 960, 1200], durationMins: 50 },
      source: { kind: 'git', repo: 'https://git.northwind.example/data/price-watcher.git', branch: 'main' },
      startCommand: 'python -m watcher.run --pages 60',
      envVars: [
        { key: 'DATABASE_URL', value: 'postgres://watcher:Vt8q2LmZ@db.internal:5432/prices', secret: true },
        { key: 'MAX_PAGES', value: '60', secret: false },
        { key: 'ALERT_DROP_PERCENT', value: '12', secret: false },
      ],
      autoRestart: true,
      memoryMb: 1024,
      cpuShare: 1,
      startedAt: minsAgo(18),
      restarts: 2,
      lastCrashAt: minsAgo(18.5),
      lastCrashReason: 'out of memory',
      createdAt: daysAgo(118),
      deploys: [
        { id: 'd_p23', at: daysAgo(4), version: 'v23', message: 'Retry 429 responses with jittered backoff', status: 'live' },
        { id: 'd_p22', at: daysAgo(11), version: 'v22', message: 'Track shipping cost alongside price', status: 'superseded' },
        { id: 'd_p21', at: daysAgo(26), version: 'v21', message: 'Split listings into batches of 48', status: 'superseded' },
      ],
    },
    {
      id: 'bot_backup',
      name: 'Nightly backup',
      template: 'cron',
      runtime: 'go124',
      region: regionsByLatency()[0]?.name ?? 'Frankfurt',
      status: 'running',
      schedule: { kind: 'cron', expression: '0 6 * * *', times: [360], durationMins: 40 },
      source: { kind: 'upload', fileName: 'backup-runner-linux-amd64.tar.gz' },
      startCommand: './backup --target cold-storage --keep 30',
      envVars: [
        { key: 'BUCKET', value: 'northwind-backups', secret: false },
        { key: 'ACCESS_KEY', value: 'AKNW7Q2LZ0P4RT8XY3', secret: true },
        { key: 'RETENTION_DAYS', value: '30', secret: false },
      ],
      autoRestart: false,
      memoryMb: 256,
      cpuShare: 0.5,
      startedAt: daysAgo(15),
      restarts: 0,
      createdAt: daysAgo(203),
      deploys: [
        { id: 'd_b8', at: daysAgo(15), version: 'v8', message: 'Upload parts in parallel', status: 'live' },
        { id: 'd_b7', at: daysAgo(47), version: 'v7', message: 'Verify checksums after upload', status: 'superseded' },
      ],
    },
    {
      id: 'bot_report',
      name: 'Report builder',
      template: 'cron',
      runtime: 'python313',
      region: 'London',
      status: 'failed',
      schedule: { kind: 'cron', expression: '0 21 * * 5', times: [1260], durationMins: 30 },
      source: { kind: 'git', repo: 'https://git.northwind.example/ops/weekly-report.git', branch: 'main' },
      startCommand: 'python build_report.py --email',
      envVars: [
        { key: 'SMTP_HOST', value: 'smtp.northwind.example', secret: false },
        { key: 'SMTP_USER', value: 'reports@northwind.example', secret: false },
        { key: 'SMTP_PASSWORD', value: 'old-password-2025', secret: true },
        { key: 'RECIPIENTS', value: 'team@northwind.example', secret: false },
      ],
      autoRestart: false,
      memoryMb: 512,
      cpuShare: 0.5,
      restarts: 1,
      lastCrashAt: daysAgo(3),
      lastCrashReason: 'SMTP authentication failed',
      createdAt: daysAgo(88),
      deploys: [
        { id: 'd_r6', at: daysAgo(12), version: 'v6', message: 'Add revenue by region chart', status: 'live' },
        { id: 'd_r5', at: daysAgo(30), version: 'v5', message: 'Send as HTML instead of PDF', status: 'superseded' },
      ],
    },
    {
      id: 'bot_webhook',
      name: 'Webhook relay',
      template: 'api',
      runtime: 'docker',
      region: 'US West',
      status: 'running',
      schedule: { kind: 'always' },
      source: { kind: 'git', repo: 'https://git.northwind.example/platform/webhook-relay.git', branch: 'release' },
      startCommand: 'docker run -p 8080:8080 webhook-relay:latest',
      envVars: [
        { key: 'PORT', value: '8080', secret: false },
        { key: 'SIGNING_SECRET', value: 'whsec_4fQ9nLx2TzPa81', secret: true },
        { key: 'FORWARD_TO', value: 'https://hooks.northwind.example/inbox', secret: false },
      ],
      autoRestart: true,
      memoryMb: 512,
      cpuShare: 1,
      startedAt: daysAgo(6.3),
      restarts: 0,
      createdAt: daysAgo(41),
      deploys: [
        { id: 'd_w9', at: daysAgo(6.3), version: 'v9', message: 'Reject payloads without a signature', status: 'live' },
        { id: 'd_w8', at: daysAgo(13), version: 'v8', message: 'Add /health endpoint', status: 'superseded' },
      ],
    },
    {
      id: 'bot_signals',
      name: 'Market signals',
      template: 'trading',
      runtime: 'go124',
      region: 'Singapore',
      status: 'stopped',
      schedule: { kind: 'always' },
      source: { kind: 'git', repo: 'https://git.northwind.example/alex/market-signals.git', branch: 'paper-trading' },
      startCommand: './signals --paper --max-position 500',
      envVars: [
        { key: 'EXCHANGE_KEY', value: 'pk_live_83jLq0ZxV2', secret: true },
        { key: 'EXCHANGE_SECRET', value: 'sk_live_Qm4tP9wR7nB1', secret: true },
        { key: 'MAX_POSITION', value: '500', secret: false },
        { key: 'STRATEGY', value: 'ema-cross-20-50', secret: false },
      ],
      autoRestart: true,
      memoryMb: 512,
      cpuShare: 1,
      restarts: 0,
      createdAt: daysAgo(29),
      deploys: [
        { id: 'd_m4', at: daysAgo(8), version: 'v4', message: 'Paper trading only until the backtest passes', status: 'live' },
        { id: 'd_m3', at: daysAgo(17), version: 'v3', message: 'Add stop-loss at 3 percent', status: 'superseded' },
      ],
    },
  ]
  return base.map(normalizeBot)
}

function inSchedule(power: Extract<PcPower, { mode: 'schedule' }>, at: Date) {
  const mins = at.getHours() * 60 + at.getMinutes()
  if (!power.days.includes(at.getDay())) return false
  return power.end > power.start ? mins >= power.start && mins < power.end : mins >= power.start || mins < power.end
}

function seedPcs(): CloudPc[] {
  const near = regionsByLatency()
  const renderPower: PcPower = { mode: 'schedule', start: 8 * 60, end: 20 * 60, days: [1, 2, 3, 4, 5] }
  const renderOn = inSchedule(renderPower, new Date())
  const todayAt8 = new Date()
  todayAt8.setHours(8, 0, 0, 0)
  const pro = PC_PLANS[2]!
  const gpu = PC_PLANS[3]!
  const starter = PC_PLANS[0]!
  const base: Omit<CloudPc, 'sharedWith'>[] = [
    {
      id: 'pc_studio',
      name: 'Studio workstation',
      os: 'windows11',
      size: planSize(pro),
      region: near[0]?.name ?? 'Frankfurt',
      status: 'running',
      power: { mode: 'always' },
      startedAt: hoursAgo(12 * 24 + 6),
      createdAt: daysAgo(142),
      snapshots: [
        { id: 'snap_s3', name: 'Nightly', at: minsAgo(190), sizeGb: 118 },
        { id: 'snap_s2', name: 'Before driver update', at: daysAgo(6), sizeGb: 112 },
        { id: 'snap_s1', name: 'Fresh install with design tools', at: daysAgo(139), sizeGb: 64 },
      ],
      ip: '203.0.113.24',
      monthlyCost: estimateMonthlyCost(pro.price, { mode: 'always' }),
      access: { clipboard: true, fileTransfer: true, audio: true, multiMonitor: false },
    },
    {
      id: 'pc_render',
      name: 'Render box',
      os: 'ubuntu2404',
      size: planSize(gpu),
      region: near[1]?.name ?? 'London',
      status: renderOn ? 'running' : 'stopped',
      power: renderPower,
      startedAt: renderOn ? iso(todayAt8) : undefined,
      createdAt: daysAgo(57),
      snapshots: [{ id: 'snap_r1', name: 'Clean CUDA toolchain', at: daysAgo(52), sizeGb: 141 }],
      ip: '198.51.100.73',
      monthlyCost: estimateMonthlyCost(gpu.price, renderPower),
      access: { clipboard: true, fileTransfer: true, audio: false, multiMonitor: true },
    },
    {
      id: 'pc_sandbox',
      name: 'Debian sandbox',
      os: 'debian12',
      size: planSize(starter),
      region: near[2]?.name ?? 'US East',
      status: 'stopped',
      power: { mode: 'autosleep', idleMins: 30 },
      createdAt: daysAgo(19),
      snapshots: [],
      ip: '192.0.2.41',
      monthlyCost: estimateMonthlyCost(starter.price, { mode: 'autosleep', idleMins: 30 }),
      access: { clipboard: true, fileTransfer: false, audio: false, multiMonitor: false },
    },
  ]
  return base.map(normalizePc)
}

/* ------------------------------------------------------------------ */
/* Timed transitions                                                    */
/* ------------------------------------------------------------------ */

const timers = new Map<string, ReturnType<typeof setTimeout>[]>()

function clearTimers(key: string) {
  timers.get(key)?.forEach(clearTimeout)
  timers.delete(key)
}

/** Run steps one after another; a new sequence for the same key cancels the old one. */
function sequence(key: string, steps: [delayMs: number, run: () => void][]) {
  clearTimers(key)
  let at = 0
  const ids = steps.map(([delay, run], i) => {
    at += delay
    return setTimeout(() => {
      run()
      if (i === steps.length - 1) timers.delete(key)
    }, at)
  })
  timers.set(key, ids)
}

/** Build and boot time for a fresh deploy. Build logs stream during this window. */
export const BOT_BUILD_MS = 7500
export const BOT_BOOT_MS = 2600
export const PC_PROVISION_MS = 9000
export const PC_BOOT_MS = 4200
export const PC_SHUTDOWN_MS = 2800

/* ------------------------------------------------------------------ */
/* Store                                                                */
/* ------------------------------------------------------------------ */

export type NewBotInput = Pick<
  Bot,
  'name' | 'template' | 'runtime' | 'region' | 'schedule' | 'source' | 'startCommand' | 'envVars' | 'autoRestart' | 'memoryMb' | 'cpuShare'
> &
  Partial<Pick<Bot, 'ownerId' | 'alertMemberIds' | 'alertChannel' | 'tags'>> & { message?: string }

export interface NewPcInput {
  name: string
  os: PcOs
  planId: PcPlan['id']
  region: string
  power: PcPower
  access?: Partial<PcAccess>
  /** Leave out to make the signed-in member the owner; pass undefined for no owner */
  ownerId?: string
  sharedWith?: string[]
}

export type BotPatch = Partial<
  Pick<
    Bot,
    'name' | 'autoRestart' | 'memoryMb' | 'cpuShare' | 'schedule' | 'startCommand' | 'region' | 'ownerId' | 'alertMemberIds' | 'alertChannel' | 'tags'
  >
>

interface ComputeState {
  bots: Bot[]
  pcs: CloudPc[]

  /** Creates a bot and starts its first build. Returns the new id. */
  deployBot: (input: NewBotInput) => string
  /** Builds and ships the latest commit again as a new version. */
  redeployBot: (id: string, message?: string) => void
  startBot: (id: string) => void
  stopBot: (id: string) => void
  restartBot: (id: string) => void
  deleteBot: (id: string) => void
  rollbackBot: (id: string, deployId: string) => void
  updateEnv: (id: string, envVars: BotEnvVar[]) => void
  updateBot: (id: string, patch: BotPatch) => void
  /** Simulated crash: failed, then back to running if auto-restart is on. Alerts the owner and the alert list. */
  crashBot: (id: string, reason?: string) => void
  /** Hand bots to a new owner. The new owner replaces the old one on each bot's alert list. */
  assignBotOwner: (ids: string[], ownerId: string | undefined) => void

  /** Provisions a machine (starting, then running). Returns the new id. */
  createPc: (input: NewPcInput) => string
  startPc: (id: string) => void
  stopPc: (id: string) => void
  restartPc: (id: string) => void
  deletePc: (id: string) => void
  renamePc: (id: string, name: string) => void
  setPower: (id: string, power: PcPower) => void
  resizePc: (id: string, planId: PcPlan['id']) => void
  updateAccess: (id: string, patch: Partial<PcAccess>) => void
  createSnapshot: (id: string, name: string) => void
  restoreSnapshot: (id: string, snapshotId: string) => void
  deleteSnapshot: (id: string, snapshotId: string) => void
  setPcOwner: (id: string, ownerId: string | undefined) => void
  setPcSharing: (id: string, memberIds: string[]) => void
}

function nextVersion(bot: Bot) {
  const nums = bot.deploys.map((d) => Number(d.version.replace(/\D/g, '')) || 0)
  return `v${Math.max(0, ...nums) + 1}`
}

/** Team member id of the signed-in person, when they are in the directory. */
function currentMemberId() {
  const email = useAuth.getState().user?.email.toLowerCase()
  if (!email) return undefined
  return useTeam.getState().members.find((m) => m.email.toLowerCase() === email)?.id
}

const CRASH_REASONS: Record<BotTemplate, string[]> = {
  discord: ['gateway connection reset', 'unhandled promise rejection', 'out of memory'],
  telegram: ['polling timed out', 'unhandled exception in update handler'],
  slack: ['socket mode connection dropped', 'unhandled promise rejection'],
  scraper: ['out of memory', 'too many open connections'],
  cron: ['job exited with code 1', 'out of memory'],
  api: ['health check failed', 'port already in use'],
  trading: ['exchange connection lost', 'unhandled exception in strategy'],
  custom: ['process exited with code 1', 'out of memory'],
}

export function crashReasonFor(bot: Bot) {
  const list = CRASH_REASONS[bot.template]
  return list[Math.floor(Math.random() * list.length)]!
}

/** Tell the right people a bot failed: notification, #alerts post and a toast. */
function alertCrash(bot: Bot, reason: string, restarting: boolean) {
  const members = useTeam.getState().members
  const nameOf = (id: string) => members.find((m) => m.id === id)?.name
  const owner = bot.ownerId ? members.find((m) => m.id === bot.ownerId) : undefined
  const meId = currentMemberId()
  const onAlertList = !!meId && bot.alertMemberIds.includes(meId)
  const iOwnIt = !!meId && owner?.id === meId
  const what = restarting ? `${bot.name} crashed (${reason}) and is restarting automatically.` : `${bot.name} crashed (${reason}) and is stopped.`
  const who = iOwnIt ? 'You own it.' : owner ? `Owner ${owner.name} was notified.` : 'It has no owner yet.'
  const youToo = onAlertList && !iOwnIt ? ' You’re on its alert list.' : ''
  useNotifications.getState().push(`${what} ${who}${youToo}`, `/app/bots?bot=${bot.id}`)

  if (bot.alertChannel) {
    const alerted = bot.alertMemberIds.map(nameOf).filter((n): n is string => !!n)
    const text = `${what} Owner: ${owner?.name ?? 'none'}.${alerted.length ? ` Alerted: ${alerted.join(', ')}.` : ''}`
    useMessages.getState().sendMessage('ch-alerts', 'bot:Bot runner', text)
  }

  const next = restarting ? 'It is restarting on its own.' : 'Open it to read the logs and start it again.'
  toast(`${bot.name} crashed`, {
    tone: 'error',
    description: onAlertList ? `You’re on its alert list. ${next}` : `${owner ? `${owner.name} was alerted.` : 'It has no owner to alert.'} ${next}`,
  })
}

function randomIp() {
  const blocks = ['203.0.113', '198.51.100', '192.0.2']
  return `${blocks[Math.floor(Math.random() * blocks.length)]}.${10 + Math.floor(Math.random() * 240)}`
}

export const useCompute = create<ComputeState>()(
  persist(
    (set, get) => {
      const patchBot = (id: string, patch: Partial<Bot>) =>
        set({ bots: get().bots.map((b) => (b.id === id ? { ...b, ...patch } : b)) })
      const patchPc = (id: string, patch: Partial<CloudPc>) =>
        set({ pcs: get().pcs.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
      const botExists = (id: string) => get().bots.some((b) => b.id === id)
      const pcExists = (id: string) => get().pcs.some((p) => p.id === id)

      const bootBot = (id: string, delay: number) =>
        sequence(id, [[delay, () => botExists(id) && patchBot(id, { status: 'running', startedAt: iso() })]])

      const rebootPc = (id: string, stopMs = PC_SHUTDOWN_MS, bootMs = PC_BOOT_MS) => {
        patchPc(id, { status: 'stopping' })
        sequence(id, [
          [stopMs, () => pcExists(id) && patchPc(id, { status: 'starting', startedAt: undefined })],
          [bootMs, () => pcExists(id) && patchPc(id, { status: 'running', startedAt: iso() })],
        ])
      }

      return {
        bots: seedBots(),
        pcs: seedPcs(),

        deployBot: (input) => {
          const id = uid('bot_')
          const { message, ...rest } = input
          const bot: Bot = {
            ...rest,
            id,
            alertMemberIds: rest.alertMemberIds ?? (rest.ownerId ? [rest.ownerId] : []),
            alertChannel: rest.alertChannel ?? true,
            tags: rest.tags ?? [],
            status: 'starting',
            restarts: 0,
            createdAt: iso(),
            deploys: [{ id: uid('d_'), at: iso(), version: 'v1', message: message || 'First deploy', status: 'live' }],
          }
          set({ bots: [bot, ...get().bots] })
          bootBot(id, BOT_BUILD_MS)
          return id
        },

        redeployBot: (id, message) => {
          const bot = get().bots.find((b) => b.id === id)
          if (!bot) return
          const deploy: BotDeploy = { id: uid('d_'), at: iso(), version: nextVersion(bot), message: message || 'Redeploy latest commit', status: 'live' }
          patchBot(id, {
            status: 'starting',
            startedAt: undefined,
            restarts: 0,
            deploys: [deploy, ...bot.deploys.map((d) => (d.status === 'live' ? { ...d, status: 'superseded' as const } : d))],
          })
          bootBot(id, BOT_BUILD_MS)
        },

        startBot: (id) => {
          const bot = get().bots.find((b) => b.id === id)
          if (!bot || bot.status === 'running' || bot.status === 'starting') return
          patchBot(id, { status: 'starting', startedAt: undefined })
          bootBot(id, BOT_BOOT_MS)
        },

        stopBot: (id) => {
          clearTimers(id)
          patchBot(id, { status: 'stopped', startedAt: undefined })
        },

        restartBot: (id) => {
          if (!botExists(id)) return
          patchBot(id, { status: 'starting', startedAt: undefined })
          bootBot(id, BOT_BOOT_MS)
        },

        deleteBot: (id) => {
          clearTimers(id)
          set({ bots: get().bots.filter((b) => b.id !== id) })
        },

        rollbackBot: (id, deployId) => {
          const bot = get().bots.find((b) => b.id === id)
          const target = bot?.deploys.find((d) => d.id === deployId)
          if (!bot || !target) return
          const deploy: BotDeploy = {
            id: uid('d_'),
            at: iso(),
            version: nextVersion(bot),
            message: `Rollback to ${target.version}: ${target.message}`,
            status: 'live',
          }
          patchBot(id, {
            status: 'starting',
            startedAt: undefined,
            restarts: 0,
            deploys: [deploy, ...bot.deploys.map((d) => (d.status === 'live' ? { ...d, status: 'superseded' as const } : d))],
          })
          bootBot(id, BOT_BOOT_MS + 1200)
        },

        updateEnv: (id, envVars) => patchBot(id, { envVars }),

        updateBot: (id, patch) => patchBot(id, patch),

        crashBot: (id, reason) => {
          const bot = get().bots.find((b) => b.id === id)
          if (!bot || bot.status !== 'running') return
          const why = reason ?? crashReasonFor(bot)
          patchBot(id, { status: 'failed', startedAt: undefined, restarts: bot.restarts + 1, lastCrashAt: iso(), lastCrashReason: why })
          alertCrash(bot, why, bot.autoRestart)
          const notify = useNotifications.getState().push
          if (!bot.autoRestart) {
            clearTimers(id)
            return
          }
          sequence(id, [
            [2400, () => botExists(id) && patchBot(id, { status: 'starting' })],
            [
              BOT_BOOT_MS,
              () => {
                if (!botExists(id)) return
                patchBot(id, { status: 'running', startedAt: iso() })
                notify(`${bot.name} restarted after a crash and is running again`, `/app/bots?bot=${id}`)
              },
            ],
          ])
        },

        assignBotOwner: (ids, ownerId) =>
          set({
            bots: get().bots.map((b) => {
              if (!ids.includes(b.id)) return b
              const kept = b.alertMemberIds.filter((m) => m !== b.ownerId && m !== ownerId)
              return { ...b, ownerId, alertMemberIds: ownerId ? [ownerId, ...kept] : kept }
            }),
          }),

        createPc: (input) => {
          const plan = PC_PLANS.find((p) => p.id === input.planId) ?? PC_PLANS[0]!
          const id = uid('pc_')
          const pc: CloudPc = {
            id,
            name: input.name,
            os: input.os,
            size: planSize(plan),
            region: input.region,
            status: 'starting',
            power: input.power,
            createdAt: iso(),
            snapshots: [],
            ip: randomIp(),
            monthlyCost: estimateMonthlyCost(plan.price, input.power),
            access: { clipboard: true, fileTransfer: true, audio: true, multiMonitor: false, ...input.access },
            // An explicit undefined means "no owner"; leaving the key out means "me"
            ownerId: 'ownerId' in input ? input.ownerId : currentMemberId(),
            sharedWith: input.sharedWith ?? [],
          }
          set({ pcs: [...get().pcs, pc] })
          sequence(id, [[PC_PROVISION_MS, () => pcExists(id) && patchPc(id, { status: 'running', startedAt: iso() })]])
          return id
        },

        startPc: (id) => {
          const pc = get().pcs.find((p) => p.id === id)
          if (!pc || pc.status === 'running' || pc.status === 'starting') return
          patchPc(id, { status: 'starting', startedAt: undefined })
          sequence(id, [[PC_BOOT_MS, () => pcExists(id) && patchPc(id, { status: 'running', startedAt: iso() })]])
        },

        stopPc: (id) => {
          const pc = get().pcs.find((p) => p.id === id)
          if (!pc || pc.status === 'stopped' || pc.status === 'stopping') return
          patchPc(id, { status: 'stopping' })
          sequence(id, [[PC_SHUTDOWN_MS, () => pcExists(id) && patchPc(id, { status: 'stopped', startedAt: undefined })]])
        },

        restartPc: (id) => {
          if (!pcExists(id)) return
          rebootPc(id)
        },

        deletePc: (id) => {
          clearTimers(id)
          set({ pcs: get().pcs.filter((p) => p.id !== id) })
          try {
            localStorage.removeItem(`kairo:pcfs:${id}`)
          } catch {
            /* storage unavailable */
          }
        },

        renamePc: (id, name) => patchPc(id, { name }),

        setPower: (id, power) => {
          const pc = get().pcs.find((p) => p.id === id)
          if (!pc) return
          patchPc(id, { power, monthlyCost: estimateMonthlyCost(planByName(pc.size.plan).price, power) })
        },

        resizePc: (id, planId) => {
          const pc = get().pcs.find((p) => p.id === id)
          const plan = PC_PLANS.find((p) => p.id === planId)
          if (!pc || !plan) return
          patchPc(id, { size: planSize(plan), monthlyCost: estimateMonthlyCost(plan.price, pc.power) })
          if (pc.status === 'running') rebootPc(id)
        },

        updateAccess: (id, patch) => {
          const pc = get().pcs.find((p) => p.id === id)
          if (pc) patchPc(id, { access: { ...pc.access, ...patch } })
        },

        createSnapshot: (id, name) => {
          const pc = get().pcs.find((p) => p.id === id)
          if (!pc) return
          const used = pc.snapshots[0]?.sizeGb ?? Math.round(pc.size.storageGb * 0.32)
          const sizeGb = Math.min(pc.size.storageGb, Math.max(8, Math.round(used + (Math.random() * 6 - 1))))
          patchPc(id, { snapshots: [{ id: uid('snap_'), name, at: iso(), sizeGb }, ...pc.snapshots] })
        },

        restoreSnapshot: (id, snapshotId) => {
          const pc = get().pcs.find((p) => p.id === id)
          if (!pc || !pc.snapshots.some((s) => s.id === snapshotId)) return
          try {
            localStorage.removeItem(`kairo:pcfs:${id}`)
          } catch {
            /* storage unavailable */
          }
          if (pc.status === 'running' || pc.status === 'starting') rebootPc(id, 2000, PC_BOOT_MS + 1500)
        },

        deleteSnapshot: (id, snapshotId) => {
          const pc = get().pcs.find((p) => p.id === id)
          if (pc) patchPc(id, { snapshots: pc.snapshots.filter((s) => s.id !== snapshotId) })
        },

        setPcOwner: (id, ownerId) => {
          const pc = get().pcs.find((p) => p.id === id)
          if (pc) patchPc(id, { ownerId, sharedWith: pc.sharedWith.filter((m) => m !== ownerId) })
        },

        setPcSharing: (id, memberIds) => {
          const pc = get().pcs.find((p) => p.id === id)
          if (pc) patchPc(id, { sharedWith: Array.from(new Set(memberIds)).filter((m) => m !== pc.ownerId) })
        },
      }
    },
    {
      name: 'kairo:compute',
      storage: syncedJSONStorage,
      // v2 added owners, alert routing and tags on bots, owners and sharing on PCs
      version: 2,
      partialize: (s): PersistedCompute => ({ bots: s.bots, pcs: s.pcs }),
      migrate: (persisted) => normalizePersisted(persisted) as PersistedCompute,
      // Normalize on every load too: data can arrive from the server written by an older client
      merge: (persisted, current) => ({ ...current, ...normalizePersisted(persisted) }),
    },
  ),
)
syncStore(useCompute)

/** Finish transitions that were in flight when the page was closed or reloaded. */
function settleTransitions() {
  const { bots, pcs } = useCompute.getState()
  const patchBot = (id: string, patch: Partial<Bot>) =>
    useCompute.setState((s) => ({ bots: s.bots.map((b) => (b.id === id ? { ...b, ...patch } : b)) }))
  const patchPc = (id: string, patch: Partial<CloudPc>) =>
    useCompute.setState((s) => ({ pcs: s.pcs.map((p) => (p.id === id ? { ...p, ...patch } : p)) }))
  bots
    .filter((b) => b.status === 'starting')
    .forEach((b) => sequence(b.id, [[BOT_BOOT_MS, () => patchBot(b.id, { status: 'running', startedAt: iso() })]]))
  pcs.forEach((p) => {
    if (p.status === 'starting') sequence(p.id, [[PC_BOOT_MS, () => patchPc(p.id, { status: 'running', startedAt: iso() })]])
    if (p.status === 'stopping') sequence(p.id, [[PC_SHUTDOWN_MS, () => patchPc(p.id, { status: 'stopped', startedAt: undefined })]])
  })
}

settleTransitions()
