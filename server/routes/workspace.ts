import express, { type Request } from 'express'
import { audit, listAudit } from '../audit.ts'
import { PLANS, auth, loadUser, newId, newToken, requireAdmin, requireAuth, sha256, type Role } from '../auth.ts'
import { LIMITS, config } from '../config.ts'
import { all, get, now, run } from '../db.ts'
import { RateLimiter, bodyOf, clientIp, email as parseEmail, fail, has, oneOf, text, tooMany, waitText } from '../http.ts'
import type { RealtimeHub } from '../realtime.ts'

const json = express.json({ limit: '32kb' })
const inviteLookups = new RateLimiter(60, 60_000)

export interface InviteRow {
  id: string
  workspace_id: string
  email: string
  role: Exclude<Role, 'Owner'>
  created_by: string | null
  created_at: string
  expires_at: string
}

/** A pending invite (not accepted, not revoked, not expired) for a raw token, or null. */
export function findInvite(token: string): InviteRow | null {
  if (!token || token.length > 200) return null
  return (
    get<InviteRow>(
      `SELECT id, workspace_id, email, role, created_by, created_at, expires_at FROM invites
        WHERE token_hash = ? AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > ?`,
      sha256(token),
      now(),
    ) ?? null
  )
}

interface WorkspaceRow {
  id: string
  name: string
  plan: string
  persona: string
  created_at: string
}

function loadWorkspace(id: string) {
  const row = get<WorkspaceRow>('SELECT id, name, plan, persona, created_at FROM workspaces WHERE id = ?', id)
  if (!row) fail(404, 'workspace_not_found', 'This workspace no longer exists.')
  return { id: row.id, name: row.name, plan: row.plan, persona: row.persona, createdAt: row.created_at }
}

/** Where the web app runs, for invite links: explicit setting, then the browser's Origin, then the Host. */
function appOrigin(req: Request) {
  if (config.publicUrl) return config.publicUrl
  const origin = req.get('origin')
  if (origin && /^https?:\/\/[^/\s]+$/i.test(origin)) return origin
  const host = req.get('x-forwarded-host') ?? req.get('host') ?? `localhost:${config.port}`
  return `${req.protocol}://${host}`
}

