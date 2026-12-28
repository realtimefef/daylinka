import { dateKey, fmtClock, minutesOfDay } from '@/lib/utils'
import { useCompute } from '@/store/compute'
import { useTeam } from '@/store/team'
import { useAutomations, type Automation } from '@/store/automations'
import { readSource } from '@/features/analytics/source'
import { botTransitions, conditionOccurrences, pcTransitions, taskTransitions, type Occurrence } from './detect'
import { runAutomation } from './execute'
import { claim, hasClaimed, lastScheduledDay, markScheduledDay } from './ledger'

const TICK_MS = 30000
const FIRST_TICK_MS = 4000
/** A schedule this late (Daylinka was closed at the time) is recorded as skipped instead of run. */
const LATE_LIMIT_MINS = 120
/** Rate limit per automation, so a noisy event can never turn into a loop. */
const RATE_WINDOW_MS = 10 * 60000
const RATE_MAX = 6
const PER_AUTOMATION_PER_PASS = 3
const PER_PASS = 20

const recent = new Map<string, number[]>()
const pausedNoted = new Map<string, number>()

/** True when the automation has run too often lately; notes the pause in its run log once. */
function rateLimited(a: Automation, now: number) {
  const times = (recent.get(a.id) ?? []).filter((t) => now - t < RATE_WINDOW_MS)
  recent.set(a.id, times)
  if (times.length < RATE_MAX) return false
  if (now - (pausedNoted.get(a.id) ?? 0) > RATE_WINDOW_MS) {
    pausedNoted.set(a.id, now)
    useAutomations.getState().recordRun(a.id, {
      status: 'skipped',
      detail: `Held back for a few minutes: it already ran ${RATE_MAX} times in 10 minutes`,
    })
  }
  return true
}

function noteRun(a: Automation, now: number) {
  recent.set(a.id, [...(recent.get(a.id) ?? []), now])
}

function minutesOfIso(iso: string) {
  const d = new Date(iso)
  return d.getHours() * 60 + d.getMinutes()
}

function runSchedules(now: Date) {
  const today = dateKey(now)
  const nowMins = Math.floor(minutesOfDay(now))
  for (const a of useAutomations.getState().automations) {
    if (!a.enabled || a.trigger.kind !== 'schedule') continue
    const { time, days } = a.trigger
    if (!days.includes(now.getDay()) || nowMins < time) continue
    if (lastScheduledDay(a.id) === today) continue
    // Already ran at or after its time today (seed data, another device, or another tab)
    const ranToday = a.runs.some((r) => dateKey(new Date(r.at)) === today && minutesOfIso(r.at) >= time && !r.detail.startsWith('Run by hand'))
    markScheduledDay(a.id, today)
    if (ranToday) continue
    const created = new Date(a.createdAt)
    const existedAtTime = dateKey(created) < today || minutesOfIso(a.createdAt) <= time
    if (!existedAtTime) continue
    if (nowMins - time > LATE_LIMIT_MINS) {
      useAutomations.getState().recordRun(a.id, { status: 'skipped', detail: `Skipped because Daylinka wasn't open at ${fmtClock(time)}` })
      continue
    }
    if (rateLimited(a, now.getTime())) continue
    noteRun(a, now.getTime())
    runAutomation(a, { reason: 'schedule', headline: `Scheduled for ${fmtClock(time)}` })
  }
}

function runOccurrences(items: Occurrence[]) {
  if (!items.length) return
  const automations = useAutomations.getState().automations.filter((a) => a.enabled && a.trigger.kind === 'event')
  const perAutomation = new Map<string, number>()
  let total = 0
  for (const item of items) {
    for (const a of automations) {
      if (a.trigger.kind !== 'event' || a.trigger.event !== item.event) continue
      if (total >= PER_PASS || (perAutomation.get(a.id) ?? 0) >= PER_AUTOMATION_PER_PASS) continue
      const key = `${a.id}|${item.event}|${item.key}`
      // Held back events stay unclaimed, so conditions are picked up again on a later tick
      if (hasClaimed(key) || rateLimited(a, Date.now())) continue
      if (!claim(key)) continue
      noteRun(a, Date.now())
      perAutomation.set(a.id, (perAutomation.get(a.id) ?? 0) + 1)
      total++
      // Re-read so a run recorded a moment ago isn't overwritten
      const fresh = useAutomations.getState().automations.find((x) => x.id === a.id)
      if (fresh?.enabled) runAutomation(fresh, item.ctx)
    }
  }
}

/**
 * Starts the engine: a 30 s tick for schedules and conditions, plus store subscriptions
 * for transitions (a bot failing, a task moving to done, a PC stopping). Returns a stop function.
 */
export function startEngine() {
  let queue: Occurrence[] = []
  let flushTimer: ReturnType<typeof setTimeout> | null = null
  let running = false

  const flush = () => {
    flushTimer = null
    if (running) {
      flushTimer = setTimeout(flush, 50)
      return
    }
    running = true
    try {
      const items = queue
      queue = []
      runOccurrences(items)
    } catch {
      /* a failed pass shouldn't stop the engine */
    } finally {
      running = false
    }
  }

  // Transitions are queued and handled after the store update that caused them, never inside it
  const enqueue = (items: Occurrence[]) => {
    if (!items.length) return
    queue.push(...items)
    if (!flushTimer) flushTimer = setTimeout(flush, 0)
  }

  const tick = () => {
    if (running) return
    running = true
    try {
      const now = new Date()
      runSchedules(now)
      runOccurrences(conditionOccurrences(readSource(), now))
    } catch {
      /* one bad tick shouldn't stop the engine */
    } finally {
      running = false
    }
  }

  const unsubCompute = useCompute.subscribe((s, prev) => {
    if (s.bots === prev.bots && s.pcs === prev.pcs) return
    const members = useTeam.getState().members
    enqueue([...botTransitions(s.bots, prev.bots, members), ...pcTransitions(s.pcs, prev.pcs, members)])
  })
  const unsubTeam = useTeam.subscribe((s, prev) => {
    if (s.tasks === prev.tasks) return
    enqueue(taskTransitions(s.tasks, prev.tasks))
  })

  const first = setTimeout(tick, FIRST_TICK_MS)
  const interval = setInterval(tick, TICK_MS)

  return () => {
    clearTimeout(first)
    clearInterval(interval)
    if (flushTimer) clearTimeout(flushTimer)
    unsubCompute()
    unsubTeam()
  }
}
