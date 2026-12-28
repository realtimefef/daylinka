import { toast } from '@/components/ui'
import { realtime, type Peer, type RealtimeMessage } from '@/lib/realtime'
import { uid } from '@/lib/utils'
import type { CodeLanguage } from '../meetUtils'
import { applyBoardOp, mergeBoards } from './board/model'
import { hostId, initialLive, seniorId, useLive, type LiveState } from './liveStore'
import { PeerMesh } from './peerMesh'
import {
  isRoomMessage,
  roomTopic,
  type BoardOp,
  type ChatItem,
  type CodeDoc,
  type HostCommand,
  type HostControls,
  type MemberState,
  type RoomInfo,
  type RoomMessage,
  type RunResult,
  type Stroke,
} from './protocol'

export interface ControllerEvents {
  /** A host command that this participant should apply to their own camera or mic */
  onCommand: (command: HostCommand) => void
  /** Host changed a room-wide control (only fired for non-hosts) */
  onControlsChanged: (prev: HostControls, next: HostControls) => void
}

const set = (patch: Partial<LiveState> | ((s: LiveState) => Partial<LiveState>)) => useLive.setState(patch)
const get = () => useLive.getState()

function newer(a: CodeDoc, b: CodeDoc) {
  return a.version > b.version || (a.version === b.version && a.author > b.author)
}

function sameState(a: MemberState, b: MemberState) {
  return a.name === b.name && a.mic === b.mic && a.cam === b.cam && a.screen === b.screen && a.hand === b.hand && a.owner === b.owner && a.page === b.page
}

/**
 * One person's connection to a room: presence, WebRTC signaling and every synced feature
 * (chat, reactions, hands, code, whiteboard, host controls) over the realtime topic `room:<id>`.
 */
export class RoomController {
  readonly topic: string
  events: Partial<ControllerEvents> = {}
  private mesh: PeerMesh
  private cleanups: Array<() => void> = []
  private timers = new Set<ReturnType<typeof setTimeout>>()
  private seenInPresence = new Set<string>()
  private codeTimer: ReturnType<typeof setTimeout> | null = null
  private typingSentAt = 0
  private liveSentAt = 0
  private liveTimer: ReturnType<typeof setTimeout> | null = null
  private sweepTimer: ReturnType<typeof setInterval> | null = null
  private left = false
  private joined = false

  constructor(
    private info: RoomInfo,
    self: MemberState,
    language: CodeLanguage,
  ) {
    this.topic = roomTopic(info.room.id)
    useLive.setState(initialLive(self, language), true)
    this.mesh = new PeerMesh(
      () => realtime.clientId,
      (to, signal) => this.send({ t: 'signal', signal }, to),
      (media) => set({ media }),
    )
  }

  get selfId() {
    return realtime.clientId
  }

  join() {
    if (this.joined || this.left) return
    this.joined = true
    set({ selfId: this.selfId })
    this.cleanups.push(realtime.subscribe(this.topic, (msg) => this.onMessage(msg), get().self.name))
    this.cleanups.push(realtime.onPresence(this.topic, (peers) => this.onPresence(peers)))
    this.send({ t: 'hello', state: get().self })
    const onHide = () => this.leave()
    window.addEventListener('pagehide', onHide)
    this.cleanups.push(() => window.removeEventListener('pagehide', onHide))
    this.sweepTimer = setInterval(() => this.sweep(), 1000)
  }

  leave() {
    if (this.left) return
    if (this.joined) this.flushCode()
    this.left = true
    if (!this.joined) return
    this.send({ t: 'bye' })
    for (const fn of this.cleanups.splice(0)) fn()
    for (const t of this.timers) clearTimeout(t)
    this.timers.clear()
    if (this.sweepTimer) clearInterval(this.sweepTimer)
    if (this.liveTimer) clearTimeout(this.liveTimer)
    this.mesh.closeAll()
  }

  updateInfo(info: RoomInfo) {
    this.info = info
  }

  private send(msg: RoomMessage, to?: string) {
    if (this.left && msg.t !== 'bye') return
    realtime.publish(this.topic, msg, to)
  }