export function workspaceRouter(hub: RealtimeHub) {
  const router = express.Router()

  router.get('/workspace', requireAuth, (req, res) => {
    const { user } = auth(req)
    const online = hub.onlineUsers(user.workspaceId)
    const members = all<{ id: string; name: string; email: string; username: string; role: Role; joined_at: string; last_seen_at: string | null }>(
      `SELECT u.id, u.name, u.email, u.username, m.role, m.created_at AS joined_at,
              (SELECT MAX(s.last_seen_at) FROM sessions s WHERE s.user_id = u.id) AS last_seen_at
         FROM memberships m JOIN users u ON u.id = m.user_id
        WHERE m.workspace_id = ?
        ORDER BY CASE m.role WHEN 'Owner' THEN 0 WHEN 'Admin' THEN 1 WHEN 'Member' THEN 2 ELSE 3 END, u.name`,
      user.workspaceId,
    ).map((m) => ({
      id: m.id,
      name: m.name,
      email: m.email,
      username: m.username,
      role: m.role,
      joinedAt: m.joined_at,
      lastSeenAt: m.last_seen_at,
      online: online.has(m.id),
    }))
    const isAdmin = user.role === 'Owner' || user.role === 'Admin'
    const invites = isAdmin
      ? all<InviteRow & { invited_by: string | null }>(
          `SELECT i.id, i.email, i.role, i.created_at, i.expires_at, u.name AS invited_by FROM invites i
             LEFT JOIN users u ON u.id = i.created_by
            WHERE i.workspace_id = ? AND i.accepted_at IS NULL AND i.revoked_at IS NULL AND i.expires_at > ?
            ORDER BY i.created_at DESC`,
          user.workspaceId,
          now(),
        ).map((i) => ({ id: i.id, email: i.email, role: i.role, createdAt: i.created_at, expiresAt: i.expires_at, invitedBy: i.invited_by }))
      : undefined
    res.json({ workspace: { ...loadWorkspace(user.workspaceId), role: user.role }, members, invites })
  })

  router.patch('/workspace', requireAuth, json, (req, res) => {
    const { user } = requireAdmin(req)
    const body = bodyOf(req)
    const changes: Record<string, string> = {}
    if (has(body, 'name')) changes.name = text(body.name, { min: 1, max: 80, code: 'invalid_name', message: 'Enter a workspace name up to 80 characters.' })
    if (has(body, 'plan')) changes.plan = oneOf(body.plan, PLANS, 'invalid_plan', `Choose one of these plans: ${PLANS.join(', ')}.`)
    if (changes.name) run('UPDATE workspaces SET name = ? WHERE id = ?', changes.name, user.workspaceId)
    if (changes.plan) run('UPDATE workspaces SET plan = ? WHERE id = ?', changes.plan, user.workspaceId)
    if (Object.keys(changes).length) {
      audit({ workspaceId: user.workspaceId, actor: user, action: 'workspace.updated', detail: changes, ip: clientIp(req) })
      hub.publish(user.workspaceId, 'workspace', { type: 'updated', by: user.id }, { exceptUserId: user.id })
    }
    res.json({ workspace: loadWorkspace(user.workspaceId), user: loadUser(user.id) })
  })

  router.post('/workspace/invites', requireAuth, json, (req, res) => {
    const { user } = requireAdmin(req)
    const body = bodyOf(req)
    const emailAddress = parseEmail(body.email)
    const role = has(body, 'role') ? oneOf(body.role, ['Admin', 'Member', 'Guest'] as const, 'invalid_role', 'Choose Admin, Member or Guest.') : 'Member'
    if (role === 'Admin' && user.role !== 'Owner') fail(403, 'forbidden', 'Only the workspace owner can invite admins. Invite them as a member instead.')
    if (get('SELECT 1 FROM memberships m JOIN users u ON u.id = m.user_id WHERE m.workspace_id = ? AND u.email = ?', user.workspaceId, emailAddress)) {
      fail(409, 'already_member', `${emailAddress} is already in this workspace.`)
    }

    const token = newToken()
    const t = now()
    const expiresAt = new Date(Date.now() + LIMITS.inviteDays * 86_400_000).toISOString()
    const id = newId('i')
    // Only the newest link for an address stays valid
    run('UPDATE invites SET revoked_at = ? WHERE workspace_id = ? AND email = ? AND accepted_at IS NULL AND revoked_at IS NULL', t, user.workspaceId, emailAddress)
    run(
      'INSERT INTO invites (id, workspace_id, email, role, token_hash, created_by, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      id,
      user.workspaceId,
      emailAddress,
      role,
      sha256(token),
      user.id,
      t,
      expiresAt,
    )
    audit({ workspaceId: user.workspaceId, actor: user, action: 'invite.created', target: emailAddress, detail: { role }, ip: clientIp(req) })
    const url = `${appOrigin(req)}/register?invite=${encodeURIComponent(token)}`
    res.status(201).json({ invite: { id, token, url, email: emailAddress, role, expiresAt } })
  })

  router.get('/workspace/invites/:token', (req, res) => {
    const wait = inviteLookups.hit(clientIp(req))
    if (wait) tooMany(wait, `Too many invite checks from this network. Try again in ${waitText(wait)}.`)
    const invite = findInvite(String(req.params.token))
    if (!invite) fail(404, 'invite_not_found', 'This invite link has expired, was already used or was replaced by a newer one. Ask for a new invite.')
    const workspace = get<{ name: string }>('SELECT name FROM workspaces WHERE id = ?', invite.workspace_id)
    const inviter = invite.created_by ? get<{ name: string }>('SELECT name FROM users WHERE id = ?', invite.created_by) : undefined
    res.json({
      invite: {
        email: invite.email,
        role: invite.role,
        workspace: { name: workspace?.name ?? 'a Daylinka workspace' },
        invitedBy: inviter?.name ?? null,
        expiresAt: invite.expires_at,
      },
    })
  })

  router.delete('/workspace/invites/:id', requireAuth, (req, res) => {
    const { user } = requireAdmin(req)
    const invite = get<{ email: string }>(
      'SELECT email FROM invites WHERE id = ? AND workspace_id = ? AND accepted_at IS NULL AND revoked_at IS NULL',
      String(req.params.id),
      user.workspaceId,
    )
    if (!invite) fail(404, 'invite_not_found', 'This invite was already used or revoked.')
    run('UPDATE invites SET revoked_at = ? WHERE id = ?', now(), String(req.params.id))
    audit({ workspaceId: user.workspaceId, actor: user, action: 'invite.revoked', target: invite.email, ip: clientIp(req) })
    res.json({ ok: true })
  })

  router.patch('/workspace/members/:userId', requireAuth, json, (req, res) => {
    const { user } = requireAdmin(req)
    const targetId = String(req.params.userId)
    const role = oneOf(bodyOf(req).role, ['Admin', 'Member', 'Guest'] as const, 'invalid_role', 'Choose Admin, Member or Guest.')
    const target = get<{ role: Role; email: string }>(
      'SELECT m.role, u.email FROM memberships m JOIN users u ON u.id = m.user_id WHERE m.workspace_id = ? AND m.user_id = ?',
      user.workspaceId,
      targetId,
    )
    if (!target) fail(404, 'member_not_found', 'This person isn’t in your workspace.')
    if (targetId === user.id) fail(400, 'own_role', 'You can’t change your own role. Ask another admin or the owner.')
    if (target.role === 'Owner') fail(403, 'forbidden', 'The owner’s role can’t be changed.')
    if ((target.role === 'Admin' || role === 'Admin') && user.role !== 'Owner') fail(403, 'forbidden', 'Only the owner can add or remove admins.')
    if (target.role !== role) {
      run('UPDATE memberships SET role = ? WHERE workspace_id = ? AND user_id = ?', role, user.workspaceId, targetId)
      audit({ workspaceId: user.workspaceId, actor: user, action: 'member.role_changed', target: target.email, detail: { from: target.role, to: role }, ip: clientIp(req) })
      hub.publish(user.workspaceId, 'workspace', { type: 'members', by: user.id }, { exceptUserId: user.id })
    }
    res.json({ ok: true, role })
  })

  router.get('/audit', requireAuth, (req, res) => {
    const { user } = requireAdmin(req)
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 50))
    res.json({ events: listAudit(user.workspaceId, limit) })
  })

  return router
}
