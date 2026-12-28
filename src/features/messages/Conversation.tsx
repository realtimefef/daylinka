import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConfirmDialog, toast } from '@/components/ui'
import { realtime } from '@/lib/realtime'
import { useMessages, type Channel, type ChatMessage } from '@/store/messages'
import { useTeam, type TeamMember } from '@/store/team'
import { createCallRoom } from '@/features/team/lib/call'
import { Composer } from './Composer'
import { ConversationHeader } from './ConversationHeader'
import { maybeDemoReply } from './lib/demoReplies'
import { channelTitle, dmPartners } from './lib/names'
import { typingTopic, useTyping, type TypingSignal } from './lib/typing'
import { MessageList } from './MessageList'

function TypingLine({ channelId, me, members }: { channelId: string; me: TeamMember; members: TeamMember[] }) {
  const ids = useTyping((s) => s.typing[channelId])
  const names = (ids ?? []).filter((id) => id !== me.id).map((id) => members.find((m) => m.id === id)?.name.split(' ')[0] ?? 'Someone')
  const text = !names.length ? '' : names.length === 1 ? `${names[0]} is typing` : names.length === 2 ? `${names[0]} and ${names[1]} are typing` : 'Several people are typing'
  return (
    <div className="flex h-6 items-center gap-2 px-4 text-[12.5px] text-ink-3 sm:px-5" aria-live="polite">
      {text && (
        <>
          <span className="flex gap-0.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 animate-pulse rounded-full bg-ink-3" style={{ animationDelay: `${i * 160}ms` }} />
            ))}
          </span>
          {text}…
        </>
      )}
    </div>
  )
}

/** One open conversation. Mount with key={channel.id}. */
export function Conversation({ channel, me, onBack }: { channel: Channel; me: TeamMember; onBack: () => void }) {
  const navigate = useNavigate()
  const allMessages = useMessages((s) => s.messages)
  const sendMessage = useMessages((s) => s.sendMessage)
  const deleteMessage = useMessages((s) => s.deleteMessage)
  const markRead = useMessages((s) => s.markRead)
  const members = useTeam((s) => s.members)
  const setTyping = useTyping((s) => s.setTyping)
  const [deleting, setDeleting] = useState<ChatMessage | null>(null)
  const closeConfirm = useCallback(() => setDeleting(null), [])
  // Worked out once when the conversation opens, so the "New messages" line marks what was
  // unread then and stays put while you read; replies arriving now don't move it
  const [firstUnreadId] = useState(() => {
    const { lastRead, messages } = useMessages.getState()
    const since = lastRead[me.id]?.[channel.id]
    if (!since) return undefined
    return messages
      .filter((m) => m.channelId === channel.id && m.at > since && m.authorId !== me.id)
      .sort((a, b) => a.at.localeCompare(b.at))[0]?.id
  })

  const messages = useMemo(() => allMessages.filter((m) => m.channelId === channel.id).sort((a, b) => a.at.localeCompare(b.at)), [allMessages, channel.id])
  const title = channelTitle(channel, members, me)
  const partners = channel.kind === 'dm' ? dmPartners(channel, members, me) : []
  const lastAt = messages[messages.length - 1]?.at

  useEffect(() => {
    markRead(channel.id, me.id)
  }, [channel.id, me.id, lastAt, markRead])

  useEffect(
    () =>
      realtime.subscribe(
        typingTopic(channel.id),
        (msg) => {
          const data = msg.data as Partial<TypingSignal>
          if (!data.memberId || data.memberId === me.id) return
          setTyping(channel.id, data.memberId, !!data.typing)
        },
        me.name,
      ),
    [channel.id, me.id, me.name, setTyping],
  )

  const send = (text: string) => {
    sendMessage(channel.id, me.id, text)
    maybeDemoReply(channel, text, me)
  }

  const call = () => {
    const name = channel.kind === 'channel' ? `#${channel.name} call` : `Call with ${title}`
    const id = createCallRoom(name, partners.filter((p) => p.id !== me.id).map((p) => p.name))
    if (!id) return navigate('/app/meet?new=1')
    sendMessage(channel.id, me.id, 'Started a call. Join when you can.', { kind: 'room', id, label: name })
    navigate(`/room/${id}`)
  }

  // Everyone can be mentioned in channels; in DMs, the people in it come first
  const mentionable = channel.kind === 'dm' ? [...partners, ...members.filter((m) => !partners.includes(m))] : members
  const placeholder = channel.kind === 'channel' ? `Message #${channel.name}` : `Message ${title}`
  const first = partners[0]

  return (
    <section aria-label={channel.kind === 'channel' ? `#${title}` : `Conversation with ${title}`} className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
      <ConversationHeader channel={channel} title={title} partners={partners} me={me} onBack={onBack} onCall={call} />
      <MessageList
        messages={messages}
        members={members}
        me={me}
        label={`Messages in ${channel.kind === 'channel' ? '#' + title : 'conversation with ' + title}`}
        firstUnreadId={firstUnreadId}
        emptyTitle={channel.kind === 'channel' ? `This is the start of #${channel.name}` : `This is the start of your conversation with ${title}`}
        emptyDescription={
          channel.kind === 'channel'
            ? 'Say hello, share an update or @mention someone to pull them in.'
            : first && first.id !== me.id
              ? `Send ${first.name.split(' ')[0]} a message below. Mention a task key like KAI-101 to link it.`
              : 'Write a note to yourself below.'
        }
        onDelete={setDeleting}
      />
      <TypingLine channelId={channel.id} me={me} members={members} />
      <Composer channelId={channel.id} placeholder={placeholder} me={me} people={mentionable} onSend={send} />
      <ConfirmDialog
        open={!!deleting}
        onClose={closeConfirm}
        danger
        title="Delete this message?"
        description="It disappears for everyone in the conversation. This can’t be undone."
        confirmLabel="Delete message"
        onConfirm={() => {
          if (!deleting) return
          deleteMessage(deleting.id)
          toast('Message deleted')
        }}
      />
    </section>
  )
}
