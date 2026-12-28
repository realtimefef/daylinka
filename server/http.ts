import type { NextFunction, Request, Response } from 'express'

/** An error with an HTTP status and a stable code. Rendered as `{ error, message }`. */
export class HttpError extends Error {
  status: number
  code: string
  retryAfter?: number
  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export function fail(status: number, code: string, message: string): never {
  throw new HttpError(status, code, message)
}

// ---------------------------------------------------------------------------
// Input helpers

export type Body = Record<string, unknown>

export function bodyOf(req: Request): Body {
  const body: unknown = req.body
  if (body && typeof body === 'object' && !Array.isArray(body)) return body as Body
  return {}
}

export function has(body: Body, key: string) {
  return Object.prototype.hasOwnProperty.call(body, key) && body[key] !== undefined
}

export function text(value: unknown, opts: { min?: number; max: number; code: string; message: string }) {
  if (typeof value !== 'string') fail(400, opts.code, opts.message)
  const v = value.trim().replace(/\s+/g, ' ')
  if (v.length < (opts.min ?? 0) || v.length > opts.max) fail(400, opts.code, opts.message)
  return v
}

export function oneOf<T extends string>(value: unknown, options: readonly T[], code: string, message: string): T {
  if (typeof value === 'string' && (options as readonly string[]).includes(value)) return value as T
  return fail(400, code, message)
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function email(value: unknown) {
  const v = typeof value === 'string' ? value.trim().toLowerCase() : ''
  if (!EMAIL.test(v) || v.length > 254) fail(400, 'invalid_email', 'Enter a valid email address, like name@company.com.')
  return v
}

export function clientIp(req: Request) {
  return (req.ip || req.socket.remoteAddress || 'unknown').replace(/^::ffff:/, '')
}

// ---------------------------------------------------------------------------
// Rate limiting (in memory, fixed window). Good enough for a single server process.

export class RateLimiter {
  private hits = new Map<string, { count: number; reset: number }>()
  limit: number
  windowMs: number

  constructor(limit: number, windowMs: number) {
    this.limit = limit
    this.windowMs = windowMs
    setInterval(() => {
      const t = Date.now()
      for (const [key, entry] of this.hits) if (entry.reset <= t) this.hits.delete(key)
    }, 60_000).unref()
  }

  /** Seconds until `key` may try again, or 0 when it's under the limit. Doesn't count a hit. */
  blocked(key: string) {
    const entry = this.hits.get(key)
    if (!entry || entry.reset <= Date.now() || entry.count < this.limit) return 0
    return Math.ceil((entry.reset - Date.now()) / 1000)
  }

  /** Count a hit. Returns seconds to wait when this hit is over the limit, else 0. */
  hit(key: string) {
    const t = Date.now()
    let entry = this.hits.get(key)
    if (!entry || entry.reset <= t) {
      entry = { count: 0, reset: t + this.windowMs }
      this.hits.set(key, entry)
    }
    entry.count++
    return entry.count > this.limit ? Math.ceil((entry.reset - t) / 1000) : 0
  }

  reset(key: string) {
    this.hits.delete(key)
  }
}

export function waitText(seconds: number) {
  if (seconds < 90) return `${Math.max(1, seconds)} seconds`
  return `${Math.ceil(seconds / 60)} minutes`
}

export function tooMany(seconds: number, message: string): never {
  const err = new HttpError(429, 'rate_limited', message)
  err.retryAfter = seconds
  throw err
}

// ---------------------------------------------------------------------------
// Middleware

export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-DNS-Prefetch-Control': 'off',
    'Permissions-Policy': 'camera=(self), microphone=(self), display-capture=(self), geolocation=(), payment=()',
  })
  // HTTPS only from here on. No includeSubDomains, so subdomains added later aren't forced to HTTPS before they have certificates
  if (req.secure) res.set('Strict-Transport-Security', 'max-age=15552000')
  if (req.path === '/api' || req.path.startsWith('/api/')) {
    res.set({ 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'" })
  } else {
    res.set('Content-Security-Policy', "frame-ancestors 'none'; object-src 'none'; base-uri 'self'")
  }
  next()
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (res.headersSent) return
  if (err instanceof HttpError) {
    if (err.retryAfter) res.set('Retry-After', String(err.retryAfter))
    res.status(err.status).json({ error: err.code, message: err.message })
    return
  }
  const e = err as { type?: string; status?: number; statusCode?: number; limit?: number }
  if (e.type === 'entity.too.large') {
    const mb = e.limit ? `${Math.round((e.limit / 1024 / 1024) * 10) / 10} MB` : 'the limit'
    res.status(413).json({ error: 'payload_too_large', message: `The request is larger than ${mb}. Send less data at once.` })
    return
  }
  if (e.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'invalid_json', message: 'The request body isn’t valid JSON.' })
    return
  }
  if (e.type === 'encoding.unsupported' || e.type === 'charset.unsupported') {
    res.status(415).json({ error: 'unsupported_encoding', message: 'Send the request body as UTF-8 JSON.' })
    return
  }
  const status = e.status ?? e.statusCode
  if (status === 404) {
    res.status(404).json({ error: 'not_found', message: `Nothing was found at ${req.path}.` })
    return
  }
  if (typeof status === 'number' && status >= 400 && status < 500) {
    res.status(status).json({ error: 'bad_request', message: 'The server couldn’t process this request.' })
    return
  }
  console.error(`[kairo] ${req.method} ${req.path} failed:`, err)
  res.status(500).json({ error: 'server_error', message: 'Something went wrong on the server. Try again in a moment.' })
}
