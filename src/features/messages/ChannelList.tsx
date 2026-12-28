import { useMemo, useState, type ReactNode } from 'react'
import { Bot, Hash, Plus, Search, Users } from 'lucide-react'
import { IconButton } from '@/components/ui'
import { cn } from '@/lib/utils'
import { unreadCount, useMessages, type Channel } from '@/store/messages'
import { PRESENCE_LABEL, useTeam, type TeamMember } from '@/store/team'
import { MemberAvatar } from '@/features/team/components/Presence'
import { canSee, channelTitle, dmPartners, lastMessageAt } from './lib/names'

function UnreadBadge({ count }: { count: number }) {
  if (!count) return null
  return (
    <span className="tnum ml-auto min-w-5 shrink-0 rounded-full bg-night-fill px-1.5 text-center text-[11.5px] font-semibold leading-5 text-white">
      {count > 99 ? '99+' : count}
      <span className="sr-only"> unread</span>
    </span>
  )
}

function Item({ active, onClick, icon, label, sub, unread }: { active: boolean; onClick: () => void; icon: ReactNode; label: string; sub?: ReactNode; unread: number }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[14px] transition-colors',
          active ? 'bg-night-soft text-ink' : 'text-ink-2 hover:bg-ink/[0.04] hover:text-ink',
        )}
      >
        <span className="grid size-6 shrink-0 place-items-center">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className={cn('block truncate', unread > 0 && 'font-semibold text-ink')}>{label}</span>
          {sub && <span className="block truncate text-[12px] text-ink-3">{sub}</span>}
        </span>
        <UnreadBadge count={unread} />
      </button>
    </li>
  )
}

function DmIcon({ partners }: { partners: TeamMember[] }) {
  if (partners.length === 1) return <MemberAvatar member={partners[0]!} size={24} />
  return (
    <span className="grid size-6 place-items-center rounded-full bg-ink/[0.06] text-ink-3">
      <Users className="size-3.5" aria-hidden />
    </span>
  )
}

export function ChannelList({
  activeId,
  me,
  onSelect,
  onNewMessage,
  onCreateChannel,
}: {
  activeId: string | null
  me: TeamMember
  onSelect: (id: string) => void
  onNewMessage: () => void
  onCreateChannel: () => void
}) {
  const channels = useMessages((s) => s.channels)
  const messages = useMessages((s) => s.messages)
  const lastRead = useMessages((s) => s.lastRead)
  const members = useTeam((s) => s.members)
  const [query, setQuery] = useState('')

  const { rooms, dms } = useMemo(() => {
    const q = query.trim().toLowerCase()
    const visible = channels.filter((c) => canSee(c, me.id)).filter((c) => !q || channelTitle(c, members, me).toLowerCase().includes(q))
    const rooms = visible.filter((c) => c.kind === 'channel').sort((a, b) => Number(!!a.system) - Number(!!b.system) || a.name.localeCompare(b.name))
    const dms = visible
      .filter((c) => c.kind === 'dm')
      .map((c) => ({ c, last: lastMessageAt(c.id, messages) || c.createdAt }))
      .sort((a, b) => b.last.localeCompare(a.last))
      .map((x) => x.c)
    return { rooms, dms }
  }, [channels, messages, members, me, query])

  const unread = (c: Channel) => unreadCount({ messages, lastRead }, c.id, me.id)

  return (
    <nav aria-label="Conversations" className="flex h-full min-h-0 flex-col">
      <div className="border-b border-line-soft p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a conversation"
            aria-label="Find a conversation"
            className="h-9 w-full rounded-[var(--radius-control)] border border-line bg-surface pl-8 pr-2 text-sm text-ink placeholder:text-ink-3/70 focus:border-night focus:outline-none focus:ring-2 focus:ring-night/15"
          />
        </div>
      </div>
      <div className="relative min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        <div className="flex items-center justify-between px-2.5 pb-1 pt-3">
          <h2 className="text-[12.5px] font-semibold text-ink-3">Channels</h2>
          <IconButton label="Create channel" size="icon-sm" onClick={onCreateChannel}>
            <Plus className="size-4" />
          </IconButton>
        </div>
        <ul className="flex flex-col gap-0.5">
          {rooms.map((c) => (
            <Item
              key={c.id}
              active={c.id === activeId}
              onClick={() => onSelect(c.id)}
              icon={c.system ? <Bot className="size-4 text-ink-3" aria-hidden /> : <Hash className="size-4 text-ink-3" aria-hidden />}
              label={c.name}
              sub={c.system ? 'System channel, posted by bots' : undefined}
              unread={unread(c)}
            />
          ))}
          {rooms.length === 0 && <li className="px-2.5 py-1.5 text-[13px] text-ink-3">{query ? 'No channels match.' : 'No channels yet.'}</li>}
        </ul>

        <div className="flex items-center justify-between px-2.5 pb-1 pt-4">
          <h2 className="text-[12.5px] font-semibold text-ink-3">Direct messages</h2>
          <IconButton label="New message" size="icon-sm" onClick={onNewMessage}>
            <Plus className="size-4" />
          </IconButton>
        </div>
        <ul className="flex flex-col gap-0.5">
          {dms.map((c) => {
            const partners = dmPartners(c, members, me)
            const single = partners.length === 1 ? partners[0] : undefined
            return (
              <Item
                key={c.id}
                active={c.id === activeId}
                onClick={() => onSelect(c.id)}
                icon={<DmIcon partners={partners} />}
                label={channelTitle(c, members, me)}
                sub={single && single.id !== me.id ? single.statusText || PRESENCE_LABEL[single.presence] : partners.length > 1 ? `${partners.length + 1} people` : undefined}
                unread={unread(c)}
              />
            )
          })}
          {dms.length === 0 && (
            <li className="px-2.5 py-1.5 text-[13px] text-ink-3">
              {query ? 'No direct messages match.' : (
                <button type="button" onClick={onNewMessage} className="text-left font-medium text-night hover:underline">
                  Message a teammate to start a conversation
                </button>
              )}
            </li>
          )}
        </ul>
      </div>
    </nav>
  )
}
