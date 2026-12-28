import { readFileSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')

function readVersion() {
  try {
    const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')) as { version?: string }
    return pkg.version ?? '0.0.0'
  } catch {
    return '0.0.0'
  }
}

function dbPath() {
  const fromEnv = process.env.KAIRO_DB?.trim()
  if (fromEnv === ':memory:') return fromEnv
  if (fromEnv) return path.resolve(fromEnv)
  return path.join(root, 'server', 'data', 'daylinka.db')
}

export const config = {
  port: Number(process.env.PORT) || 8787,
  dbPath: dbPath(),
  /** Production build to serve (default dist/) */
  distDir: process.env.KAIRO_DIST?.trim() ? path.resolve(process.env.KAIRO_DIST.trim()) : path.join(root, 'dist'),
  /** Base URL used in invite links when the request doesn't say where the app runs, e.g. https://daylinka.com */
  publicUrl: (process.env.KAIRO_PUBLIC_URL?.trim() || process.env.RENDER_EXTERNAL_URL?.trim() || '').replace(/\/+$/, '') || null,
  /**
   * Which proxies to trust for the client IP (used by rate limits and the audit log).
   * Render and most hosts put exactly one proxy in front of the app; locally only loopback.
   * Override with KAIRO_TRUST_PROXY (a hop count like "1", or "loopback").
   */
  trustProxy: (() => {
    const raw = process.env.KAIRO_TRUST_PROXY?.trim()
    if (raw) return /^\d+$/.test(raw) ? Number(raw) : raw
    return process.env.RENDER ? 1 : 'loopback'
  })() as number | string,
  version: readVersion(),
}

export const LIMITS = {
  /** Largest state document accepted by PUT /api/state/:key */
  stateBytes: 2 * 1024 * 1024,
  /** Largest WebSocket frame */
  wsFrameBytes: 256 * 1024,
  sessionDays: 30,
  inviteDays: 7,
  assistantTimeoutMs: 30_000,
}
