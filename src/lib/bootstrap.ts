import { create } from 'zustand'
import { ApiError, api, getToken, useServer } from './api'
import { pullAll, startSync } from './sync'
import { useAuth, type User } from '@/store/auth'

/**
 * Startup hook for the optional Daylinka server: health check, session restore and sync.
 * Called once from main.tsx. Safe when the server isn't running: the app stays in local mode
 * and checks again every 30 seconds, so it connects as soon as the server comes up.
 */

interface SyncActivity {
  /** A pull or initial sync is running */
  syncing: boolean
  lastSyncedAt: number | null
  error: string | null
}

export const useSyncActivity = create<SyncActivity>(() => ({ syncing: false, lastSyncedAt: null, error: null }))

async function track(work: () => Promise<void>) {
  useSyncActivity.setState({ syncing: true, error: null })
  try {
    await work()
    useSyncActivity.setState({ syncing: false, lastSyncedAt: Date.now() })
  } catch (err) {
    const message = err instanceof ApiError ? err.message : 'Sync didn’t finish. Your changes are saved on this device.'
    useSyncActivity.setState({ syncing: false, error: message })
  }
}

/** Start syncing after a server sign-in or session restore. Never throws. */
export function beginServerSync() {
  return track(startSync)
}

/** Pull everything from the server now ("Sync now"). Never throws. */
export function syncNow() {
  return track(pullAll)
}

let connecting: Promise<boolean> | null = null

/**
 * Check the server; when it's up and this device holds a session, restore the account and start syncing.
 * Returns whether the server is reachable. Concurrent calls share one attempt.
 */
export function connectServer(): Promise<boolean> {
  connecting ??= (async () => {
    const online = await useServer.getState().check()
    if (!online || !getToken()) return online
    try {
      const { user } = await api<{ user: User }>('/auth/me')
      useAuth.getState().setServerUser(user)
      await beginServerSync()
    } catch (err) {
      // A 401 already cleared the token in api(): the app carries on in local mode
      if (!(err instanceof ApiError) || err.status !== 401) console.warn('[kairo] Couldn’t restore the server session', err)
    }
    return useServer.getState().online === true
  })().finally(() => {
    connecting = null
  })
  return connecting
}

/** Server version and assistant model from /api/health, or null when the server isn't reachable. */
export async function fetchHealth(): Promise<{ version: string; assistantModel: string | null } | null> {
  try {
    const res = await fetch('/api/health', { headers: { Accept: 'application/json' } })
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('application/json')) return null
    return (await res.json()) as { version: string; assistantModel: string | null }
  } catch {
    return null
  }
}

let started = false

export async function bootstrapServer() {
  if (started) return
  started = true
  await connectServer()

  // Keep checking: reconnect when the server comes back, notice when it goes away
  setInterval(() => {
    const wasOnline = useServer.getState().online === true
    if (!wasOnline) void connectServer()
    else void useServer.getState().check()
  }, 30_000)
  window.addEventListener('online', () => void connectServer())
}
