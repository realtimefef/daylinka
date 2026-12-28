import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import { Check } from 'lucide-react'
import { BLOCK_COLORS, BLOCK_LABELS, type TimeBlock } from '@/store/daily'
import { cn } from '@/lib/utils'
import { fmtRange, type Placement } from '../lib'
import type { DragMode } from './useBlockDrag'

/** Tinted block with a category-colored edge. Category and time are always written out. */
export function TimelineBlock({
  block,
  start,
  end,
  placement,
  pxPerMin,
  dragging,
  draggable,
  describedBy,
  onOpen,
  onPointerDown,
  onKeyDown,
}: {
  block: TimeBlock
  start: number
  end: number
  placement: Placement
  pxPerMin: number
  dragging: boolean
  draggable: boolean
  describedBy?: string
  onOpen: () => void
  onPointerDown?: (e: PointerEvent, mode: DragMode) => void
  onKeyDown?: (e: KeyboardEvent) => void
}) {
  const color = BLOCK_COLORS[block.category]
  const height = Math.max(14, (end - start) * pxPerMin) - 2
  const compact = height < 40
  const tiny = height < 20
  const style: CSSProperties = {
    top: start * pxPerMin + 1,
    height,
    left: `calc(${(placement.lane / placement.lanes) * 100}% + 2px)`,
    width: `calc(${100 / placement.lanes}% - 4px)`,
    background: `color-mix(in oklab, ${color} 15%, var(--color-surface))`,
    borderLeftColor: color,
  }

  return (
    <button
      type="button"
      data-block
      onClick={onOpen}
      onPointerDown={draggable ? (e) => onPointerDown?.(e, 'move') : undefined}
      onKeyDown={onKeyDown}
      aria-label={`${block.title}, ${BLOCK_LABELS[block.category]}, ${fmtRange(start, end)}${block.done ? ', done' : ''}`}
      aria-describedby={describedBy}
      style={style}
      className={cn(
        'group absolute overflow-hidden rounded-md border border-l-[3px] border-transparent text-left transition-[box-shadow] focus-visible:z-20',
        draggable && 'cursor-grab',
        dragging ? 'z-20 cursor-grabbing ring-2 ring-night' : 'z-10 hover:ring-1 hover:ring-ink-3/40',
        block.done && 'opacity-75',
      )}
    >
      {draggable && (
        <span
          aria-hidden
          onPointerDown={(e) => onPointerDown?.(e, 'start')}
          className="absolute inset-x-0 top-0 z-10 h-1.5 cursor-ns-resize"
        />
      )}
      <span className={cn('flex h-full min-w-0 px-2', compact ? 'items-center gap-2 py-0' : 'flex-col py-1')}>
        <span className={cn('flex min-w-0 items-center gap-1 font-medium text-ink', tiny ? 'text-[11px] leading-none' : 'text-[12.5px] leading-tight', compact && 'flex-1')}>
          {block.done && <Check className="size-3 shrink-0 text-ink-2" strokeWidth={3} aria-hidden />}
          <span className={cn('truncate', block.done && 'line-through decoration-ink-3')}>{block.title}</span>
        </span>
        <span className={cn('tnum flex min-w-0 gap-1.5 text-ink-2', tiny ? 'text-[10.5px] leading-none' : 'text-[11.5px] leading-tight', compact ? 'shrink-0' : 'mt-0.5')}>
          {!compact && <span className="shrink-0">{fmtRange(start, end)}</span>}
          <span className="truncate">{BLOCK_LABELS[block.category]}</span>
        </span>
        {!compact && height > 64 && block.notes && <span className="mt-1 line-clamp-2 text-[11.5px] leading-snug text-ink-3">{block.notes}</span>}
      </span>
      {draggable && (
        <span
          aria-hidden
          onPointerDown={(e) => onPointerDown?.(e, 'end')}
          className="absolute inset-x-0 bottom-0 z-10 h-1.5 cursor-ns-resize"
        />
      )}
    </button>
  )
}
