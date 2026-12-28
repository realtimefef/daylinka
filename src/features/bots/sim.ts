import { useEffect } from 'react'
import { create } from 'zustand'
import { useCompute, type Bot, type BotTemplate } from '@/store/compute'
import { clamp } from '@/lib/utils'
import { hash01 } from '@/features/pcs/pcMeta'
import { isScheduled, runInProgress, scheduleCrons } from './botMeta'
import { currentRunStart } from './cron'
import {
  CHATTINESS,
  bootLines,
  buildScript,
  crashLines,
  routineLine,
  runEndLine,
  runStartLine,
  stopLines,
  type LogDraft,
  type LogEntry,
} from './logScript'

/**
 * Live bot metrics and logs, generated in memory while the bot runner is open (never persisted).
 * Metrics: one sample every BOT_SAMPLE_MS, BOT_WINDOW samples = 30 minutes.
 * Logs: backfilled on first sight, then streamed from status changes and routine work.
 * Now and then a running bot crashes, which goes through the store's crashBot (alerts included).
 */
export const BOT_SAMPLE_MS = 10_000
export const BOT_WINDOW = 180
const TICK_MS = 2000
const MAX_LOGS = 600
/** On average one crash somewhere in the fleet this often while the page is visible */
const CRASH_EVERY_MS = 30 * 60_000

export interface BotSeries {
  /** Percent of the bot's CPU share */
  cpu: number[]
  /** MB */
  mem: number[]
  last: number
}

interface BotSimState {
  series: Record<string, BotSeries>
  logs: Record<string, LogEntry[]>
}

export const useBotSim = create<BotSimState>(() => ({ series: {}, logs: {} }))

let seq = 0

export function appendLogs(id: string, lines: LogDraft[]) {
  if (!lines.length) return
  useBotSim.setState((s) => ({
    logs: { ...s.logs, [id]: [...(s.logs[id] ?? []), ...lines.map((l) => ({ ...l, seq: ++seq }))].slice(-MAX_LOGS) },
  }))
}

/* ------------------------------------------------------------------ */
/* Metrics                                                              */
/* ------------------------------------------------------------------ */

const CPU_BASE: Record<BotTemplate, number> = { discord: 8, telegram: 4, slack: 5, scraper: 48, cron: 38, api: 12, trading: 20, custom: 10 }
const MEM_BASE: Record<BotTemplate, number> = { discord: 0.46, telegram: 0.3, slack: 0.38, scraper: 0.74, cron: 0.42, api: 0.34, trading: 0.5, custom: 0.4 }

function baseline(bot: Bot) {
  const r = hash01(bot.id)
  return { cpu: CPU_BASE[bot.template] * (0.8 + r * 0.5), mem: Math.min(0.9, MEM_BASE[bot.template] + r * 0.12) * bot.memoryMb }
}

function walk(prev: number, target: number, spread: number, max: number) {
  return clamp(prev + (target - prev) * 0.25 + (Math.random() - 0.5) * spread, 0, max)
}

/** Was the process doing work at time t? */
function activeAt(bot: Bot, t: number) {
  if (bot.status === 'stopped' || bot.status === 'starting') return false
  if (bot.status === 'failed') {
    const crashed = bot.lastCrashAt ? Date.parse(bot.lastCrashAt) : 0
    if (t >= crashed) return false
    return isScheduled(bot) ? !!runInProgress({ ...bot, status: 'running' }, new Date(t)) : true
  }
  if (isScheduled(bot)) return !!runInProgress(bot, new Date(t))
  return !bot.startedAt || t >= Date.parse(bot.startedAt)
}

function sample(bot: Bot, prev: { cpu: number; mem: number }, t: number, live: boolean) {
  const base = baseline(bot)
  if (live && bot.status === 'starting') {
    return { cpu: walk(Math.max(prev.cpu, 30), 70, 18, 100), mem: walk(prev.mem, base.mem * 0.5, bot.memoryMb * 0.04, bot.memoryMb) }
  }
  if (!activeAt(bot, t)) return { cpu: 0, mem: 0 }
  const burst = Math.random() < 0.07 ? 20 + Math.random() * 30 : 0
  return {
    cpu: walk(prev.cpu || base.cpu, base.cpu + burst, 7, 100),
    mem: walk(prev.mem || base.mem, base.mem, bot.memoryMb * 0.02, bot.memoryMb),
  }
}

function backfillSeries(bot: Bot, now: number): BotSeries {
  const out: BotSeries = { cpu: [], mem: [], last: now }
  let prev = { cpu: 0, mem: 0 }
  for (let i = BOT_WINDOW - 1; i >= 0; i--) {
    prev = sample(bot, prev, now - i * BOT_SAMPLE_MS, i === 0)
    out.cpu.push(prev.cpu)
    out.mem.push(prev.mem)
  }
  return out
}

