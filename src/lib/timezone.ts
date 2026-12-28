/**
 * Display time zone for the whole app.
 *
 * Daylinka shows every time in the zone chosen in Settings (default GMT+0, "UTC"), not the
 * browser's zone, so a team spread across countries — and a server on Render running in UTC —
 * all agree on what "09:00" and "today" mean.
 *
 * Rather than threading a zone through hundreds of call sites, this module installs once,
 * before the app loads (see installTimezone.ts), and:
 *  - replaces the global Date with a subclass whose local getters/setters and component
 *    constructor (new Date(y, m, d, h, …)) work in the chosen zone. Instants (getTime,
 *    toISOString, Date.now) are unchanged, so stored data stays absolute and portable;
 *  - makes Intl.DateTimeFormat and toLocale*String default to the chosen zone when the caller
 *    doesn't pass one (explicit zones, like a teammate's local time, still win).
 *
 * Changing the zone takes effect on the next page load (Settings reloads after saving), so no
 * component ever mixes two zones.
 */

export const DEFAULT_TIME_ZONE = 'UTC'

const NativeDate = Date
const NativeDTF = Intl.DateTimeFormat

let zone = DEFAULT_TIME_ZONE
let partsFormatter: Intl.DateTimeFormat | null = null
const offsetCache = new Map<number, number>()

export function isValidTimeZone(tz: string) {
  try {
    new NativeDTF('en-US', { timeZone: tz })
    return true
  } catch {
    return false
  }
}

function setZone(tz: string) {
  zone = isValidTimeZone(tz) ? tz : DEFAULT_TIME_ZONE
  partsFormatter =
    zone === 'UTC'
      ? null
      : new NativeDTF('en-US', {
          timeZone: zone,
          hourCycle: 'h23',
          year: 'numeric',
          month: 'numeric',
          day: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric',
        })
  offsetCache.clear()
}

/** The zone every date in the app is shown in. */
export function displayTimeZone() {
  return zone
}

/** Minutes ahead of UTC in the given zone at the given instant (UTC = 0, Tokyo = 540). */
export function zoneOffsetMinutes(ms: number, tz = zone): number {
  if (tz === 'UTC' || !Number.isFinite(ms)) return 0
  if (tz !== zone) {
    // Ad-hoc zone (picker labels): no cache
    return offsetFrom(new NativeDTF('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }), ms)
  }
  // Offsets only change at DST boundaries, which fall on whole hours
  const bucket = Math.floor(ms / 3_600_000)
  const hit = offsetCache.get(bucket)
  if (hit !== undefined) return hit
  const off = offsetFrom(partsFormatter!, ms)
  if (offsetCache.size > 5000) offsetCache.clear()
  offsetCache.set(bucket, off)
  return off
}

function offsetFrom(fmt: Intl.DateTimeFormat, ms: number) {
  const p: Record<string, number> = {}
  for (const part of fmt.formatToParts(new NativeDate(ms))) if (part.type !== 'literal') p[part.type] = Number(part.value)
  const asUtc = NativeDate.UTC(p.year!, p.month! - 1, p.day!, p.hour! === 24 ? 0 : p.hour!, p.minute!, p.second!)
  return Math.round((asUtc - Math.floor(ms / 1000) * 1000) / 60_000)
}

/**
 * Wall-clock time in the display zone -> instant, resolving DST like the native Date:
 * a time skipped by spring-forward moves later (02:30 -> 03:30), and a time that happens
 * twice at fall-back picks the first occurrence.
 */
function wallToInstant(y: number, mo: number, d: number, h: number, mi: number, s: number, ms: number) {
  const guess = NativeDate.UTC(y, mo, d, h, mi, s, ms)
  if (!Number.isFinite(guess)) return NaN
  const before = zoneOffsetMinutes(guess - 43_200_000)
  const after = zoneOffsetMinutes(guess + 43_200_000)
  const tBefore = guess - before * 60_000
  if (before === after) return tBefore
  const tAfter = guess - after * 60_000
  const beforeValid = zoneOffsetMinutes(tBefore) === before
  const afterValid = zoneOffsetMinutes(tAfter) === after
  if (beforeValid && afterValid) return Math.min(tBefore, tAfter) // repeated hour: first occurrence
  if (afterValid) return tAfter
  return tBefore // skipped hour (or the only valid reading): offset from before the change
}

/** The same instant shifted so its UTC fields read as display-zone wall-clock fields. */
function shifted(ms: number) {
  return new NativeDate(ms + zoneOffsetMinutes(ms) * 60_000)
}

/** "2026-10-26T09:30" (no Z or offset) means wall-clock time, so it's read in the display zone. */
const LOCAL_DATETIME = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3})\d*)?)?$/

function parseLocal(value: string) {
  const m = LOCAL_DATETIME.exec(value.trim())
  if (!m) return null
  return wallToInstant(+m[1]!, +m[2]! - 1, +m[3]!, +m[4]!, +m[5]!, +(m[6] ?? 0), +((m[7] ?? '0').padEnd(3, '0')))
}

type DateArgs = [] | [number | string | Date] | [number, number, number?, number?, number?, number?, number?]

class ZonedDate extends NativeDate {
  constructor(...args: DateArgs) {
    if (args.length === 0) {
      super()
    } else if (args.length === 1) {
      const v = args[0]
      if (typeof v === 'string') {
        const local = parseLocal(v)
        super(local ?? v)
      } else {
        super(v instanceof NativeDate ? v.getTime() : v)
      }
    } else {
      const [y, mo, d = 1, h = 0, mi = 0, s = 0, ms = 0] = args as number[]
      super(wallToInstant(y!, mo!, d, h, mi, s, ms))
    }
  }

