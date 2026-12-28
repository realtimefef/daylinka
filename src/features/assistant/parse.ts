import { addDays, dateKey, parseClock } from '@/lib/utils'

/**
 * Small deterministic parsers for dates, times, durations, amounts and names.
 * Used by the on-device engine and to accept loose input from the model.
 */

const WORD_NUMBERS: Record<string, number> = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  fifteen: 15, twenty: 20, thirty: 30, forty: 40, 'forty-five': 45, ninety: 90,
}

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

/** Lowercase and strip accents so "Tomás" matches "tomas". */
export function normalize(text: string) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

function num(token: string) {
  const n = Number(token.replace(',', '.'))
  return Number.isFinite(n) ? n : WORD_NUMBERS[token] ?? NaN
}

function startOfDay(d: Date) {
  const next = new Date(d)
  next.setHours(0, 0, 0, 0)
  return next
}

/** A calendar day mentioned in free text ("tomorrow", "Friday", "Nov 3", "2026-11-02"), or null. */
export function parseDate(input: string, now: Date = new Date()): Date | null {
  const text = normalize(input)
  const today = startOfDay(now)

  const iso = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/)
  if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))

  if (/\bday after tomorrow\b/.test(text)) return addDays(today, 2)
  if (/\b(tomorrow|tmrw|tmr)\b/.test(text)) return addDays(today, 1)
  if (/\byesterday\b/.test(text)) return addDays(today, -1)
  if (/\b(today|tonight|this (morning|afternoon|evening))\b/.test(text)) return today

  const inN = text.match(/\bin (\d+|a|an|one|two|three|four|five|six|seven|ten) (day|days|week|weeks)\b/)
  if (inN) {
    const n = num(inN[1]!)
    return addDays(today, inN[2]!.startsWith('week') ? n * 7 : n)
  }
  if (/\bnext week\b/.test(text)) return addDays(today, ((8 - today.getDay()) % 7) || 7)

  const monthDay = text.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(st|nd|rd|th)?\b/)
  const dayMonth = text.match(/\b(\d{1,2})(st|nd|rd|th)?\s+(of\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\b/)
  if (monthDay || dayMonth) {
    const month = MONTHS.indexOf((monthDay ? monthDay[1] : dayMonth![4])!.slice(0, 3))
    const day = Number(monthDay ? monthDay[2] : dayMonth![1])
    let d = new Date(today.getFullYear(), month, day)
    if (d < addDays(today, -60)) d = new Date(today.getFullYear() + 1, month, day)
    return d
  }

  const weekday = text.match(/\b(next |this |on |by |until )?(sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)(day|sday|nesday|rsday|urday)?\b/)
  if (weekday) {
    const target = WEEKDAYS.indexOf(weekday[2]!.slice(0, 3))
    let diff = (target - today.getDay() + 7) % 7
    if (weekday[1]?.trim() === 'next') {
      if (diff === 0) diff = 7
      // "next Friday" on a Monday means the Friday of next week
      const daysLeftThisWeek = (7 - today.getDay()) % 7
      if (diff <= daysLeftThisWeek && today.getDay() !== 0) diff += 7
    }
    return addDays(today, diff)
  }

  const ordinal = text.match(/\b(on )?the (\d{1,2})(st|nd|rd|th)\b/)
  if (ordinal) {
    const day = Number(ordinal[2])
    let d = new Date(today.getFullYear(), today.getMonth(), day)
    if (d < today) d = new Date(today.getFullYear(), today.getMonth() + 1, day)
    return d
  }
  return null
}

function to24(hour: number, minute: number, meridiem: string | undefined) {
  let h = hour % 12
  if (meridiem === 'pm') h += 12
  if (!meridiem) h = hour === 12 ? 12 : hour >= 1 && hour <= 6 ? hour + 12 : hour
  return h * 60 + minute
}

export interface TimeRange {
  start: number
  end?: number
}

