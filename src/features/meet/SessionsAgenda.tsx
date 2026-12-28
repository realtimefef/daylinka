import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarPlus, Ellipsis, Link2, MailPlus, Pencil, X } from 'lucide-react'
import { Avatar, Button, EmptyState, IconButton, Panel, PanelHeader } from '@/components/ui'
import { MenuItem, Popover } from '@/components/ui/Popover'
import { useNow } from '@/lib/hooks'
import { addDays, cn, dateKey } from '@/lib/utils'
import { useMeet, type MeetSession, type Room } from '@/store/meet'
import { useMe, useTeam } from '@/store/team'
import { KIND_META, copyRoomLink, fmtTime, inviteSummary, nameColor, seriesColor, sessionTiming, type SessionTiming } from './meetUtils'

export function LiveMarker({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[12.5px] font-medium text-dawn-text', className)}>
      <span className="relative flex size-2" aria-hidden>
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-dawn opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex size-2 rounded-full bg-dawn" />
      </span>
      Live now
    </span>
  )
}

function dayLabel(key: string, todayKey: string) {
  if (key === todayKey) return 'Today'
  if (key === dateKey(addDays(new Date(), 1))) return 'Tomorrow'
  const [y, m, d] = key.split('-').map(Number)
  return new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date(y!, m! - 1, d))
}

function startsIn(start: string, now: Date) {
  const mins = Math.max(1, Math.round((new Date(start).getTime() - now.getTime()) / 60000))
  return mins < 60 ? `Starts in ${mins} min` : `Starts in ${Math.floor(mins / 60)} h ${mins % 60 ? `${mins % 60} min` : ''}`.trim()
}

export function InviteeStack({ invitees, max = 4 }: { invitees: MeetSession['invitees']; max?: number }) {
  const members = useTeam((s) => s.members)
  const shown = invitees.slice(0, max)
  const rest = invitees.length - shown.length
  return (
    <span className="flex items-center" aria-hidden>
      {shown.map((i) => {
        const m = members.find((x) => x.email.toLowerCase() === i.email.toLowerCase())
        const name = m?.name ?? i.email.split('@')[0]!.replace(/[._-]+/g, ' ')
        return (
          <span key={i.email} className="-ml-1.5 rounded-full ring-2 ring-surface first:ml-0" title={`${m?.name ?? i.email}: ${i.status}`}>
            <Avatar name={name} size={24} color={m ? seriesColor(m.color) : nameColor(i.email)} className={cn(i.status === 'declined' && 'opacity-45')} />
          </span>
        )
      })}
      {rest > 0 && <span className="tnum -ml-1.5 grid size-6 place-items-center rounded-full bg-line text-[10.5px] font-semibold text-ink-2 ring-2 ring-surface">+{rest}</span>}
    </span>
  )
}

