import { isoDay } from '../support/format'

/**
 * Components, incidents and the 90-day history shown on the status page.
 * History is derived from the incident list, so the bars, the uptime figures and the
 * incident reports always agree. Everything here is deterministic for a given day.
 */

export type ComponentId = 'web' | 'api' | 'realtime' | 'assistant' | 'bots' | 'pcs'

export type DayStatus = 'operational' | 'degraded' | 'partial' | 'major' | 'maintenance' | 'nodata'

export interface StatusComponent {
  id: ComponentId
  name: string
  description: string
  /** First day with history, "2026-07-01". Earlier days show as no data. */
  since?: string
}

export const COMPONENTS: StatusComponent[] = [
  { id: 'web', name: 'Web app', description: 'The Daylinka app and this website' },
  { id: 'api', name: 'API', description: 'Accounts, workspaces, invites and sync', since: '2026-07-01' },
  { id: 'realtime', name: 'Realtime', description: 'Video room signaling, chat, typing and presence', since: '2026-07-01' },
  { id: 'assistant', name: 'Assistant model', description: 'Answers from the hosted Claude model', since: '2026-10-08' },
  { id: 'bots', name: 'Bot runner', description: 'Bot status, alerts and scheduled runs' },
  { id: 'pcs', name: 'Cloud PCs', description: 'Power, the in-browser desktop and snapshots' },
]

export type Impact = 'degraded' | 'partial' | 'major' | 'maintenance'

export interface IncidentUpdate {
  /** ISO time in UTC */
  at: string
  label: 'Investigating' | 'Identified' | 'Monitoring' | 'Resolved' | 'Scheduled' | 'In progress' | 'Completed'
  text: string
}

export interface Incident {
  id: string
  title: string
  impact: Impact
  components: ComponentId[]
  /** When the impact started and ended (UTC) */
  start: string
  end: string
  /** Newest first */
  updates: IncidentUpdate[]
}

export const INCIDENTS: Incident[] = [
  {
    id: 'assistant-slow-2026-10-19',
    title: 'Slow and failing assistant answers',
    impact: 'degraded',
    components: ['assistant'],
    start: '2026-10-19T14:05:00Z',
    end: '2026-10-19T15:52:00Z',
    updates: [
      { at: '2026-10-19T15:52:00Z', label: 'Resolved', text: 'Answers are back to their usual speed and no requests have failed for 40 minutes.' },
      {
        at: '2026-10-19T14:40:00Z',
        label: 'Identified',
        text: 'Our model provider is limiting requests during a spike in demand. Questions that can’t be answered by the model are answered by the built-in engine on your device.',
      },
      {
        at: '2026-10-19T14:05:00Z',
        label: 'Investigating',
        text: 'The assistant is taking much longer than usual, and some questions return “The assistant model is handling too many requests.” We’re looking into it.',
      },
    ],
  },
  {
    id: 'realtime-drops-2026-10-14',
    title: 'Realtime connections dropping after a deploy',
    impact: 'partial',
    components: ['realtime'],
    start: '2026-10-14T08:12:00Z',
    end: '2026-10-14T09:30:00Z',
    updates: [
      { at: '2026-10-14T09:30:00Z', label: 'Resolved', text: 'Connections have been stable for 45 minutes. Changes saved during the incident synced normally.' },
      { at: '2026-10-14T08:47:00Z', label: 'Monitoring', text: 'The rollback is live and connections are staying up. We’re watching reconnect rates.' },
      {
        at: '2026-10-14T08:31:00Z',
        label: 'Identified',
        text: 'A configuration change in this morning’s deploy shortened the WebSocket heartbeat, so healthy connections were closed as unresponsive. We’re rolling it back.',
      },
      {
        at: '2026-10-14T08:12:00Z',
        label: 'Investigating',
        text: 'Some people are being disconnected from video rooms and chat every few minutes. Rooms reconnect on their own, but calls drop briefly.',
      },
    ],
  },
  {
    id: 'db-maintenance-2026-09-03',
    title: 'Scheduled maintenance: database disk upgrade',
    impact: 'maintenance',
    components: ['api', 'realtime'],
    start: '2026-09-03T02:00:00Z',
    end: '2026-09-03T02:14:00Z',
    updates: [
      { at: '2026-09-03T02:14:00Z', label: 'Completed', text: 'The move finished in 14 minutes and sync resumed on its own. No data was affected.' },
      { at: '2026-09-03T02:00:00Z', label: 'In progress', text: 'Sign-in and sync are paused while the database moves to its new disk. Changes you make stay on your device.' },
      {
        at: '2026-08-31T10:00:00Z',
        label: 'Scheduled',
        text: 'On September 3 from 02:00 to 02:20 UTC we’ll move the database to a larger disk. Sign-in and sync will pause for up to 20 minutes; everything you change stays on your device and syncs afterwards.',
      },
    ],
  },
  {
    id: 'sync-delays-2026-08-18',
    title: 'Sync delays for large workspaces',
    impact: 'degraded',
    components: ['api'],
    start: '2026-08-18T16:20:00Z',
    end: '2026-08-18T19:05:00Z',
    updates: [
      { at: '2026-08-18T19:05:00Z', label: 'Resolved', text: 'Sync is working normally for every workspace. Affected owners have steps to archive older items.' },
      {
        at: '2026-08-18T18:10:00Z',
        label: 'Monitoring',
        text: 'A fix is live: when a save is too large, the app now names the area that’s over the limit instead of retrying quietly.',
      },
      {
        at: '2026-08-18T16:58:00Z',
        label: 'Identified',
        text: 'A few workspaces with very long message histories reached the 2 MB limit per area, so their saves were rejected and retried.',
      },
      { at: '2026-08-18T16:20:00Z', label: 'Investigating', text: 'Some workspaces are seeing changes take several minutes to reach other devices.' },
    ],
  },
]

