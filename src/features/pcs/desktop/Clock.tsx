import { useNow } from '@/lib/hooks'
import { fmtClock } from '@/lib/utils'

/** The remote machine's clock, in the style of its desktop. */
export function Clock({ variant }: { variant: 'tray' | 'panel' }) {
  const now = useNow(10000)
  const time = fmtClock(now.getHours() * 60 + now.getMinutes())
  if (variant === 'panel') {
    const day = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short' }).format(now)
    return (
      <time dateTime={now.toISOString()} className="tnum whitespace-nowrap">
        {day} {time}
      </time>
    )
  }
  const date = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'numeric', year: 'numeric' }).format(now)
  return (
    <time dateTime={now.toISOString()} className="tnum flex flex-col items-end leading-tight">
      <span className="text-[12px]">{time}</span>
      <span className="hidden text-[11px] text-white/70 sm:block">{date}</span>
    </time>
  )
}