function tickSeries(bot: Bot, s: BotSeries | undefined, now: number): BotSeries {
  if (!s) return backfillSeries(bot, now)
  const next = sample(bot, { cpu: s.cpu[s.cpu.length - 1] ?? 0, mem: s.mem[s.mem.length - 1] ?? 0 }, now, true)
  if (now - s.last >= BOT_SAMPLE_MS) {
    return { cpu: [...s.cpu.slice(-(BOT_WINDOW - 1)), next.cpu], mem: [...s.mem.slice(-(BOT_WINDOW - 1)), next.mem], last: now }
  }
  return { cpu: [...s.cpu.slice(0, -1), next.cpu], mem: [...s.mem.slice(0, -1), next.mem], last: s.last }
}

/* ------------------------------------------------------------------ */
/* Logs                                                                 */
/* ------------------------------------------------------------------ */

function routineBetween(bot: Bot, from: number, to: number, max = 60): LogDraft[] {
  const out: LogDraft[] = []
  for (let t = from + 4000 + Math.random() * 20000; t < to && out.length < max; t += 6000 + Math.random() * 30000) out.push(routineLine(bot, t))
  return out
}

/** A believable recent history so the logs tab is never empty. */
function backfillLogs(bot: Bot, now: number): LogDraft[] {
  const window = now - 30 * 60_000
  const r = hash01(bot.id + 'log')
  if (bot.status === 'starting') return []
  if (bot.status === 'stopped') {
    const stoppedAt = now - (1 + r * 5) * 3600_000
    return [...routineBetween(bot, stoppedAt - 20 * 60_000, stoppedAt, 12), ...stopLines(stoppedAt)]
  }
  if (bot.status === 'failed') {
    const crashed = bot.lastCrashAt ? Date.parse(bot.lastCrashAt) : now - 3600_000
    return [...routineBetween(bot, crashed - 15 * 60_000, crashed, 20), ...crashLines(bot, crashed, bot.lastCrashReason ?? 'process exited')]
  }
  // Running
  const lines: LogDraft[] = []
  const crashed = bot.lastCrashAt ? Date.parse(bot.lastCrashAt) : 0
  const started = bot.startedAt ? Date.parse(bot.startedAt) : window
  if (isScheduled(bot)) {
    const crons = scheduleCrons(bot.schedule)
    const lastStart = crons ? currentRunStart(crons, new Date(now), 1440) : null
    if (lastStart) {
      const s = lastStart.getTime()
      const end = s + bot.schedule.durationMins * 60_000
      lines.push(runStartLine(s), ...routineBetween(bot, s, Math.min(end, now), 30))
      if (end <= now) lines.push(runEndLine(end, bot.schedule.durationMins))
    }
    if (crashed && crashed > window) lines.push(...crashLines(bot, crashed, bot.lastCrashReason ?? 'process exited'))
    if (!runInProgress(bot, new Date(now))) lines.push(...bootLines(bot, Math.max(started, lines[lines.length - 1]?.at ?? started)).slice(-1))
    return lines.sort((a, b) => a.at - b.at)
  }
  if (crashed && crashed > window && crashed < started) {
    lines.push(...routineBetween(bot, window, crashed, 20), ...crashLines(bot, crashed, bot.lastCrashReason ?? 'process exited'))
  }
  if (started > window) lines.push(...bootLines(bot, started))
  lines.push(...routineBetween(bot, Math.max(window, started + 1500), now, 50))
  return lines.sort((a, b) => a.at - b.at)
}

const buildTimers = new Map<string, ReturnType<typeof setTimeout>[]>()

function clearBuild(id: string) {
  buildTimers.get(id)?.forEach(clearTimeout)
  buildTimers.delete(id)
}

/** Stream build output for the newest deploy, timed against when it shipped. */
function streamBuild(bot: Bot) {
  clearBuild(bot.id)
  const shipped = bot.deploys[0] ? Date.parse(bot.deploys[0].at) : Date.now()
  const timers: ReturnType<typeof setTimeout>[] = []
  buildScript(bot).forEach((line) => {
    const at = shipped + line.offset
    const delay = at - Date.now()
    const push = () => {
      if (useCompute.getState().bots.some((b) => b.id === bot.id)) appendLogs(bot.id, [{ at: Math.max(at, Date.now() - 50), level: line.level, text: line.text }])
    }
    if (delay <= 0) push()
    else timers.push(setTimeout(push, delay))
  })
  buildTimers.set(bot.id, timers)
}

