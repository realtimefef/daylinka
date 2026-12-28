import { fmtMinutes } from '@/lib/utils'
import type { TeamMember } from '@/store/team'
import { joinNames, plural } from '@/features/reports/download'
import { moodText } from '@/features/reports/digest'
import {
  PERIOD,
  RANGE_DAYS,
  completedByPerson,
  dailyRows,
  openBlockers,
  overdueTasks,
  totals,
  windowDates,
  workloads,
  type RangeKey,
  type Scope,
} from './metrics'
import type { Source } from './source'

export interface Insight {
  id: string
  tone: 'warn' | 'good' | 'neutral'
  text: string
  to: string
  action: string
}

const pct = (n: number) => `${Math.round(n * 100)}%`

function change(current: number, previous: number) {
  if (current === previous) return 'the same as'
  if (previous === 0) return 'up from'
  const diff = (current - previous) / previous
  if (Math.abs(diff) < 0.05) return 'about the same as'
  return diff > 0 ? 'up from' : 'down from'
}

/** Plain-language observations computed by rules. Warnings first, at most six. */
export function buildInsights(src: Source, range: RangeKey, scope: Scope, me: TeamMember, now = new Date()): Insight[] {
  const days = RANGE_DAYS[range]
  const period = PERIOD[range]
  const current = windowDates(days, 0, now)
  const previous = windowDates(days, 1, now)
  const cur = totals(dailyRows(src, current, scope, me, now))
  const prev = totals(dailyRows(src, previous, scope, me, now))
  const out: Insight[] = []

  // Meetings share of my tracked time (planner time plus meetings)
  const mine = (dates: string[]) => {
    const t = totals(dailyRows(src, dates, 'me', me, now))
    const work = src.blocks.filter((b) => dates.includes(b.date) && (b.category === 'focus' || b.category === 'study')).reduce((a, b) => a + (b.end - b.start), 0)
    const total = work + t.meetingMinutes
    return total ? t.meetingMinutes / total : null
  }
  const shareNow = mine(current)
  const shareBefore = mine(previous)
  if (shareNow !== null) {
    const up = shareBefore !== null && shareNow > shareBefore + 0.03
    out.push({
      id: 'meetings',
      tone: up && shareNow > 0.3 ? 'warn' : 'neutral',
      text:
        shareBefore !== null
          ? `Meetings took ${pct(shareNow)} of your tracked time ${period.current}, ${change(shareNow, shareBefore)} ${pct(shareBefore)} ${period.previous}.`
          : `Meetings took ${pct(shareNow)} of your tracked time ${period.current}.`,
      to: '/app/daily',
      action: 'Plan focus blocks',
    })
  }

  const blockers = openBlockers(src, scope, me, now)
  const stale = blockers.filter((b) => b.ageDays > 2)
  if (stale.length) {
    out.push({
      id: 'blockers',
      tone: 'warn',
      text: `${plural(stale.length, 'blocker has', 'blockers have')} been open for more than 2 days.`,
      to: '/app/reports',
      action: 'See blockers',
    })
  } else if (blockers.length) {
    out.push({ id: 'blockers', tone: 'neutral', text: `${plural(blockers.length, 'blocker is', 'blockers are')} open, all raised in the last 2 days.`, to: '/app/reports', action: 'See blockers' })
  }

  const overdue = overdueTasks(src, scope, me, now)
  if (overdue.length) {
    out.push({
      id: 'overdue',
      tone: 'warn',
      text: `${plural(overdue.length, scope === 'me' ? 'of your tasks is' : 'team task is', scope === 'me' ? 'of your tasks are' : 'team tasks are')} past ${overdue.length === 1 ? 'its' : 'their'} due date.`,
      to: '/app/tasks',
      action: 'Open team tasks',
    })
  }

  const failing = src.bots.filter((b) => b.status === 'failed')
  if (failing.length) {
    out.push({
      id: 'bots',
      tone: 'warn',
      text: `${joinNames(failing.map((b) => b.name))} ${failing.length === 1 ? 'has' : 'have'} failed and ${failing.length === 1 ? "isn't" : "aren't"} running.`,
      to: '/app/bots',
      action: 'Open the bot runner',
    })
  }

  if (scope === 'team') {
    const top = completedByPerson(src, current)[0]
    const person = top && src.members.find((m) => m.id === top.memberId)
    if (top && person) {
      out.push({
        id: 'top',
        tone: 'good',
        text: `${person.id === me.id ? 'You' : person.name} completed the most tasks ${period.current} (${top.count}).`,
        to: '/app/tasks',
        action: 'See completed work',
      })
    }
    const over = workloads(src, src.members).filter((w) => w.load > 1)
    if (over.length) {
      out.push({
        id: 'load',
        tone: 'warn',
        text: `${plural(over.length, 'person has', 'people have')} more open work than their weekly capacity: ${joinNames(over.map((w) => w.member.name))}.`,
        to: '/app/team',
        action: 'Rebalance work',
      })
    }
  } else {
    out.push({
      id: 'done',
      tone: cur.completed >= prev.completed && cur.completed > 0 ? 'good' : 'neutral',
      text:
        cur.completed || prev.completed
          ? `You completed ${plural(cur.completed, 'team task')} ${period.current}, ${change(cur.completed, prev.completed)} ${prev.completed} ${period.previous}.`
          : `You didn't complete a team task ${period.current} or ${period.previous}. Assigned tasks show up here once they're done.`,
      to: '/app/tasks',
      action: 'Open your tasks',
    })
    const w = workloads(src, [me])[0]
    if (w && w.hours > 0) {
      out.push({
        id: 'load',
        tone: w.load > 1 ? 'warn' : 'neutral',
        text: `Your open tasks add up to about ${Math.round(w.hours)}h, ${pct(w.load)} of your weekly capacity.`,
        to: '/app/tasks',
        action: 'Review your tasks',
      })
    }
  }

  if (cur.reportRate !== null) {
    // An earlier window with no reports at all predates reporting, so it isn't a fair comparison
    const before = prev.reportsSent > 0 ? prev.reportRate : null
    const down = before !== null && cur.reportRate < before - 0.05
    out.push({
      id: 'reports',
      tone: down ? 'warn' : cur.reportRate >= 0.9 ? 'good' : 'neutral',
      text:
        before !== null
          ? `Report submission rate was ${pct(cur.reportRate)} ${period.current}, ${change(cur.reportRate, before)} ${pct(before)} ${period.previous}.`
          : `Report submission rate was ${pct(cur.reportRate)} ${period.current}.`,
      to: '/app/reports',
      action: 'Open daily reports',
    })
  }

  if (cur.avgMood !== null && prev.avgMood !== null && cur.avgMood < prev.avgMood - 0.3) {
    out.push({
      id: 'mood',
      tone: 'warn',
      text: `Average mood dropped to ${moodText(cur.avgMood)} ${period.current}, from ${moodText(prev.avgMood)}.`,
      to: '/app/reports',
      action: 'Read the reports',
    })
  }

  const focusPerDay = cur.focusMinutes / days
  const focusBefore = prev.focusMinutes / days
  if (cur.focusMinutes > 0) {
    const amount = days === 1 ? `You logged ${fmtMinutes(cur.focusMinutes)} of focus time ${period.current}` : `Your focus time averaged ${fmtMinutes(focusPerDay)} a day ${period.current}`
    out.push({
      id: 'focus',
      tone: prev.focusMinutes > 0 && focusPerDay > focusBefore * 1.05 ? 'good' : 'neutral',
      text: prev.focusMinutes > 0 ? `${amount}, ${change(focusPerDay, focusBefore)} ${fmtMinutes(days === 1 ? prev.focusMinutes : focusBefore)} ${period.previous}.` : `${amount}.`,
      to: '/app/daily?focus=1',
      action: 'Start a focus timer',
    })
  }

  const rank = { warn: 0, good: 1, neutral: 2 }
  return out
    .map((x, i) => ({ x, i }))
    .sort((a, b) => rank[a.x.tone] - rank[b.x.tone] || a.i - b.i)
    .slice(0, 6)
    .map(({ x }) => x)
}
