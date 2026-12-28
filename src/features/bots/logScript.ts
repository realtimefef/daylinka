import { BOT_BOOT_MS, BOT_BUILD_MS, type Bot, type BotTemplate } from '@/store/compute'
import { fmtClock, pick } from '@/lib/utils'
import { RUNTIMES, TEMPLATES, describeWhen, fmtCpu, fmtMemory, nextRun } from './botMeta'

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogEntry {
  seq: number
  /** ms timestamp */
  at: number
  level: LogLevel
  text: string
}

export type LogDraft = Omit<LogEntry, 'seq'>

const int = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1))
const num = (n: number) => n.toLocaleString('en-US')

type Line = [LogLevel, () => string]

/** Everyday output while a bot is working, by template. Weighted by repetition. */
const ROUTINE: Record<BotTemplate, Line[]> = {
  discord: [
    ['info', () => `Handled /ticket open from member ${int(1000, 9999)} in #help-desk (${int(60, 240)} ms)`],
    ['info', () => `Handled /faq ${pick(['billing', 'refunds', 'shipping', 'login'])} (${int(20, 90)} ms)`],
    ['debug', () => `Gateway heartbeat acknowledged (${int(30, 70)} ms)`],
    ['debug', () => `Member cache: ${num(int(2300, 2400))} members across 3 servers`],
    ['info', () => `Ticket #${int(800, 999)} closed by a moderator`],
    ['warn', () => `Rate limited on channel messages, retrying in ${(Math.random() * 2 + 0.4).toFixed(1)} s`],
  ],
  telegram: [
    ['info', () => `Update ${int(9000000, 9999999)}: /start from chat ${int(10000, 99999)}`],
    ['info', () => `Replied to chat ${int(10000, 99999)} (${int(40, 160)} ms)`],
    ['debug', () => `getUpdates returned ${int(0, 6)} updates`],
    ['warn', () => `Slow response from the Telegram API: ${(Math.random() * 2 + 1.5).toFixed(1)} s`],
  ],
  slack: [
    ['info', () => `app_mention in #${pick(['engineering', 'general', 'design'])} handled (${int(80, 220)} ms)`],
    ['info', () => `Slash command /standup from a teammate, ${int(3, 9)} answers collected`],
    ['debug', () => 'Socket mode ping'],
    ['info', () => `Reminder sent to #${pick(['engineering', 'design'])}`],
  ],
  scraper: [
    ['info', () => `Fetched page ${int(1, 60)}/60 (200, ${int(120, 480)} KB, ${int(300, 1400)} ms)`],
    ['info', () => `Parsed ${int(30, 48)} listings, ${int(0, 4)} price drops above 12%`],
    ['debug', () => `Connection pool: ${int(2, 8)} active, ${int(0, 4)} idle`],
    ['warn', () => `429 Too Many Requests from shop.example, backing off ${int(2, 8)} s`],
    ['info', () => `Saved ${int(30, 48)} rows to prices.listings`],
  ],
  cron: [
    ['info', () => `Step ${int(1, 4)} of 4: ${pick(['collecting files', 'compressing', 'uploading parts', 'verifying checksums'])}`],
    ['info', () => `Uploaded part ${int(1, 40)} of 40 (${int(40, 64)} MB)`],
    ['debug', () => `Checksum ok for part ${int(1, 40)}`],
    ['info', () => `Wrote ${num(int(1200, 9800))} rows`],
  ],
  api: [
    ['info', () => `POST /hooks/inbound 202 (${int(6, 30)} ms)`],
    ['info', () => `POST /hooks/inbound 202 (${int(6, 30)} ms)`],
    ['debug', () => 'GET /health 200 (1 ms)'],
    ['info', () => `Forwarded event ${pick(['invoice.paid', 'order.created', 'user.signed_up'])} (${int(20, 120)} ms)`],
    ['warn', () => `Rejected a payload without a signature from 198.51.100.${int(2, 250)}`],
  ],
  trading: [
    ['info', () => `EMA20 ${pick(['crossed above', 'crossed below'])} EMA50 on ${pick(['BTC-PERP', 'ETH-PERP'])} (paper)`],
    ['info', () => `Paper order filled: ${pick(['buy', 'sell'])} 0.01 at ${num(int(60000, 68000))}.${int(0, 9)}`],
    ['debug', () => `Order book depth: ${int(30, 60)} levels`],
    ['warn', () => `Spread above limit (${(Math.random() * 0.4 + 0.2).toFixed(2)}%), skipping signal`],
  ],
  custom: [
    ['info', () => `Processed job ${int(1000, 9999)} in ${int(40, 400)} ms`],
    ['debug', () => `Queue depth ${int(0, 12)}`],
    ['info', () => 'Worker heartbeat'],
  ],
}

/** How chatty a running bot is: chance of a new line on each 2-second tick. */
export const CHATTINESS: Record<BotTemplate, number> = {
  discord: 0.45,
  telegram: 0.35,
  slack: 0.3,
  scraper: 0.7,
  cron: 0.6,
  api: 0.65,
  trading: 0.4,
  custom: 0.3,
}

export function routineLine(bot: Bot, at: number): LogDraft {
  const [level, make] = pick(ROUTINE[bot.template])
  return { at, level, text: make() }
}

function readyLine(bot: Bot): string {
  switch (bot.template) {
    case 'discord':
      return `Logged in as ${bot.name}, serving 3 servers`
    case 'telegram':
      return 'Polling for updates'
    case 'slack':
      return 'Connected over socket mode'
    case 'api':
      return `Listening on port ${bot.envVars.find((e) => e.key === 'PORT')?.value ?? '8080'}`
    case 'trading':
      return 'Connected to the exchange in paper mode'
    default:
      return 'Ready'
  }
}

