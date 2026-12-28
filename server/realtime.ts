import { randomBytes } from 'node:crypto'
import type { IncomingMessage, Server } from 'node:http'
import type { Duplex } from 'node:stream'
import { WebSocket, WebSocketServer, type RawData } from 'ws'
import { authenticateToken, bearer, type AuthContext } from './auth.ts'
import { LIMITS } from './config.ts'

/**
 * WebSocket relay at /ws?token=… (protocol in src/lib/realtime.ts).
 *
 * Topics are namespaced by workspace on the server, so two workspaces that both use the topic
 * "state" or "meet:room-1" never see each other. Presence per topic comes from `subscribe.meta.name`.
 */

interface Client {
  id: string
  ws: WebSocket
  userId: string
  userName: string
  workspaceId: string
  sessionId: string
  sessionExpiresAt: string
  /** topic -> name shown to peers */
  topics: Map<string, string>
  alive: boolean
  window: { count: number; reset: number }
}

type Incoming =
  | { type: 'subscribe'; topic: unknown; meta?: { name?: unknown } }
  | { type: 'unsubscribe'; topic: unknown }
  | { type: 'publish'; topic: unknown; data?: unknown; to?: unknown }
  | { type: 'ping' }

const HEARTBEAT_MS = 30_000
const MAX_TOPICS_PER_CLIENT = 200
const FRAMES_PER_10S = 400
/** Skip slow consumers instead of buffering without bound */
const MAX_BUFFERED = 8 * 1024 * 1024

function validTopic(topic: unknown): topic is string {
  return typeof topic === 'string' && topic.length > 0 && topic.length <= 200 && !/[\u0000-\u001f]/.test(topic)
}

function rawText(raw: RawData) {
  if (Buffer.isBuffer(raw)) return raw.toString('utf8')
  if (Array.isArray(raw)) return Buffer.concat(raw).toString('utf8')
  return Buffer.from(raw).toString('utf8')
}

export class RealtimeHub {
  private wss = new WebSocketServer({ noServer: true, maxPayload: LIMITS.wsFrameBytes, perMessageDeflate: false })
  private clients = new Map<string, Client>()
  /** `${workspaceId}|${topic}` -> clientId -> client */
  private topics = new Map<string, Map<string, Client>>()
  private timer: NodeJS.Timeout

  constructor() {
    this.timer = setInterval(() => this.sweep(), HEARTBEAT_MS)
    this.timer.unref()
  }

  attach(server: Server) {
    server.on('upgrade', (req: IncomingMessage, socket: Duplex, head: Buffer) => this.onUpgrade(req, socket, head))
  }

  get size() {
    return this.clients.size
  }

  /** User ids with at least one open socket in the workspace. */
  onlineUsers(workspaceId: string) {
    const ids = new Set<string>()
    for (const c of this.clients.values()) if (c.workspaceId === workspaceId) ids.add(c.userId)
    return ids
  }

  /**
   * Publish from the server to everyone on a workspace topic.
   * exceptUserId skips all of one user's sockets, exceptClientId skips one socket,
   * onlyUserId limits delivery to one user's sockets (private documents).
   */
  publish(workspaceId: string, topic: string, data: unknown, opts: { exceptUserId?: string; exceptClientId?: string; onlyUserId?: string } = {}) {
    const subs = this.topics.get(this.ns(workspaceId, topic))
    if (!subs) return 0
    const frame = JSON.stringify({ type: 'message', topic, from: 'server', data, at: Date.now() })
    let sent = 0
    for (const c of subs.values()) {
      if (opts.exceptUserId && c.userId === opts.exceptUserId) continue
      if (opts.exceptClientId && c.id === opts.exceptClientId) continue
      if (opts.onlyUserId && c.userId !== opts.onlyUserId) continue
      if (this.send(c, frame)) sent++
    }
    return sent
  }

  /** Close sockets opened with a session that was just revoked (sign-out). */
  closeSessions(sessionIds: string[]) {
    const ids = new Set(sessionIds)
    for (const c of this.clients.values()) if (ids.has(c.sessionId)) c.ws.close(4001, 'Signed out')
  }

  close() {
    clearInterval(this.timer)
    for (const c of this.clients.values()) c.ws.terminate()
    this.wss.close()
  }

  // -------------------------------------------------------------------------

  private ns(workspaceId: string, topic: string) {
    return `${workspaceId}|${topic}`
  }

  private onUpgrade(req: IncomingMessage, socket: Duplex, head: Buffer) {
    socket.on('error', () => socket.destroy())
    const url = new URL(req.url ?? '/', 'http://localhost')
    if (url.pathname !== '/ws') {
      socket.end('HTTP/1.1 404 Not Found\r\nConnection: close\r\nContent-Length: 0\r\n\r\n')
      return
    }
    const token = url.searchParams.get('token') ?? bearer(req.headers.authorization)
    let ctx: AuthContext | null = null
    try {
      ctx = token ? authenticateToken(token) : null
    } catch (err) {
      console.error('[kairo] WebSocket authentication failed:', err)
    }
    if (!ctx) {
      socket.end('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\nContent-Length: 0\r\n\r\n')
      return
    }
    const auth = ctx
    this.wss.handleUpgrade(req, socket, head, (ws) => this.onConnection(ws, auth))
  }

