import type { Channel, ChatMessage } from '@/store/messages'
import type { TeamMember } from '@/store/team'

export interface AuthorInfo {
  name: string
  isBot: boolean
  member?: TeamMember
}

export function isBotId(authorId: string) {
  return authorId.startsWith('bot:')
}

export function authorInfo(authorId: string, members: TeamMember[], me: TeamMember): AuthorInfo {
  if (isBotId(authorId)) return { name: authorId.slice(4) || 'Bot', isBot: true }
  if (authorId === me.id) return { name: me.name, isBot: false, member: me }
  const member = members.find((m) => m.id === authorId)
  return { name: member?.name ?? 'Former member', isBot: false, member }
}

/** Channels with no member list are open to everyone; DMs only to their members. */
export function canSee(channel: Channel, meId: string) {
  if (channel.kind === 'channel') return channel.memberIds.length === 0 || channel.memberIds.includes(meId)
  return channel.memberIds.includes(meId)
}

/** The other people in a DM (yourself only for a note-to-self). */
export function dmPartners(channel: Channel, members: TeamMember[], me: TeamMember) {
  const others = channel.memberIds.filter((id) => id !== me.id)
  if (!others.length) return [me]
  return others.map((id) => members.find((m) => m.id === id)).filter((m): m is TeamMember => !!m)
}

export function channelTitle(channel: Channel, members: TeamMember[], me: TeamMember) {
  if (channel.kind === 'channel') return channel.name
  const partners = dmPartners(channel, members, me)
  if (!partners.length) return 'Former members'
  if (partners.length === 1 && partners[0]!.id === me.id) return `${me.name} (you)`
  return partners.map((p) => (partners.length > 1 ? p.name.split(' ')[0] : p.name)).join(', ')
}

export function lastMessageAt(channelId: string, messages: ChatMessage[]) {
  let last = ''
  for (const m of messages) if (m.channelId === channelId && m.at > last) last = m.at
  return last
}
