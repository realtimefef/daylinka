import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { uid } from '@/lib/utils'
import { ApiError, api, getToken, setToken, useServer } from '@/lib/api'
import { stopSync } from '@/lib/sync'
import { beginServerSync } from '@/lib/bootstrap'
import { toast } from '@/components/ui/Toast'
import { DEFAULT_TIME_ZONE } from '@/lib/timezone'

export type Persona = 'student' | 'business' | 'personal'
export type Plan = 'Free' | 'Personal' | 'Business' | 'Enterprise'

export interface User {
  id: string
  name: string
  email: string
  username: string
  persona: Persona
  org: string
  role: 'Owner' | 'Admin' | 'Member' | 'Guest'
  plan: Plan
  phone?: string
  timezone: string
  createdAt: string
  /** Set for accounts stored on the Daylinka server; local and demo accounts don't have one. */
  workspaceId?: string
}

export interface SignUpInput {
  name: string
  email: string
  password: string
  persona: Persona
  org?: string
  /** Token from an invite link (/register?invite=…) to join an existing workspace */
  inviteToken?: string
  /** IANA zone, e.g. "UTC" or "Europe/London". Defaults to GMT+0. */
  timezone?: string
}

interface AuthState {
  user: User | null
  /** Signs in on the server when it's running (throws ApiError on failure), otherwise on this device. */
  signIn: (email: string, password: string) => Promise<void>
  /** Creates the account on the server when it's running (throws ApiError on failure), otherwise on this device. */
  signUp: (input: SignUpInput) => Promise<void>
  /** Local-only demo workspace; never touches the server. */
  signInDemo: () => void
  signOut: () => void
  update: (patch: Partial<User>) => void
  setPersona: (persona: Persona) => void
  /** Replace the user with the account the server returned. */
  setServerUser: (user: User) => void
}

/** New accounts start on GMT+0; people pick their own zone in Settings or at sign-up. */
const tz = DEFAULT_TIME_ZONE

function makeUser(name: string, email: string, persona: Persona, org?: string, timezone = tz): User {
  return {
    id: uid('u_'),
    name,
    email,
    username: email.split('@')[0]!.toLowerCase().replace(/[^a-z0-9_.]/g, ''),
    persona,
    org: org || (persona === 'student' ? 'My studies' : persona === 'business' ? `${name.split(' ')[0]}'s team` : 'Personal'),
    role: 'Owner',
    plan: persona === 'student' ? 'Free' : persona === 'business' ? 'Business' : 'Personal',
    timezone,
    createdAt: new Date().toISOString(),
  }
}

function fromServer(user: User): User {
  const next: User = { ...user }
  if (!next.phone) delete next.phone
  return next
}

async function serverOnline() {
  const { online, check } = useServer.getState()
  return online ?? (await check())
}

/** Which server account last synced on this device; used to keep one account's data out of another's. */
const OWNER_KEY = 'kairo:sync-owner'
const KEEP_ON_SWITCH = new Set(['kairo:auth', 'kairo:theme', 'kairo:token', OWNER_KEY])

/**
 * Store a new server session. When a different server account used this device before, its local
 * copies are cleared and the page reloads, so they aren't uploaded into the new account.
 * Returns true when a reload was started.
 */
function adoptServerSession(token: string, user: User) {
  const previous = localStorage.getItem(OWNER_KEY)
  const switching = !!previous && previous !== user.id
  if (switching) {
    // Nothing from this page may sync into the new account before the reload
    stopSync()
    useServer.setState({ online: false })
  }
  setToken(token)
  localStorage.setItem(OWNER_KEY, user.id)
  useAuth.setState({ user: fromServer(user) })
  if (!switching) return false
  clearAccountData()
  window.addEventListener('pagehide', clearAccountData)
  window.location.assign('/app')
  return true
}

function clearAccountData() {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('kairo:') && !KEEP_ON_SWITCH.has(key)) localStorage.removeItem(key)
  }
}

const PROFILE_FIELDS = ['name', 'username', 'phone', 'timezone', 'persona'] as const