  private later(fn: () => void, ms: number) {
    const t = setTimeout(() => {
      this.timers.delete(t)
      fn()
    }, ms)
    this.timers.add(t)
  }

  // ---------- Incoming ----------

  private onMessage(msg: RealtimeMessage) {
    if (this.left || !isRoomMessage(msg.data)) return
    const from = msg.from
    const data = msg.data
    const s = get()
    switch (data.t) {
      case 'hello': {
        this.upsert(from, data.state)
        this.send({ t: 'welcome', state: get().self }, from)
        if (seniorId(get(), from) === this.selfId) this.send(this.snapshot(), from)
        break
      }
      case 'welcome':
      case 'state':
        this.upsert(from, data.state)
        break
      case 'bye':
        this.removePeer(from, true)
        break
      case 'signal':
        this.mesh.handle(from, data.signal)
        break
      case 'snapshot': {
        const chat = mergeChat(s.chat, data.chat)
        const board = mergeBoards(s.board, data.board)
        set({
          chat,
          code: newer(data.code, s.code) ? data.code : s.code,
          board,
          pageId: board.some((p) => p.id === s.pageId) ? s.pageId : board[0]!.id,
          controls: data.controls.version > s.controls.version ? data.controls : s.controls,
          run: s.run ?? data.run,
        })
        break
      }
      case 'chat': {
        const typing = { ...s.typing }
        delete typing[from]
        set({ chat: mergeChat(s.chat, [data.item]), unread: s.chatOpen ? 0 : s.unread + 1, typing })
        break
      }
      case 'typing': {
        const typing = { ...s.typing }
        const name = s.peers[from]?.name
        if (data.typing && name) typing[from] = { name, until: Date.now() + 3500 }
        else delete typing[from]
        set({ typing })
        break
      }
      case 'reaction':
        this.showReaction(from, s.peers[from]?.name ?? 'Someone', data.emoji)
        break
      case 'code':
        if (newer(data.doc, s.code)) {
          if (this.codeTimer) clearTimeout(this.codeTimer)
          this.codeTimer = null
          set({ code: data.doc })
        }
        break
      case 'run':
        set({ run: data.result })
        break
      case 'board': {
        const board = applyBoardOp(s.board, data.op)
        const live = { ...s.boardLive }
        if (data.op.op === 'stroke' && live[from]?.stroke.id === data.op.stroke.id) delete live[from]
        set({ board, boardLive: live, pageId: board.some((p) => p.id === s.pageId) ? s.pageId : board[0]!.id })
        break
      }
      case 'board-live': {
        const live = { ...s.boardLive }
        if (data.stroke) live[from] = { pageId: data.pageId, stroke: data.stroke, at: Date.now() }
        else delete live[from]
        set({ boardLive: live })
        break
      }
      case 'controls':
        if (data.controls.version > s.controls.version) {
          const prev = s.controls
          set({ controls: data.controls })
          if (hostId(get()) !== this.selfId) this.events.onControlsChanged?.(prev, data.controls)
        }
        break
      case 'command': {
        const host = hostId(s)
        if (from !== host || host === this.selfId) return
        if (data.command === 'lower-hand' && data.target !== this.selfId) return
        if (data.command === 'lower-hand' || data.command === 'lower-hands') this.setHand(false)
        this.events.onCommand?.(data.command)
        break
      }
      case 'room-info-request':
        this.send({ t: 'room-info', info: this.info }, from)
        break
      case 'room-info':
        break
    }
  }

  private onPresence(list: Peer[]) {
    if (this.left) return
    const ids = new Set(list.map((p) => p.clientId))
    for (const id of ids) {
      this.seenInPresence.add(id)
      // Someone we haven't heard from (missed hello): ask them to introduce themselves
      if (!get().peers[id]) this.later(() => !get().peers[id] && this.send({ t: 'hello', state: get().self }, id), 1500)
    }
    for (const id of Object.keys(get().peers)) {
      if (!ids.has(id) && this.seenInPresence.has(id)) this.removePeer(id, true)
    }
  }

