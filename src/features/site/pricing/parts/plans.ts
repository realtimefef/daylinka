import { PC_PLANS, activeHoursPerMonth, estimateMonthlyCost, type PcPower } from '@/store/computeCatalog'

/**
 * Plan and add-on prices for the public site. The pricing page, the solution pages and the
 * enterprise page all read from here so a price changes in one place. Plan prices match the
 * landing page pricing section; cloud PC prices come from the compute catalog.
 */

export type PlanId = 'student' | 'personal' | 'business' | 'enterprise'
export type Billing = 'monthly' | 'yearly'

export interface PlanInfo {
  id: PlanId
  name: string
  /** USD per month on monthly billing. null means a custom annual agreement. */
  monthly: number | null
  unit: string
  pitch: string
  bestFor: string
  cta: { label: string; to: string }
  /** Personal and Business start with a 14-day trial */
  trial: boolean
  features: string[]
}

export const PLANS: PlanInfo[] = [
  {
    id: 'student',
    name: 'Student',
    monthly: 0,
    unit: 'with a school email',
    pitch: 'For classes, group projects and self-study.',
    bestFor: 'Anyone enrolled at a school, college or university',
    cta: { label: 'Start free', to: '/register' },
    trial: false,
    features: ['Rooms for up to 100 people', 'Student manager, tracker and planner', '1 scheduled bot, 100 runtime hours', '20 cloud PC hours each month'],
  },
  {
    id: 'personal',
    name: 'Personal',
    monthly: 8,
    unit: 'per month',
    pitch: 'For freelancers and anyone running their own life admin.',
    bestFor: 'One person with bills, documents, habits and side projects',
    cta: { label: 'Start 14-day trial', to: '/register' },
    trial: true,
    features: ['Everything in Student', '3 always-on bots', 'Documents vault and bill reminders', 'Personal workspace with private rooms'],
  },
  {
    id: 'business',
    name: 'Business',
    monthly: 18,
    unit: 'per member, per month',
    pitch: 'For teams that hire, teach, sell and ship.',
    bestFor: 'Teams from 2 to a few hundred people',
    cta: { label: 'Start 14-day trial', to: '/register' },
    trial: true,
    features: [
      'Everything in Personal',
      'Rooms for up to 300 people',
      'Interview kits and question bank',
      '10 always-on bots per workspace',
      'Clients, projects and invoices',
      'Admin roles and usage reports',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthly: null,
    unit: 'annual agreement',
    pitch: 'For organizations with security and compliance needs.',
    bestFor: 'Organizations with an identity provider and a security review',
    cta: { label: 'Talk to sales', to: '/company/contact' },
    trial: false,
    features: ['Everything in Business', 'SSO, SCIM and audit log', 'Data residency and customer-managed keys', 'Private regions for cloud PCs', '99.95% SLA and a named support lead'],
  },
]

export function planById(id: PlanId) {
  return PLANS.find((p) => p.id === id)!
}

/** Yearly billing charges 10 months for 12. */
export const YEARLY_MONTHS_CHARGED = 10

/** What one month costs on the chosen billing period. */
export function monthlyEquivalent(monthly: number, billing: Billing) {
  return billing === 'yearly' ? (monthly * YEARLY_MONTHS_CHARGED) / 12 : monthly
}

/** "$18", "$6.67", "$1,240" — always US dollars, cents only when there are any. */
export function usd(n: number, alwaysCents = false) {
  const whole = Math.abs(n - Math.round(n)) < 0.005
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: whole && !alwaysCents ? 0 : 2,
    maximumFractionDigits: whole && !alwaysCents ? 0 : 2,
  }).format(whole && !alwaysCents ? Math.round(n) : n)
}

/* ------------------------------------------------------------------ */
/* Add-ons                                                             */
/* ------------------------------------------------------------------ */

export const BOT_ADDON = {
  /** Each always-on bot beyond the plan, per month */
  alwaysOn: 5,
  /** Scheduled runtime beyond the plan, per block of hours */
  scheduledBlock: 2,
  scheduledBlockHours: 100,
}

export const STORAGE_ADDON = {
  /** Per 100 GB per month */
  per100Gb: 4,
}

export const STORAGE_INCLUDED: Record<PlanId, string> = {
  student: '20 GB',
  personal: '100 GB',
  business: '50 GB per member',
  enterprise: 'Custom',
}

export interface PcSchedule {
  id: 'always' | 'workday' | 'sleep'
  label: string
  short: string
  power: PcPower
}

export const PC_SCHEDULES: PcSchedule[] = [
  { id: 'always', label: 'Always on, 24×7', short: 'Always on', power: { mode: 'always' } },
  { id: 'workday', label: 'Weekdays 08:00–20:00', short: 'Working hours', power: { mode: 'schedule', start: 8 * 60, end: 20 * 60, days: [1, 2, 3, 4, 5] } },
  { id: 'sleep', label: 'Sleeps after 30 minutes idle', short: 'Auto-sleep', power: { mode: 'autosleep', idleMins: 30 } },
]

export { PC_PLANS }

/** Monthly cost of one machine on a schedule. Disk is billed all month, compute only while on. */
export function pcMonthly(price: number, schedule: PcSchedule) {
  return estimateMonthlyCost(price, schedule.power)
}

export function pcHours(schedule: PcSchedule) {
  return Math.round(activeHoursPerMonth(schedule.power))
}

/** Disk share of the machine price, billed even while the machine is off. */
export function pcDiskOnly(price: number) {
  return Math.round(price * 0.15 * 100) / 100
}

/* ------------------------------------------------------------------ */
/* Support                                                             */
/* ------------------------------------------------------------------ */

export interface SupportTier {
  name: string
  plans: string
  normal: string
  urgent: string
  channels: string
  extras: string[]
}

export const SUPPORT_TIERS: SupportTier[] = [
  {
    name: 'Standard',
    plans: 'Student and Personal',
    normal: 'One business day',
    urgent: 'One business day',
    channels: 'Help center and email',
    extras: ['Guides for every product', 'Status page and incident updates'],
  },
  {
    name: 'Business',
    plans: 'Business',
    normal: 'One business day',
    urgent: '4 hours, weekdays',
    channels: 'Email, with urgent issues jumping the queue',
    extras: ['Setup call for workspaces of 10 or more', 'Help moving bots and machines across'],
  },
  {
    name: 'Enterprise',
    plans: 'Enterprise',
    normal: '8 business hours',
    urgent: '1 hour, 24×7',
    channels: 'Email, a shared channel and a phone bridge for incidents',
    extras: ['A named support lead', 'Rollout plan and admin training', 'Quarterly service reviews'],
  },
]
