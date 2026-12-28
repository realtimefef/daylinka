import { useAuth } from '@/store/auth'
import { useCompute } from '@/store/compute'
import { useTeam } from '@/store/team'
import { dateKey, fmtClock } from '@/lib/utils'
import { agendaFor, agendaLine, botIssues, dueItems, focusMinutesOn, habitsToday, meMember, monthSpend, persona, reportStatus } from './workspace'

/**
 * Compact snapshot of the workspace sent to the model with every question.
 * Lists are truncated so the whole thing stays a few kilobytes.
 */

const LIMIT = { agenda: 12, due: 12, bots: 8, pcs: 6, team: 14, habits: 8 }

function localIso(d: Date) {
  return `${dateKey(d)}T${fmtClock(d.getHours() * 60 + d.getMinutes())}`
}

function truncate<T>(items: T[], max: number) {
  return items.length > max ? { items: items.slice(0, max), more: items.length - max } : { items }
}

export function buildContext(now: Date = new Date()) {
  const user = useAuth.getState().user
  const me = meMember()
  const mode = persona()
  const due = dueItems(now, 7)
  const reports = reportStatus(now)
  const money = monthSpend(now)
  const { bots, pcs } = useCompute.getState()
  const members = useTeam.getState().members.filter((m) => m.id !== me.id)
  const issues = botIssues(now)

  return {
    now: `${localIso(now)} (${new Intl.DateTimeFormat('en', { weekday: 'long' }).format(now)})`,
    timezone: user?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
    user: { name: user?.name ?? me.name, mode, org: user?.org, title: me.title },
    today: truncate(agendaFor(now).map(agendaLine), LIMIT.agenda),
    due: truncate(
      due.map((d) => ({ kind: d.kind, title: d.title, due: d.due, ...(d.overdue ? { overdue: true } : {}) })),
      LIMIT.due,
    ),
    bots: truncate(
      bots.map((b) => ({
        name: b.name,
        status: b.status,
        schedule: b.schedule.kind === 'always' ? 'always on' : `cron ${b.schedule.expression}`,
        ...(issues.some((i) => i.bot.id === b.id) ? { attention: issues.find((i) => i.bot.id === b.id)!.reason } : {}),
      })),
      LIMIT.bots,
    ),
    pcs: truncate(
      pcs.map((p) => ({ name: p.name, status: p.status, plan: p.size.plan })),
      LIMIT.pcs,
    ),
    team: truncate(
      members.map((m) => ({ name: m.name, presence: m.presence, ...(m.statusText ? { status: m.statusText } : {}), title: m.title })),
      LIMIT.team,
    ),
    reports: {
      expectedToday: reports.expectedToday,
      mineSubmitted: !!reports.mine,
      submitted: `${reports.submittedCount} of ${reports.expectedCount}`,
    },
    habits: truncate(
      habitsToday(now).map(({ habit, done }) => ({ name: habit.name, doneToday: done })),
      LIMIT.habits,
    ),
    money: { month: dateKey(now).slice(0, 7), spent: money.spent, budget: money.budget, currency: money.currency },
    focusMinutesToday: focusMinutesOn(now),
  }
}

export function contextString(now: Date = new Date()) {
  return JSON.stringify(buildContext(now))
}
