/**
 * What the engine has already fired, kept in localStorage and read fresh on every check,
 * so two open tabs never fire the same thing twice.
 */

const KEY = 'kairo:automations:ledger'
const KEEP_MS = 14 * 86400000
const MAX_KEYS = 800

interface Ledger {
  /** event key -> epoch ms it fired */
  fired: Record<string, number>
  /** automation id -> dateKey of the last scheduled fire */
  days: Record<string, string>
}

function read(): Ledger {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { fired: {}, days: {} }
    const parsed = JSON.parse(raw) as Partial<Ledger>
    return { fired: parsed.fired ?? {}, days: parsed.days ?? {} }
  } catch {
    return { fired: {}, days: {} }
  }
}

function write(ledger: Ledger) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ledger))
  } catch {
    /* storage full or unavailable: the in-run dedupe still prevents loops */
  }
}

const memory = new Set<string>()

/** Returns true the first time a key is claimed, false after that. */
export function claim(key: string, now = Date.now()) {
  if (memory.has(key)) return false
  const ledger = read()
  if (ledger.fired[key]) {
    memory.add(key)
    return false
  }
  ledger.fired[key] = now
  const entries = Object.entries(ledger.fired).filter(([, at]) => now - at < KEEP_MS)
  entries.sort((a, b) => b[1] - a[1])
  ledger.fired = Object.fromEntries(entries.slice(0, MAX_KEYS))
  write(ledger)
  memory.add(key)
  return true
}

export function hasClaimed(key: string) {
  return memory.has(key) || !!read().fired[key]
}

export function lastScheduledDay(automationId: string) {
  return read().days[automationId]
}

export function markScheduledDay(automationId: string, date: string) {
  const ledger = read()
  ledger.days[automationId] = date
  write(ledger)
}