  private onConnection(ws: WebSocket, ctx: AuthContext) {
    const client: Client = {
      id: `c_${randomBytes(6).toString('hex')}`,
      ws,
      userId: ctx.user.id,
      userName: ctx.user.name,
      workspaceId: ctx.user.workspaceId,
      sessionId: ctx.sessionId,
      sessionExpiresAt: ctx.sessionExpiresAt,
      topics: new Map(),
      alive: true,
      window: { count: 0, reset: Date.now() + 10_000 },
    }
    this.clients.set(client.id, client)
    ws.on('pong', () => {
      client.alive = true
    })
    ws.on('message', (raw, isBinary) => this.onMessage(client, raw, isBinary))
    ws.on('close', () => this.drop(client))
    ws.on('error', () => ws.terminate())
    this.send(client, JSON.stringify({ type: 'welcome', clientId: client.id }))
  }

  private onMessage(client: Client, raw: RawData, isBinary: boolean) {
    client.alive = true
    const t = Date.now()
    if (client.window.reset <= t) client.window = { count: 0, reset: t + 10_000 }
    if (++client.window.count > FRAMES_PER_10S) {
      if (client.window.count > FRAMES_PER_10S * 3) client.ws.close(1008, 'Too many messages')
      else if (client.window.count === FRAMES_PER_10S + 1) this.error(client, 'rate_limited', 'Too many realtime messages. Some were dropped; slow down and try again.')
      return
    }
    if (isBinary) return this.error(client, 'invalid_frame', 'Send realtime messages as JSON text.')

    let frame: Incoming
    try {
      frame = JSON.parse(rawText(raw)) as Incoming
    } catch {
      return this.error(client, 'invalid_frame', 'Realtime messages must be valid JSON.')
    }
    if (!frame || typeof frame !== 'object') return this.error(client, 'invalid_frame', 'Realtime messages must be JSON objects.')

    switch (frame.type) {
      case 'subscribe':
        return this.subscribe(client, frame.topic, frame.meta?.name)
      case 'unsubscribe':
        return this.unsubscribe(client, frame.topic)
      case 'publish':
        return this.relay(client, frame.topic, frame.data, frame.to)
      case 'ping':
        this.send(client, JSON.stringify({ type: 'pong', at: t }))
        return
      default:
        return this.error(client, 'invalid_frame', 'Unknown message type. Use subscribe, unsubscribe or publish.')
    }
  }

  private subscribe(client: Client, topic: unknown, name: unknown) {
    if (!validTopic(topic)) return this.error(client, 'invalid_topic', 'Topics are 1 to 200 characters.')
    if (!client.topics.has(topic) && client.topics.size >= MAX_TOPICS_PER_CLIENT) {
      return this.error(client, 'too_many_topics', `A connection can follow up to ${MAX_TOPICS_PER_CLIENT} topics.`)
    }
    const display = typeof name === 'string' && name.trim() ? name.trim().slice(0, 80) : client.userName
    client.topics.set(topic, display)
    const key = this.ns(client.workspaceId, topic)
    let subs = this.topics.get(key)
    if (!subs) {
      subs = new Map()
      this.topics.set(key, subs)
    }
    subs.set(client.id, client)
    this.presence(client.workspaceId, topic)
  }

  private unsubscribe(client: Client, topic: unknown) {
    if (!validTopic(topic) || !client.topics.delete(topic)) return
    const key = this.ns(client.workspaceId, topic)
    const subs = this.topics.get(key)
    subs?.delete(client.id)
    if (subs && subs.size === 0) this.topics.delete(key)
    else this.presence(client.workspaceId, topic)
  }

  private relay(client: Client, topic: unknown, data: unknown, to: unknown) {
    if (!validTopic(topic)) return this.error(client, 'invalid_topic', 'Topics are 1 to 200 characters.')
    const subs = this.topics.get(this.ns(client.workspaceId, topic))
    if (!subs) return
    const frame = JSON.stringify({ type: 'message', topic, from: client.id, data: data ?? null, at: Date.now() })
    if (typeof to === 'string' && to) {
      const target = subs.get(to)
      if (target && target !== client) this.send(target, frame)
      return
    }
    for (const c of subs.values()) if (c !== client) this.send(c, frame)
  }

  private presence(workspaceId: string, topic: string) {
    const subs = this.topics.get(this.ns(workspaceId, topic))
    if (!subs) return
    const peers = Array.from(subs.values(), (c) => ({ clientId: c.id, name: c.topics.get(topic) ?? c.userName }))
    const frame = JSON.stringify({ type: 'presence', topic, peers })
    for (const c of subs.values()) this.send(c, frame)
  }

  private drop(client: Client) {
    if (!this.clients.delete(client.id)) return
    for (const topic of client.topics.keys()) {
      const key = this.ns(client.workspaceId, topic)
      const subs = this.topics.get(key)
      if (!subs) continue
      subs.delete(client.id)
      if (subs.size === 0) this.topics.delete(key)
      else this.presence(client.workspaceId, topic)
    }
    client.topics.clear()
  }

  private send(client: Client, frame: string) {
    if (client.ws.readyState !== WebSocket.OPEN || client.ws.bufferedAmount > MAX_BUFFERED) return false
    client.ws.send(frame)
    return true
  }

  private error(client: Client, code: string, message: string) {
    this.send(client, JSON.stringify({ type: 'error', code, message }))
  }

  /** Heartbeat: ping everyone, drop sockets that didn't answer the last ping or whose session expired. */
  private sweep() {
    const t = new Date().toISOString()
    for (const c of this.clients.values()) {
      if (!c.alive || c.sessionExpiresAt <= t) {
        c.ws.terminate()
        this.drop(c)
        continue
      }
      c.alive = false
      try {
        c.ws.ping()
      } catch {
        c.ws.terminate()
        this.drop(c)
      }
    }
  }
}
