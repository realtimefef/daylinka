import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { uid } from '@/lib/utils'
import { syncedJSONStorage, syncStore } from '@/lib/sync'

export type MemberRole = 'Owner' | 'Admin' | 'Member' | 'Guest'

export interface WorkspaceMember {
  id: string
  name: string
  email: string
  role: MemberRole
  status: 'active' | 'invited' | 'suspended'
  lastActive?: string
  sso: boolean
}

export interface ApiKey {
  id: string
  name: string
  prefix: string
  scopes: string[]
  createdAt: string
  lastUsed?: string
}

export interface SignInSession {
  id: string
  device: string
  location: string
  ip: string
  lastSeen: string
  current: boolean
}

export interface AuditEvent {
  id: string
  at: string
  actor: string
  action: string
  target: string
  area: 'Access' | 'Meet' | 'Compute' | 'Billing' | 'Workspace'
  ip: string
}

export interface NotificationPrefs {
  [key: string]: { email: boolean; push: boolean }
}

interface WorkspaceState {
  region: string
  members: WorkspaceMember[]
  apiKeys: ApiKey[]
  sessions: SignInSession[]
  audit: AuditEvent[]
  twoFactor: boolean
  sso: { enabled: boolean; enforced: boolean; protocol: 'saml' | 'oidc'; domain: string; metadataUrl: string }
  prefs: NotificationPrefs
  setRegion: (region: string) => void
  inviteMember: (email: string, role: MemberRole) => void
  setRole: (id: string, role: MemberRole) => void
  removeMember: (id: string) => void
  createKey: (name: string, scopes: string[]) => string
  revokeKey: (id: string) => void
  endSession: (id: string) => void
  setTwoFactor: (on: boolean) => void
  updateSso: (patch: Partial<WorkspaceState['sso']>) => void
  setPref: (key: string, channel: 'email' | 'push', on: boolean) => void
  log: (action: string, target: string, area: AuditEvent['area'], actor?: string) => void
}

const ago = (mins: number) => new Date(Date.now() - mins * 60000).toISOString()

const seedAudit: AuditEvent[] = [
  { id: 'a1', at: ago(6), actor: 'Alex Morgan', action: 'Signed in with SSO', target: 'Chrome on Windows', area: 'Access', ip: '203.0.113.24' },
  { id: 'a2', at: ago(18), actor: 'System', action: 'Restarted bot after crash', target: 'price-watcher', area: 'Compute', ip: 'internal' },
  { id: 'a3', at: ago(42), actor: 'Dana Whitfield', action: 'Created room', target: 'Frontend interview, round 2', area: 'Meet', ip: '198.51.100.7' },
  { id: 'a4', at: ago(95), actor: 'Alex Morgan', action: 'Deployed version v14', target: 'support-bot', area: 'Compute', ip: '203.0.113.24' },
  { id: 'a5', at: ago(190), actor: 'Ryan Mitchell', action: 'Created snapshot', target: 'Studio workstation', area: 'Compute', ip: '192.0.2.61' },
  { id: 'a6', at: ago(300), actor: 'Alex Morgan', action: 'Changed role to Admin', target: 'Dana Whitfield', area: 'Workspace', ip: '203.0.113.24' },
  { id: 'a7', at: ago(1440), actor: 'Alex Morgan', action: 'Updated payment method', target: 'Card ending 4242', area: 'Billing', ip: '203.0.113.24' },
  { id: 'a8', at: ago(1600), actor: 'Megan Taylor', action: 'Joined workspace from invite', target: 'megan@northwind.example', area: 'Access', ip: '198.51.100.90' },
  { id: 'a9', at: ago(2900), actor: 'Ryan Mitchell', action: 'Started cloud PC', target: 'GPU render box', area: 'Compute', ip: '192.0.2.61' },
  { id: 'a10', at: ago(4100), actor: 'Alex Morgan', action: 'Enabled two-step verification', target: 'Workspace policy', area: 'Access', ip: '203.0.113.24' },
]

export const PREF_KEYS = [
  { key: 'meet', label: 'Meetings and invites', description: 'Invites, responses and reminders 10 minutes before a session.' },
  { key: 'bots', label: 'Bot runner', description: 'Crashes, restarts and failed deploys.' },
  { key: 'pcs', label: 'Cloud PCs', description: 'Machines starting, stopping and finishing snapshots.' },
  { key: 'manager', label: 'Due dates', description: 'Tasks, assignments, invoices and bills that are due soon or overdue.' },
  { key: 'tracker', label: 'Tracker nudges', description: 'An evening reminder when a habit is still unchecked.' },
  { key: 'billing', label: 'Billing', description: 'Receipts, failed payments and spend limits.' },
]

