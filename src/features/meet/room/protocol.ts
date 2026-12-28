import type { Room } from '@/store/meet'
import type { CodeLanguage } from '../meetUtils'

/** What each participant tells the others about themselves. */
export interface MemberState {
  name: string
  mic: boolean
  cam: boolean
  screen: boolean
  /** Time the hand went up, or null */
  hand: number | null
  joinedAt: number
  /** Their name matches the room owner */
  owner: boolean
  /** Whiteboard page they're looking at */
  page: string
}

export interface Participant extends MemberState {
  id: string
}

export interface ChatItem {
  id: string
  from: string
  name: string
  text: string
  at: number
}

export interface CodeDoc {
  text: string
  language: CodeLanguage
  /** Lamport-style counter: higher wins, ties go to the larger author id */
  version: number
  author: string
  authorName: string
}

export interface RunLine {
  level: 'log' | 'info' | 'warn' | 'error' | 'system'
  text: string
}

export interface RunResult {
  id: string
  by: string
  at: number
  ms: number
  status: 'ok' | 'error' | 'timeout'
  lines: RunLine[]
}

export interface HostControls {
  blockScreenShare: boolean
  boardLocked: boolean
  version: number
}

export type Tool = 'pen' | 'highlighter' | 'line' | 'rect' | 'ellipse' | 'arrow' | 'text' | 'eraser'

/** A vector stroke in board coordinates (see BOARD_W x BOARD_H). Points are flat [x0, y0, x1, y1, ...]. */
export interface Stroke {
  id: string
  tool: Tool
  color: string
  width: number
  fill: boolean
  points: number[]
  text?: string
  author: string
}

export interface BoardPage {
  id: string
  name: string
  strokes: Stroke[]
}

export type BoardOp =
  | { op: 'stroke'; pageId: string; stroke: Stroke }
  | { op: 'remove'; pageId: string; strokeId: string }
  | { op: 'clear'; pageId: string }
  | { op: 'page-add'; page: { id: string; name: string } }
  | { op: 'page-rename'; pageId: string; name: string }
  | { op: 'page-delete'; pageId: string }

export type HostCommand = 'mute-all' | 'cams-off' | 'lower-hands' | 'lower-hand'

export interface PeerSignal {
  description?: RTCSessionDescriptionInit
  candidate?: RTCIceCandidateInit
}

/** Room details shared with people whose own workspace doesn't have the room (guests on other accounts). */
export interface RoomInfo {
  room: Omit<Room, 'password'>
  passwordHash?: string
  invited: string[]
}

export type RoomMessage =
  | { t: 'hello'; state: MemberState }
  | { t: 'welcome'; state: MemberState }
  | { t: 'state'; state: MemberState }
  | { t: 'bye' }
  | { t: 'snapshot'; chat: ChatItem[]; code: CodeDoc; board: BoardPage[]; controls: HostControls; run: RunResult | null }
  | { t: 'signal'; signal: PeerSignal }
  | { t: 'chat'; item: ChatItem }
  | { t: 'typing'; typing: boolean }
  | { t: 'reaction'; emoji: string }
  | { t: 'code'; doc: CodeDoc }
  | { t: 'run'; result: RunResult }
  | { t: 'board'; op: BoardOp }
  | { t: 'board-live'; pageId: string; stroke: Stroke | null }
  | { t: 'controls'; controls: HostControls }
  | { t: 'command'; command: HostCommand; target?: string }
  | { t: 'room-info-request' }
  | { t: 'room-info'; info: RoomInfo }

export function isRoomMessage(data: unknown): data is RoomMessage {
  return !!data && typeof data === 'object' && typeof (data as { t?: unknown }).t === 'string'
}

/** Not security: a client-side gate so the password itself never travels to guests. */
export function hashPassword(roomId: string, password: string) {
  let h = 0x811c9dc5
  const input = `${roomId}:${password}`
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(36)
}

export function roomTopic(roomId: string) {
  return `room:${roomId}`
}
