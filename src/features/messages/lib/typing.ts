import { create } from 'zustand'

/** Who is typing where. In-memory only; fed by realtime `typing:<channelId>` and the demo replier. */
interface TypingState {
  /** channelId -> member ids currently typing */
  typing: Record<string, string[]>
  setTyping: (channelId: string, memberId: string, on: boolean, ttlMs?: number) => void
}

const timers = new Map<string, ReturnType<typeof setTimeout>>()

export const useTyping = create<TypingState>((set, get) => ({
  typing: {},
  setTyping: (channelId, memberId, on, ttlMs = 4000) => {
    const key = `${channelId}:${memberId}`
    const prev = timers.get(key)
    if (prev) clearTimeout(prev)
    const current = get().typing[channelId] ?? []
    const next = on ? (current.includes(memberId) ? current : [...current, memberId]) : current.filter((id) => id !== memberId)
    if (next !== current) set({ typing: { ...get().typing, [channelId]: next } })
    // Typing signals expire on their own in case the "stopped" signal never arrives
    if (on) timers.set(key, setTimeout(() => get().setTyping(channelId, memberId, false), ttlMs))
    else timers.delete(key)
  },
}))

export const typingTopic = (channelId: string) => `typing:${channelId}`

export interface TypingSignal {
  memberId: string
  typing: boolean
}