  private upsert(id: string, state: MemberState) {
    if (id === this.selfId) return
    const s = get()
    const prev = s.peers[id]
    set({ peers: { ...s.peers, [id]: { ...state, id } } })
    this.mesh.ensure(id)
    if (!prev && state.joinedAt > s.self.joinedAt) toast(`${state.name} joined`)
    if (prev && !prev.hand && state.hand && hostId(get()) === this.selfId) toast(`${state.name} raised a hand`, { description: 'See raised hands in People.' })
  }

  private removePeer(id: string, announce: boolean) {
    const s = get()
    const prev = s.peers[id]
    if (!prev) return
    const peers = { ...s.peers }
    delete peers[id]
    const typing = { ...s.typing }
    delete typing[id]
    const boardLive = { ...s.boardLive }
    delete boardLive[id]
    set({ peers, typing, boardLive })
    this.mesh.remove(id)
    this.seenInPresence.delete(id)
    if (announce) toast(`${prev.name} left`)
  }

  private sweep() {
    const s = get()
    const now = Date.now()
    const patch: Partial<LiveState> = {}
    if (s.selfId !== this.selfId) patch.selfId = this.selfId
    if (Object.values(s.typing).some((t) => t.until < now)) patch.typing = Object.fromEntries(Object.entries(s.typing).filter(([, t]) => t.until >= now))
    if (Object.values(s.boardLive).some((l) => now - l.at > 4000)) patch.boardLive = Object.fromEntries(Object.entries(s.boardLive).filter(([, l]) => now - l.at <= 4000))
    if (Object.keys(patch).length) set(patch)
  }

  private snapshot(): RoomMessage {
    const s = get()
    return { t: 'snapshot', chat: s.chat.slice(-200), code: s.code, board: s.board, controls: s.controls, run: s.run }
  }

  private showReaction(from: string, name: string, emoji: string) {
    const id = uid('re')
    set((s) => ({ reactions: [...s.reactions.slice(-12), { id, emoji, name, from }] }))
    this.later(() => set((s) => ({ reactions: s.reactions.filter((r) => r.id !== id) })), 2800)
  }

  // ---------- Outgoing: presence and media ----------

  updateSelf(patch: Partial<MemberState>) {
    const s = get()
    const next = { ...s.self, ...patch }
    if (sameState(next, s.self)) return
    set({ self: next })
    this.send({ t: 'state', state: next })
  }

  setLocalTracks(audio: MediaStreamTrack | null, video: MediaStreamTrack | null) {
    this.mesh.setTrack('audio', audio)
    this.mesh.setTrack('video', video)
  }

  setHand(raised: boolean) {
    this.updateSelf({ hand: raised ? Date.now() : null })
  }

  react(emoji: string) {
    this.showReaction(this.selfId, 'You', emoji)
    this.send({ t: 'reaction', emoji })
  }

  // ---------- Chat ----------

  sendChat(text: string) {
    const s = get()
    const item: ChatItem = { id: uid('m'), from: this.selfId, name: s.self.name, text, at: Date.now() }
    set({ chat: mergeChat(s.chat, [item]) })
    this.send({ t: 'chat', item })
    this.setTyping(false)
  }

  setTyping(typing: boolean) {
    const now = Date.now()
    if (typing) {
      if (now - this.typingSentAt < 2000) return
      this.typingSentAt = now
      this.send({ t: 'typing', typing: true })
    } else if (this.typingSentAt) {
      this.typingSentAt = 0
      this.send({ t: 'typing', typing: false })
    }
  }

  setChatOpen(open: boolean) {
    set(open ? { chatOpen: true, unread: 0 } : { chatOpen: false })
  }

  // ---------- Code ----------

  editCode(text: string) {
    const s = get()
    if (text === s.code.text) return
    set({ code: { ...s.code, text, version: s.code.version + 1, author: this.selfId, authorName: s.self.name } })
    if (this.codeTimer) clearTimeout(this.codeTimer)
    this.codeTimer = setTimeout(() => this.flushCode(), 220)
  }

