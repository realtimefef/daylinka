/**
 * Date helpers for the support, docs, changelog and status pages.
 * Calendar dates ("2026-10-14") are formatted in UTC so they never shift a day
 * when the app's display time zone is behind GMT.
 */

const longDay = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
const shortDay = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const monthYear = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })

function utcDay(iso: string) {
  return new Date(`${iso.slice(0, 10)}T00:00:00Z`)
}

/** "2026-10-14" -> "October 14, 2026" */
export function formatDay(iso: string) {
  return longDay.format(utcDay(iso))
}

/** "2026-10-14" -> "Oct 14" */
export function formatShortDay(iso: string) {
  return shortDay.format(utcDay(iso))
}

/** "2026-10-14" -> "October 2026" */
export function formatMonth(iso: string) {
  return monthYear.format(utcDay(iso))
}

/** A Date -> "2026-10-14" in UTC */
export function isoDay(d: Date) {
  return d.toISOString().slice(0, 10)
}