const SEVERITY: Record<DayStatus, number> = { nodata: 0, operational: 1, maintenance: 2, degraded: 3, partial: 4, major: 5 }

export interface DayRecord {
  date: string
  status: DayStatus
  incidents: Incident[]
}

/** The last `count` UTC days, oldest first, ending today. */
export function lastDays(count: number, now = Date.now()) {
  return Array.from({ length: count }, (_, i) => isoDay(new Date(now - (count - 1 - i) * 86_400_000)))
}

function incidentDays(incident: Incident) {
  const days: string[] = []
  for (let t = Date.parse(incident.start.slice(0, 10)); t <= Date.parse(incident.end); t += 86_400_000) days.push(isoDay(new Date(t)))
  return days
}

/** One record per day for a component: the worst status of the incidents that touched it. */
export function history(component: StatusComponent, days: string[]): DayRecord[] {
  return days.map((date) => {
    if (component.since && date < component.since) return { date, status: 'nodata', incidents: [] }
    const incidents = INCIDENTS.filter((i) => i.components.includes(component.id) && incidentDays(i).includes(date))
    const status = incidents.reduce<DayStatus>((worst, i) => (SEVERITY[i.impact] > SEVERITY[worst] ? i.impact : worst), 'operational')
    return { date, status, incidents }
  })
}

/** Share of time up over the days with data. Partial and major outages count as down; maintenance and slowdowns don't. */
export function uptimePercent(component: StatusComponent, days: DayRecord[]) {
  const withData = days.filter((d) => d.status !== 'nodata')
  if (!withData.length) return null
  const first = Date.parse(withData[0]!.date)
  const last = Date.parse(withData[withData.length - 1]!.date) + 86_400_000
  let downMinutes = 0
  for (const i of INCIDENTS) {
    if (!i.components.includes(component.id) || (i.impact !== 'partial' && i.impact !== 'major')) continue
    const s = Math.max(first, Date.parse(i.start))
    const e = Math.min(last, Date.parse(i.end))
    if (e > s) downMinutes += (e - s) / 60_000
  }
  return 100 * (1 - downMinutes / (withData.length * 1440))
}

export function formatUptime(value: number | null) {
  if (value === null) return 'No data yet'
  if (value >= 99.995) return '100% uptime'
  return `${(Math.floor(value * 100) / 100).toFixed(2)}% uptime`
}

export const REGIONS: { name: string; code: string; runs: string; kind: 'server' | 'pcs' }[] = [
  { name: 'Singapore', code: 'ap-southeast', runs: 'Web app, API, realtime and assistant', kind: 'server' },
  { name: 'US East', code: 'us-east', runs: 'Cloud PCs', kind: 'pcs' },
  { name: 'US West', code: 'us-west', runs: 'Cloud PCs', kind: 'pcs' },
  { name: 'Frankfurt', code: 'eu-central', runs: 'Cloud PCs', kind: 'pcs' },
  { name: 'London', code: 'eu-west', runs: 'Cloud PCs', kind: 'pcs' },
  { name: 'Tokyo', code: 'ap-northeast', runs: 'Cloud PCs', kind: 'pcs' },
  { name: 'Singapore', code: 'ap-southeast', runs: 'Cloud PCs', kind: 'pcs' },
  { name: 'Sydney', code: 'ap-southeast-2', runs: 'Cloud PCs', kind: 'pcs' },
  { name: 'São Paulo', code: 'sa-east', runs: 'Cloud PCs', kind: 'pcs' },
]
