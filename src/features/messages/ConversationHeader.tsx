import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Bot, Hash, PhoneCall, Users } from 'lucide-react'
import { Button, IconButton } from '@/components/ui'
import { useNow } from '@/lib/hooks'
import type { Channel } from '@/store/messages'
import type { TeamMember } from '@/store/team'
import { MemberAvatar, PresenceLabel } from '@/features/team/components/Presence'
import { localClock } from '@/features/team/lib/members'

export function ConversationHeader({
  channel,
  title,
  partners,
  me,
  onBack,
  onCall,
}: {
  channel: Channel
  title: string
  partners: TeamMember[]
  me: TeamMember
  onBack: () => void
  onCall: () => void
}) {
  const now = useNow(30000)
  const single = channel.kind === 'dm' && partners.length === 1 && partners[0]!.id !== me.id ? partners[0] : undefined
  const clock = single ? localClock(single.timezone, now) : null

  let sub: ReactNode = channel.topic
  if (channel.system) sub = 'System channel. Automations and bots post failures, missed reports and overdue work here.'
  else if (single) {
    sub = (
      <span className="flex flex-wrap items-center gap-x-2">
        <PresenceLabel presence={single.presence} className="text-[12.5px]" />
        {single.statusText && <span>{single.statusText}</span>}
        {clock && <span className="tnum">{clock.time} local time</span>}
      </span>
    )
  } else if (channel.kind === 'dm') sub = `${partners.length + 1} people`
  else if (!sub) sub = channel.memberIds.length ? `${channel.memberIds.length} members` : 'Everyone in the workspace'

  return (
    <header className="flex items-center gap-3 border-b border-line-soft px-3 py-2.5 sm:px-5">
      <IconButton label="Back to conversations" size="icon-sm" className="md:hidden" onClick={onBack}>
        <ArrowLeft className="size-4" />
      </IconButton>
      {single ? (
        <MemberAvatar member={single} size={34} presence={false} />
      ) : (
        <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-ink/[0.06] text-ink-3" aria-hidden>
          {channel.system ? <Bot className="size-4" /> : channel.kind === 'dm' ? <Users className="size-4" /> : <Hash className="size-4" />}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h2 className="heading truncate text-[16px] text-ink">
          {channel.kind === 'channel' && <span className="sr-only">Channel </span>}
          {channel.kind === 'channel' ? `#${title}` : title}
        </h2>
        {sub && <div className="truncate text-[12.5px] text-ink-3">{sub}</div>}
      </div>
      {single && (
        <Link to={`/app/team?person=${encodeURIComponent(single.id)}`} className="hidden text-[13px] font-medium text-night hover:underline lg:inline">
          View profile
        </Link>
      )}
      <Button variant="secondary" size="sm" icon={<PhoneCall className="size-4" />} onClick={onCall} aria-label="Start a call">
        <span className="hidden sm:inline">Start a call</span>
      </Button>
    </header>
  )
}
