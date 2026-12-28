import express from 'express'
import { audit } from '../audit.ts'
import {
  PERSONAS,
  auth,
  createSession,
  fakeVerify,
  hashPassword,
  loadUser,
  newId,
  passwordProblem,
  requireAuth,
  sha256,
  tokenFromRequest,
  uniqueUsername,
  verifyPassword,
  type Persona,
  type Plan,
  type Role,
} from '../auth.ts'
import { all, get, isUniqueViolation, now, run, tx } from '../db.ts'
import { RateLimiter, bodyOf, clientIp, email as parseEmail, fail, has, oneOf, text, tooMany, waitText } from '../http.ts'
import { findInvite } from './workspace.ts'
import type { RealtimeHub } from '../realtime.ts'

const json = express.json({ limit: '32kb' })

/** Failed sign-ins per IP + account */
const loginFailures = new RateLimiter(5, 15 * 60_000)
/** All sign-in attempts per IP, so one address can't spray many accounts */
const loginAttempts = new RateLimiter(40, 15 * 60_000)
const registrations = new RateLimiter(10, 60 * 60_000)

const PLAN_FOR: Record<Persona, Plan> = { student: 'Free', business: 'Business', personal: 'Personal' }

function defaultOrg(name: string, persona: Persona) {
  if (persona === 'student') return 'My studies'
  if (persona === 'personal') return 'Personal'
  return `${name.split(' ')[0]}'s team`
}

function validTimezone(tz: string) {
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz })
    return true
  } catch {
    return false
  }
}

interface LoginRow {
  id: string
  name: string
  workspace_id: string
  password_salt: string
  password_hash: string
}

