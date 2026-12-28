import { addDays, dateKey } from '@/lib/utils'

/** Small seeded generator so mockup data is the same on every render. */
export function rng(seed: number) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/**
 * Last `days` days of a habit done on roughly `chance` (by weekday) of days, as dateKey -> 1..3.
 * The most recent `streak` days are always done and the day before them is not.
 */
export function habitHistory(days: number, chance: number[], seed: number, streak = 0) {
  const r = rng(seed)
  const out: Record<string, number> = {}
  for (let i = 0; i < days; i++) {
    const d = addDays(new Date(), -i)
    const level = 1 + Math.floor(r() * 3)
    const done = i < streak || (i > streak && r() < (chance[d.getDay()] ?? 0.5))
    if (done) out[dateKey(d)] = level
  }
  return out
}

/** 30 short date labels ending today. */
export function last30Labels() {
  return Array.from({ length: 30 }, (_, i) => {
    const d = addDays(new Date(), i - 29)
    return `${d.toLocaleDateString(undefined, { month: 'short' })} ${d.getDate()}`
  })
}

export function series(n: number, base: number, spread: number, seed: number, digits = 1) {
  const r = rng(seed)
  const f = 10 ** digits
  return Array.from({ length: n }, () => Math.round((base + (r() - 0.5) * 2 * spread) * f) / f)
}
