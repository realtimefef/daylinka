import { SERIES } from '@/components/charts/Charts'
import type { Presence, TeamMember } from '@/store/team'

export const PRESENCE_ORDER: Presence[] = ['online', 'busy', 'away', 'offline']

export function memberColor(member: Pick<TeamMember, 'color'>) {
  const n = SERIES.length
  return SERIES[((member.color % n) + n) % n]!
}

function luminance(hex: string) {
  const v = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(v.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

/** Text class with the better contrast on a member's avatar color. */
export function textOn(hex: string) {
  const l = luminance(hex)
  const white = 1.05 / (l + 0.05)
  const dark = (l + 0.05) / (luminance('#0e1a2b') + 0.05)
  return dark > white ? 'text-ink-fixed' : 'text-white'
}

export function firstName(name: string) {
  return name.split(/\s+/)[0] ?? name
}

export function departmentsOf(members: TeamMember[]) {
  return Array.from(new Set(members.map((m) => m.department).filter(Boolean))).sort((a, b) => a.localeCompare(b))
}

export function findMember(members: TeamMember[], id: string | undefined) {
  return id ? members.find((m) => m.id === id) : undefined
}

/** Minutes the zone is ahead of UTC at this moment, or null for an unknown zone. */
function zoneOffset(tz: string, now: Date) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).formatToParts(now)
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
    const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'))
    const base = Math.floor(now.getTime() / 60000) * 60000
    return Math.round((asUtc - base) / 60000)
  } catch {
    return null
  }
}

/** A member's wall clock, e.g. { time: "14:05", day: "Tue", diff: "3 h ahead" }. */
export function localClock(tz: string, now: Date) {
  try {
    const time = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(now)
    const theirDay = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(now)
    const myDay = new Intl.DateTimeFormat('en-CA').format(now)
    const day = theirDay === myDay ? null : new Intl.DateTimeFormat(undefined, { weekday: 'short', timeZone: tz }).format(now)
    const offset = zoneOffset(tz, now)
    const mine = -now.getTimezoneOffset()
    let diff = 'Same time as you'
    if (offset !== null && offset !== mine) {
      const delta = Math.abs(offset - mine)
      const h = Math.floor(delta / 60)
      const m = delta % 60
      const amount = m ? `${h} h ${m} min` : `${h} h`
      diff = `${amount} ${offset > mine ? 'ahead' : 'behind'}`
    }
    return { time, day, diff }
  } catch {
    return null
  }
}

export function timezones() {
  try {
    return Intl.supportedValuesOf('timeZone')
  } catch {
    return ['UTC', 'Europe/London', 'Europe/Berlin', 'America/New_York', 'America/Los_Angeles', 'Asia/Tokyo']
  }
}
