import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { uid } from '@/lib/utils'
import { realtime } from '@/lib/realtime'
import { syncedJSONStorage, syncStore } from '@/lib/sync'

export interface Channel {
  id: string
  /** Channels: "general". DMs: generated from member names in the UI. */
  name: string
  kind: 'channel' | 'dm'
  memberIds: string[]
  topic?: string
  /** Channels created by automations and bots, e.g. #alerts */
  system?: boolean
  createdAt: string
}

export interface ChatMessage {
  id: string
  channelId: string
  /** Team member id, or "bot:<name>" for automation posts */
  authorId: string
  text: string
  at: string
  editedAt?: string
  /** emoji -> member ids */
  reactions: Record<string, string[]>
  /** Optional link to a team task or room */
  link?: { kind: 'task' | 'room' | 'report'; id: string; label: string }
}

interface MessagesState {
  channels: Channel[]
  messages: ChatMessage[]
  /** memberId -> channelId -> ISO time last read */
  lastRead: Record<string, Record<string, string>>
  createChannel: (input: { name: string; topic?: string; memberIds: string[]; system?: boolean }) => Channel
  openDm: (memberIds: string[]) => Channel
  sendMessage: (channelId: string, authorId: string, text: string, link?: ChatMessage['link']) => ChatMessage
  editMessage: (id: string, text: string) => void
  deleteMessage: (id: string) => void
  toggleReaction: (id: string, emoji: string, memberId: string) => void
  markRead: (channelId: string, memberId: string) => void
  /** Apply a message that arrived over realtime (deduplicated by id). */
  receive: (message: ChatMessage) => void
}

const minsAgo = (m: number) => new Date(Date.now() - m * 60000).toISOString()

const seedChannels: Channel[] = [
  { id: 'ch-general', name: 'general', kind: 'channel', memberIds: [], topic: 'Company-wide news and questions', createdAt: minsAgo(60 * 24 * 300) },
  { id: 'ch-engineering', name: 'engineering', kind: 'channel', memberIds: [], topic: 'Releases, incidents and code review', createdAt: minsAgo(60 * 24 * 280) },
  { id: 'ch-design', name: 'design', kind: 'channel', memberIds: [], topic: 'Critiques and research notes', createdAt: minsAgo(60 * 24 * 200) },
  { id: 'ch-alerts', name: 'alerts', kind: 'channel', memberIds: [], topic: 'Bot failures, missed reports and overdue work', system: true, createdAt: minsAgo(60 * 24 * 120) },
  { id: 'dm-m1-m2', name: '', kind: 'dm', memberIds: ['m1', 'm2'], createdAt: minsAgo(60 * 24 * 90) },
  { id: 'dm-m1-m3', name: '', kind: 'dm', memberIds: ['m1', 'm3'], createdAt: minsAgo(60 * 24 * 60) },
  { id: 'dm-m1-m4', name: '', kind: 'dm', memberIds: ['m1', 'm4'], createdAt: minsAgo(60 * 24 * 30) },
]

const m = (id: string, channelId: string, authorId: string, mins: number, text: string, reactions: Record<string, string[]> = {}, link?: ChatMessage['link']): ChatMessage => ({
  id,
  channelId,
  authorId,
  text,
  at: minsAgo(mins),
  reactions,
  link,
})

const seedMessages: ChatMessage[] = [
  m('s1', 'ch-general', 'm1', 60 * 26, 'Reminder: all-hands moves to Thursday 16:00 this week. Agenda is in the planning doc.'),
  m('s2', 'ch-general', 'm8', 60 * 25, 'Harbor & Pine signed the renewal for another year 🎉', { '🎉': ['m1', 'm2', 'm6', 'm10'] }),
  m('s3', 'ch-general', 'm9', 60 * 3, 'Support queue is back under 20 open tickets. Thanks everyone who jumped in yesterday.', { '🙌': ['m1', 'm7'] }),
  m('s4', 'ch-general', 'm4', 42, 'Usability sessions for the new onboarding are booked for Friday. Who wants to observe?'),
  m('s5', 'ch-general', 'm6', 38, 'Me! Put me down for the morning slot.'),
  m('e1', 'ch-engineering', 'm2', 60 * 5, 'Release 4.2 freeze is Wednesday. Please get checkout PRs in review by Tuesday evening.'),
  m('e2', 'ch-engineering', 'm3', 60 * 4, 'Warehouse migration is 70% done. Order events backfill finishes overnight.', {}, { kind: 'task', id: 'tt2', label: 'KAI-102 Migrate order events' }),
  m('e3', 'ch-engineering', 'm7', 95, 'Found a flaky test in the Safari login flow, fixed and merged.', { '✅': ['m2', 'm6'] }),
  m('e4', 'ch-engineering', 'm6', 25, 'Saved cards UI is up for review. Dana, can you take a look after your interviews?', {}, { kind: 'task', id: 'tt1', label: 'KAI-101 Saved cards' }),
  m('d1', 'ch-design', 'm4', 60 * 30, 'Dark theme tokens are merged. Shout if any contrast looks off.'),
  m('d2', 'ch-design', 'm1', 60 * 29, 'Looks great on the dashboard. The sidebar reads much better now.'),
  m('a1', 'ch-alerts', 'bot:Automations', 18, 'price-watcher crashed (out of memory) and restarted automatically. Owner Ryan Mitchell was notified.'),
  m('a2', 'ch-alerts', 'bot:Automations', 60 * 22, 'Daily reports missing at 10:30: Jordan Ellis, Tomás Rivera.'),
  m('dm1', 'dm-m1-m2', 'm2', 60 * 2, 'Can we move our 1:1 to tomorrow? The interview loop is running long today.'),
  m('dm2', 'dm-m1-m2', 'm1', 60 * 2 - 5, 'Sure, tomorrow 10:00 works.'),
  m('dm3', 'dm-m1-m2', 'm2', 60 * 2 - 6, 'Perfect, thanks!', { '👍': ['m1'] }),
  m('dm4', 'dm-m1-m3', 'm3', 70, 'The nightly backup bot needs 1 GB of memory now. Okay to bump it?'),
  m('dm5', 'dm-m1-m4', 'm4', 60 * 6, 'Sent you the onboarding prototype link. Five minutes of feedback would help a lot.'),
]

