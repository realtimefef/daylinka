import { useNavigate } from 'react-router-dom'
import { CalendarClock } from 'lucide-react'
import { Button, EmptyState, Metric, Panel } from '@/components/ui'
import { useNow } from '@/lib/hooks'
import { addDays, fmtMinutes } from '@/lib/utils'
import { useMeet } from '@/store/meet'
import { InviteeStack, LiveMarker } from './SessionsAgenda'
import { fmtTime, inviteSummary, sessionTiming } from './meetUtils'

/** The session happening now (or the next one), plus how invites stand this week. */
export function NextUpPanel({ onSchedule }: { onSchedule: () => void }) {
  const now = useNow(15000)
  const navigate = useNavigate()
  const sessions = useMeet((s) => s.sessions)
  const rooms = useMeet((s) => s.rooms)

  const ahead = sessions.filter((s) => new Date(s.end).getTime() > now.getTime()).sort((a, b) => a.start.localeCompare(b.start))
  const live = ahead.find((s) => sessionTiming(s, now) === 'live')
  const focus = live ?? ahead[0]
  const room = focus ? rooms.find((r) => r.id === focus.roomId) : undefined
  const timing = focus ? sessionTiming(focus, now) : 'later'

  const weekEnd = addDays(now, 7).getTime()
  const week = ahead.filter((s) => new Date(s.start).getTime() < weekEnd)
  const totals = week.reduce(
    (acc, s) => {
      const c = inviteSummary(s.invitees)
      return { accepted: acc.accepted + c.accepted, pending: acc.pending + c.pending }
    },
    { accepted: 0, pending: 0 },
  )

  const minsToStart = focus ? Math.round((new Date(focus.start).getTime() - now.getTime()) / 60000) : 0
  const minsLeft = focus ? Math.round((new Date(focus.end).getTime() - now.getTime()) / 60000) : 0

  return (
    <Panel className="flex flex-col">
      {focus && room ? (
        <div className="flex flex-col gap-4 p-5">
          <div>
            <h2 className="heading text-[20px] text-ink">{focus.title}</h2>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13.5px]">
              {live ? <LiveMarker /> : <span className="font-medium text-ink-2">Next up</span>}
              <span className="tnum text-ink-3">
                {live
                  ? `${fmtMinutes(minsLeft)} left`
                  : minsToStart < 60 * 24
                    ? `starts in ${fmtMinutes(minsToStart)}`
                    : new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date(focus.start))}
              </span>
            </p>
            <p className="tnum mt-1 text-[13.5px] text-ink-3">
              {fmtTime(focus.start)} to {fmtTime(focus.end)} in {room.name}
            </p>
          </div>
          {focus.notes && <p className="border-l-2 border-line pl-3 text-[13.5px] text-ink-2">{focus.notes}</p>}
          {focus.invitees.length > 0 && (
            <div className="flex items-center gap-2.5 text-[13px] text-ink-3">
              <InviteeStack invitees={focus.invitees} max={6} />
              <span className="tnum">
                {inviteSummary(focus.invitees).accepted} of {focus.invitees.length} coming
              </span>
            </div>
          )}
          <Button
            variant={live ? 'dawn' : timing === 'soon' ? 'primary' : 'secondary'}
            onClick={() => navigate(`/room/${room.id}`)}
            className="w-full"
          >
            {live ? 'Join now' : timing === 'soon' ? 'Join early' : 'Open the lobby'}
          </Button>
        </div>
      ) : (
        <EmptyState
          icon={<CalendarClock className="size-5" aria-hidden />}
          title="Nothing coming up"
          description="Schedule a session and it shows here with a join button when it’s time."
          action={
            <Button size="sm" onClick={onSchedule}>
              Schedule session
            </Button>
          }
        />
      )}
      <div className="mt-auto grid grid-cols-2 divide-x divide-line-soft border-t border-line-soft">
        <div className="px-5 py-4">
          <Metric label="Sessions this week" value={week.length} />
        </div>
        <div className="px-5 py-4">
          <Metric label="Awaiting a reply" value={totals.pending} sub={`${totals.accepted} accepted`} />
        </div>
      </div>
    </Panel>
  )
}
