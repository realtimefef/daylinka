import { addDays, fmtClock } from '@/lib/utils'

/**
 * Five-field cron: minute, hour, day of the month, month, day of the week.
 * Several expressions can be joined with ";" (used for daily times with different minutes).
 */

export interface Cron {
  minutes: number[]
  hours: number[]
  days: number[]
  months: number[]
  weekdays: number[]
  /** The raw text of each field, for describing steps like "*\/4" */
  raw: string[]
  daysAny: boolean
  weekdaysAny: boolean
  monthsAny: boolean
}

export type CronParse = { ok: true; crons: Cron[] } | { ok: false; error: string }

interface FieldSpec {
  name: string
  min: number
  max: number
  names?: string[]
}

const FIELDS: FieldSpec[] = [
  { name: 'minute', min: 0, max: 59 },
  { name: 'hour', min: 0, max: 23 },
  { name: 'day of the month', min: 1, max: 31 },
  { name: 'month', min: 1, max: 12, names: ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'] },
  { name: 'day of the week', min: 0, max: 7, names: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] },
]

const range = (lo: number, hi: number, step = 1) => {
  const out: number[] = []
  for (let v = lo; v <= hi; v += step) out.push(v)
  return out
}

function parseField(text: string, spec: FieldSpec): { values: number[]; any: boolean } | string {
  let src = text.toLowerCase()
  // Month and weekday names: jan..dec (1..12), sun..sat (0..6)
  spec.names?.forEach((n, i) => {
    src = src.replaceAll(n, String(spec.name === 'month' ? i + 1 : i))
  })
  if (src === '*' || src === '?') return { values: range(spec.min, spec.max), any: true }
  const values = new Set<number>()
  for (const part of src.split(',')) {
    if (!part) return `The ${spec.name} field has an empty item. Remove the extra comma.`
    const pieces = part.split('/')
    if (pieces.length > 2) return `The ${spec.name} field has more than one “/” in “${part}”.`
    const [base, stepText] = pieces as [string, string | undefined]
    let step = 1
    if (stepText !== undefined) {
      if (!/^\d+$/.test(stepText) || Number(stepText) < 1) return `Steps in the ${spec.name} field must be a whole number above 0, like */5.`
      step = Number(stepText)
    }
    let lo: number
    let hi: number
    if (base === '*') {
      lo = spec.min
      hi = spec.max
    } else if (/^\d+-\d+$/.test(base)) {
      ;[lo, hi] = base.split('-').map(Number) as [number, number]
      if (lo > hi) return `In the ${spec.name} field, ${lo}-${hi} runs backwards. Put the smaller number first.`
    } else if (/^\d+$/.test(base)) {
      lo = Number(base)
      hi = stepText !== undefined ? spec.max : lo
    } else {
      return `The ${spec.name} field takes numbers, *, ranges like 1-5 and steps like */15. “${part}” isn’t one of those.`
    }
    const bad = lo < spec.min ? lo : hi > spec.max ? hi : null
    if (bad !== null) return `The ${spec.name} field takes ${spec.min} to ${spec.max}. You entered ${bad}.`
    range(lo, hi, step).forEach((v) => values.add(spec.name === 'day of the week' && v === 7 ? 0 : v))
  }
  return { values: [...values].sort((a, b) => a - b), any: false }
}

function parseOne(expression: string): Cron | string {
  const fields = expression.trim().split(/\s+/).filter(Boolean)
  if (fields.length !== 5) {
    return `A cron schedule has 5 parts: minute, hour, day of the month, month and day of the week. This one has ${fields.length}.`
  }
  const parsed = fields.map((f, i) => parseField(f, FIELDS[i]!))
  const error = parsed.find((p): p is string => typeof p === 'string')
  if (error) return error
  const [mi, h, d, mo, w] = parsed as { values: number[]; any: boolean }[]
  return {
    minutes: mi!.values,
    hours: h!.values,
    days: d!.values,
    months: mo!.values,
    weekdays: w!.values,
    raw: fields,
    daysAny: d!.any,
    weekdaysAny: w!.any,
    monthsAny: mo!.any,
  }
}