function SessionRow({
  session,
  room,
  timing,
  now,
  onEdit,
  onInvite,
  onCancel,
}: {
  session: MeetSession
  room: Room | undefined
  timing: SessionTiming
  now: Date
  onEdit: (s: MeetSession) => void
  onInvite: (room: Room, sessionId: string) => void
  onCancel: (s: MeetSession) => void
}) {
  const navigate = useNavigate()
  const me = useMe()
  const respond = useMeet((s) => s.respondToInvite)
  const counts = inviteSummary(session.invitees)
  const mine = session.invitees.find((i) => i.email.toLowerCase() === me.email.toLowerCase())
  const Kind = room ? KIND_META[room.kind].icon : null
  const ended = timing === 'ended'
  const joinable = timing === 'live' || timing === 'soon'
  const parts = [counts.accepted && `${counts.accepted} accepted`, counts.pending && `${counts.pending} pending`, counts.declined && `${counts.declined} declined`].filter(Boolean)

  return (
    <li className={cn('relative grid grid-cols-[60px_minmax(0,1fr)] gap-x-4 gap-y-2 px-5 py-3.5 last:rounded-b-[var(--radius-panel)] sm:grid-cols-[76px_minmax(0,1fr)_auto]', timing === 'live' && 'bg-dawn-soft/35')}>
      {timing === 'live' && <span className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-dawn" aria-hidden />}
      <div className={cn('tnum text-[13.5px] leading-tight', ended ? 'text-ink-3' : 'text-ink')}>
        <span className="font-medium">{fmtTime(session.start)}</span>
        <span className="block text-[12.5px] text-ink-3">{fmtTime(session.end)}</span>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
          <p className={cn('truncate font-medium', ended ? 'text-ink-3' : 'text-ink')}>{session.title}</p>
          {timing === 'live' && <LiveMarker />}
          {timing === 'soon' && <span className="text-[12.5px] font-medium text-night">{startsIn(session.start, now)}</span>}
          {ended && <span className="text-[12.5px] text-ink-3">Ended</span>}
        </div>
        <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[13px] text-ink-3">
          {Kind && <Kind className="size-3.5 shrink-0" aria-hidden />}
          <span className="truncate">{room ? `${KIND_META[room.kind].label} in ${room.name}` : 'Room was deleted'}</span>
        </p>
        {session.invitees.length > 0 && (
          <p className="mt-2 flex items-center gap-2.5 text-[12.5px] text-ink-3">
            <InviteeStack invitees={session.invitees} />
            <span className="tnum">{parts.join(', ')}</span>
          </p>
        )}
        {mine && mine.status === 'pending' && !ended && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[13px] text-ink-2">
            <span>You’re invited.</span>
            <Button size="sm" variant="secondary" onClick={() => respond(session.id, mine.email, 'accepted')}>
              Accept
            </Button>
            <Button size="sm" variant="ghost" onClick={() => respond(session.id, mine.email, 'declined')}>
              Decline
            </Button>
          </div>
        )}
      </div>

      <div className="col-start-2 flex items-center gap-1 sm:col-start-auto sm:justify-end">
        {joinable && room && (
          <Button size="sm" variant={timing === 'live' ? 'dawn' : 'primary'} onClick={() => navigate(`/room/${room.id}`)} aria-label={`Join ${session.title}`}>
            Join
          </Button>
        )}
        {!ended && (
          <Popover
            trigger={({ toggle, open }) => (
              <IconButton label={`More actions for ${session.title}`} size="icon-sm" onClick={toggle} aria-expanded={open}>
                <Ellipsis className="size-4" />
              </IconButton>
            )}
          >
            {(close) => (
              <>
                <MenuItem icon={<Pencil className="size-4" />} onClick={() => (close(), onEdit(session))}>
                  Edit session
                </MenuItem>
                {room && (
                  <MenuItem icon={<MailPlus className="size-4" />} onClick={() => (close(), onInvite(room, session.id))}>
                    Invite people
                  </MenuItem>
                )}
                {room && (
                  <MenuItem icon={<Link2 className="size-4" />} onClick={() => (close(), void copyRoomLink(room))}>
                    Copy room link
                  </MenuItem>
                )}
                <MenuItem danger icon={<X className="size-4" />} onClick={() => (close(), onCancel(session))}>
                  Cancel session
                </MenuItem>
              </>
            )}
          </Popover>
        )}
      </div>
    </li>
  )
}

/** Today's and upcoming sessions, grouped by day. Today's finished sessions stay visible, dimmed. */
export function SessionsAgenda({
  onSchedule,
  onEdit,
  onInvite,
  onCancel,
}: {
  onSchedule: () => void
  onEdit: (s: MeetSession) => void
  onInvite: (room: Room, sessionId: string) => void
  onCancel: (s: MeetSession) => void
}) {
  const now = useNow(30000)
  const sessions = useMeet((s) => s.sessions)
  const rooms = useMeet((s) => s.rooms)
  const todayKey = dateKey(now)

  const groups = useMemo(() => {
    const map = new Map<string, MeetSession[]>()
    const sorted = [...sessions].sort((a, b) => a.start.localeCompare(b.start))
    for (const s of sorted) {
      const key = dateKey(new Date(s.start))
      if (key < todayKey && new Date(s.end).getTime() < now.getTime()) continue
      const k = key < todayKey ? todayKey : key
      map.set(k, [...(map.get(k) ?? []), s])
    }
    return Array.from(map.entries())
  }, [sessions, todayKey, now])

  const upcoming = sessions.filter((s) => new Date(s.end).getTime() > now.getTime()).length

  return (
    <Panel>
      <PanelHeader
        title="Upcoming sessions"
        description={upcoming ? `${upcoming} scheduled, today and ahead` : 'Nothing scheduled yet'}
        actions={
          <Button size="sm" variant="secondary" icon={<CalendarPlus className="size-4" />} onClick={onSchedule}>
            Schedule
          </Button>
        }
      />
      {groups.length === 0 ? (
        <EmptyState
          icon={<CalendarPlus className="size-5" aria-hidden />}
          title="No sessions on the calendar"
          description="Schedule a session in one of your rooms. Invitees get the time and a link to join."
          action={<Button onClick={onSchedule}>Schedule session</Button>}
        />
      ) : (
        <div>
          {groups.map(([key, list]) => (
            <section key={key} aria-label={dayLabel(key, todayKey)}>
              <h3 className="flex items-baseline justify-between border-y border-line-soft bg-paper/60 px-5 py-1.5 text-[13px] font-medium text-ink-2 first:border-t-0">
                {dayLabel(key, todayKey)}
                <span className="tnum text-[12px] font-normal text-ink-3">{list.length === 1 ? '1 session' : `${list.length} sessions`}</span>
              </h3>
              <ul className="divide-y divide-line-soft">
                {list.map((s) => (
                  <SessionRow
                    key={s.id}
                    session={s}
                    room={rooms.find((r) => r.id === s.roomId)}
                    timing={sessionTiming(s, now)}
                    now={now}
                    onEdit={onEdit}
                    onInvite={onInvite}
                    onCancel={onCancel}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Panel>
  )
}
