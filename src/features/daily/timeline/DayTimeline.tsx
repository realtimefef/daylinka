import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { useDaily, type TimeBlock } from '@/store/daily'
import { useNow } from '@/lib/hooks'
import { clamp, cn, dateKey, fmtClock, minutesOfDay } from '@/lib/utils'
import { DAY_MINS, SNAP_MINS, layoutBlocks, prefersReducedMotion, snapDown } from '../lib'
import { TimelineBlock } from './TimelineBlock'
import { useBlockDrag } from './useBlockDrag'

const PX_PER_MIN = 1
const HOURS = Array.from({ length: 24 }, (_, h) => h)

/**
 * Vertical 24-hour day. Click an empty slot to plan a block there, click a block to edit it,
 * drag a block to move it or drag its top or bottom edge to resize (mouse and pen).
 */
export function DayTimeline({
  date,
  blocks,
  onCreateAt,
  onEdit,
}: {
  date: string
  blocks: TimeBlock[]
  onCreateAt: (start: number) => void
  onEdit: (block: TimeBlock) => void
}) {
  const updateBlock = useDaily((s) => s.updateBlock)
  const scroller = useRef<HTMLDivElement>(null)
  const area = useRef<HTMLDivElement>(null)
  const helpId = useId()
  const now = useNow(30000)
  const isToday = date === dateKey(now)
  const nowMins = minutesOfDay(now)
  const [hoverSlot, setHoverSlot] = useState<number | null>(null)

  const commit = useCallback((id: string, start: number, end: number) => updateBlock(id, { start, end }), [updateBlock])
  const { preview, begin, consumeClick } = useBlockDrag(PX_PER_MIN, commit)

  const shown = useMemo(
    () => blocks.map((b) => (preview && preview.id === b.id ? { ...b, start: preview.start, end: preview.end } : b)),
    [blocks, preview],
  )
  const placements = useMemo(() => layoutBlocks(shown), [shown])

  // Land near the current time today, or near the first block on other days
  const scrolledOnce = useRef(false)
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const first = blocks.length ? Math.min(...blocks.map((b) => b.start)) : 480
    const target = date === dateKey() ? minutesOfDay() - 90 : first - 45
    const smooth = scrolledOnce.current && !prefersReducedMotion()
    scrolledOnce.current = true
    el.scrollTo({ top: Math.max(0, target * PX_PER_MIN), behavior: smooth ? 'smooth' : 'auto' })
    // Only when the day changes, not on every edit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date])

  const slotAt = (e: MouseEvent) => {
    const rect = area.current!.getBoundingClientRect()
    return clamp(snapDown((e.clientY - rect.top) / PX_PER_MIN), 0, DAY_MINS - SNAP_MINS)
  }

  const onAreaClick = (e: MouseEvent) => {
    if (consumeClick() || (e.target as HTMLElement).closest('[data-block]')) return
    onCreateAt(slotAt(e))
  }

  const onBlockKey = (e: KeyboardEvent, b: TimeBlock) => {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return
    e.preventDefault()
    const step = e.key === 'ArrowUp' ? -SNAP_MINS : SNAP_MINS
    if (e.shiftKey) {
      updateBlock(b.id, { end: clamp(b.end + step, b.start + SNAP_MINS, DAY_MINS) })
    } else {
      const length = b.end - b.start
      const start = clamp(b.start + step, 0, DAY_MINS - length)
      updateBlock(b.id, { start, end: start + length })
    }
  }

  return (
    <div ref={scroller} className="relative h-[min(72vh,680px)] min-h-[420px] overflow-y-auto overscroll-contain">
      <p id={helpId} className="sr-only">
        Press Enter to edit. Alt with the up or down arrow moves the block by 15 minutes; add Shift to change its length.
      </p>
      <div className="relative" style={{ height: DAY_MINS * PX_PER_MIN }}>
        {HOURS.map((h) => (
          <div key={h} className="pointer-events-none absolute inset-x-0 flex" style={{ top: h * 60 * PX_PER_MIN }}>
            <span className="tnum w-14 shrink-0 -translate-y-1/2 pr-2 text-right text-[11.5px] text-ink-3">{h === 0 ? '' : fmtClock(h * 60)}</span>
            <span className={cn('flex-1 border-t', h === 0 ? 'border-transparent' : 'border-line-soft')} />
          </div>
        ))}
        {HOURS.map((h) => (
          <span key={`half-${h}`} aria-hidden className="pointer-events-none absolute left-14 right-0 border-t border-dashed border-line-soft/70" style={{ top: (h * 60 + 30) * PX_PER_MIN }} />
        ))}

        <div
          ref={area}
          className="absolute inset-y-0 left-14 right-2 cursor-cell"
          onClick={onAreaClick}
          onMouseMove={(e) => setHoverSlot((e.target as HTMLElement).closest('[data-block]') || preview ? null : slotAt(e))}
          onMouseLeave={() => setHoverSlot(null)}
        >
          {hoverSlot !== null && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 flex items-center rounded-md border border-dashed border-night/50 bg-night-soft/40 px-2 text-[11.5px] text-night"
              style={{ top: hoverSlot * PX_PER_MIN, height: 30 * PX_PER_MIN }}
            >
              <span className="tnum">Plan a block at {fmtClock(hoverSlot)}</span>
            </div>
          )}

          {shown.map((b) => (
            <TimelineBlock
              key={b.id}
              block={b}
              start={b.start}
              end={b.end}
              placement={placements.get(b.id) ?? { lane: 0, lanes: 1 }}
              pxPerMin={PX_PER_MIN}
              dragging={preview?.id === b.id}
              draggable
              describedBy={helpId}
              onOpen={() => {
                if (consumeClick()) return
                onEdit(blocks.find((x) => x.id === b.id) ?? b)
              }}
              onPointerDown={(e, mode) => begin(e, blocks.find((x) => x.id === b.id) ?? b, mode)}
              onKeyDown={(e) => onBlockKey(e, b)}
            />
          ))}

          {isToday && (
            <div aria-hidden className="pointer-events-none absolute -left-1 right-0 z-30 flex items-center" style={{ top: nowMins * PX_PER_MIN - 4 }}>
              <span className="size-2 rounded-full bg-dawn" />
              <span className="h-0.5 flex-1 bg-dawn" />
            </div>
          )}
        </div>

        {isToday && (
          <span
            className="tnum pointer-events-none absolute left-0 z-30 w-14 -translate-y-1/2 pr-2 text-right text-[11.5px] font-semibold text-dawn-text"
            style={{ top: nowMins * PX_PER_MIN }}
          >
            <span className="rounded bg-surface px-0.5">{fmtClock(nowMins)}</span>
          </span>
        )}
      </div>
    </div>
  )
}