function onTransition(before: Bot, bot: Bot) {
  const now = Date.now()
  const newDeploy = before.deploys[0]?.id !== bot.deploys[0]?.id
  if (bot.status === 'starting') {
    if (newDeploy) streamBuild(bot)
    else appendLogs(bot.id, [{ at: now, level: 'info', text: before.status === 'failed' ? 'Restarting after the crash' : before.status === 'running' ? 'Restart requested' : 'Start requested' }])
  } else if (bot.status === 'running' && before.status !== 'running') {
    clearBuild(bot.id)
    appendLogs(bot.id, bootLines(bot, now))
  } else if (bot.status === 'failed' && before.status !== 'failed') {
    clearBuild(bot.id)
    appendLogs(bot.id, crashLines(bot, now, bot.lastCrashReason ?? 'process exited'))
  } else if (bot.status === 'stopped' && before.status !== 'stopped') {
    clearBuild(bot.id)
    appendLogs(bot.id, stopLines(now))
  }
}

function onStoreChange(state: { bots: Bot[] }, prev: { bots: Bot[] }) {
  if (state.bots === prev.bots) return
  const before = new Map(prev.bots.map((b) => [b.id, b]))
  state.bots.forEach((bot) => {
    const old = before.get(bot.id)
    if (!old) {
      if (bot.status === 'starting') streamBuild(bot)
      return
    }
    if (old.status !== bot.status || old.deploys[0]?.id !== bot.deploys[0]?.id) onTransition(old, bot)
  })
  const alive = new Set(state.bots.map((b) => b.id))
  const gone = prev.bots.filter((b) => !alive.has(b.id)).map((b) => b.id)
  if (gone.length) {
    gone.forEach(clearBuild)
    useBotSim.setState((s) => {
      const series = { ...s.series }
      const logs = { ...s.logs }
      gone.forEach((id) => {
        delete series[id]
        delete logs[id]
      })
      return { series, logs }
    })
  }
}

/* ------------------------------------------------------------------ */
/* Ticking                                                              */
/* ------------------------------------------------------------------ */

const inRun = new Map<string, number | null>()

function tick() {
  const now = Date.now()
  const { bots, crashBot } = useCompute.getState()
  const { series, logs } = useBotSim.getState()

  const nextSeries: Record<string, BotSeries> = {}
  bots.forEach((bot) => {
    nextSeries[bot.id] = tickSeries(bot, series[bot.id], now)
  })
  useBotSim.setState({ series: nextSeries })

  bots.forEach((bot) => {
    if (!logs[bot.id]) {
      if (bot.status === 'starting') streamBuild(bot)
      else appendLogs(bot.id, backfillLogs(bot, now))
    }
    // Scheduled runs: announce starts and finishes
    if (isScheduled(bot)) {
      const run = runInProgress(bot, new Date(now))
      const start = run ? run.getTime() : null
      if (inRun.has(bot.id)) {
        const was = inRun.get(bot.id) ?? null
        if (start !== null && start !== was) appendLogs(bot.id, [runStartLine(start)])
        if (was !== null && start === null) appendLogs(bot.id, [runEndLine(now, (now - was) / 60_000)])
      }
      inRun.set(bot.id, start)
    }
    if (activeAt(bot, now) && Math.random() < CHATTINESS[bot.template]) appendLogs(bot.id, [routineLine(bot, now)])
  })

  // Now and then something breaks, like in real life
  if (document.visibilityState === 'visible' && Math.random() < TICK_MS / CRASH_EVERY_MS) {
    const candidates = bots.filter((b) => b.status === 'running' && b.schedule.kind === 'always' && b.startedAt && now - Date.parse(b.startedAt) > 3 * 60_000)
    const victim = candidates[Math.floor(Math.random() * candidates.length)]
    if (victim) crashBot(victim.id)
  }
}

let mounted = 0
let timer: ReturnType<typeof setInterval> | null = null
let unsubscribe: (() => void) | null = null

/** Drives live metrics, logs and the occasional crash while the bot runner is open. */
export function useBotSimulator() {
  useEffect(() => {
    mounted++
    if (mounted === 1) {
      unsubscribe = useCompute.subscribe(onStoreChange)
      tick()
      timer = setInterval(tick, TICK_MS)
    }
    return () => {
      mounted--
      if (mounted === 0) {
        if (timer) clearInterval(timer)
        timer = null
        unsubscribe?.()
        unsubscribe = null
      }
    }
  }, [])
}

const EMPTY_SERIES: BotSeries = { cpu: [], mem: [], last: 0 }
const EMPTY_LOGS: LogEntry[] = []

export function useBotSeries(id: string) {
  return useBotSim((s) => s.series[id]) ?? EMPTY_SERIES
}

export function useBotLogs(id: string) {
  return useBotSim((s) => s.logs[id]) ?? EMPTY_LOGS
}
