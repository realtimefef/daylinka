import { create } from 'zustand'
import type { CodeLanguage } from '../meetUtils'
import type { RemoteMedia } from './peerMesh'
import type { BoardPage, ChatItem, CodeDoc, HostControls, MemberState, Participant, RunResult, Stroke } from './protocol'
import { FIRST_PAGE } from './board/model'
import { STARTERS } from './code/languages'

export interface ReactionItem {
  id: string
  emoji: string
  name: string
  from: string
}

/** Live state of the room this tab is in. Not persisted: it lives only as long as the session. */
export interface LiveState {
  selfId: string
  self: MemberState
  peers: Record<string, Participant>
  media: Record<string, RemoteMedia>
  chat: ChatItem[]
  unread: number
  chatOpen: boolean
  typing: Record<string, { name: string; until: number }>
  reactions: ReactionItem[]
  code: CodeDoc
  run: RunResult | null
  running: boolean
  board: BoardPage[]
  boardLive: Record<string, { pageId: string; stroke: Stroke; at: number }>
  /** Page this person is looking at (local, not synced) */
  pageId: string
  /** My committed strokes, newest last, for undo */
  myStrokes: { pageId: string; id: string }[]
  redo: { pageId: string; stroke: Stroke }[]
  controls: HostControls
}

export function initialLive(self: MemberState, language: CodeLanguage): LiveState {
  return {
    selfId: '',
    self,
    peers: {},
    media: {},
    chat: [],
    unread: 0,
    chatOpen: false,
    typing: {},
    reactions: [],
    code: { text: STARTERS[language], language, version: 0, author: '', authorName: '' },
    run: null,
    running: false,
    board: [FIRST_PAGE],
    boardLive: {},
    pageId: FIRST_PAGE.id,
    myStrokes: [],
    redo: [],
    controls: { blockScreenShare: false, boardLocked: false, version: 0 },
  }
}

export const useLive = create<LiveState>(() =>
  initialLive({ name: '', mic: false, cam: false, screen: false, hand: null, joinedAt: Date.now(), owner: false, page: 'page-1' }, 'javascript'),
)

export function everyone(s: Pick<LiveState, 'self' | 'selfId' | 'peers'>): Participant[] {
  return [{ ...s.self, id: s.selfId }, ...Object.values(s.peers)]
}

function byJoin(a: Participant, b: Participant) {
  return a.joinedAt - b.joinedAt || a.id.localeCompare(b.id)
}

/** Host: the room owner if present (earliest if several), otherwise whoever joined first. */
export function hostId(s: Pick<LiveState, 'self' | 'selfId' | 'peers'>) {
  const all = everyone(s)
  const owners = all.filter((p) => p.owner)
  return (owners.length ? owners : all).sort(byJoin)[0]?.id ?? s.selfId
}

export function useIsHost() {
  return useLive((s) => hostId(s) === s.selfId)
}

export function useHostId() {
  return useLive((s) => hostId(s))
}

/** Earliest join time among people in the room, for the elapsed clock. */
export function roomStartedAt(s: Pick<LiveState, 'self' | 'selfId' | 'peers'>) {
  return Math.min(...everyone(s).map((p) => p.joinedAt))
}

/** The participant who has been here longest, excluding `except`. Used to pick who sends a newcomer the room state. */
export function seniorId(s: Pick<LiveState, 'self' | 'selfId' | 'peers'>, except: string) {
  return everyone(s)
    .filter((p) => p.id !== except)
    .sort(byJoin)[0]?.id
}