export const useMessages = create<MessagesState>()(
  persist(
    (set, get) => ({
      channels: seedChannels,
      messages: seedMessages,
      lastRead: { m1: { 'ch-general': minsAgo(40), 'ch-engineering': minsAgo(100), 'ch-design': minsAgo(60 * 20), 'ch-alerts': minsAgo(60 * 20), 'dm-m1-m2': minsAgo(60), 'dm-m1-m3': minsAgo(60 * 3), 'dm-m1-m4': minsAgo(60 * 3) } },
      createChannel: ({ name, topic, memberIds, system }) => {
        const clean = name.trim().toLowerCase().replace(/^#/, '').replace(/\s+/g, '-')
        const existing = get().channels.find((c) => c.kind === 'channel' && c.name === clean)
        if (existing) return existing
        const channel: Channel = { id: uid('ch-'), name: clean, kind: 'channel', topic, memberIds, system, createdAt: new Date().toISOString() }
        set({ channels: [...get().channels, channel] })
        return channel
      },
      openDm: (memberIds) => {
        const ids = Array.from(new Set(memberIds)).sort()
        const existing = get().channels.find((c) => c.kind === 'dm' && c.memberIds.slice().sort().join() === ids.join())
        if (existing) return existing
        const channel: Channel = { id: `dm-${ids.join('-')}`, name: '', kind: 'dm', memberIds: ids, createdAt: new Date().toISOString() }
        set({ channels: [...get().channels, channel] })
        return channel
      },
      sendMessage: (channelId, authorId, text, link) => {
        const message: ChatMessage = { id: uid('msg'), channelId, authorId, text: text.trim(), at: new Date().toISOString(), reactions: {}, link }
        set({ messages: [...get().messages, message] })
        realtime.publish('chat', { kind: 'message', message })
        return message
      },
      editMessage: (id, text) => set({ messages: get().messages.map((x) => (x.id === id ? { ...x, text, editedAt: new Date().toISOString() } : x)) }),
      deleteMessage: (id) => set({ messages: get().messages.filter((x) => x.id !== id) }),
      toggleReaction: (id, emoji, memberId) =>
        set({
          messages: get().messages.map((x) => {
            if (x.id !== id) return x
            const who = x.reactions[emoji] ?? []
            const next = who.includes(memberId) ? who.filter((w) => w !== memberId) : [...who, memberId]
            const reactions = { ...x.reactions, [emoji]: next }
            if (!next.length) delete reactions[emoji]
            return { ...x, reactions }
          }),
        }),
      markRead: (channelId, memberId) => set({ lastRead: { ...get().lastRead, [memberId]: { ...get().lastRead[memberId], [channelId]: new Date().toISOString() } } }),
      receive: (message) => {
        if (get().messages.some((x) => x.id === message.id)) return
        set({ messages: [...get().messages, message] })
      },
    }),
    { name: 'kairo:messages', storage: syncedJSONStorage },
  ),
)
syncStore(useMessages)

// Live delivery between tabs (local) or devices (server)
realtime.subscribe('chat', (msg) => {
  const data = msg.data as { kind: 'message'; message: ChatMessage }
  if (data.kind === 'message') useMessages.getState().receive(data.message)
})

/** Unread count for a member in a channel. */
export function unreadCount(state: Pick<MessagesState, 'messages' | 'lastRead'>, channelId: string, memberId: string) {
  const since = state.lastRead[memberId]?.[channelId]
  return state.messages.filter((x) => x.channelId === channelId && x.authorId !== memberId && (!since || x.at > since)).length
}
