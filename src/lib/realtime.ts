import { create } from 'zustand'
import { getToken, useServer } from './api'

/**
 * Realtime pub/sub used by Meet (WebRTC signaling, code and whiteboard sync), Messages and presence.
 *
 * Two transports, same API:
 * - server: WebSocket to `/ws?token=…` (cross-device, needs `npm run server`)
 * - local: BroadcastChannel between tabs of this browser (works with no server)
 *
 * Wire protocol (client -> server):
 *   { type: 'subscribe', topic, meta? }   meta = { name } shown to peers in presence
 *   { type: 'unsubscribe', topic }
 *   { type: 'publish', topic, data, to? } to = a clientId for direct messages (signaling)
 * Server -> client:
 *   { type: 'welcome', clientId }
 *   { type: 'message', topic, from, data, at }
 *   { type: 'presence', topic, peers: [{ clientId, name }] }
 */

export interface RealtimeMessage<T = unknown> {
  topic: string
  from: string
  data: T
  at: number
}

export interface Peer {
  clientId: string
  name: string
}

type Handler = (msg: RealtimeMessage) => void
type PresenceHandler = (peers: Peer[]) => void

interface RealtimeStatus {
  mode: 'server' | 'local'
  connected: boolean
}

export const useRealtimeStatus = create<RealtimeStatus>(() => ({ mode: 'local', connected: true }))

const LOCAL_CHANNEL = 'kairo-realtime'

class RealtimeClient {
  clientId = `c_${Math.random().toString(36).slice(2, 10)}`
  private handlers = new Map<string, Set<Handler>>()
  private presenceHandlers = new Map<string, Set<PresenceHandler>>()
  private meta = new Map<string, { name: string }>()
  private localPeers = new Map<string, Map<string, Peer & { seen: number }>>()
  private ws: WebSocket | null = null
  private bc: BroadcastChannel | null = null
  private retry = 0

  constructor() {
    if (typeof BroadcastChannel !== 'undefined') {
      this.bc = new BroadcastChannel(LOCAL_CHANNEL)
      this.bc.onmessage = (e) => this.onLocal(e.data as LocalFrame)
    }
    // Local presence: announce every 5 s, drop peers silent for 12 s
    setInterval(() => this.localHeartbeat(), 5000)
    window.addEventListener('beforeunload', () => {
      for (const topic of this.meta.keys()) this.postLocal({ kind: 'bye', topic, from: this.clientId })
    })
  }

  get mode() {
    return this.ws?.readyState === WebSocket.OPEN ? 'server' : 'local'
  }

  /** Try the server transport. Safe to call repeatedly (e.g. after sign-in). */
  async connect() {
    if (this.ws && this.ws.readyState <= WebSocket.OPEN) return
    const token = getToken()
    const online = useServer.getState().online ?? (await useServer.getState().check())
    if (!online || !token) return
    const proto = location.protocol === 'https:' ? 'wss' : 'ws'
    const ws = new WebSocket(`${proto}://${location.host}/ws?token=${encodeURIComponent(token)}`)
    this.ws = ws
    ws.onopen = () => {
      this.retry = 0
      useRealtimeStatus.setState({ mode: 'server', connected: true })
      for (const [topic, meta] of this.meta) this.sendWs({ type: 'subscribe', topic, meta })
    }
    ws.onmessage = (e) => this.onServer(JSON.parse(String(e.data)) as ServerFrame)
    ws.onclose = () => {
      this.ws = null
      useRealtimeStatus.setState({ mode: 'local', connected: true })
      if (!getToken()) return
      const delay = Math.min(30000, 1000 * 2 ** this.retry++)
      setTimeout(() => void this.connect(), delay)
    }
  }

  disconnect() {
    this.ws?.close()
    this.ws = null
  }

  /** Subscribe to a topic. `name` is how this client appears in the topic's presence list. */
  subscribe(topic: string, handler: Handler, name = 'Someone') {
    let set = this.handlers.get(topic)
    if (!set) {
      set = new Set()
      this.handlers.set(topic, set)
    }
    set.add(handler)
    const first = !this.meta.has(topic)
    this.meta.set(topic, { name })
    if (first) {
      this.sendWs({ type: 'subscribe', topic, meta: { name } })
      this.postLocal({ kind: 'hello', topic, from: this.clientId, name })
    }
    return () => {
      set!.delete(handler)
      if (set!.size === 0) {
        this.handlers.delete(topic)
        this.meta.delete(topic)
        this.sendWs({ type: 'unsubscribe', topic })
        this.postLocal({ kind: 'bye', topic, from: this.clientId })
      }
    }
  }

