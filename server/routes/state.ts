import express from 'express'
import { auth, requireAuth, type PublicUser } from '../auth.ts'
import { LIMITS } from '../config.ts'
import { all, get, now, run } from '../db.ts'
import { bodyOf, fail } from '../http.ts'
import type { RealtimeHub } from '../realtime.ts'

/**
 * Store documents synced by src/lib/sync.ts. Each key is either shared with the whole workspace
 * or private to the user; unknown keys are private. Last write wins.
 */

const SHARED = new Set(['kairo:team', 'kairo:messages', 'kairo:reports', 'kairo:automations', 'kairo:meet', 'kairo:compute', 'kairo:workspace'])
const NEVER = new Set(['kairo:auth', 'kairo:theme', 'kairo:token'])
const KEY = /^kairo:[a-z-]+$/

// The JSON wrapper `{"value":…}` adds a few bytes on top of the document limit
const json = express.json({ limit: LIMITS.stateBytes + 1024 })

type Scope = 'workspace' | 'user'

function checkKey(raw: string) {
  if (!KEY.test(raw) || raw.length > 64) fail(400, 'invalid_key', 'State keys look like kairo:name, using lowercase letters and dashes.')
  if (NEVER.has(raw)) fail(400, 'key_not_synced', `${raw} stays on each device and is never stored on the server.`)
  return raw
}

function scopeOf(key: string, user: PublicUser): { scope: Scope; owner: string } {
  return SHARED.has(key) ? { scope: 'workspace', owner: user.workspaceId } : { scope: 'user', owner: user.id }
}

export function stateRouter(hub: RealtimeHub) {
  const router = express.Router()

  router.get('/state', requireAuth, (req, res) => {
    const { user } = auth(req)
    const rows = all<{ scope: Scope; key: string; value: string }>(
      `SELECT scope, key, value FROM state_docs WHERE (scope = 'workspace' AND owner_id = ?) OR (scope = 'user' AND owner_id = ?)`,
      user.workspaceId,
      user.id,
    )
    const states: Record<string, unknown> = {}
    for (const row of rows) {
      // Skip leftovers stored under the other scope if a key ever changes between shared and private
      if (row.scope === scopeOf(row.key, user).scope && !NEVER.has(row.key)) states[row.key] = JSON.parse(row.value)
    }
    res.json({ states })
  })

  router.get('/state/:key', requireAuth, (req, res) => {
    const { user } = auth(req)
    const key = checkKey(String(req.params.key))
    const { scope, owner } = scopeOf(key, user)
    const row = get<{ value: string; version: number; updated_at: string; updated_by: string | null }>(
      'SELECT value, version, updated_at, updated_by FROM state_docs WHERE scope = ? AND owner_id = ? AND key = ?',
      scope,
      owner,
      key,
    )
    if (!row) fail(404, 'not_found', `Nothing is stored for ${key} yet.`)
    res.json({ value: JSON.parse(row.value), version: row.version, updatedAt: row.updated_at, updatedBy: row.updated_by })
  })

  router.put('/state/:key', requireAuth, json, (req, res) => {
    const { user } = auth(req)
    const key = checkKey(String(req.params.key))
    const body = bodyOf(req)
    if (!('value' in body) || body.value === undefined) fail(400, 'missing_value', 'Send the document as { "value": … }.')
    const { scope, owner } = scopeOf(key, user)
    if (scope === 'workspace' && user.role === 'Guest') {
      fail(403, 'forbidden', 'Guests can see shared workspace data but can’t change it. Ask an admin to make you a member.')
    }
    const value = JSON.stringify(body.value)
    if (Buffer.byteLength(value) > LIMITS.stateBytes) fail(413, 'payload_too_large', `${key} is larger than 2 MB. Remove old items, then try again.`)

    const t = now()
    run(
      `INSERT INTO state_docs (scope, owner_id, key, value, version, updated_at, updated_by) VALUES (?, ?, ?, ?, 1, ?, ?)
       ON CONFLICT (scope, owner_id, key) DO UPDATE SET value = excluded.value, version = version + 1, updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
      scope,
      owner,
      key,
      value,
      t,
      user.id,
    )
    const { version } = get<{ version: number }>('SELECT version FROM state_docs WHERE scope = ? AND owner_id = ? AND key = ?', scope, owner, key)!
    // Tell every other open tab and device that should see this document. The writing tab sends its
    // realtime client id so only that socket is skipped; without it, all of the writer's sockets are.
    const origin = String(req.get('x-kairo-client') ?? '').slice(0, 64)
    const skip = origin ? { exceptClientId: origin } : { exceptUserId: user.id }
    if (scope === 'workspace') hub.publish(user.workspaceId, 'state', { key, by: user.id }, skip)
    else if (origin) hub.publish(user.workspaceId, 'state', { key, by: user.id }, { ...skip, onlyUserId: user.id })
    res.json({ ok: true, key, version, updatedAt: t })
  })

  return router
}