/** A time or time range in free text ("at 10", "3pm", "2-4pm", "from 9 to 11:30", "this afternoon"). Minutes of day. */
export function parseTimeRange(input: string, now: Date = new Date()): TimeRange | null {
  const text = normalize(input).replace(/\s*–\s*/g, '-')

  const range = text.match(/\b(from\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:-|to|until|till)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/)
  if (range && (range[1] || range[4] || range[7] || range[3] || range[6])) {
    const [, , h1, m1, mer1, h2, m2, mer2] = range
    const end = to24(Number(h2), Number(m2 ?? 0), mer2 as string | undefined)
    let start = to24(Number(h1), Number(m1 ?? 0), (mer1 ?? mer2) as string | undefined)
    if (!mer1 && mer2 && start >= end) start = to24(Number(h1), Number(m1 ?? 0), mer2 === 'pm' ? 'am' : 'pm')
    if (start < end && Number(h1) <= 24 && Number(h2) <= 24) return { start, end }
  }

  if (/\bnoon\b/.test(text)) return { start: 720 }
  if (/\bmidnight\b/.test(text)) return { start: 0 }

  const at = text.match(/\b(?:at|@)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/) ?? text.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/) ?? text.match(/\b(\d{1,2}):(\d{2})\b/)
  if (at) {
    const hour = Number(at[1])
    const minute = Number(at[2] ?? 0)
    if (hour <= 23 && minute < 60) return { start: hour > 12 ? hour * 60 + minute : to24(hour, minute, at[3]) }
  }

  const nowMins = now.getHours() * 60 + now.getMinutes()
  const nextHalfHour = Math.ceil((nowMins + 5) / 30) * 30
  if (/\bmorning\b/.test(text)) return { start: 9 * 60 }
  if (/\blunch\b/.test(text) && /\b(at|over|during) lunch\b/.test(text)) return { start: 12 * 60 }
  if (/\bafternoon\b/.test(text)) return { start: Math.max(14 * 60, /\bthis afternoon\b/.test(text) ? nextHalfHour : 0) }
  if (/\b(evening|tonight)\b/.test(text)) return { start: Math.max(18 * 60, /\b(this evening|tonight)\b/.test(text) ? nextHalfHour : 0) }
  return null
}

/** A duration in free text ("30-minute", "2 hours", "an hour and a half", "90 min"), in minutes. */
export function parseDuration(input: string): number | null {
  const text = normalize(input)
  if (/\b(half an hour|half-hour|half hour)\b/.test(text)) return 30
  if (/\b(an|one) hour and a half\b|\b1\.5\s*-?\s*(h|hr|hrs|hours?)\b/.test(text)) return 90
  const hours = text.match(/\b(\d+(?:[.,]\d+)?|an|a|one|two|three|four|five|six)\s*-?\s*(h|hr|hrs|hour|hours)\b/)
  const mins = text.match(/\b(\d+|fifteen|twenty|thirty|forty-five|ninety)\s*-?\s*(m|min|mins|minute|minutes)\b/)
  let total = 0
  if (hours) total += num(hours[1]!) * 60
  if (mins) total += num(mins[1]!)
  return total > 0 && Number.isFinite(total) ? Math.round(total) : null
}

/** A money amount in free text ("12.50", "$12.50", "€8", "12,50 euros"). Ignores clock times and dates. */
export function parseAmount(input: string): number | null {
  const text = normalize(input)
    .replace(/\b\d{4}-\d{2}-\d{2}\b/g, ' ')
    .replace(/\b\d{1,2}:\d{2}\b/g, ' ')
    .replace(/\b\d{1,2}\s*(am|pm)\b/g, ' ')
  const symbol = text.match(/[$€£¥]\s?(\d+(?:[.,]\d{1,2})?)/) ?? text.match(/(\d+(?:[.,]\d{1,2})?)\s?(?:[$€£¥]|dollars?|usd|eur|euros?|pounds?|gbp|bucks)\b/)
  const plain = symbol ?? text.match(/\b(\d+(?:[.,]\d{1,2})?)\b/)
  if (!plain) return null
  const value = Number(plain[1]!.replace(',', '.'))
  return Number.isFinite(value) && value > 0 ? value : null
}

/** "YYYY-MM-DD" from a date key, an ISO string or natural language. */
export function resolveDate(value: unknown, now: Date = new Date()): string | null {
  if (typeof value !== 'string' || !value.trim()) return null
  if (/^\d{4}-\d{2}-\d{2}/.test(value.trim())) return value.trim().slice(0, 10)
  const d = parseDate(value, now)
  return d ? dateKey(d) : null
}

