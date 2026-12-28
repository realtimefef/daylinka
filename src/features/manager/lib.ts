import { SERIES } from '@/components/charts/Charts'
import { dateKey, parseDateKey } from '@/lib/utils'

const DAY_MS = 86400000

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const
export const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const

export function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

/** Whole calendar days from today to `target` (negative when it is in the past). */
export function daysFromToday(target: Date | string, now: Date = new Date()) {
  const t = typeof target === 'string' ? (target.length === 10 ? parseDateKey(target) : new Date(target)) : target
  return Math.round((startOfDay(t).getTime() - startOfDay(now).getTime()) / DAY_MS)
}

export function plural(n: number, word: string, many = `${word}s`) {
  return `${n} ${Math.abs(n) === 1 ? word : many}`
}

/** "today", "tomorrow", "in 3 days", "yesterday", "3 days ago" */
export function inDays(days: number) {
  if (days === 0) return 'today'
  if (days === 1) return 'tomorrow'
  if (days === -1) return 'yesterday'
  return days > 0 ? `in ${plural(days, 'day')}` : `${plural(-days, 'day')} ago`
}

export type DueTone = 'overdue' | 'today' | 'soon' | 'later'

export function dueInfo(days: number, soonWithin = 3): { tone: DueTone; text: string } {
  if (days < 0) return { tone: 'overdue', text: `Overdue by ${plural(-days, 'day')}` }
  if (days === 0) return { tone: 'today', text: 'Due today' }
  if (days === 1) return { tone: 'soon', text: 'Due tomorrow' }
  return { tone: days <= soonWithin ? 'soon' : 'later', text: `Due in ${plural(days, 'day')}` }
}

/** Countdown for an ISO deadline with a time of day. */
export function deadlineInfo(iso: string, now: Date = new Date()): { tone: DueTone; text: string } {
  const due = new Date(iso)
  const days = daysFromToday(due, now)
  if (due.getTime() < now.getTime()) {
    if (days === 0) return { tone: 'overdue', text: `Overdue since ${fmtTime(iso)}` }
    return { tone: 'overdue', text: `Overdue by ${plural(-days, 'day')}` }
  }
  if (days === 0) return { tone: 'today', text: `Due today at ${fmtTime(iso)}` }
  return dueInfo(days)
}

export function fmtTime(iso: string) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(iso))
}

/** Clock label for minutes from midnight, in the user's locale. */
export function fmtMinutesOfDay(mins: number) {
  const d = new Date(2000, 0, 1, Math.floor(mins / 60), mins % 60)
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(d)
}

export function fmtDayKey(key: string, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }) {
  return new Intl.DateTimeFormat(undefined, opts).format(parseDateKey(key))
}

/** Splits an ISO timestamp into local date and time input values. */
export function isoToInputs(iso: string) {
  const d = new Date(iso)
  return { date: dateKey(d), time: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
}

export function inputsToIso(date: string, time: string) {
  const d = parseDateKey(date)
  const [hh, mm] = (time || '23:59').split(':').map(Number)
  d.setHours(hh || 0, mm || 0, 0, 0)
  return d.toISOString()
}

export function seriesColor(index: number) {
  const n = SERIES.length
  return SERIES[((index % n) + n) % n]!
}

/** Hex color with an alpha channel, for tinted backgrounds. */
export function tint(hex: string, alpha: number) {
  return hex + Math.round(alpha * 255).toString(16).padStart(2, '0')
}

export const SERIES_NAMES = ['Blue', 'Orange', 'Green', 'Amber', 'Pink', 'Forest', 'Violet', 'Red'] as const

/* Grades ------------------------------------------------------------ */

const SCALE: Array<[number, string, number]> = [
  [93, 'A', 4.0],
  [90, 'A-', 3.7],
  [87, 'B+', 3.3],
  [83, 'B', 3.0],
  [80, 'B-', 2.7],
  [77, 'C+', 2.3],
  [73, 'C', 2.0],
  [70, 'C-', 1.7],
  [67, 'D+', 1.3],
  [63, 'D', 1.0],
  [60, 'D-', 0.7],
]

export function letterGrade(pct: number) {
  const hit = SCALE.find(([min]) => pct >= min)
  return hit ? { letter: hit[1], points: hit[2] } : { letter: 'F', points: 0 }
}

/** GPA on a 4.0 scale, weighted by credits. Null when no course has a grade. */
export function gpaOf(courses: Array<{ credits: number; grade?: number }>) {
  const graded = courses.filter((c) => c.grade !== undefined && c.credits > 0)
  const credits = graded.reduce((acc, c) => acc + c.credits, 0)
  if (!credits) return null
  return graded.reduce((acc, c) => acc + letterGrade(c.grade!).points * c.credits, 0) / credits
}

/* Dates ------------------------------------------------------------- */

/** Next occurrence of a month/day (month 1-12), today included. Feb 29 falls back to Feb 28. */
export function nextOccurrence(month: number, day: number, now: Date = new Date()) {
  const today = startOfDay(now)
  const make = (year: number) => {
    const last = new Date(year, month, 0).getDate()
    return new Date(year, month - 1, Math.min(day, last))
  }
  const thisYear = make(today.getFullYear())
  return thisYear < today ? make(today.getFullYear() + 1) : thisYear
}

export function daysInMonth(month: number) {
  return new Date(2024, month, 0).getDate()
}

export function isValidEmail(value: string) {
  return /^\S+@\S+\.\S+$/.test(value.trim())
}
