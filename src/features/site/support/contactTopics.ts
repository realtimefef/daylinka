import { SUPPORT_TIERS } from '../pricing/parts/plans'

export type TopicId = 'account' | 'meet' | 'messages' | 'tasks' | 'bots' | 'pcs' | 'organize' | 'billing' | 'settings' | 'security' | 'server' | 'other'

/** Topics on the contact form, each with the guides most likely to answer it. */
export const TOPICS: { id: TopicId; label: string; articles: string[] }[] = [
  { id: 'account', label: 'Signing in and my account', articles: ['create-an-account', 'appearance-and-notifications', 'sync-across-devices'] },
  { id: 'meet', label: 'Meet and video rooms', articles: ['join-a-room', 'create-and-schedule-rooms', 'teach-a-class'] },
  { id: 'messages', label: 'Messages and people', articles: ['channels-and-direct-messages', 'availability-and-status', 'people-directory-and-workload'] },
  { id: 'tasks', label: 'Tasks, reports and analytics', articles: ['assign-and-track-team-tasks', 'write-your-daily-report', 'understand-analytics'] },
  { id: 'bots', label: 'Bot runner and automations', articles: ['deploy-a-bot', 'bot-schedules', 'create-an-automation'] },
  { id: 'pcs', label: 'Cloud PCs', articles: ['create-a-cloud-pc', 'use-the-cloud-desktop', 'cloud-pc-costs-snapshots-resize'] },
  { id: 'organize', label: 'Manager, tracker, planner or calendar', articles: ['plan-your-day', 'calendar-and-ics-export', 'tracker-habits-money-health'] },
  { id: 'billing', label: 'Plans and billing', articles: ['plans-and-billing', 'cloud-pc-costs-snapshots-resize', 'invite-people-and-manage-roles'] },
  { id: 'settings', label: 'Time zone, theme and notifications', articles: ['change-your-time-zone', 'appearance-and-notifications', 'workspace-modes'] },
  { id: 'security', label: 'Security, roles and invites', articles: ['invite-people-and-manage-roles', 'security-settings', 'review-the-audit-log'] },
  { id: 'server', label: 'Sync, the server or self-hosting', articles: ['sync-across-devices', 'export-your-data', 'invite-people-and-manage-roles'] },
  { id: 'other', label: 'Something else', articles: ['find-your-way-around', 'keyboard-shortcuts', 'use-the-assistant'] },
]

export type Priority = 'low' | 'normal' | 'high' | 'urgent'

export const PRIORITIES: { id: Priority; label: string; text: string }[] = [
  { id: 'low', label: 'Low', text: 'A question, or something small that doesn’t stop your work.' },
  { id: 'normal', label: 'Normal', text: 'Something isn’t working as expected, but you have a workaround.' },
  { id: 'high', label: 'High', text: 'A feature you rely on is broken for you or your team, with no workaround.' },
  { id: 'urgent', label: 'Urgent', text: 'Daylinka is down, or data seems to be missing for your whole workspace.' },
]

/** First-reply and urgent-issue targets by plan, read as "First reply …" and "Urgent issues …". Taken from the support tiers on the pricing page so the two never disagree. */
const within = (target: string) => `within ${target.charAt(0).toLowerCase()}${target.slice(1)}`
const tier = (name: string) => SUPPORT_TIERS.find((t) => t.name === name)!

export const RESPONSE_TIMES: { plan: string; firstReply: string; urgent: string }[] = [
  { plan: 'Free', firstReply: within(tier('Standard').normal), urgent: within(tier('Standard').urgent) },
  { plan: 'Personal', firstReply: within(tier('Standard').normal), urgent: within(tier('Standard').urgent) },
  { plan: 'Business', firstReply: within(tier('Business').normal), urgent: within(tier('Business').urgent) },
  { plan: 'Enterprise', firstReply: within(tier('Enterprise').normal), urgent: within(tier('Enterprise').urgent) },
]