  static parse(value: string) {
    return parseLocal(value) ?? NativeDate.parse(value)
  }

  getFullYear() {
    return shifted(this.getTime()).getUTCFullYear()
  }
  getMonth() {
    return shifted(this.getTime()).getUTCMonth()
  }
  getDate() {
    return shifted(this.getTime()).getUTCDate()
  }
  getDay() {
    return shifted(this.getTime()).getUTCDay()
  }
  getHours() {
    return shifted(this.getTime()).getUTCHours()
  }
  getMinutes() {
    return shifted(this.getTime()).getUTCMinutes()
  }
  getSeconds() {
    return shifted(this.getTime()).getUTCSeconds()
  }
  getMilliseconds() {
    return shifted(this.getTime()).getUTCMilliseconds()
  }
  getTimezoneOffset() {
    return -zoneOffsetMinutes(this.getTime())
  }

  private wall() {
    const w = shifted(this.getTime())
    return { y: w.getUTCFullYear(), mo: w.getUTCMonth(), d: w.getUTCDate(), h: w.getUTCHours(), mi: w.getUTCMinutes(), s: w.getUTCSeconds(), ms: w.getUTCMilliseconds() }
  }
  private setWall(p: { y: number; mo: number; d: number; h: number; mi: number; s: number; ms: number }) {
    return this.setTime(wallToInstant(p.y, p.mo, p.d, p.h, p.mi, p.s, p.ms))
  }

  setFullYear(y: number, mo?: number, d?: number) {
    const w = this.wall()
    return this.setWall({ ...w, y, mo: mo ?? w.mo, d: d ?? w.d })
  }
  setMonth(mo: number, d?: number) {
    const w = this.wall()
    return this.setWall({ ...w, mo, d: d ?? w.d })
  }
  setDate(d: number) {
    return this.setWall({ ...this.wall(), d })
  }
  setHours(h: number, mi?: number, s?: number, ms?: number) {
    const w = this.wall()
    return this.setWall({ ...w, h, mi: mi ?? w.mi, s: s ?? w.s, ms: ms ?? w.ms })
  }
  setMinutes(mi: number, s?: number, ms?: number) {
    const w = this.wall()
    return this.setWall({ ...w, mi, s: s ?? w.s, ms: ms ?? w.ms })
  }
  setSeconds(s: number, ms?: number) {
    const w = this.wall()
    return this.setWall({ ...w, s, ms: ms ?? w.ms })
  }
  setMilliseconds(ms: number) {
    return this.setWall({ ...this.wall(), ms })
  }

  toLocaleString(locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions) {
    return super.toLocaleString(locales, withZone(options))
  }
  toLocaleDateString(locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions) {
    return super.toLocaleDateString(locales, withZone(options))
  }
  toLocaleTimeString(locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions) {
    return super.toLocaleTimeString(locales, withZone(options))
  }
}

function withZone(options?: Intl.DateTimeFormatOptions): Intl.DateTimeFormatOptions {
  return options?.timeZone ? options : { ...options, timeZone: zone }
}

let installed = false

/** Install the display zone app-wide. Call once, before any other module creates dates. */
export function installTimeZone(tz: string) {
  setZone(tz)
  if (installed) return
  installed = true
  ;(globalThis as { Date: DateConstructor }).Date = ZonedDate as unknown as DateConstructor

  const ZonedDTF = function (this: unknown, locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions) {
    return new NativeDTF(locales, withZone(options))
  } as unknown as typeof Intl.DateTimeFormat
  Object.defineProperty(ZonedDTF, 'prototype', { value: NativeDTF.prototype })
  Object.defineProperty(ZonedDTF, 'supportedLocalesOf', { value: NativeDTF.supportedLocalesOf.bind(NativeDTF) })
  ;(Intl as { DateTimeFormat: typeof Intl.DateTimeFormat }).DateTimeFormat = ZonedDTF
}

/** "GMT+09:00", "GMT+00:00", "GMT-04:00" for a zone right now. */
export function gmtLabel(tz: string, at = NativeDate.now()) {
  const off = zoneOffsetMinutes(at, tz)
  const sign = off < 0 ? '-' : '+'
  const abs = Math.abs(off)
  return `GMT${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`
}

export interface TimeZoneOption {
  value: string
  label: string
  offset: number
}

let optionsCache: TimeZoneOption[] | null = null

/** Every IANA zone the browser knows, labelled with its current GMT offset, sorted west to east. UTC first. */
export function timeZoneOptions(): TimeZoneOption[] {
  if (optionsCache) return optionsCache
  let names: string[]
  try {
    names = (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf('timeZone')
  } catch {
    names = ['Europe/London', 'Europe/Berlin', 'America/New_York', 'America/Los_Angeles', 'Asia/Singapore', 'Asia/Tokyo', 'Australia/Sydney']
  }
  const now = NativeDate.now()
  const list = names
    .filter((n) => n !== 'UTC' && n !== 'Etc/UTC')
    .map((n) => {
      const offset = zoneOffsetMinutes(now, n)
      return { value: n, offset, label: `(${gmtLabel(n, now)}) ${n.replace(/_/g, ' ')}` }
    })
    .sort((a, b) => a.offset - b.offset || a.value.localeCompare(b.value))
  optionsCache = [{ value: 'UTC', offset: 0, label: '(GMT+00:00) UTC, Coordinated Universal Time' }, ...list]
  return optionsCache
}

/** Human label for the current display zone, e.g. "GMT+00:00 (UTC)". */
export function displayZoneLabel() {
  return `${gmtLabel(zone)} (${zone.replace(/_/g, ' ')})`
}
