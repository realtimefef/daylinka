import { useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { Copy, Minus, Square, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { APPS } from './apps'
import type { OsFamily } from './paths'
import { MIN_H, MIN_W, type Rect, type WinState } from './useWindowManager'

type Edge = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

const EDGE_CLASS: Record<Edge, string> = {
  n: 'left-2 right-2 -top-1 h-2 cursor-ns-resize',
  s: 'left-2 right-2 -bottom-1 h-2 cursor-ns-resize',
  e: 'top-2 bottom-2 -right-1 w-2 cursor-ew-resize',
  w: 'top-2 bottom-2 -left-1 w-2 cursor-ew-resize',
  ne: '-top-1 -right-1 size-3.5 cursor-nesw-resize',
  sw: '-bottom-1 -left-1 size-3.5 cursor-nesw-resize',
  nw: '-top-1 -left-1 size-3.5 cursor-nwse-resize',
  se: '-bottom-1 -right-1 size-4 cursor-nwse-resize',
}

interface Props {
  win: WinState
  active: boolean
  area: Rect
  scale: number
  family: OsFamily
  onFocus: () => void
  onClose: () => void
  onMinimize: () => void
  onToggleMax: () => void
  onRect: (rect: Partial<Rect>) => void
  children: ReactNode
}

function ChromeButton({ label, onClick, family, danger, children }: { label: string; onClick: () => void; family: OsFamily; danger?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      onPointerDown={(e) => e.stopPropagation()}
      className={cn(
        'grid place-items-center transition-colors',
        family === 'windows'
          ? cn('h-full w-11 text-ink-2', danger ? 'hover:bg-critical hover:text-white' : 'hover:bg-ink/[0.08]')
          : cn('size-6 rounded-full bg-white/10 text-white/80 hover:bg-white/20 hover:text-white', danger && 'hover:bg-critical'),
      )}
    >
      {children}
    </button>
  )
}

export function WindowFrame({ win, active, area, scale, family, onFocus, onClose, onMinimize, onToggleMax, onRect, children }: Props) {
  const drag = useRef<{ px: number; py: number; rect: Rect; edge: Edge | 'move' } | null>(null)
  const rect: Rect = win.maximized ? area : win
  const Icon = APPS[win.app].icon

  const begin = (e: ReactPointerEvent<HTMLElement>, edge: Edge | 'move') => {
    if (e.button !== 0 || win.maximized) return
    if (edge === 'move' && (e.target as HTMLElement).closest('button')) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { px: e.clientX, py: e.clientY, rect: { x: win.x, y: win.y, w: win.w, h: win.h }, edge }
  }

  const move = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d) return
    const dx = (e.clientX - d.px) / scale
    const dy = (e.clientY - d.py) / scale
    const r = d.rect
    if (d.edge === 'move') {
      onRect({
        x: Math.min(Math.max(r.x + dx, area.x - r.w + 120), area.x + area.w - 120),
        y: Math.min(Math.max(r.y + dy, area.y), area.y + area.h - 40),
      })
      return
    }
    const next = { ...r }
    if (d.edge.includes('e')) next.w = Math.max(MIN_W, Math.min(r.w + dx, area.x + area.w - r.x))
    if (d.edge.includes('s')) next.h = Math.max(MIN_H, Math.min(r.h + dy, area.y + area.h - r.y))
    if (d.edge.includes('w')) {
      const w = Math.max(MIN_W, r.w - Math.max(dx, area.x - r.x))
      next.x = r.x + r.w - w
      next.w = w
    }
    if (d.edge.includes('n')) {
      const h = Math.max(MIN_H, r.h - Math.max(dy, area.y - r.y))
      next.y = r.y + r.h - h
      next.h = h
    }
    onRect(next)
  }

  const end = () => {
    drag.current = null
  }

  const windows = family === 'windows'

  return (
    <section
      aria-label={win.title}
      hidden={win.minimized}
      onPointerDownCapture={onFocus}
      className={cn(
        'absolute animate-rise flex-col overflow-hidden bg-surface',
        win.minimized ? 'hidden' : 'flex',
        win.maximized ? 'rounded-none' : windows ? 'rounded-lg' : 'rounded-xl',
        active ? 'shadow-[0_24px_60px_-18px_rgba(0,0,0,0.6)] ring-1 ring-black/25' : 'shadow-[0_12px_32px_-16px_rgba(0,0,0,0.5)] ring-1 ring-black/15',
      )}
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h, zIndex: win.z }}
    >
      <header
        onPointerDown={(e) => begin(e, 'move')}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onDoubleClick={(e) => {
          if (!(e.target as HTMLElement).closest('button')) onToggleMax()
        }}
        className={cn(
          'flex shrink-0 touch-none select-none items-center',
          windows ? 'h-9 bg-line-soft pl-3' : 'on-dark h-10 gap-2 bg-chrome px-3',
          windows ? (active ? 'text-ink' : 'text-ink-3') : active ? 'text-white' : 'text-white/60',
        )}
      >
        <Icon className={cn('size-4 shrink-0', windows ? 'text-night' : 'text-white/70')} aria-hidden />
        <h3 className={cn('min-w-0 flex-1 truncate text-[12.5px]', windows ? 'ml-2 font-normal' : 'text-center font-semibold')}>{win.title}</h3>
        <div className={cn('flex h-full items-center', windows ? '' : 'gap-1.5')}>
          <ChromeButton family={family} label={`Minimize ${win.title}`} onClick={onMinimize}>
            <Minus className="size-3.5" />
          </ChromeButton>
          <ChromeButton family={family} label={win.maximized ? `Restore ${win.title}` : `Maximize ${win.title}`} onClick={onToggleMax}>
            {win.maximized ? <Copy className="size-3" /> : <Square className="size-3" />}
          </ChromeButton>
          <ChromeButton family={family} danger label={`Close ${win.title}`} onClick={onClose}>
            <X className="size-3.5" />
          </ChromeButton>
        </div>
      </header>
      <div className="relative min-h-0 flex-1">{children}</div>
      {!win.maximized &&
        (Object.keys(EDGE_CLASS) as Edge[]).map((edge) => (
          <div
            key={edge}
            aria-hidden
            onPointerDown={(e) => begin(e, edge)}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            className={cn('absolute z-10 touch-none', EDGE_CLASS[edge])}
          />
        ))}
    </section>
  )
}
