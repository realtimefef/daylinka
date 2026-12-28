import { fmtClock, fmtDate, parseDateKey } from '@/lib/utils'
import type { TeamMember } from '@/store/team'
import { MOOD_LABEL, expectedReporterIds, missingReporterIds, type DailyReport, type Mood, type ReportSettings } from '@/store/reports'
import { joinNames, plural } from './download'

interface DigestInput {
  reports: DailyReport[]
  members: TeamMember[]
  settings: ReportSettings
}

export function longDate(date: string) {
  return fmtDate(parseDateKey(date), { weekday: 'long', month: 'long', day: 'numeric' })
}

export function moodText(avg: number) {
  const rounded = Math.min(5, Math.max(1, Math.round(avg))) as Mood
  return `${MOOD_LABEL[rounded]} (${avg.toFixed(1)} of 5)`
}

/** Short plain-text digest of one day's reports, for posting in a channel. */
export function reportDigest(date: string, { reports, members, settings }: DigestInput) {
  const name = (id: string) => members.find((m) => m.id === id)?.name ?? 'Someone'
  const ids = members.map((m) => m.id)
  const day = reports.filter((r) => r.date === date)
  const expected = expectedReporterIds(ids, settings)
  const missing = missingReporterIds(ids, reports, settings, date)
  const blocked = day.filter((r) => r.blockers.trim())
  const lines = [`Daily reports for ${longDate(date)}: ${day.length} of ${expected.length} sent.`]
  if (missing.length) lines.push(`Not sent yet: ${joinNames(missing.map(name))}.`)
  if (blocked.length) {
    lines.push(`${plural(blocked.length, 'blocker')}:`)
    blocked.forEach((r) => lines.push(`- ${name(r.memberId)}: ${r.blockers.trim()}`))
  } else if (day.length) {
    lines.push('No blockers reported.')
  }
  if (day.length) lines.push(`Average mood: ${moodText(day.reduce((a, r) => a + r.mood, 0) / day.length)}.`)
  return lines.join('\n')
}

/** The selected day's reports as a Markdown document. */
export function reportsMarkdown(date: string, { reports, members, settings }: DigestInput, taskKey: (id: string) => string | undefined) {
  const name = (id: string) => members.find((m) => m.id === id)?.name ?? 'Someone'
  const day = reports.filter((r) => r.date === date).sort((a, b) => name(a.memberId).localeCompare(name(b.memberId)))
  const missing = missingReporterIds(members.map((m) => m.id), reports, settings, date)
  const out = [`# Daily reports, ${longDate(date)}`, '', `${day.length} sent, ${missing.length} not sent.`, '']
  for (const r of day) {
    const sent = new Date(r.submittedAt)
    out.push(`## ${name(r.memberId)}`, '')
    out.push(`Sent at ${fmtClock(sent.getHours() * 60 + sent.getMinutes())}. Mood: ${MOOD_LABEL[r.mood]}. Hours: ${r.hours}.`, '')
    out.push('**Done**', '', r.done.trim() || 'Nothing listed.', '')
    out.push('**Next**', '', r.next.trim() || 'Nothing listed.', '')
    if (r.blockers.trim()) out.push('**Blockers**', '', r.blockers.trim(), '')
    const keys = r.taskIds.map(taskKey).filter(Boolean)
    if (keys.length) out.push(`Linked tasks: ${keys.join(', ')}`, '')
    if (r.comments.length) {
      out.push('**Comments**', '')
      r.comments.forEach((c) => out.push(`- ${name(c.authorId)}: ${c.text}`))
      out.push('')
    }
  }
  if (missing.length) {
    out.push('## Not sent', '')
    missing.forEach((id) => out.push(`- ${name(id)}`))
    out.push('')
  }
  return out.join('\n')
}

/** The selected day's reports as CSV rows (header first). */
export function reportsCsvRows(date: string, { reports, members }: Omit<DigestInput, 'settings'>, taskKey: (id: string) => string | undefined) {
  const name = (id: string) => members.find((m) => m.id === id)?.name ?? 'Someone'
  const rows: (string | number)[][] = [['Date', 'Person', 'Sent at', 'Mood', 'Hours', 'Done', 'Next', 'Blockers', 'Linked tasks', 'Comments']]
  for (const r of reports.filter((x) => x.date === date)) {
    rows.push([r.date, name(r.memberId), r.submittedAt, MOOD_LABEL[r.mood], r.hours, r.done, r.next, r.blockers, r.taskIds.map(taskKey).filter(Boolean).join(' '), r.comments.length])
  }
  return rows
}