/** Minutes of day from "HH:MM", "10am", "3 pm" or "at 10". */
export function resolveTime(value: unknown, now: Date = new Date()): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value !== 'string' || !value.trim()) return null
  const v = value.trim()
  if (/^\d{1,2}:\d{2}$/.test(v)) {
    const mins = parseClock(v)
    return mins >= 0 && mins < 1440 ? mins : null
  }
  const parsed = parseTimeRange(/^\d/.test(v) && !/(am|pm)/i.test(v) ? `at ${v}` : v, now)
  return parsed ? parsed.start : null
}

export interface Named {
  id: string
  name: string
}

/** Lowercase words only: "Price-watcher’s" -> "price watcher s". */
export function simplify(text: string) {
  return normalize(text)
    .replace(/[^a-z0-9@.]+/g, ' ')
    .replace(/\.(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Words that never identify an item on their own ("the report bot" should not match every bot). */
const GENERIC_WORDS = new Set(['the', 'a', 'an', 'my', 'our', 'bot', 'bots', 'habit', 'room', 'and', 'of', 'for'])

/**
 * Items mentioned in text, best match first. A full-name mention wins; otherwise the items with the
 * largest share of their (non-generic) name words in the text. Ties are all returned so callers can ask.
 */
export function bestNamed<T extends Named>(text: string, items: T[], excludeId?: string): T[] {
  const hay = ` ${simplify(text)} `
  const words = new Set(hay.trim().split(' '))
  let best = 0
  let hits: T[] = []
  for (const item of items) {
    if (item.id === excludeId) continue
    const name = simplify(item.name)
    const parts = name.split(' ').filter((p) => p.length > 1 && !GENERIC_WORDS.has(p))
    const score = hay.includes(` ${name} `) ? 2 : parts.length ? parts.filter((p) => words.has(p)).length / parts.length : 0
    if (score > best) {
      best = score
      hits = [item]
    } else if (score > 0 && score === best) hits.push(item)
  }
  return hits
}

/** Every item at least half of whose name appears in the text ("Dana and Paige" -> both people). */
export function mentioned<T extends Named>(text: string, items: T[], excludeId?: string): T[] {
  const hay = ` ${simplify(text)} `
  const words = new Set(hay.trim().split(' '))
  return items.filter((item) => {
    if (item.id === excludeId) return false
    const name = simplify(item.name)
    if (hay.includes(` ${name} `)) return true
    const parts = name.split(' ').filter((p) => p.length > 1 && !GENERIC_WORDS.has(p))
    return parts.length > 0 && parts.filter((p) => words.has(p)).length / parts.length >= 0.5
  })
}

/** Best match for a name the model or the person typed ("Dana", "dana whitfield", "dana@…", "price watcher"). */
export function matchName<T extends Named & { email?: string }>(query: string, items: T[], excludeId?: string): { match?: T; candidates: T[] } {
  const q = simplify(query)
  if (!q) return { candidates: [] }
  const pool = items.filter((i) => i.id !== excludeId)
  const exact = pool.filter((i) => simplify(i.name) === q || (i.email && i.email.toLowerCase() === query.trim().toLowerCase()))
  if (exact.length === 1) return { match: exact[0], candidates: exact }
  const found = bestNamed(q, pool)
  if (found.length === 1) return { match: found[0], candidates: found }
  const prefix = pool.filter((i) => simplify(i.name).startsWith(q))
  if (!found.length && prefix.length === 1) return { match: prefix[0], candidates: prefix }
  return { candidates: found.length ? found : prefix }
}

/** Short day label relative to today: "today", "tomorrow", "Fri, Oct 30". */
export function dayLabel(key: string, now: Date = new Date()) {
  const today = dateKey(now)
  if (key === today) return 'today'
  if (key === dateKey(addDays(now, 1))) return 'tomorrow'
  if (key === dateKey(addDays(now, -1))) return 'yesterday'
  const [y, m, d] = key.split('-').map(Number)
  return new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(y!, m! - 1, d!))
}
