import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { addDays, dateKey, uid } from '@/lib/utils'
import { syncedJSONStorage, syncStore } from '@/lib/sync'

export type Mood = 1 | 2 | 3 | 4 | 5

export interface DailyReport {
  id: string
  memberId: string
  /** dateKey the report is about */
  date: string
  /** What got done */
  done: string
  /** What's planned next */
  next: string
  /** Anything in the way; empty when nothing is blocking */
  blockers: string
  mood: Mood
  hours: number
  /** Team task ids mentioned in the report */
  taskIds: string[]
  submittedAt: string
  comments: { id: string; authorId: string; text: string; at: string }[]
}

export interface ReportSettings {
  /** Minutes of day after which a missing report counts as late, e.g. 630 = 10:30 */
  dueBy: number
  /** Weekdays reports are expected (0 = Sunday) */
  days: number[]
  /** Member ids excluded from reporting (e.g. guests) */
  excluded: string[]
}

interface ReportsState {
  reports: DailyReport[]
  settings: ReportSettings
  submit: (input: Omit<DailyReport, 'id' | 'submittedAt' | 'comments'>) => DailyReport
  update: (id: string, patch: Partial<Omit<DailyReport, 'id' | 'memberId'>>) => void
  remove: (id: string) => void
  comment: (id: string, authorId: string, text: string) => void
  updateSettings: (patch: Partial<ReportSettings>) => void
}

const DONE = [
  'Finished the saved cards form and wrote tests for the error states.',
  'Paired with Ryan on the warehouse backfill; fixed two schema mismatches.',
  'Ran three usability sessions and shared the notes in #design.',
  'Closed 14 support tickets and updated the billing macro.',
  'Reviewed five pull requests and merged the rate-limit change.',
  'Shipped the retention dashboard and walked sales through it.',
  'Wrote the regression checklist for release 4.2.',
  'Sent the renewal proposal and booked the follow-up call.',
]
const NEXT = [
  'Polish loading states and get the PR reviewed.',
  'Finish the backfill and verify row counts against production.',
  'Synthesize findings into three recommendations.',
  'Draft release notes and update the help center.',
  'Interview loop for the backend role, then write feedback.',
  'Start the cohort model refactor.',
  'Run the full regression suite on staging.',
  'Prepare the pricing review deck.',
]
const BLOCKERS = [
  'Waiting on design sign-off for the error copy.',
  'Staging database is slow; backfill keeps timing out.',
  'Need access to the billing sandbox.',
  '',
  '',
  '',
  '',
  '',
]

/** Deterministic history: weekday reports for most of the team over the last 30 days. */
function seedReports(): DailyReport[] {
  const out: DailyReport[] = []
  const members = ['m1', 'm2', 'm3', 'm4', 'm6', 'm7', 'm8', 'm9', 'm10']
  let seed = 11
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let d = 30; d >= 0; d--) {
    const day = addDays(new Date(), -d)
    const wd = day.getDay()
    if (wd === 0 || wd === 6) continue
    members.forEach((memberId, i) => {
      // Today: only some people have reported so far
      if (d === 0 && i % 3 === 2) return
      if (rand() < 0.12) return
      const k = Math.floor(rand() * DONE.length)
      const submitted = new Date(day)
      submitted.setHours(9, Math.floor(rand() * 95), 0, 0)
      out.push({
        id: `r-${dateKey(day)}-${memberId}`,
        memberId,
        date: dateKey(day),
        done: DONE[(k + i) % DONE.length]!,
        next: NEXT[(k + i + 1) % NEXT.length]!,
        blockers: BLOCKERS[Math.floor(rand() * BLOCKERS.length)]!,
        mood: (3 + Math.round(rand() * 2 - (rand() < 0.15 ? 2 : 0))) as Mood,
        hours: Math.round((5.5 + rand() * 3.5) * 2) / 2,
        taskIds: [],
        submittedAt: submitted.toISOString(),
        comments: [],
      })
    })
  }
  return out
}

export const useReports = create<ReportsState>()(
  persist(
    (set, get) => ({
      reports: seedReports(),
      settings: { dueBy: 630, days: [1, 2, 3, 4, 5], excluded: ['m5'] },
      submit: (input) => {
        const existing = get().reports.find((r) => r.memberId === input.memberId && r.date === input.date)
        if (existing) {
          get().update(existing.id, input)
          return { ...existing, ...input }
        }
        const report: DailyReport = { ...input, id: uid('r-'), submittedAt: new Date().toISOString(), comments: [] }
        set({ reports: [report, ...get().reports] })
        return report
      },
      update: (id, patch) => set({ reports: get().reports.map((r) => (r.id === id ? { ...r, ...patch } : r)) }),
      remove: (id) => set({ reports: get().reports.filter((r) => r.id !== id) }),
      comment: (id, authorId, text) =>
        set({
          reports: get().reports.map((r) => (r.id === id ? { ...r, comments: [...r.comments, { id: uid('rc'), authorId, text, at: new Date().toISOString() }] } : r)),
        }),
      updateSettings: (patch) => set({ settings: { ...get().settings, ...patch } }),
    }),
    { name: 'kairo:reports', storage: syncedJSONStorage },
  ),
)
syncStore(useReports)

export const MOOD_LABEL: Record<Mood, string> = {
  1: 'Rough',
  2: 'Low',
  3: 'Okay',
  4: 'Good',
  5: 'Great',
}

/* ------------------------------------------------------------------ */
/* Helpers shared by reports, analytics and automations (additive)      */
/* ------------------------------------------------------------------ */

/** Whether reports are expected on this day of the week. */
export function isReportDay(settings: ReportSettings, date: Date) {
  return settings.days.includes(date.getDay())
}

/** Member ids expected to report, given the workspace's exclusions. */
export function expectedReporterIds(memberIds: string[], settings: ReportSettings) {
  return memberIds.filter((id) => !settings.excluded.includes(id))
}

/** Expected people who have no report for `date` (a dateKey). Empty on days reports aren't expected. */
export function missingReporterIds(memberIds: string[], reports: DailyReport[], settings: ReportSettings, date: string) {
  const [y, m, d] = date.split('-').map(Number)
  if (!isReportDay(settings, new Date(y!, (m ?? 1) - 1, d))) return []
  const sent = new Set(reports.filter((r) => r.date === date).map((r) => r.memberId))
  return expectedReporterIds(memberIds, settings).filter((id) => !sent.has(id))
}

/** True once the due time has passed for `date`: any earlier day, or today after `settings.dueBy`. */
export function isPastDue(settings: ReportSettings, date: string, now: Date = new Date()) {
  const today = dateKey(now)
  if (date < today) return true
  if (date > today) return false
  return now.getHours() * 60 + now.getMinutes() >= settings.dueBy
}
