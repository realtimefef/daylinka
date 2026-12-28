import { Fragment, useEffect, useLayoutEffect, useRef } from 'react'
import { MessagesSquare } from 'lucide-react'
import { EmptyState } from '@/components/ui'
import { dateKey } from '@/lib/utils'
import type { ChatMessage } from '@/store/messages'
import type { TeamMember } from '@/store/team'
import { authorInfo } from './lib/names'
import { MessageItem } from './MessageItem'

const GROUP_GAP_MS = 5 * 60 * 1000

function dayLabel(iso: string) {
  const d = new Date(iso)
  const key = dateKey(d)
  const today = new Date()
  if (key === dateKey(today)) return 'Today'
  const y = new Date(today)
  y.setDate(y.getDate() - 1)
  if (key === dateKey(y)) return 'Yesterday'
  return new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', ...(d.getFullYear() !== today.getFullYear() ? { year: 'numeric' } : {}) }).format(d)
}

function Divider({ children, tone = 'muted' }: { children: string; tone?: 'muted' | 'new' }) {
  return (
    <li role="separator" aria-label={children} className="flex items-center gap-3 px-4 py-2 sm:px-5">
      <span className={tone === 'new' ? 'h-px flex-1 bg-night/40' : 'h-px flex-1 bg-line-soft'} aria-hidden />
      <span className={tone === 'new' ? 'text-[12px] font-semibold text-night' : 'text-[12px] font-medium text-ink-3'}>{children}</span>
      <span className={tone === 'new' ? 'h-px flex-1 bg-night/40' : 'h-px flex-1 bg-line-soft'} aria-hidden />
    </li>
  )
}

export function MessageList({
  messages,
  members,
  me,
  label,
  firstUnreadId,
  emptyTitle,
  emptyDescription,
  onDelete,
}: {
  messages: ChatMessage[]
  members: TeamMember[]
  me: TeamMember
  label: string
  /** Show a "New messages" line before this message */
  firstUnreadId?: string
  emptyTitle: string
  emptyDescription: string
  onDelete: (m: ChatMessage) => void
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const atBottom = useRef(true)
  const count = messages.length
  const lastAuthor = messages[count - 1]?.authorId

  // Start at the bottom
  useLayoutEffect(() => {
    const el = scroller.current
    if (el) el.scrollTop = el.scrollHeight
  }, [])

  // Follow new messages when already at the bottom, or when you sent it
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    if (atBottom.current || lastAuthor === me.id) el.scrollTo({ top: el.scrollHeight, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [count, lastAuthor, me.id])

  if (!count) {
    return (
      <div className="grid min-h-0 flex-1 place-items-center">
        <EmptyState icon={<MessagesSquare className="size-5" />} title={emptyTitle} description={emptyDescription} />
      </div>
    )
  }

  let prev: ChatMessage | undefined
  return (
    <div
      ref={scroller}
      onScroll={(e) => {
        const el = e.currentTarget
        atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80
      }}
      role="log"
      aria-label={label}
      tabIndex={0}
      className="relative min-h-0 flex-1 overflow-y-auto focus-visible:outline-offset-[-2px]"
    >
      <ol className="pb-3 pt-4">
        {messages.map((m) => {
          const newDay = !prev || dateKey(new Date(prev.at)) !== dateKey(new Date(m.at))
          const isFirstUnread = m.id === firstUnreadId
          const compact = !!prev && !newDay && !isFirstUnread && prev.authorId === m.authorId && new Date(m.at).getTime() - new Date(prev.at).getTime() < GROUP_GAP_MS
          prev = m
          return (
            <Fragment key={m.id}>
              {newDay && <Divider>{dayLabel(m.at)}</Divider>}
              {isFirstUnread && <Divider tone="new">New messages</Divider>}
              <MessageItem message={m} author={authorInfo(m.authorId, members, me)} compact={compact} me={me} members={members} onDelete={onDelete} />
            </Fragment>
          )
        })}
      </ol>
    </div>
  )
}