export function authRouter(hub: RealtimeHub) {
  const router = express.Router()

  router.post('/auth/register', json, async (req, res) => {
    const ip = clientIp(req)
    const wait = registrations.hit(ip)
    if (wait) tooMany(wait, `Too many accounts were created from this network. Try again in ${waitText(wait)}.`)

    const body = bodyOf(req)
    const name = text(body.name, { min: 2, max: 80, code: 'invalid_name', message: 'Enter your full name (2 to 80 characters).' })
    const emailAddress = parseEmail(body.email)
    const weak = passwordProblem(body.password)
    if (weak) fail(400, 'weak_password', weak)
    const password = body.password as string
    const persona = has(body, 'persona') ? oneOf(body.persona, PERSONAS, 'invalid_persona', 'Choose student, business or personal.') : 'business'
    const org = has(body, 'org') && body.org !== '' && body.org !== null ? text(body.org, { min: 1, max: 80, code: 'invalid_org', message: 'Keep the workspace name under 80 characters.' }) : ''
    const timezone = typeof body.timezone === 'string' && validTimezone(body.timezone) ? body.timezone : 'UTC'

    const inviteToken = typeof body.inviteToken === 'string' && body.inviteToken ? body.inviteToken : null
    const invite = inviteToken ? findInvite(inviteToken) : null
    if (invite && invite.email.toLowerCase() !== emailAddress) {
      fail(400, 'invite_email_mismatch', `This invite is for ${invite.email}. Register with that email, or ask for an invite to ${emailAddress}.`)
    }

    const taken = () =>
      fail(
        409,
        'email_taken',
        invite
          ? 'An account with this email already exists, and invite links only create new accounts. Ask for an invite to a different email address.'
          : 'An account with this email already exists. Sign in, or use a different email.',
      )
    if (get('SELECT 1 FROM users WHERE email = ?', emailAddress)) taken()

    const { salt, hash } = await hashPassword(password)
    const userId = newId('u')
    const t = now()
    let joined: { workspaceId: string; role: Role }
    try {
      joined = tx(() => {
        let wsId: string
        let r: Role
        // Re-check inside the transaction: the invite may have been used meanwhile
        const fresh = inviteToken ? findInvite(inviteToken) : null
        if (inviteToken && !fresh) fail(410, 'invite_expired', 'This invite link has expired or was already used. Ask for a new one.')
        if (fresh) {
          wsId = fresh.workspace_id
          r = fresh.role
        } else {
          wsId = newId('w')
          r = 'Owner'
          run(
            'INSERT INTO workspaces (id, name, plan, persona, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)',
            wsId,
            org || defaultOrg(name, persona),
            PLAN_FOR[persona],
            persona,
            userId,
            t,
          )
        }
        run(
          `INSERT INTO users (id, email, username, name, persona, timezone, password_salt, password_hash, workspace_id, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          userId,
          emailAddress,
          uniqueUsername(emailAddress),
          name,
          persona,
          timezone,
          salt,
          hash,
          wsId,
          t,
          t,
        )
        run('INSERT INTO memberships (workspace_id, user_id, role, created_at) VALUES (?, ?, ?, ?)', wsId, userId, r, t)
        if (fresh) run('UPDATE invites SET accepted_at = ?, accepted_by = ? WHERE id = ?', t, userId, fresh.id)
        return { workspaceId: wsId, role: r }
      })
    } catch (err) {
      if (isUniqueViolation(err)) taken()
      throw err
    }

    const { workspaceId, role } = joined
    const actor = { id: userId, name }
    if (invite) audit({ workspaceId, actor, action: 'member.joined', target: emailAddress, detail: { role, via: 'invite' }, ip })
    else audit({ workspaceId, actor, action: 'workspace.created', target: emailAddress, detail: { persona }, ip })
    audit({ workspaceId, actor, action: 'auth.sign_in', target: emailAddress, detail: { method: 'register' }, ip })

    const token = createSession(userId, req)
    res.status(201).json({ token, user: loadUser(userId) })
  })

  router.post('/auth/login', json, async (req, res) => {
    const body = bodyOf(req)
    const identifier = (typeof body.email === 'string' ? body.email : typeof body.username === 'string' ? body.username : '').trim().toLowerCase()
    const password = typeof body.password === 'string' ? body.password : ''
    if (!identifier || !password) fail(400, 'missing_credentials', 'Enter your email and password.')
    if (identifier.length > 254 || password.length > 1024) fail(401, 'invalid_credentials', 'That email and password don’t match an account on this server.')

    const ip = clientIp(req)
    const key = `${ip}|${identifier}`
    const blocked = loginFailures.blocked(key)
    if (blocked) tooMany(blocked, `Too many failed sign-in attempts. Wait ${waitText(blocked)}, then try again or reset your password.`)
    const busy = loginAttempts.hit(ip)
    if (busy) tooMany(busy, `Too many sign-in attempts from this network. Wait ${waitText(busy)}, then try again.`)

    const row = get<LoginRow>(
      `SELECT id, name, workspace_id, password_salt, password_hash FROM users WHERE ${identifier.includes('@') ? 'email' : 'username'} = ?`,
      identifier,
    )
    const ok = row ? await verifyPassword(password, row.password_salt, row.password_hash) : await fakeVerify(password)
    if (!row || !ok) {
      loginFailures.hit(key)
      if (row) audit({ workspaceId: row.workspace_id, actor: { id: row.id, name: row.name }, action: 'auth.sign_in_failed', target: identifier, ip })
      fail(401, 'invalid_credentials', 'That email and password don’t match an account on this server. Check both and try again.')
    }
    loginFailures.reset(key)
    audit({ workspaceId: row.workspace_id, actor: { id: row.id, name: row.name }, action: 'auth.sign_in', target: identifier, detail: { method: 'password' }, ip })
    const token = createSession(row.id, req)
    res.json({ token, user: loadUser(row.id) })
  })

  router.post('/auth/logout', requireAuth, json, (req, res) => {
    const { user, sessionId } = auth(req)
    const everywhere = bodyOf(req).all === true
    const ids = everywhere ? all<{ id: string }>('SELECT id FROM sessions WHERE user_id = ?', user.id).map((s) => s.id) : [sessionId]
    if (everywhere) run('DELETE FROM sessions WHERE user_id = ?', user.id)
    else run('DELETE FROM sessions WHERE token_hash = ?', sha256(tokenFromRequest(req) ?? ''))
    hub.closeSessions(ids)
    audit({ workspaceId: user.workspaceId, actor: user, action: everywhere ? 'auth.sign_out_everywhere' : 'auth.sign_out', target: user.email, ip: clientIp(req) })
    res.json({ ok: true })
  })

  router.get('/auth/me', requireAuth, (req, res) => {
    res.json({ user: auth(req).user })
  })

  router.patch('/auth/me', requireAuth, json, (req, res) => {
    const { user } = auth(req)
    const body = bodyOf(req)
    const sets: string[] = []
    const values: (string | null)[] = []

    if (has(body, 'name')) {
      sets.push('name = ?')
      values.push(text(body.name, { min: 2, max: 80, code: 'invalid_name', message: 'Enter your full name (2 to 80 characters).' }))
    }
    if (has(body, 'username')) {
      const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : ''
      if (!/^[a-z0-9_.]{2,32}$/.test(username)) fail(400, 'invalid_username', 'Use 2 to 32 lowercase letters, numbers, dots or underscores.')
      if (get('SELECT 1 FROM users WHERE username = ? AND id <> ?', username, user.id)) fail(409, 'username_taken', `The username ${username} is taken. Try another one.`)
      sets.push('username = ?')
      values.push(username)
    }
    if (has(body, 'phone')) {
      const phone = body.phone === null || body.phone === '' ? null : text(body.phone, { max: 32, code: 'invalid_phone', message: 'Enter a phone number with digits, spaces and + ( ) - only.' })
      if (phone && !/^[+\d\s().-]+$/.test(phone)) fail(400, 'invalid_phone', 'Enter a phone number with digits, spaces and + ( ) - only.')
      sets.push('phone = ?')
      values.push(phone)
    }
    if (has(body, 'timezone')) {
      if (typeof body.timezone !== 'string' || !validTimezone(body.timezone)) fail(400, 'invalid_timezone', 'Choose a time zone from the list, like Europe/London.')
      sets.push('timezone = ?')
      values.push(body.timezone)
    }
    if (has(body, 'persona')) {
      sets.push('persona = ?')
      values.push(oneOf(body.persona, PERSONAS, 'invalid_persona', 'Choose student, business or personal.'))
    }

    if (sets.length) {
      try {
        run(`UPDATE users SET ${sets.join(', ')}, updated_at = ? WHERE id = ?`, ...values, now(), user.id)
      } catch (err) {
        if (isUniqueViolation(err)) fail(409, 'username_taken', 'That username is taken. Try another one.')
        throw err
      }
    }
    res.json({ user: loadUser(user.id) })
  })

  return router
}
