import { AlertTriangle, Check, XCircle } from 'lucide-react'
import { cn, fmtClock } from '@/lib/utils'
import type { CalEvent } from '../events'
import { minutesOf } from '../dates'
import { tint } from '../sources'
import { whenText } from './EventDetails'

export function FlagIcon({ flag }: { flag: CalEvent['flag'] }) {
  if (flag === 'overdue') return <AlertTriangle className="size-3 shrink-0 text-critical-text" aria-hidden />
  if (flag === 'failed') return <XCircle className="size-3 shrink-0 text-critical-text" aria-hidden />
  if (flag === 'done') return <Check className="size-3 shrink-0 text-good-text" aria-hidden />
  return null
}

const FLAG_TEXT: Record<NonNullable<CalEvent['flag']>, string> = { overdue: ', overdue', failed: ', bot failed', done: ', done' }

/** One-line event in month cells and all-day rows. */
export function EventChip({ event, onOpen, showTime }: { event: CalEvent; onOpen: (event: CalEvent, el: HTMLElement) => void; showTime?: boolean }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onOpen(event, e.currentTarget)
      }}
      aria-label={`${event.title}, ${whenText(event)}${event.flag ? FLAG_TEXT[event.flag] : ''}`}
      className={cn('flex h-[22px] w-full min-w-0 items-center gap-1 rounded-[5px] border-l-[3px] px-1.5 text-left text-[12px] leading-none text-ink hover:brightness-[0.97]', event.flag === 'done' && 'text-ink-3')}
      style={{ borderLeftColor: event.color, background: tint(event.color) }}
    >
      <FlagIcon flag={event.flag} />
      {showTime && !event.allDay && <span className="tnum shrink-0 text-ink-2">{fmtClock(minutesOf(event.start))}</span>}
      <span className="truncate">{event.title}</span>
    </button>
  )
}
