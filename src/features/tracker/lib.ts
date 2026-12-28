import { addDays, dateKey, fmtDate, fmtMoney, fmtNumber, parseDateKey, sum } from '@/lib/utils'
import { EXPENSE_CATEGORIES, type Goal, type Txn } from '@/store/tracker'

export type TrackerTab = 'overview' | 'habits' | 'money' | 'health' | 'goals'

export const TRACKER_TABS: TrackerTab[] = ['overview', 'habits', 'money', 'health', 'goals']

export const DAY_MS = 86400000

/** "2026-10" -> first day of that month */
export function monthStart(month: string) {
  const [y, m] = month.split('-').map(Number)
  return new Date(y!, (m ?? 1) - 1, 1)
}

export function shiftMonth(month: string, by: number) {
  const d = monthStart(month)
  return dateKey(new Date(d.getFullYear(), d.getMonth() + by, 1)).slice(0, 7)
}

export function daysInMonth(month: string) {
  const d = monthStart(month)
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
}

export function monthLabel(month: string) {
  return fmtDate(monthStart(month), { month: 'long', year: 'numeric' })
}

export function txnsInMonth(txns: Txn[], month: string) {
  return txns.filter((t) => t.date.startsWith(month))
}

export function totals(txns: Txn[]) {
  const income = sum(txns.filter((t) => t.kind === 'income').map((t) => t.amount))
  const spending = sum(txns.filter((t) => t.kind === 'expense').map((t) => t.amount))
  return { income, spending, net: income - spending }
}

export function spendingByCategory(txns: Txn[]) {
  const out: Record<string, number> = {}
  for (const t of txns) if (t.kind === 'expense') out[t.category] = (out[t.category] ?? 0) + t.amount
  return out
}

/** Expense categories in their fixed order, then any custom ones the data uses. */
export function orderedCategories(used: string[]) {
  const fixed: string[] = [...EXPENSE_CATEGORIES]
  const extra = used.filter((c) => !fixed.includes(c)).sort()
  return [...fixed, ...extra]
}

const SHORT_CATEGORY: Record<string, string> = {
  Housing: 'Home',
  Groceries: 'Groc.',
  Dining: 'Dining',
  Transport: 'Transit',
  Bills: 'Bills',
  Subscriptions: 'Subs',
  Shopping: 'Shop',
  Health: 'Health',
  Entertainment: 'Fun',
  Travel: 'Travel',
  Other: 'Other',
}

export function shortCategory(category: string) {
  return SHORT_CATEGORY[category] ?? (category.length > 7 ? `${category.slice(0, 6)}.` : category)
}

/** Whole days from today until `key`; negative when it has passed. */
export function daysUntil(key: string, today: Date = new Date()) {
  const a = parseDateKey(dateKey(today)).getTime()
  const b = parseDateKey(key).getTime()
  return Math.round((b - a) / DAY_MS)
}

export function countdownText(days: number) {
  if (days === 0) return 'Due today'
  if (days === 1) return 'Due tomorrow'
  if (days > 1) return `${days} days left`
  return `Overdue by ${-days} ${days === -1 ? 'day' : 'days'}`
}

export function goalRatio(g: Goal) {
  return g.target > 0 ? Math.min(1, g.current / g.target) : 0
}

export function isGoalDone(g: Goal) {
  return g.target > 0 && g.current >= g.target
}

/** Formats a goal amount, as money when the unit is a currency code. */
export function fmtGoalValue(value: number, unit: string) {
  if (/^[A-Z]{3}$/.test(unit)) {
    try {
      return fmtMoney(value, unit)
    } catch {
      // Not a currency the browser knows; fall through to a plain number
    }
  }
  return unit === '%' ? `${fmtNumber(value, 1)}%` : `${fmtNumber(value, 1)} ${unit}`.trim()
}

/** dateKeys for the last `n` days, oldest first, ending today. */
export function lastDays(n: number, today: Date = new Date()) {
  return Array.from({ length: n }, (_, i) => dateKey(addDays(today, i - n + 1)))
}

function csvCell(value: string | number) {
  const s = String(value)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const text = rows.map((r) => r.map(csvCell).join(',')).join('\r\n')
  // The byte-order mark lets spreadsheet apps read the file as UTF-8
  const blob = new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Parses a user-typed number; returns null when empty or not a finite number. */
export function parseNumber(value: string) {
  const trimmed = value.trim().replace(',', '.')
  if (!trimmed) return null
  const n = Number(trimmed)
  return Number.isFinite(n) ? n : null
}
