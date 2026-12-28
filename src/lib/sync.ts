import { createJSONStorage, type StateStorage } from 'zustand/middleware'
import { api, getToken, useServer } from './api'
import { realtime } from './realtime'

/**
 * Server sync for persisted zustand stores.
 *
 * Every store keeps writing to localStorage (instant, works offline). Stores that opt in
 * also push their state to the server (`PUT /api/state/:key`), debounced. On sign-in the
 * app pulls all documents (`GET /api/state`) and rehydrates. When another client saves,
 * the server publishes `{ key }` on the workspace's `state` realtime topic and we re-pull it.
 *
 * Opt a store in:
 *   persist(creator, { name: 'kairo:thing', storage: syncedJSONStorage })
 *   syncStore(useThing)
 *
 * Whether a key is shared with the whole workspace or private to the user is decided on the server.
 */

type Rehydrate = () => Promise<void> | void
const registry = new Map<string, Rehydrate>()
const pending = new Map<string, string>()
let timer: ReturnType<typeof setTimeout> | null = null
let applyingRemote = false

function canSync() {
  return !!getToken() && useServer.getState().online === true
}

const syncedStorage: StateStorage = {
  getItem: (name) => localStorage.getItem(name),
  setItem: (name, value) => {
    localStorage.setItem(name, value)
    if (applyingRemote || !canSync()) return
    pending.set(name, value)
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => void flush(), 800)
  },
  removeItem: (name) => localStorage.removeItem(name),
}

export const syncedJSONStorage = createJSONStorage(() => syncedStorage)

/** Register a persisted store so remote changes can rehydrate it. */
export function syncStore(store: { persist: { getOptions: () => { name?: string }; rehydrate: () => Promise<void> | void } }) {
  const name = store.persist.getOptions().name
  if (name) registry.set(name, () => store.persist.rehydrate())
}

async function flush() {
  timer = null
  const batch = Array.from(pending.entries())
  pending.clear()
  for (const [key, raw] of batch) {
    try {
      // The client id lets the server skip only this tab, so your other devices update live
      await api(`/state/${encodeURIComponent(key)}`, { method: 'PUT', body: { value: JSON.parse(raw) as unknown }, headers: { 'X-Kairo-Client': realtime.clientId } })
    } catch {
      // Keep the latest local copy queued; it goes up with the next change or the next pull
      pending.set(key, raw)
    }
  }
}

async function applyRemote(key: string, value: unknown) {
  applyingRemote = true
  try {
    localStorage.setItem(key, JSON.stringify(value))
    await registry.get(key)?.()
  } finally {
    applyingRemote = false
  }
}

/** Pull every document from the server; push local stores the server doesn't have yet. */
export async function pullAll() {
  if (!canSync()) return
  const { states } = await api<{ states: Record<string, unknown> }>('/state')
  for (const [key, value] of Object.entries(states)) await applyRemote(key, value)
  for (const key of registry.keys()) {
    if (key in states) continue
    const raw = localStorage.getItem(key)
    if (raw) pending.set(key, raw)
  }
  if (pending.size) await flush()
}

let stopListening: (() => void) | null = null

/** Start syncing: pull everything, then follow changes made by other clients. */
export async function startSync() {
  if (!canSync()) return
  await realtime.connect()
  await pullAll()
  stopListening?.()
  stopListening = realtime.subscribe('state', async (msg) => {
    const { key } = msg.data as { key: string }
    if (!registry.has(key)) return
    try {
      const { value } = await api<{ value: unknown }>(`/state/${encodeURIComponent(key)}`)
      await applyRemote(key, value)
    } catch {
      // Next pull catches up
    }
  })
}

export function stopSync() {
  stopListening?.()
  stopListening = null
  realtime.disconnect()
}
