import { PC_PLANS, activeHoursPerMonth, estimateMonthlyCost, type PcPlan, type PcPower } from '@/store/computeCatalog'
import { fmtMoney } from '@/lib/utils'

export type PowerId = 'always' | 'weekdays' | 'sleep'

/** The three power modes, with the defaults the app suggests for each. */
export const POWER_MODES: { id: PowerId; label: string; detail: string; power: PcPower }[] = [
  { id: 'always', label: 'Always on', detail: 'Runs 24×7, connected or not', power: { mode: 'always' } },
  { id: 'weekdays', label: 'Scheduled hours', detail: 'Weekdays from 08:00 to 20:00', power: { mode: 'schedule', start: 8 * 60, end: 20 * 60, days: [1, 2, 3, 4, 5] } },
  { id: 'sleep', label: 'Auto-sleep', detail: 'Sleeps after 30 minutes idle, wakes when you connect', power: { mode: 'autosleep', idleMins: 30 } },
]

export function powerById(id: PowerId) {
  return POWER_MODES.find((p) => p.id === id) ?? POWER_MODES[0]!
}

export function planById(id: PcPlan['id']) {
  return PC_PLANS.find((p) => p.id === id) ?? PC_PLANS[0]!
}

/** Monthly estimate for a plan under a power mode, as the app computes it. */
export function monthly(plan: PcPlan, id: PowerId) {
  return estimateMonthlyCost(plan.price, powerById(id).power)
}

export function hoursOn(id: PowerId) {
  return Math.round(activeHoursPerMonth(powerById(id).power))
}

/** Disk is billed all month; compute only while the machine is on. Mirrors the store. */
export function breakdown(plan: PcPlan, id: PowerId) {
  const storage = Math.round(plan.price * 0.15 * 100) / 100
  const total = monthly(plan, id)
  return { storage, compute: Math.round((total - storage) * 100) / 100, total, hours: hoursOn(id) }
}

export function usd(n: number) {
  return fmtMoney(n)
}

export function planSpec(plan: PcPlan) {
  return `${plan.vcpu} vCPU, ${plan.ramGb} GB memory, ${plan.storageGb} GB disk${plan.gpu ? `, ${plan.gpu}` : ''}`
}
