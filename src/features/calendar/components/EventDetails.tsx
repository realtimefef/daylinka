import { useNavigate } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Clock3, Pencil, Video, XCircle } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { NAV } from '@/components/layout/nav'
import { useDaily } from '@/store/daily'
import type { CalEvent } from '../events'
import { SOURCE_BY_KEY } from '../sources'
import { minutesOf } from '../dates'
import { fmtClock } from '@/lib/utils'

const dayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' })

export function whenText(e: CalEvent) {
  if (e.allDay) return `All day, ${dayFmt.format(e.start)}`
  const sameDay = e.start.toDateString() === e.end.toDateString() || minutesOf(e.end) === 0
  return sameDay ? `${dayFmt.format(e.start)}, ${fmtClock(minutesOf(e.start))}–${fmtClock(minutesOf(e.end))}` : `${dayFmt.format(e.start)} ${fmtClock(minutesOf(e.start))} to ${dayFmt.format(e.end)} ${fmtClock(minutesOf(e.end))}`
}

/** "Open in Meet" style label from the page that owns the item. */
function openLabel(link: string) {
  const path = link.split('?')[0]
  const page = NAV.filter((n) => path === n.to || path.startsWith(`${n.to}/`)).sort((a, b) => b.to.length - a.to.length)[0]
  return page ? `Open in ${page.label}` : 'Open'
}

export function FlagBadge({ flag }: { flag: NonNullable<CalEvent['flag']> }) {
  if (flag === 'overdue') {
    return (
      <Badge tone="critical">
        <AlertTriangle className="size-3.5" aria-hidden />
        Overdue
      </Badge>
    )
  }
  if (flag === 'failed') {
    return (
      <Badge tone="critical">
        <XCircle className="size-3.5" aria-hidden />
        Bot failed
      </Badge>
    )
  }
  return (
    <Badge tone="good">
      <CheckCircle2 className="size-3.5" aria-hidden />
      Done
    </Badge>
  )
}

interface Props {
  event: CalEvent
  onClose: () => void
  onEditBlock: (blockId: string) => void
  onEditSession: (sessionId: string) => void
}

/** What an event is, when, and where to act on it. */
export function EventDetails({ event, onClose, onEditBlock, onEditSession }: Props) {
  const navigate = useNavigate()
  const source = SOURCE_BY_KEY[event.source]
  const block = useDaily((s) => (event.ref?.kind === 'block' ? s.blocks.find((b) => b.id === event.ref!.id) : undefined))
  const toggleDone = useDaily((s) => s.toggleBlockDone)
  const go = (to: string) => {
    onClose()
    navigate(to)
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="flex items-center gap-2 text-[12px] text-ink-3">
          <span className="size-2.5 shrink-0 rounded-sm" style={{ background: event.color }} aria-hidden />
          {source.label}
        </p>
        <h3 className="heading mt-1 text-[15.5px] text-ink">{event.title}</h3>
        <p className="tnum mt-1 flex items-center gap-1.5 text-[13px] text-ink-2">
          <Clock3 className="size-3.5 shrink-0 text-ink-3" aria-hidden />
          {whenText(event)}
        </p>
      </div>
      {(event.flag || event.details.length > 0) && (
        <div className="flex flex-col gap-1.5">
          {event.flag && (
            <div>
              <FlagBadge flag={event.flag} />
            </div>
          )}
          {event.details.map((d, i) => (
            <p key={i} className="text-[13px] leading-snug text-ink-2">
              {d}
            </p>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2 border-t border-line-soft pt-3">
        {event.ref?.kind === 'session' && (
          <Button size="sm" icon={<Video className="size-3.5" aria-hidden />} onClick={() => go(`/room/${(event.ref as { roomId: string }).roomId}`)}>
            Join room
          </Button>
        )}
        {event.ref?.kind === 'session' && (
          <Button size="sm" variant="secondary" icon={<Pencil className="size-3.5" aria-hidden />} onClick={() => onEditSession(event.ref!.id)}>
            Reschedule
          </Button>
        )}
        {block && (
          <Button size="sm" variant="secondary" icon={<Pencil className="size-3.5" aria-hidden />} onClick={() => onEditBlock(block.id)}>
            Edit block
          </Button>
        )}
        {block && (
          <Button size="sm" variant="secondary" icon={<CheckCircle2 className="size-3.5" aria-hidden />} onClick={() => toggleDone(block.id)}>
            {block.done ? 'Mark as not done' : 'Mark done'}
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={() => go(event.link)}>
          {openLabel(event.link)}
        </Button>
      </div>
    </div>
  )
}
