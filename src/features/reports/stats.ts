import { addDays, dateKey } from '@/lib/utils'
import { isPastDue, isReportDay, type DailyReport, type ReportSettings } from '@/store/reports'

/** Report days in the last `days` days, newest first. Today counts once it's due or already reported. */
export function expectedDates(settings: ReportSettings, days: number, reportedToday = false, now = new Date()) {
  const today = dateKey(now)
  const out: string[] = []
  for (let i = 0; i < days; i++) {
    const d = addDays(now, -i)
    if (!isReportDay(settings, d)) continue
    const key = dateKey(d)
    if (key === today && !reportedToday && !isPastDue(settings, key, now)) continue
    out.push(key)
  }
  return out
}

export interface PersonStats {
  memberId: string
  sent: number
  expected: number
  /** 0..1 */
  rate: number
  /** Consecutive expected days with a report, counting back from the latest */
  streak: number
  avgMood: number | null
  lastReport?: DailyReport
}

export function personStats(memberId: string, reports: DailyReport[], settings: ReportSettings, days = 30, now = new Date()): PersonStats {
  const mine = reports.filter((r) => r.memberId === memberId)
  const byDate = new Map(mine.map((r) => [r.date, r]))
  const dates = expectedDates(settings, days, byDate.has(dateKey(now)), now)
  const sent = dates.filter((d) => byDate.has(d)).length
  let streak = 0
  for (const d of dates) {
    if (!byDate.has(d)) break
    streak++
  }
  const inWindow = dates.map((d) => byDate.get(d)).filter((r): r is DailyReport => !!r)
  const avgMood = inWindow.length ? inWindow.reduce((a, r) => a + r.mood, 0) / inWindow.length : null
  const lastReport = mine.slice().sort((a, b) => (a.date < b.date ? 1 : -1))[0]
  return { memberId, sent, expected: dates.length, rate: dates.length ? sent / dates.length : 0, streak, avgMood, lastReport }
}

/** dateKey -> number of reports sent that day. */
export function submissionsByDay(reports: DailyReport[], memberIds?: Set<string>) {
  const out: Record<string, number> = {}
  for (const r of reports) {
    if (memberIds && !memberIds.has(r.memberId)) continue
    out[r.date] = (out[r.date] ?? 0) + 1
  }
  return out
}

/** Minutes of day a report was sent, for "late" checks. */
export function submittedMinutes(report: DailyReport) {
  const d = new Date(report.submittedAt)
  return d.getHours() * 60 + d.getMinutes()
}

export function sentLate(report: DailyReport, settings: ReportSettings) {
  return dateKey(new Date(report.submittedAt)) > report.date || (dateKey(new Date(report.submittedAt)) === report.date && submittedMinutes(report) > settings.dueBy)
}
