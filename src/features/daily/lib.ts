import { addDays, dateKey, fmtClock, minutesOfDay, parseDateKey } from '@/lib/utils'
import type { TimeBlock } from '@/store/daily'

/** Every time a block is placed, moved or resized it lands on this grid. */
export const SNAP_MINS = 15
export const DAY_MINS = 1440

export function snap(mins: number, step = SNAP_MINS) {
  return Math.round(mins / step) * step
}

export function snapDown(mins: number, step = SNAP_MINS) {
  return Math.floor(mins / step) * step
}

/** "09:00–10:30", with 1440 shown as 24:00 so a block that runs to midnight reads right. */
export function fmtRange(start: number, end: number) {
  return `${fmtClock(start)}–${end >= DAY_MINS ? '24:00' : fmtClock(end)}`
}

export function isDateKey(value: string | null): value is string {
  return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parseDateKey(value).getTime())
}

/** Monday-first week containing the date. */
export function weekKeys(key: string) {
  const d = parseDateKey(key)
  const monday = addDays(d, -((d.getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, i) => dateKey(addDays(monday, i)))
}

export function shiftDate(key: string, days: number) {
  return dateKey(addDays(parseDateKey(key), days))
}

/** Start and end for a new block: the next free quarter hour today, or 09:00 on other days. */
export function defaultSlot(key: string) {
  if (key !== dateKey()) return { start: 540, end: 600 }
  const start = Math.min(DAY_MINS - 60, Math.ceil(minutesOfDay() / SNAP_MINS) * SNAP_MINS)
  return { start, end: Math.min(DAY_MINS, start + 60) }
}

export interface Placement {
  lane: number
  lanes: number
}

/**
 * Side-by-side layout for overlapping blocks. Blocks that overlap (directly or through a chain)
 * form a cluster; each gets the first free lane, and every block in a cluster shares its lane count.
 */
export function layoutBlocks<T extends Pick<TimeBlock, 'id' | 'start' | 'end'>>(blocks: T[]) {
  const sorted = [...blocks].sort((a, b) => a.start - b.start || b.end - a.end)
  const out = new Map<string, Placement>()
  let cluster: { id: string; lane: number }[] = []
  let laneEnds: number[] = []
  let clusterEnd = -1

  const flush = () => {
    for (const c of cluster) out.set(c.id, { lane: c.lane, lanes: laneEnds.length })
    cluster = []
    laneEnds = []
    clusterEnd = -1
  }

  for (const b of sorted) {
    if (cluster.length && b.start >= clusterEnd) flush()
    let lane = laneEnds.findIndex((end) => end <= b.start)
    if (lane === -1) {
      lane = laneEnds.length
      laneEnds.push(b.end)
    } else {
      laneEnds[lane] = b.end
    }
    cluster.push({ id: b.id, lane })
    clusterEnd = Math.max(clusterEnd, b.end)
  }
  flush()
  return out
}

/** Planned minutes per day, counting overlapping time once. */
export function plannedMinutes(blocks: Pick<TimeBlock, 'start' | 'end'>[]) {
  const sorted = [...blocks].sort((a, b) => a.start - b.start)
  let total = 0
  let cursor = -1
  for (const b of sorted) {
    const from = Math.max(b.start, cursor)
    if (b.end > from) total += b.end - from
    cursor = Math.max(cursor, b.end)
  }
  return total
}

export function fmtTimer(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
