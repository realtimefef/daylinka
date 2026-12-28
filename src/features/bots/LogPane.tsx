import { useLayoutEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { fmtLogTime, type LogEntry, type LogLevel } from './logScript'

/** Text colors for the always-dark log pane (theme-stable, light on chrome). */
export const LEVEL_TONE: Record<LogLevel, string> = {
  debug: 'text-white/45',
  info: 'text-[#8ec2ff]',
  warn: 'text-[#f6c86b]',
  error: 'text-[#ff9b9b]',
}

/**
 * Terminal-style log view on the chrome surface. Sticks to the bottom while `follow` is on;
 * scrolling up calls `onScrollAway` so the caller can pause.
 */
export function LogPane({
  entries,
  follow = true,
  onScrollAway,
  className,
  label,
  live = false,
  empty = 'No output yet.',
}: {
  entries: LogEntry[]
  follow?: boolean
  onScrollAway?: () => void
  className?: string
  label: string
  /** Announce new lines to screen readers (use for short build output, not chatty logs) */
  live?: boolean
  empty?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (el && follow) el.scrollTop = el.scrollHeight
  }, [entries, follow])

  return (
    <div
      ref={ref}
      role="log"
      aria-label={label}
      aria-live={live ? 'polite' : 'off'}
      tabIndex={0}
      onScroll={(e) => {
        const el = e.currentTarget
        const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 24
        if (!atBottom && follow) onScrollAway?.()
      }}
      className={cn('on-dark overflow-auto rounded-[var(--radius-control)] bg-chrome px-3 py-2.5 font-mono text-[12.5px] leading-[1.6] text-white/85', className)}
    >
      {entries.length === 0 ? (
        <p className="text-white/45">{empty}</p>
      ) : (
        entries.map((e) => (
          <div key={e.seq} className="flex gap-3 whitespace-pre-wrap break-words">
            <span className="tnum shrink-0 text-white/40">{fmtLogTime(e.at)}</span>
            <span className={cn('w-10 shrink-0', LEVEL_TONE[e.level])}>{e.level}</span>
            <span className={cn('min-w-0 flex-1', e.level === 'error' ? 'text-[#ffc4c4]' : e.level === 'debug' ? 'text-white/55' : '')}>{e.text}</span>
          </div>
        ))
      )}
    </div>
  )
}