/** Lines printed when the process comes up. */
export function bootLines(bot: Bot, at: number): LogDraft[] {
  const lines: LogDraft[] = [
    { at, level: 'info', text: `Starting: ${bot.startCommand}` },
    { at: at + 300, level: 'debug', text: `${RUNTIMES[bot.runtime]}, ${fmtMemory(bot.memoryMb)} memory limit, ${fmtCpu(bot.cpuShare)}, ${bot.region}` },
    { at: at + 900, level: 'info', text: readyLine(bot) },
  ]
  if (bot.schedule.kind === 'cron') {
    const next = nextRun({ ...bot, status: 'running' }, new Date(at))
    if (next) lines.push({ at: at + 1000, level: 'info', text: `Waiting for the next run ${describeWhen(next, new Date(at))}` })
  }
  return lines
}

const STACK: Record<Bot['runtime'], string[]> = {
  node22: ['    at processMessage (src/handlers.js:88:13)', '    at process.processTicksAndRejections (node:internal/process/task_queues:105:5)'],
  python313: ['Traceback (most recent call last):', '  File "main.py", line 42, in run'],
  go124: ['goroutine 1 [running]:', 'main.(*Worker).Run(...) /app/worker.go:61'],
  docker: ['Container exited, see the lines above for the cause'],
}

export function crashLines(bot: Bot, at: number, reason: string): LogDraft[] {
  const code = reason.includes('memory') ? 137 : 1
  return [
    { at, level: 'warn', text: reason.includes('memory') ? `Memory at ${Math.round(bot.memoryMb * 0.97)} MB of ${fmtMemory(bot.memoryMb)}` : 'Unexpected response, retrying' },
    { at: at + 120, level: 'error', text: `Process exited with code ${code}: ${reason}` },
    ...STACK[bot.runtime].map((text, i) => ({ at: at + 121 + i, level: 'error' as const, text })),
    bot.autoRestart
      ? { at: at + 200, level: 'warn' as const, text: 'Auto-restart is on. Restarting in 2 seconds' }
      : { at: at + 200, level: 'error' as const, text: 'Auto-restart is off. The bot stays stopped until someone starts it' },
  ]
}

export function stopLines(at: number): LogDraft[] {
  return [
    { at, level: 'info', text: 'Received a stop signal' },
    { at: at + 400, level: 'info', text: 'Shut down cleanly' },
  ]
}

/**
 * Build output with offsets in ms from the start of the build, spread across the
 * build window (shorter for a rollback, which reuses an image that was built before).
 */
export function buildScript(bot: Bot): { offset: number; level: LogLevel; text: string }[] {
  const deploy = bot.deploys[0]
  const version = deploy?.version ?? 'v1'
  const rollback = !!deploy?.message.startsWith('Rollback')
  if (rollback) {
    const span = BOT_BOOT_MS + 1200
    return [
      { offset: 0, level: 'info', text: `${deploy!.message}` },
      { offset: span * 0.25, level: 'info', text: 'Reusing the image built for that version' },
      { offset: span * 0.6, level: 'info', text: `Shipping ${version} to ${bot.region}` },
      { offset: span * 0.9, level: 'info', text: 'Switching traffic to the new process' },
    ]
  }
  const s = bot.source
  const fetch =
    s.kind === 'git'
      ? [`Cloning ${s.repo.replace(/^https?:\/\//, '')} (branch ${s.branch})`, `Checked out commit ${Math.random().toString(16).slice(2, 9)}`]
      : s.kind === 'upload'
        ? [`Unpacking ${s.fileName}`, `Found ${int(6, 40)} files`]
        : [`Copying the ${TEMPLATES[bot.template].label.toLowerCase()} starter`, `Found ${int(6, 14)} files`]
  const install: Record<Bot['runtime'], string[]> = {
    node22: ['Installing dependencies with npm ci', `Added ${int(80, 320)} packages in ${(Math.random() * 3 + 1.5).toFixed(1)} s`],
    python313: ['Installing requirements.txt with pip', `Installed ${int(8, 40)} packages`],
    go124: ['Downloading Go modules', `Built ./bot (${(Math.random() * 10 + 6).toFixed(1)} MB)`],
    docker: ['Building the image from Dockerfile', `Step ${int(5, 9)} of ${int(9, 12)}: copying the app`],
  }
  const lines: [LogLevel, string][] = [
    ['info', `Build started for ${version}: ${deploy?.message ?? 'First deploy'}`],
    ['info', fetch[0]!],
    ['debug', fetch[1]!],
    ['info', install[bot.runtime][0]!],
    ['info', install[bot.runtime][1]!],
    ['info', 'Running checks'],
    ['info', 'Checks passed'],
    ['info', `Image ready: ${int(40, 180)} MB`],
    ['info', `Shipping ${version} to ${bot.region}`],
    ['info', `Build finished in ${(BOT_BUILD_MS / 1000).toFixed(1)} s`],
  ]
  return lines.map(([level, text], i) => ({ offset: (i / lines.length) * (BOT_BUILD_MS - 300), level, text }))
}

export function runStartLine(at: number): LogDraft {
  return { at, level: 'info', text: `Run started (scheduled for ${fmtClock(new Date(at).getHours() * 60 + new Date(at).getMinutes())})` }
}

export function runEndLine(at: number, minutes: number): LogDraft {
  return { at, level: 'info', text: `Run finished in ${Math.max(1, Math.round(minutes))} min. Exit code 0` }
}

export function fmtLogTime(at: number) {
  const d = new Date(at)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

/** The text of a .log file. */
export function logFileText(entries: LogEntry[]) {
  return entries.map((e) => `${new Date(e.at).toISOString()} ${e.level.padEnd(5)} ${e.text}`).join('\n') + '\n'
}