  setLanguage(language: CodeLanguage, text: string) {
    const s = get()
    if (this.codeTimer) clearTimeout(this.codeTimer)
    this.codeTimer = null
    const code: CodeDoc = { text, language, version: s.code.version + 1, author: this.selfId, authorName: s.self.name }
    set({ code })
    this.send({ t: 'code', doc: code })
  }

  private flushCode() {
    if (!this.codeTimer) return
    clearTimeout(this.codeTimer)
    this.codeTimer = null
    this.send({ t: 'code', doc: get().code })
  }

  setRunning(running: boolean) {
    set({ running })
  }

  publishRun(result: RunResult) {
    set({ run: result, running: false })
    this.send({ t: 'run', result })
  }

  // ---------- Whiteboard ----------

  private applyOp(op: BoardOp) {
    const s = get()
    const board = applyBoardOp(s.board, op)
    set({ board, pageId: board.some((p) => p.id === s.pageId) ? s.pageId : board[0]!.id })
    this.send({ t: 'board', op })
  }

  commitStroke(pageId: string, stroke: Stroke) {
    if (this.liveTimer) clearTimeout(this.liveTimer)
    this.liveTimer = null
    this.applyOp({ op: 'stroke', pageId, stroke })
    set((s) => ({ myStrokes: [...s.myStrokes, { pageId, id: stroke.id }].slice(-300), redo: s.redo.filter((r) => r.pageId !== pageId) }))
  }

  /** In-progress stroke for others to watch, throttled. Pass null to clear it. */
  liveStroke(pageId: string, stroke: Stroke | null) {
    const sendNow = () => {
      this.liveSentAt = Date.now()
      this.liveTimer = null
      this.send({ t: 'board-live', pageId, stroke })
    }
    if (this.liveTimer) clearTimeout(this.liveTimer)
    if (!stroke || Date.now() - this.liveSentAt > 60) sendNow()
    else this.liveTimer = setTimeout(sendNow, 60)
  }

  undo(pageId: string) {
    const s = get()
    const page = s.board.find((p) => p.id === pageId)
    if (!page) return
    const mine = [...s.myStrokes].reverse().find((m) => m.pageId === pageId && page.strokes.some((x) => x.id === m.id))
    if (!mine) return
    const stroke = page.strokes.find((x) => x.id === mine.id)!
    this.applyOp({ op: 'remove', pageId, strokeId: mine.id })
    set((st) => ({ myStrokes: st.myStrokes.filter((m) => m.id !== mine.id), redo: [...st.redo, { pageId, stroke }] }))
  }

  redo(pageId: string) {
    const s = get()
    const item = [...s.redo].reverse().find((r) => r.pageId === pageId)
    if (!item) return
    this.applyOp({ op: 'stroke', pageId, stroke: item.stroke })
    set((st) => ({ redo: st.redo.filter((r) => r !== item), myStrokes: [...st.myStrokes, { pageId, id: item.stroke.id }] }))
  }

  boardOp(op: Exclude<BoardOp, { op: 'stroke' } | { op: 'remove' }>) {
    this.applyOp(op)
    if (op.op === 'clear' || op.op === 'page-delete') {
      set((s) => ({ myStrokes: s.myStrokes.filter((m) => m.pageId !== op.pageId), redo: s.redo.filter((r) => r.pageId !== op.pageId) }))
    }
  }

  setPage(pageId: string) {
    set({ pageId })
    this.updateSelf({ page: pageId })
  }

  // ---------- Host controls ----------

  setControls(patch: Partial<Omit<HostControls, 'version'>>) {
    const s = get()
    const controls = { ...s.controls, ...patch, version: s.controls.version + 1 }
    set({ controls })
    this.send({ t: 'controls', controls })
  }

  command(command: HostCommand, target?: string) {
    this.send({ t: 'command', command, target })
  }
}

function mergeChat(current: ChatItem[], incoming: ChatItem[]) {
  const ids = new Set(current.map((c) => c.id))
  const add = incoming.filter((c) => !ids.has(c.id))
  if (!add.length) return current
  return [...current, ...add].sort((a, b) => a.at - b.at)
}
