import { addDays, dateKey } from '@/lib/utils'

export type CalendarView = 'month' | 'week' | 'day'

export function startOfDay(d: Date) {
  const next = new Date(d)
  next.setHours(0, 0, 0, 0)
  return next
}

/** Monday of the week containing `d`. */
export function startOfWeek(d: Date) {
  const day = (d.getDay() + 6) % 7
  return startOfDay(addDays(d, -day))
}

export function addMonths(d: Date, months: number) {
  const next = new Date(d.getFullYear(), d.getMonth() + months, 1)
  const last = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()
  next.setDate(Math.min(d.getDate(), last))
  return next
}

export interface Range {
  start: Date
  /** Exclusive */
  end: Date
}

/** Visible range for a view: six full weeks for month, Monday to Sunday for week. */
export function rangeFor(view: CalendarView, anchor: Date): Range {
  if (view === 'day') {
    const start = startOfDay(anchor)
    return { start, end: addDays(start, 1) }
  }
  if (view === 'week') {
    const start = startOfWeek(anchor)
    return { start, end: addDays(start, 7) }
  }
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1)
  const start = startOfWeek(first)
  return { start, end: addDays(start, 42) }
}

export function daysIn(range: Range) {
  const out: Date[] = []
  for (let d = new Date(range.start); d < range.end; d = addDays(d, 1)) out.push(d)
  return out
}

export function step(view: CalendarView, anchor: Date, dir: 1 | -1) {
  if (view === 'month') return addMonths(anchor, dir)
  return addDays(anchor, view === 'week' ? 7 * dir : dir)
}

export function sameDay(a: Date, b: Date) {
  return dateKey(a) === dateKey(b)
}

export function minutesOf(d: Date) {
  return d.getHours() * 60 + d.getMinutes()
}

/** Title for the toolbar: "October 2026", "Oct 26 – Nov 1, 2026", "Monday, October 26". */
export function rangeTitle(view: CalendarView, anchor: Date) {
  if (view === 'month') return new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(anchor)
  if (view === 'day') return new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(anchor)
  const { start, end } = rangeFor('week', anchor)
  const last = addDays(end, -1)
  const fmt = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  return fmt.formatRange ? fmt.formatRange(start, last) : `${fmt.format(start)} – ${fmt.format(last)}`
}

export const WEEKDAY_SHORT = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(new Date(2026, 0, 5 + i)))