export function parseCron(expression: string): CronParse {
  const parts = expression.split(';').map((p) => p.trim()).filter(Boolean)
  if (!parts.length) return { ok: false, error: 'Enter a cron schedule, like 0 6 * * * for every day at 06:00.' }
  const crons: Cron[] = []
  for (const p of parts) {
    const c = parseOne(p)
    if (typeof c === 'string') return { ok: false, error: c }
    crons.push(c)
  }
  return { ok: true, crons }
}

function dayMatches(c: Cron, d: Date) {
  if (!c.months.includes(d.getMonth() + 1)) return false
  const dom = c.days.includes(d.getDate())
  const dow = c.weekdays.includes(d.getDay())
  if (c.daysAny && c.weekdaysAny) return true
  if (c.daysAny) return dow
  if (c.weekdaysAny) return dom
  // Both restricted: standard cron runs when either matches
  return dom || dow
}

export function cronMatches(c: Cron, at: Date) {
  return c.minutes.includes(at.getMinutes()) && c.hours.includes(at.getHours()) && dayMatches(c, at)
}

/** Next start strictly after `from`, or null if none within a year. */
export function nextCronRun(crons: Cron[], from: Date = new Date()): Date | null {
  let best: Date | null = null
  for (const c of crons) {
    for (let offset = 0; offset < 370; offset++) {
      const day = addDays(new Date(from.getFullYear(), from.getMonth(), from.getDate()), offset)
      if (best && day > best) break
      if (!dayMatches(c, day)) continue
      let found: Date | null = null
      for (const h of c.hours) {
        for (const m of c.minutes) {
          const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m)
          if (at > from) {
            found = at
            break
          }
        }
        if (found) break
      }
      if (found) {
        if (!best || found < best) best = found
        break
      }
    }
  }
  return best
}

/** Start of the run in progress at `now`, if a run started within the last `durationMins`. */
export function currentRunStart(crons: Cron[], now: Date, durationMins: number): Date | null {
  const base = new Date(now)
  base.setSeconds(0, 0)
  for (let k = 0; k < Math.max(1, durationMins); k++) {
    const t = new Date(base.getTime() - k * 60000)
    if (crons.some((c) => cronMatches(c, t))) return t
  }
  return null
}

/** Minutes of the day a schedule starts runs (ignoring which days), capped for very frequent jobs. */
export function cronTimesOfDay(crons: Cron[], cap = 288) {
  const set = new Set<number>()
  crons.forEach((c) => c.hours.forEach((h) => c.minutes.forEach((m) => set.add(h * 60 + m))))
  return [...set].sort((a, b) => a - b).slice(0, cap)
}

/** Runs on a day the schedule is active. */
export function runsPerActiveDay(crons: Cron[]) {
  return cronTimesOfDay(crons, 1440).length
}

export function cronActiveOn(crons: Cron[], day: Date) {
  return crons.some((c) => dayMatches(c, day))
}

