import { pick } from '@/lib/utils'
import { useRealtimeStatus } from '@/lib/realtime'
import { useMessages, type Channel } from '@/store/messages'
import { useTeam, type TeamMember } from '@/store/team'
import { useTyping } from './typing'

/**
 * DEMO BEHAVIOR, local mode only.
 *
 * Without a server there is nobody on the other end of a DM, so a seeded teammate who is
 * online "types" for a moment and answers with a canned reply. This never runs when realtime
 * is connected to the server (`useRealtimeStatus().mode === 'server'`), where real people reply.
 */

const pending = new Map<string, ReturnType<typeof setTimeout>[]>()

function replyFor(text: string, me: TeamMember) {
  const t = text.toLowerCase()
  const key = text.match(/\bKAI-\d+\b/i)?.[0]?.toUpperCase()
  if (key) return pick([`On it. I'll update ${key} before the end of the day.`, `Thanks, I'll look at ${key} right after my current task.`])
  if (/\b(urgent|asap|blocked|broken|down)\b/.test(t)) return pick(['Looking at it now.', 'Dropping what I’m doing. Give me ten minutes.'])
  if (/\b(thanks|thank you|thx|cheers)\b/.test(t)) return pick(['Anytime!', 'Happy to help.', 'No problem 🙂'])
  if (/\b(call|meet|sync|catch up|huddle)\b/.test(t)) return pick(['Sure, I’m free in about 15 minutes. Start a call whenever you’re ready.', 'Works for me. Send the room link and I’ll join.'])
  if (/^(hi|hey|hello|morning|good morning)\b/.test(t)) return pick(['Hey! What’s up?', `Hi ${me.name.split(' ')[0]}, how can I help?`])
  if (/\?\s*$/.test(t)) return pick(['Good question. Let me check and get back to you within the hour.', 'I think so, but let me double-check before I promise anything.', 'Yes, that should work. I’ll confirm once I’ve looked.'])
  return pick(['Got it, thanks for the heads-up.', 'Sounds good. I’ll take a look this afternoon.', 'Makes sense. I’ll follow up here once it’s done.', '👍 Noted.'])
}

export function maybeDemoReply(channel: Channel, text: string, me: TeamMember) {
  if (useRealtimeStatus.getState().mode === 'server') return
  if (channel.kind !== 'dm') return
  const members = useTeam.getState().members
  const responder = channel.memberIds
    .filter((id) => id !== me.id)
    .map((id) => members.find((m) => m.id === id))
    .find((m): m is TeamMember => !!m && m.presence === 'online')
  if (!responder) return

  // A burst of messages gets one answer, to the last of them
  pending.get(channel.id)?.forEach(clearTimeout)
  const reply = replyFor(text, me)
  const startTyping = 900 + Math.random() * 900
  const typingFor = Math.min(4500, 1400 + reply.length * 35)
  const { setTyping } = useTyping.getState()
  pending.set(channel.id, [
    setTimeout(() => setTyping(channel.id, responder.id, true, typingFor + 2000), startTyping),
    setTimeout(() => {
      setTyping(channel.id, responder.id, false)
      pending.delete(channel.id)
      // Skip if the person went offline or left in the meantime
      const still = useTeam.getState().members.find((m) => m.id === responder.id)
      if (still && still.presence !== 'offline') useMessages.getState().sendMessage(channel.id, responder.id, reply)
    }, startTyping + typingFor),
  ])
}
