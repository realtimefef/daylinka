import { ComparisonTable } from '../../blocks'
import { BOT_ADDON, PC_PLANS, PLANS, STORAGE_INCLUDED, SUPPORT_TIERS, usd } from './plans'

type Row = { group: string } | { label: string; values: (string | boolean)[] }

const cheapestPc = Math.min(...PC_PLANS.map((p) => p.price))
const [standard, business, enterprise] = [SUPPORT_TIERS[0]!, SUPPORT_TIERS[1]!, SUPPORT_TIERS[2]!]

/** Every feature, plan by plan. Values stay consistent with the plan cards and the add-on prices. */
export const COMPARISON_ROWS: Row[] = [
  { group: 'Meet' },
  { label: 'People in one room', values: ['100', '100', '300', '300'] },
  { label: 'Meeting, interview and classroom rooms', values: [true, true, true, true] },
  { label: 'Shared code editor in 7 languages', values: [true, true, true, true] },
  { label: 'Whiteboard with pages and PDF export', values: [true, true, true, true] },
  { label: 'Classroom host controls', values: [true, true, true, true] },
  { label: 'Password-protected rooms', values: [true, true, true, true] },
  { label: 'Invite-only private rooms', values: [false, true, true, true] },
  { label: 'Question bank and interview kits', values: [false, false, true, true] },
  { label: 'Scheduling with invite tracking', values: [true, true, true, true] },
  { label: 'Guests join from a link, free', values: [true, true, true, true] },

  { group: 'Team' },
  { label: 'Members in the workspace', values: ['Just you', 'Just you', 'Unlimited', 'Unlimited'] },
  { label: 'Messages, channels and calls', values: [false, false, true, true] },
  { label: 'People directory and org chart', values: [false, false, true, true] },
  { label: 'Team tasks and workload view', values: [false, false, true, true] },
  { label: 'Daily reports and reminders', values: [false, false, true, true] },
  { label: 'Analytics on delivery and team health', values: [false, false, true, true] },

  { group: 'Compute' },
  { label: 'Bots included', values: ['1 scheduled, 100 hours', '3 always-on', '10 always-on', 'Custom'] },
  { label: 'Extra always-on bots', values: [false, `${usd(BOT_ADDON.alwaysOn)} each a month`, `${usd(BOT_ADDON.alwaysOn)} each a month`, 'Custom'] },
  { label: 'Live logs, secrets and rollback', values: [true, true, true, true] },
  { label: 'Cloud PCs', values: ['20 hours a month', `From ${usd(cheapestPc)} a month`, `From ${usd(cheapestPc)} a month`, 'Private regions too'] },
  { label: 'GPU workstations', values: [false, true, true, true] },
  { label: 'Snapshots and restore', values: [true, true, true, true] },
  { label: 'Automations', values: ['5 rules', '25 rules', 'Unlimited', 'Unlimited'] },
  { label: 'Storage', values: [STORAGE_INCLUDED.student, STORAGE_INCLUDED.personal, STORAGE_INCLUDED.business, STORAGE_INCLUDED.enterprise] },

  { group: 'Organize' },
  { label: 'Student manager: courses, timetable, exams', values: [true, true, true, true] },
  { label: 'Personal manager: bills, documents, dates', values: [false, true, true, true] },
  { label: 'Business manager: clients, projects, invoices', values: [false, false, true, true] },
  { label: 'Tracker: habits, money, health, goals', values: [true, true, true, true] },
  { label: 'Daily planner, focus timer and journal', values: [true, true, true, true] },
  { label: 'Calendar with ICS export', values: [true, true, true, true] },
  { label: 'Assistant', values: [true, true, true, true] },

  { group: 'Security and admin' },
  { label: 'Two-step verification', values: [true, true, true, true] },
  { label: 'API keys', values: [true, true, true, true] },
  { label: 'Choose your data region', values: [true, true, true, true] },
  { label: 'Admin roles and usage reports', values: [false, false, true, true] },
  { label: 'Spend limits for compute', values: [false, false, 'Workspace limit', 'Per team and person'] },
  { label: 'Single sign-on with SAML or OIDC', values: [false, false, false, true] },
  { label: 'SCIM provisioning', values: [false, false, false, true] },
  { label: 'Audit log with export', values: [false, false, false, true] },
  { label: 'Data residency for each product', values: [false, false, false, true] },
  { label: 'Customer-managed encryption keys', values: [false, false, false, true] },
  { label: 'Retention controls', values: [false, false, false, true] },
  { label: 'Uptime SLA', values: [false, false, false, '99.95%'] },

  { group: 'Support' },
  { label: 'Help center and guides', values: [true, true, true, true] },
  { label: 'Email replies', values: [standard.normal, standard.normal, business.normal, enterprise.normal] },
  { label: 'Urgent issues', values: [false, false, business.urgent, enterprise.urgent] },
  { label: 'Setup help', values: [false, false, 'Setup call, 10+ members', 'Rollout plan and training'] },
  { label: 'Named support lead', values: [false, false, false, true] },
  { label: 'Payment', values: ['Free', 'Card', 'Card, or invoice yearly', 'Annual invoice'] },
]

export function PlanComparison() {
  return (
    <ComparisonTable
      caption="Features included in each Daylinka plan"
      columns={PLANS.map((p) => p.name)}
      highlight={PLANS.findIndex((p) => p.id === 'business')}
      rows={COMPARISON_ROWS}
    />
  )
}
