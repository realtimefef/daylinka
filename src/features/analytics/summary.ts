import { addDays, dateKey, fmtClock, fmtDate, fmtMinutes, parseDateKey } from '@/lib/utils'
import { expectedReporterIds, isPastDue, missingReporterIds } from '@/store/reports'
import type { TeamMember } from '@/store/team'
import { firstName, joinNames, plural } from '@/features/reports/download'
import { longDate, moodText } from '@/features/reports/digest'
import { completedByPerson, dailyRows, meetingSourceFor, openBlockers, totals, type Scope } from './metrics'
import type { Source } from './source'

const dayOf = (iso: string) => dateKey(new Date(iso))

function clip(text: string, max = 80) {
  const t = text.trim().replace(/\s+/g, ' ')
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t
}

/** A short, readable report of one day, for the team or for the signed-in person. */
export function dailySummary(src: Source, date: string, scope: Scope, me: TeamMember, now = new Date()) {
  const name = (id: string) => src.members.find((m) => m.id === id)?.name ?? 'Someone'
  const row = dailyRows(src, [date], scope, me, now)[0]!
  const isToday = date === dateKey(now)
  const finished = src.tasks.filter((t) => t.completedAt && dayOf(t.completedAt) === date && (scope === 'team' || t.assigneeId === me.id))
  const reports = src.reports.filter((r) => r.date === date && (scope === 'team' || r.memberId === me.id))
  const blocked = reports.filter((r) => r.blockers.trim())
  const meetingWord = { meet: 'in Meet sessions', planner: 'in meetings on the planner', both: 'in meetings' }[meetingSourceFor(src, [date], scope, me)]
  const parts: string[] = []

  if (scope === 'team') {
    const ids = src.members.map((m) => m.id)
    const expected = expectedReporterIds(ids, src.settings)
    const missing = missingReporterIds(ids, src.reports, src.settings, date)
    if (missing.length || reports.length) {
      const late = isPastDue(src.settings, date, now)
      parts.push(
        `${reports.length} of ${expected.length} people sent their daily report` +
          (missing.length ? `; ${joinNames(missing.slice(0, 4).map(name))}${missing.length > 4 ? ` and ${missing.length - 4} more` : ''} ${late ? "didn't" : "haven't yet"}.` : '.'),
      )
    }
    if (finished.length) {
      const top = completedByPerson(src, [date])[0]
      parts.push(
        `The team finished ${plural(finished.length, 'task')}, including ${finished[0]!.key} ${clip(finished[0]!.title, 50)}${row.opened ? `, and opened ${row.opened}` : ''}.` +
          (top && top.count > 1 ? ` ${firstName(name(top.memberId))} closed the most (${top.count}).` : ''),
      )
    } else {
      parts.push(`No team tasks were finished${isToday ? ' yet' : ''}${row.opened ? `, and ${plural(row.opened, 'new one was', 'new ones were')} opened` : ', and none were opened'}.`)
    }
  } else {
    const mine = reports[0]
    if (mine) {
      const at = new Date(mine.submittedAt)
      parts.push(`You sent your report at ${fmtClock(at.getHours() * 60 + at.getMinutes())}.`)
    } else if (expectedReporterIds([me.id], src.settings).length) {
      parts.push(isToday ? "You haven't sent your report yet." : "You didn't send a report.")
    }
    parts.push(
      finished.length
        ? `You finished ${plural(finished.length, 'task')}: ${joinNames(finished.slice(0, 3).map((t) => `${t.key} ${clip(t.title, 40)}`))}${finished.length > 3 ? ' and more' : ''}.`
        : `You didn't finish a team task${isToday ? ' yet' : ''}.`,
    )
  }

  if (blocked.length) {
    parts.push(
      `${plural(blocked.length, 'blocker was', 'blockers were')} raised: ` +
        blocked
          .slice(0, 3)
          .map((r) => (scope === 'team' ? `${firstName(name(r.memberId))} (${clip(r.blockers, 60)})` : clip(r.blockers, 80)))
          .join('; ') +
        (blocked.length > 3 ? `; and ${blocked.length - 3} more` : '') +
        '.',
    )
  } else if (reports.length) {
    parts.push('Nobody reported a blocker.')
  }

  if (reports.length) parts.push(`Average mood was ${moodText(reports.reduce((a, r) => a + r.mood, 0) / reports.length)}.`)

  const time: string[] = []
  if (row.meetingMinutes) time.push(`${fmtMinutes(row.meetingMinutes)} ${meetingWord}`)
  if (row.focusMinutes) time.push(`${fmtMinutes(row.focusMinutes)} of focus time on your timer`)
  if (time.length) parts.push(`Time: ${joinNames(time)}.`)

  if (isToday) {
    const active = src.bots.filter((b) => b.status !== 'stopped')
    const failed = active.filter((b) => b.status === 'failed')
    if (active.length) {
      parts.push(
        failed.length
          ? `${active.length - failed.length} of ${active.length} active bots are running; ${joinNames(failed.map((b) => b.name))} ${failed.length === 1 ? 'has' : 'have'} failed.`
          : `All ${active.length} active bots are running.`,
      )
    }
  }

  const title = scope === 'team' ? `Team summary for ${longDate(date)}` : `Your summary for ${longDate(date)}`
  return { title, text: parts.join(' ') }
}

/** Seven days ending on `end`, for the weekly digest automation. */
export function weeklyDigest(src: Source, me: TeamMember, end = new Date()) {
  const dates = Array.from({ length: 7 }, (_, i) => dateKey(addDays(end, i - 6)))
  const t = totals(dailyRows(src, dates, 'team', me, end))
  const top = completedByPerson(src, dates).slice(0, 3)
  const name = (id: string) => src.members.find((m) => m.id === id)?.name ?? 'Someone'
  const stale = openBlockers(src, 'team', me, end).filter((b) => b.ageDays > 2)
  const range = `${fmtDate(parseDateKey(dates[0]!))} to ${fmtDate(parseDateKey(dates[6]!))}`
  const lines = [`Weekly digest, ${range}.`]
  lines.push(`The team finished ${plural(t.completed, 'task')} and opened ${t.opened}.`)
  if (top.length) lines.push(`Most tasks closed: ${joinNames(top.map((p) => `${name(p.memberId)} (${p.count})`))}.`)
  if (t.reportRate !== null) lines.push(`${Math.round(t.reportRate * 100)}% of expected daily reports were sent.`)
  if (t.avgMood !== null) lines.push(`Average mood was ${moodText(t.avgMood)}.`)
  lines.push(stale.length ? `${plural(stale.length, 'blocker has', 'blockers have')} been open for more than 2 days.` : 'No blocker has been open for more than 2 days.')
  return lines.join(' ')
}
