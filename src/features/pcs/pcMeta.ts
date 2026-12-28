import { activeHoursPerMonth, type CloudPc, type PcOs, type PcPower, type PcSize } from '@/store/compute'
import { addDays, dateKey, fmtClock } from '@/lib/utils'

export interface OsInfo {
  label: string
  short: string
  family: 'windows' | 'linux'
  kernel: string
  /** Tile color for the generic OS glyph */
  tint: string
  shell: string
}

export const OS_INFO: Record<PcOs, OsInfo> = {
  windows11: { label: 'Windows 11 Pro', short: 'Windows 11', family: 'windows', kernel: 'NT 10.0.26100', tint: '#1b2a6b', shell: 'PowerShell 7.5' },
  ubuntu2404: { label: 'Ubuntu 24.04 Desktop', short: 'Ubuntu 24.04', family: 'linux', kernel: '6.8.0-48-generic', tint: '#c2410c', shell: 'bash 5.2' },
  debian12: { label: 'Debian 12', short: 'Debian 12', family: 'linux', kernel: '6.1.0-26-amd64', tint: '#9d174d', shell: 'bash 5.2' },
  fedora41: { label: 'Fedora Workstation 41', short: 'Fedora 41', family: 'linux', kernel: '6.11.4-301.fc41.x86_64', tint: '#1d4ed8', shell: 'bash 5.2' },
}

export const OS_ORDER: PcOs[] = ['windows11', 'ubuntu2404', 'debian12', 'fedora41']

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** [1,2,3,4,5] -> "Mon–Fri", [0,6] -> "Sat–Sun", [1,3,5] -> "Mon, Wed, Fri" */
export function describeDays(days: number[]) {
  const set = [...new Set(days)].sort((a, b) => a - b)
  if (set.length === 7) return 'Every day'
  if (!set.length) return 'No days'
  // Treat the week as Mon..Sun so weekend ranges read naturally
  const order = [1, 2, 3, 4, 5, 6, 0]
  const idx = set.map((d) => order.indexOf(d)).sort((a, b) => a - b)
  const contiguous = idx.every((v, i) => i === 0 || v === idx[i - 1]! + 1)
  if (contiguous && idx.length >= 3) return `${DAY_SHORT[order[idx[0]!]!]}–${DAY_SHORT[order[idx[idx.length - 1]!]!]}`
  if (contiguous && idx.length === 2 && idx[0] === 5) return 'Sat–Sun'
  return idx.map((i) => DAY_SHORT[order[i]!]).join(', ')
}

export function describePower(power: PcPower) {
  if (power.mode === 'always') return 'Always on'
  if (power.mode === 'schedule') return `${describeDays(power.days)} ${fmtClock(power.start)}–${fmtClock(power.end)}`
  return `Sleeps after ${power.idleMins} min idle`
}

export function describeSize(size: PcSize) {
  return `${size.vcpu} vCPU / ${size.ramGb} GB / ${size.storageGb} GB${size.gpu ? ` / ${size.gpu}` : ''}`
}

export function isWithinSchedule(power: PcPower, at: Date) {
  if (power.mode !== 'schedule') return false
  const mins = at.getHours() * 60 + at.getMinutes()
  if (!power.days.includes(at.getDay())) return false
  return power.end > power.start ? mins >= power.start && mins < power.end : mins >= power.start || mins < power.end
}

/** Deterministic 0..1 from a string, so seeded charts stay stable across renders. */
export function hash01(input: string) {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 10000) / 10000
}

export interface UsageDay {
  key: string
  date: Date
  hours: number
}

/** Hours the machine was on for each day of the current month, up to today. */
export function usageThisMonth(pc: CloudPc, now: Date = new Date()): UsageDay[] {
  const first = new Date(now.getFullYear(), now.getMonth(), 1)
  const created = new Date(pc.createdAt)
  const out: UsageDay[] = []
  for (let d = first; d <= now; d = addDays(d, 1)) {
    const key = dateKey(d)
    const isToday = key === dateKey(now)
    const elapsedToday = now.getHours() + now.getMinutes() / 60
    const dayCap = isToday ? elapsedToday : 24
    let hours = 0
    if (d >= new Date(created.getFullYear(), created.getMonth(), created.getDate())) {
      const r = hash01(pc.id + key)
      if (pc.power.mode === 'always') {
        hours = r < 0.06 ? 24 - r * 40 : 24
      } else if (pc.power.mode === 'schedule') {
        const p = pc.power
        if (p.days.includes(d.getDay())) {
          const span = (p.end > p.start ? p.end - p.start : p.end + 1440 - p.start) / 60
          const startH = p.start / 60
          hours = isToday ? Math.max(0, Math.min(span, elapsedToday - startH)) : span + (r > 0.7 ? (r - 0.7) * 6 : 0)
        } else if (r > 0.85) {
          hours = 1 + (r - 0.85) * 20
        }
      } else {
        const weekend = d.getDay() === 0 || d.getDay() === 6
        hours = (weekend ? 0.5 : 2) + r * (weekend ? 3 : 6) + pc.power.idleMins / 60
        if (r < 0.15) hours = 0
      }
    }
    out.push({ key, date: new Date(d), hours: Math.round(Math.min(dayCap, hours) * 10) / 10 })
  }
  return out
}

/** Next time a scheduled machine powers on, or null when it has no schedule. */
export function nextScheduledStart(power: PcPower, now: Date = new Date()): Date | null {
  if (power.mode !== 'schedule' || !power.days.length) return null
  for (let i = 0; i < 8; i++) {
    const day = addDays(now, i)
    if (!power.days.includes(day.getDay())) continue
    const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(power.start / 60), power.start % 60)
    if (at > now) return at
  }
  return null
}

/** "today at 08:00", "tomorrow at 08:00", "Wed at 08:00" */
export function describeWhen(at: Date, now: Date = new Date()) {
  const clock = fmtClock(at.getHours() * 60 + at.getMinutes())
  if (dateKey(at) === dateKey(now)) return `today at ${clock}`
  if (dateKey(at) === dateKey(addDays(now, 1))) return `tomorrow at ${clock}`
  return `${DAY_SHORT[at.getDay()]} at ${clock}`
}

export interface CostBreakdown {
  hours: number
  compute: number
  storage: number
  total: number
  alwaysOn: number
  computeRate: number
}

/** Split of a monthly estimate. Mirrors estimateMonthlyCost in the compute store. */
export function costBreakdown(price: number, power: PcPower): CostBreakdown {
  const hours = activeHoursPerMonth(power)
  const storage = price * 0.15
  const computeRate = (price * 0.85) / 730
  const compute = computeRate * hours
  return { hours, compute, storage, total: Math.round((storage + compute) * 100) / 100, alwaysOn: price, computeRate }
}