  /** Who else is subscribed to a topic (excluding this client). */
  onPresence(topic: string, handler: PresenceHandler) {
    let set = this.presenceHandlers.get(topic)
    if (!set) {
      set = new Set()
      this.presenceHandlers.set(topic, set)
    }
    set.add(handler)
    handler(this.localPeerList(topic))
    return () => set!.delete(handler)
  }

  /** Send to everyone on the topic, or to one client with `to`. The sender never receives its own message. */
  publish<T>(topic: string, data: T, to?: string) {
    if (this.mode === 'server') this.sendWs({ type: 'publish', topic, data, to })
    else this.postLocal({ kind: 'msg', topic, from: this.clientId, data, to, at: Date.now() })
  }

  private sendWs(frame: object) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(frame))
  }

  private postLocal(frame: LocalFrame) {
    this.bc?.postMessage(frame)
  }

  private deliver(msg: RealtimeMessage) {
    this.handlers.get(msg.topic)?.forEach((h) => h(msg))
  }

  private emitPresence(topic: string, peers: Peer[]) {
    this.presenceHandlers.get(topic)?.forEach((h) => h(peers))
  }

  private onServer(frame: ServerFrame) {
    if (frame.type === 'welcome') this.clientId = frame.clientId
    else if (frame.type === 'message') this.deliver({ topic: frame.topic, from: frame.from, data: frame.data, at: frame.at })
    else if (frame.type === 'presence') this.emitPresence(frame.topic, frame.peers.filter((p) => p.clientId !== this.clientId))
  }

  private onLocal(frame: LocalFrame) {
    if (this.mode === 'server' || frame.from === this.clientId) return
    if (frame.kind === 'msg') {
      if (frame.to && frame.to !== this.clientId) return
      if (this.handlers.has(frame.topic)) this.deliver({ topic: frame.topic, from: frame.from, data: frame.data, at: frame.at })
      return
    }
    if (!this.meta.has(frame.topic)) return
    let peers = this.localPeers.get(frame.topic)
    if (!peers) {
      peers = new Map()
      this.localPeers.set(frame.topic, peers)
    }
    const known = peers.has(frame.from)
    if (frame.kind === 'hello' || frame.kind === 'here') {
      peers.set(frame.from, { clientId: frame.from, name: frame.name, seen: Date.now() })
      // Answer a newcomer so it learns about us immediately
      if (frame.kind === 'hello') this.postLocal({ kind: 'here', topic: frame.topic, from: this.clientId, name: this.meta.get(frame.topic)!.name })
      if (!known) this.emitPresence(frame.topic, this.localPeerList(frame.topic))
    } else if (frame.kind === 'bye' && known) {
      peers.delete(frame.from)
      this.emitPresence(frame.topic, this.localPeerList(frame.topic))
    }
  }

  private localPeerList(topic: string): Peer[] {
    return Array.from(this.localPeers.get(topic)?.values() ?? []).map(({ clientId, name }) => ({ clientId, name }))
  }

  private localHeartbeat() {
    if (this.mode === 'server') return
    const now = Date.now()
    for (const [topic, meta] of this.meta) {
      this.postLocal({ kind: 'here', topic, from: this.clientId, name: meta.name })
      const peers = this.localPeers.get(topic)
      if (!peers) continue
      let changed = false
      for (const [id, p] of peers) {
        if (now - p.seen > 12000) {
          peers.delete(id)
          changed = true
        }
      }
      if (changed) this.emitPresence(topic, this.localPeerList(topic))
    }
  }
}

type LocalFrame =
  | { kind: 'msg'; topic: string; from: string; data: unknown; to?: string; at: number }
  | { kind: 'hello' | 'here'; topic: string; from: string; name: string }
  | { kind: 'bye'; topic: string; from: string }

type ServerFrame =
  | { type: 'welcome'; clientId: string }
  | { type: 'message'; topic: string; from: string; data: unknown; at: number }
  | { type: 'presence'; topic: string; peers: Peer[] }

export const realtime = new RealtimeClient()