/* ------------------------------------------------------------------ */
/* Plain-language description                                           */
/* ------------------------------------------------------------------ */

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAY_PLURAL = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays']
const DAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** ["a", "b", "c"] -> "a, b and c" */
export function listText(items: string[]) {
  if (items.length <= 1) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

const ordinal = (n: number) => {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')
  return `${n}${s}`
}

/** "Every day", "Weekdays", "Every Friday", "On the 1st of each month" plus the phrase used after "on". */
function dayParts(c: Cron): { lead: string; on: string | null } {
  let lead = 'Every day'
  let on: string | null = null
  if (!c.weekdaysAny && c.daysAny) {
    const w = c.weekdays
    if (w.join() === '1,2,3,4,5') {
      lead = 'Weekdays'
      on = 'weekdays'
    } else if (w.join() === '0,6') {
      lead = 'Weekends'
      on = 'weekends'
    } else if (w.length === 1) {
      lead = `Every ${DAY_LONG[w[0]!]}`
      on = DAY_PLURAL[w[0]!]!
    } else {
      const order = [1, 2, 3, 4, 5, 6, 0].filter((d) => w.includes(d))
      lead = `Every ${listText(order.map((d) => DAY_SHORT[d]!))}`
      on = listText(order.map((d) => DAY_SHORT[d]!))
    }
  } else if (!c.daysAny) {
    const days = listText(c.days.map(ordinal))
    const of = c.monthsAny ? 'each month' : listText(c.months.map((m) => MONTH_SHORT[m - 1]!))
    lead = `On the ${days} of ${of}`
    on = `the ${days} of ${of}`
    if (!c.weekdaysAny) {
      lead += ` and on ${listText(c.weekdays.map((d) => DAY_PLURAL[d]!))}`
      on += ` and on ${listText(c.weekdays.map((d) => DAY_PLURAL[d]!))}`
    }
  }
  if (!c.monthsAny && c.daysAny) {
    const months = ` in ${listText(c.months.map((m) => MONTH_SHORT[m - 1]!))}`
    lead += months
    on = (on ?? 'every day') + months
  }
  return { lead, on }
}

function stepOf(raw: string) {
  const m = /^(?:\*|0)\/(\d+)$/.exec(raw)
  return m ? Number(m[1]) : null
}

function describeOne(c: Cron): string {
  const { lead, on } = dayParts(c)
  const suffix = on ? ` on ${on}` : ''
  const [rawMin = '', rawHour = ''] = c.raw
  const allHours = c.hours.length === 24
  const allMinutes = c.minutes.length === 60

  if (allMinutes && allHours) return `Every minute${suffix}`
  const minuteStep = stepOf(rawMin)
  if (minuteStep && allHours) return `Every ${minuteStep} minutes${suffix}`
  if (c.minutes.length === 1) {
    const m = c.minutes[0]!
    const past = m === 0 ? '' : ` at ${m} minutes past`
    if (allHours) return `Every hour${past}${suffix}`
    const hourStep = stepOf(rawHour)
    if (hourStep) return `Every ${hourStep} hours${past}${suffix}`
    const fromStep = /^(\d+)-23\/(\d+)$/.exec(rawHour)
    if (fromStep) return `Every ${fromStep[2]} hours from ${fmtClock(Number(fromStep[1]) * 60 + m)}${suffix}`
    if (c.hours.length <= 8) return `${lead} at ${listText(c.hours.map((h) => fmtClock(h * 60 + m)))}`
  }
  const times = cronTimesOfDay([c], 1440)
  if (times.length <= 6) return `${lead} at ${listText(times.map(fmtClock))}`
  return `${times.length} runs a day${suffix}`
}

/** Plain words for a schedule: "Every day at 06:00", "Every 4 hours", "Weekdays at 09:00 and 17:30". */
export function describeCron(crons: Cron[]): string {
  if (crons.length === 1) return describeOne(crons[0]!)
  // Several single-time expressions on the same days read as one list of times
  const leads = crons.map((c) => dayParts(c).lead)
  const single = crons.every((c) => c.minutes.length === 1 && c.hours.length === 1)
  if (single && leads.every((l) => l === leads[0])) {
    const times = cronTimesOfDay(crons, 1440)
    return `${leads[0]} at ${listText(times.map(fmtClock))}`
  }
  return crons.map(describeOne).join('; ')
}

/** Build an expression from daily start times (minutes of day). */
export function dailyExpression(times: number[]): string {
  const sorted = [...new Set(times)].sort((a, b) => a - b)
  const minutes = new Set(sorted.map((t) => t % 60))
  if (minutes.size === 1) return `${sorted[0]! % 60} ${sorted.map((t) => Math.floor(t / 60)).join(',')} * * *`
  return sorted.map((t) => `${t % 60} ${Math.floor(t / 60)} * * *`).join('; ')
}

/** Every `hours` hours, first run at `firstHour`. */
export function intervalExpression(hours: number, firstHour = 0): string {
  if (hours <= 1) return '0 * * * *'
  return firstHour === 0 ? `0 */${hours} * * *` : `0 ${firstHour}-23/${hours} * * *`
}
