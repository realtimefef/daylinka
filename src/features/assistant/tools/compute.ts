import { useCompute, type Bot } from '@/store/compute'
import { fmtClock, relativeTime } from '@/lib/utils'
import { matchName } from '../parse'
import { BOT_STATUS_LABEL, botIssues } from '../workspace'
import { fail, schema, str, type ActionDef } from './types'

function scheduleText(b: Bot) {
  if (b.schedule.kind === 'always') return 'always on'
  const times = b.schedule.times.slice(0, 3).map(fmtClock).join(', ')
  return `runs at ${times}${b.schedule.times.length > 3 ? ` and ${b.schedule.times.length - 3} more times` : ''}`
}

function botLine(b: Bot) {
  const parts = [`${b.name}: ${BOT_STATUS_LABEL[b.status]}`, scheduleText(b)]
  if (b.status === 'running' && b.startedAt) parts.push(`started ${relativeTime(b.startedAt)}`)
  if (b.restarts) parts.push(`${b.restarts} automatic restart${b.restarts === 1 ? '' : 's'} since the last deploy`)
  if (b.lastCrashAt) parts.push(`last crash ${relativeTime(b.lastCrashAt)}${b.lastCrashReason ? ` (${b.lastCrashReason})` : ''}`)
  return parts.join(', ')
}

function findBot(name: string) {
  return matchName(name, useCompute.getState().bots)
}

const botStatus: ActionDef = {
  name: 'bot_status',
  description: 'Status of the bot runner: which bots are running, stopped or failed and which need attention. Optionally one bot by name. Read-only.',
  input_schema: schema({ bot: { type: 'string', description: 'Bot name, to get the details of one bot.' } }),
  run: (input, { now }) => {
    const bots = useCompute.getState().bots
    const name = str(input, 'bot')
    if (name) {
      const { match, candidates } = findBot(name)
      if (!match) return fail(candidates.length > 1 ? `More than one bot matches "${name}": ${candidates.map((c) => c.name).join(', ')}.` : `No bot named "${name}".`)
      return { ok: true, result: botLine(match) + '.' }
    }
    if (!bots.length) return { ok: true, result: 'No bots are deployed yet.' }
    const issues = botIssues(now)
    const running = bots.filter((b) => b.status === 'running').length
    const stopped = bots.filter((b) => b.status === 'stopped').length
    const lines = [`${bots.length} bots: ${running} running, ${stopped} stopped${bots.some((b) => b.status === 'starting') ? ', some starting' : ''}.`]
    if (issues.length) {
      lines.push(`${issues.length === 1 ? '1 needs' : `${issues.length} need`} attention:`)
      issues.forEach((i) => lines.push(`- ${i.bot.name} ${i.reason}`))
    } else lines.push('None need attention right now.')
    return { ok: true, result: lines.join('\n') }
  },
}

const restartBot: ActionDef = {
  name: 'restart_bot',
  description: 'Restart a bot by name. The person confirms in the app before it restarts.',
  input_schema: schema({ bot: { type: 'string', description: 'Bot name as listed in the snapshot.' } }, ['bot']),
  confirm: (input) => {
    const name = str(input, 'bot')
    if (!name) return { error: 'Say which bot to restart.' }
    const { match, candidates } = findBot(name)
    if (!match) return { error: candidates.length > 1 ? `More than one bot matches "${name}": ${candidates.map((c) => c.name).join(', ')}. Which one?` : `No bot named "${name}".` }
    return {
      title: `Restart ${match.name}?`,
      detail:
        match.status === 'running'
          ? 'It is running now and stops for a few seconds while it restarts.'
          : match.status === 'failed'
            ? `It failed${match.lastCrashReason ? ` (${match.lastCrashReason})` : ''} and isn’t running. Restarting starts the live version again.`
            : match.status === 'starting'
              ? 'It is already starting. Restarting begins the start again.'
              : 'It is stopped. Restarting starts the live version again.',
      confirmLabel: 'Restart bot',
      input: { bot: match.id },
    }
  },
  run: (input) => {
    const compute = useCompute.getState()
    const bot = compute.bots.find((b) => b.id === str(input, 'bot'))
    if (!bot) return fail('That bot no longer exists.')
    compute.restartBot(bot.id)
    return { ok: true, result: `Restarting ${bot.name}. It takes a few seconds to come back.`, chip: { label: `Restarted ${bot.name}`, link: '/app/bots' } }
  },
}

export const COMPUTE_ACTIONS = [botStatus, restartBot]