export const useWorkspace = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      region: 'Frankfurt (eu-central)',
      members: [
        { id: 'm1', name: 'Alex Morgan', email: 'alex@northwind.example', role: 'Owner', status: 'active', lastActive: ago(2), sso: true },
        { id: 'm2', name: 'Dana Whitfield', email: 'dana@northwind.example', role: 'Admin', status: 'active', lastActive: ago(40), sso: true },
        { id: 'm3', name: 'Ryan Mitchell', email: 'ryan@northwind.example', role: 'Member', status: 'active', lastActive: ago(190), sso: true },
        { id: 'm4', name: 'Megan Taylor', email: 'megan@northwind.example', role: 'Member', status: 'active', lastActive: ago(1500), sso: false },
        { id: 'm5', name: 'Jordan Ellis', email: 'jordan.ellis@contractor.example', role: 'Guest', status: 'active', lastActive: ago(4300), sso: false },
        { id: 'm6', name: 'sofia@northwind.example', email: 'sofia@northwind.example', role: 'Member', status: 'invited', sso: false },
      ],
      apiKeys: [
        { id: 'k1', name: 'CI deploys', prefix: 'kai_live_7Hq2', scopes: ['bots:deploy', 'bots:read'], createdAt: ago(60 * 24 * 40), lastUsed: ago(95) },
        { id: 'k2', name: 'Calendar sync', prefix: 'kai_live_c91X', scopes: ['meet:read'], createdAt: ago(60 * 24 * 120), lastUsed: ago(60 * 24 * 3) },
      ],
      sessions: [
        { id: 's1', device: 'Chrome on Windows', location: 'Berlin, Germany', ip: '203.0.113.24', lastSeen: ago(0), current: true },
        { id: 's2', device: 'Daylinka for iPhone', location: 'Berlin, Germany', ip: '203.0.113.88', lastSeen: ago(130), current: false },
        { id: 's3', device: 'Firefox on Ubuntu', location: 'Lisbon, Portugal', ip: '198.51.100.31', lastSeen: ago(60 * 24 * 4), current: false },
      ],
      audit: seedAudit,
      twoFactor: true,
      sso: { enabled: true, enforced: false, protocol: 'saml', domain: 'northwind.example', metadataUrl: 'https://idp.northwind.example/saml/metadata' },
      prefs: Object.fromEntries(PREF_KEYS.map((p) => [p.key, { email: p.key !== 'tracker', push: true }])),

      setRegion: (region) => {
        set({ region })
        get().log('Changed data region', region, 'Workspace')
      },
      inviteMember: (email, role) => {
        set({ members: [...get().members, { id: uid('m'), name: email, email, role, status: 'invited', sso: false }] })
        get().log('Invited member', email, 'Access')
      },
      setRole: (id, role) => {
        const m = get().members.find((x) => x.id === id)
        set({ members: get().members.map((x) => (x.id === id ? { ...x, role } : x)) })
        if (m) get().log(`Changed role to ${role}`, m.name, 'Workspace')
      },
      removeMember: (id) => {
        const m = get().members.find((x) => x.id === id)
        set({ members: get().members.filter((x) => x.id !== id) })
        if (m) get().log('Removed member', m.name, 'Access')
      },
      createKey: (name, scopes) => {
        const secret = `kai_live_${Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 32)}`
        set({ apiKeys: [{ id: uid('k'), name, prefix: secret.slice(0, 13), scopes, createdAt: new Date().toISOString() }, ...get().apiKeys] })
        get().log('Created API key', name, 'Access')
        return secret
      },
      revokeKey: (id) => {
        const k = get().apiKeys.find((x) => x.id === id)
        set({ apiKeys: get().apiKeys.filter((x) => x.id !== id) })
        if (k) get().log('Revoked API key', k.name, 'Access')
      },
      endSession: (id) => {
        const s = get().sessions.find((x) => x.id === id)
        set({ sessions: get().sessions.filter((x) => x.id !== id) })
        if (s) get().log('Signed out session', s.device, 'Access')
      },
      setTwoFactor: (on) => {
        set({ twoFactor: on })
        get().log(on ? 'Enabled two-step verification' : 'Turned off two-step verification', 'Your account', 'Access')
      },
      updateSso: (patch) => {
        set({ sso: { ...get().sso, ...patch } })
        get().log('Updated single sign-on settings', get().sso.domain, 'Access')
      },
      setPref: (key, channel, on) => set({ prefs: { ...get().prefs, [key]: { ...get().prefs[key]!, [channel]: on } } }),
      log: (action, target, area, actor = 'Alex Morgan') =>
        set({ audit: [{ id: uid('a'), at: new Date().toISOString(), actor, action, target, area, ip: '203.0.113.24' }, ...get().audit].slice(0, 200) }),
    }),
    { name: 'kairo:workspace', storage: syncedJSONStorage },
  ),
)
syncStore(useWorkspace)