/** Save profile changes to the server when this is a server account. Local state is already updated. */
async function pushProfile(patch: Partial<User>) {
  const user = useAuth.getState().user
  if (!user?.workspaceId || !getToken() || useServer.getState().online !== true) return
  const me: Record<string, unknown> = {}
  for (const field of PROFILE_FIELDS) if (field in patch) me[field] = patch[field] ?? null
  const workspace: Record<string, unknown> = {}
  if ('org' in patch && patch.org !== undefined) workspace.name = patch.org
  if ('plan' in patch && patch.plan !== undefined) workspace.plan = patch.plan
  const canEditWorkspace = user.role === 'Owner' || user.role === 'Admin'
  try {
    if (Object.keys(me).length) {
      const res = await api<{ user: User }>('/auth/me', { method: 'PATCH', body: me })
      useAuth.setState({ user: fromServer(res.user) })
    }
    if (Object.keys(workspace).length && canEditWorkspace) {
      const res = await api<{ user: User }>('/workspace', { method: 'PATCH', body: workspace })
      useAuth.setState({ user: fromServer(res.user) })
    }
  } catch (err) {
    if (err instanceof ApiError && err.status === 0) return // offline: kept on this device
    toast('Your profile wasn’t saved to the server', {
      tone: 'error',
      description: err instanceof ApiError ? err.message : 'Try again in a moment.',
    })
  }
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      signIn: async (email, password) => {
        if (await serverOnline()) {
          const { token, user } = await api<{ token: string; user: User }>('/auth/login', { method: 'POST', body: { email, password }, anonymous: true })
          if (adoptServerSession(token, user)) return
          await beginServerSync()
          return
        }
        const local = email.includes('@') ? email : `${email}@daylinka.com`
        const existing = get().user
        if (existing && existing.email.toLowerCase() === local.toLowerCase()) {
          set({ user: existing })
          return
        }
        const name = local
          .split('@')[0]!
          .split(/[._-]/)
          .filter(Boolean)
          .map((p) => p[0]!.toUpperCase() + p.slice(1))
          .join(' ')
        set({ user: makeUser(name || 'New member', local, 'business') })
      },
      signUp: async ({ name, email, password, persona, org, inviteToken, timezone = tz }) => {
        if (await serverOnline()) {
          const { token, user } = await api<{ token: string; user: User }>('/auth/register', {
            method: 'POST',
            body: { name, email, password, persona, org, inviteToken, timezone },
            anonymous: true,
          })
          if (adoptServerSession(token, user)) return
          await beginServerSync()
          return
        }
        set({ user: makeUser(name, email, persona, org, timezone) })
      },
      signInDemo: () => {
        // The demo is always local: drop any server session first
        const token = getToken()
        if (token) {
          stopSync()
          setToken(null)
          void fetch('/api/auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, keepalive: true }).catch(() => {})
        }
        set({ user: { ...makeUser('Alex Morgan', 'alex@northwind.example', 'business', 'Northwind Labs'), plan: 'Enterprise' } })
      },
      signOut: () => {
        const token = getToken()
        stopSync()
        setToken(null)
        set({ user: null })
        // Revoke the session on the server; keepalive lets it finish even if the page changes
        if (token) void fetch('/api/auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, keepalive: true }).catch(() => {})
      },
      update: (patch) => {
        const user = get().user
        if (!user) return
        set({ user: { ...user, ...patch } })
        void pushProfile(patch)
      },
      setPersona: (persona) => {
        const user = get().user
        if (!user) return
        set({ user: { ...user, persona } })
        void pushProfile({ persona })
      },
      setServerUser: (user) => {
        if (!localStorage.getItem(OWNER_KEY)) localStorage.setItem(OWNER_KEY, user.id)
        set({ user: fromServer(user) })
      },
    }),
    {
      name: 'kairo:auth',
      version: 1,
      // Version 0 copied the browser's zone into every account; everyone starts on GMT+0 and picks their own in Settings
      migrate: (persisted, version) => {
        const state = persisted as { user: User | null }
        if (version < 1 && state?.user) state.user = { ...state.user, timezone: DEFAULT_TIME_ZONE }
        return state as AuthState
      },
    },
  ),
)

export const PERSONA_LABEL: Record<Persona, string> = {
  student: 'Student',
  business: 'Business',
  personal: 'Personal',
}
