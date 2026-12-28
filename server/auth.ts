import { createHash, randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'
import { LIMITS } from './config.ts'
import { get, now, run } from './db.ts'
import { HttpError, clientIp } from './http.ts'

export type Role = 'Owner' | 'Admin' | 'Member' | 'Guest'
export type Persona = 'student' | 'business' | 'personal'
export type Plan = 'Free' | 'Personal' | 'Business' | 'Enterprise'

export const ROLES: readonly Role[] = ['Owner', 'Admin', 'Member', 'Guest']
export const PERSONAS: readonly Persona[] = ['student', 'business', 'personal']
export const PLANS: readonly Plan[] = ['Free', 'Personal', 'Business', 'Enterprise']

/** Matches the web app's `User` (src/store/auth.ts) plus `workspaceId`. */
export interface PublicUser {
  id: string
  name: string
  email: string
  username: string
  persona: Persona
  org: string
  role: Role
  plan: Plan
  phone?: string
  timezone: string
  createdAt: string
  workspaceId: string
}

export interface AuthContext {
  user: PublicUser
  sessionId: string
  sessionExpiresAt: string
}

// ---------------------------------------------------------------------------
// IDs and tokens

export function newId(prefix: string) {
  return `${prefix}_${randomBytes(9).toString('base64url')}`
}

export function newToken() {
  return randomBytes(32).toString('base64url')
}

export function sha256(value: string) {
  return createHash('sha256').update(value).digest('hex')
}

// ---------------------------------------------------------------------------
// Passwords: scrypt with a per-user random salt, compared in constant time

const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 }

function scryptAsync(password: string, salt: Buffer, keylen: number, opts: ScryptOptions) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, keylen, opts, (err, key) => (err ? reject(err) : resolve(key)))
  })
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const key = await scryptAsync(password.normalize('NFKC'), salt, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p, maxmem: 64 * 1024 * 1024 })
  return { salt: salt.toString('hex'), hash: `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${key.toString('hex')}` }
}

export async function verifyPassword(password: string, saltHex: string, stored: string) {
  const [algo, n, r, p, hex] = stored.split('$')
  if (algo !== 'scrypt' || !hex) return false
  const expected = Buffer.from(hex, 'hex')
  const key = await scryptAsync(password.normalize('NFKC'), Buffer.from(saltHex, 'hex'), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: 64 * 1024 * 1024,
  })
  return key.length === expected.length && timingSafeEqual(key, expected)
}

let dummy: { salt: string; hash: string } | null = null

/** Spend the same time as a real check so unknown emails can't be told apart by timing. */
export async function fakeVerify(password: string) {
  dummy ??= await hashPassword('Kairo-timing-equalizer-1')
  await verifyPassword(password, dummy.salt, dummy.hash)
  return false
}

export function passwordProblem(password: unknown): string | null {
  if (typeof password !== 'string' || password.length < 8 || password.length > 128 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
    return 'Use 8 to 128 characters with an uppercase letter, a lowercase letter and a number.'
  }
  return null
}

// ---------------------------------------------------------------------------
// Users

interface UserRow {
  id: string
  name: string
  email: string
  username: string
  persona: Persona
  phone: string | null
  timezone: string
  created_at: string
  workspace_id: string
  org: string
  plan: Plan
  role: Role
}

export function loadUser(userId: string): PublicUser | null {
  const row = get<UserRow>(
    `SELECT u.id, u.name, u.email, u.username, u.persona, u.phone, u.timezone, u.created_at, u.workspace_id,
            w.name AS org, w.plan AS plan, m.role AS role
       FROM users u
       JOIN workspaces w ON w.id = u.workspace_id
       JOIN memberships m ON m.workspace_id = u.workspace_id AND m.user_id = u.id
      WHERE u.id = ?`,
    userId,
  )
  if (!row) return null
  const user: PublicUser = {
    id: row.id,
    name: row.name,
    email: row.email,
    username: row.username,
    persona: row.persona,
    org: row.org,
    role: row.role,
    plan: row.plan,
    timezone: row.timezone,
    createdAt: row.created_at,
    workspaceId: row.workspace_id,
  }
  if (row.phone) user.phone = row.phone
  return user
}

/** A unique username derived from the email's local part, the same way the web app derives it. */
export function uniqueUsername(emailAddress: string) {
  let base = emailAddress.split('@')[0]!.toLowerCase().replace(/[^a-z0-9_.]/g, '').slice(0, 24)
  if (base.length < 2) base = 'member'
  for (let i = 0; i < 50; i++) {
    const candidate = i === 0 ? base : `${base}${i + 1}`
    if (!get('SELECT 1 FROM users WHERE username = ?', candidate)) return candidate
  }
  return `${base}${randomBytes(3).toString('hex')}`
}

// ---------------------------------------------------------------------------
// Sessions: opaque random tokens; only their SHA-256 is stored

export function createSession(userId: string, req: Request) {
  const token = newToken()
  const t = now()
  run(
    'INSERT INTO sessions (id, token_hash, user_id, created_at, expires_at, last_seen_at, ip, user_agent) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    newId('s'),
    sha256(token),
    userId,
    t,
    new Date(Date.now() + LIMITS.sessionDays * 86_400_000).toISOString(),
    t,
    clientIp(req),
    (req.get('user-agent') ?? '').slice(0, 300),
  )
  return token
}

interface SessionRow {
  id: string
  user_id: string
  expires_at: string
  last_seen_at: string
}

export function authenticateToken(token: string): AuthContext | null {
  if (!token || token.length > 200) return null
  const t = now()
  const session = get<SessionRow>('SELECT id, user_id, expires_at, last_seen_at FROM sessions WHERE token_hash = ? AND expires_at > ?', sha256(token), t)
  if (!session) return null
  const user = loadUser(session.user_id)
  if (!user) return null
  // Record activity at most every five minutes to keep writes cheap
  if (Date.parse(session.last_seen_at) < Date.now() - 5 * 60_000) run('UPDATE sessions SET last_seen_at = ? WHERE id = ?', t, session.id)
  return { user, sessionId: session.id, sessionExpiresAt: session.expires_at }
}

export function bearer(header: string | undefined) {
  const match = /^Bearer\s+(\S+)$/i.exec(header ?? '')
  return match ? match[1]! : null
}

const contexts = new WeakMap<Request, AuthContext>()

/** Express middleware: requires `Authorization: Bearer <token>`. */
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = bearer(req.get('authorization'))
  if (!token) throw new HttpError(401, 'unauthorized', 'Sign in to use this part of Daylinka.')
  const ctx = authenticateToken(token)
  if (!ctx) throw new HttpError(401, 'session_expired', 'Your session has ended. Sign in again.')
  contexts.set(req, ctx)
  next()
}

export function auth(req: Request): AuthContext {
  const ctx = contexts.get(req)
  if (!ctx) throw new HttpError(401, 'unauthorized', 'Sign in to use this part of Daylinka.')
  return ctx
}

export function requireAdmin(req: Request) {
  const ctx = auth(req)
  if (ctx.user.role !== 'Owner' && ctx.user.role !== 'Admin') {
    throw new HttpError(403, 'forbidden', 'Only workspace owners and admins can do this. Ask one of them for help.')
  }
  return ctx
}

export function tokenFromRequest(req: Request) {
  return bearer(req.get('authorization'))
}
