import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import {
  BrushCleaning,
  Circle,
  Download,
  Ellipsis,
  Eraser,
  Highlighter,
  Lock,
  Maximize2,
  Minimize2,
  Minus,
  MoveUpRight,
  PaintBucket,
  Pen,
  Pencil,
  Plus,
  Printer,
  Redo2,
  Square,
  Trash2,
  Type,
  Undo2,
  type LucideIcon,
} from 'lucide-react'
import { ConfirmDialog, toast } from '@/components/ui'
import { cn, uid } from '@/lib/utils'
import { hostId, useLive } from '../liveStore'
import type { Stroke, Tool } from '../protocol'
import { useRoom } from '../roomContext'
import { DarkIconButton, DarkMenuItem, DarkPopover } from '../ui'
import { BOARD_BG, BOARD_H, BOARD_W, SWATCHES, TEXT_SIZE, WIDTHS, round1 } from './model'
import { downloadPagePng, drawStrokes, printPages, textFont } from './render'

const TOOLS: { value: Tool; label: string; icon: LucideIcon }[] = [
  { value: 'pen', label: 'Pen', icon: Pen },
  { value: 'highlighter', label: 'Highlighter', icon: Highlighter },
  { value: 'line', label: 'Line', icon: Minus },
  { value: 'arrow', label: 'Arrow', icon: MoveUpRight },
  { value: 'rect', label: 'Rectangle', icon: Square },
  { value: 'ellipse', label: 'Ellipse', icon: Circle },
  { value: 'text', label: 'Text', icon: Type },
  { value: 'eraser', label: 'Eraser', icon: Eraser },
]

const FREEHAND: Tool[] = ['pen', 'highlighter', 'eraser']

interface Box {
  w: number
  h: number
  dpr: number
}

function paint(canvas: HTMLCanvasElement | null, strokes: Stroke[], box: Box, preview: boolean) {
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx || !box.w) return
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  const s = (box.w / BOARD_W) * box.dpr
  ctx.setTransform(s, 0, 0, s, 0, 0)
  drawStrokes(ctx, strokes, preview)
}

function Divider() {
  return <span className="mx-0.5 h-5 w-px shrink-0 bg-white/15" aria-hidden />
}

/** Shared whiteboard with vector strokes, pages, undo and export. */
export function Whiteboard() {
  const { controller, room, stage, setStage, setPanel } = useRoom()
  const board = useLive((s) => s.board)
  const pageId = useLive((s) => s.pageId)
  const boardLive = useLive((s) => s.boardLive)
  const selfId = useLive((s) => s.selfId)
  const locked = useLive((s) => s.controls.boardLocked)
  const host = useLive(hostId)
  const hostPage = useLive((s) => {
    const h = hostId(s)
    return h === s.selfId ? null : (s.peers[h]?.page ?? null)
  })
  const canUndo = useLive((s) => {
    const page = s.board.find((p) => p.id === s.pageId)
    return !!page && s.myStrokes.some((m) => m.pageId === s.pageId && page.strokes.some((x) => x.id === m.id))
  })
  const canRedo = useLive((s) => s.redo.some((r) => r.pageId === s.pageId))
  const isHost = host === selfId
  const readOnly = locked && !isHost
  const page = board.find((p) => p.id === pageId) ?? board[0]!
  const onStage = stage === 'board'

  const [tool, setTool] = useState<Tool>('pen')
  const [color, setColor] = useState<string>(SWATCHES[0].color)
  const [width, setWidth] = useState<number>(6)
  const [fill, setFill] = useState(false)
  const [text, setText] = useState<{ id: string; x: number; y: number; value: string; color: string; width: number } | null>(null)
  const [renaming, setRenaming] = useState<{ id: string; value: string } | null>(null)
  const [confirm, setConfirm] = useState<'clear' | 'delete' | null>(null)
  const [box, setBox] = useState<Box>({ w: 0, h: 0, dpr: 1 })

  const areaRef = useRef<HTMLDivElement>(null)
  const baseRef = useRef<HTMLCanvasElement>(null)
  const liveRef = useRef<HTMLCanvasElement>(null)
  const draft = useRef<Stroke | null>(null)
  const frame = useRef(0)

  // Students in a classroom follow the host when the host changes page
  useEffect(() => {
    if (room.kind === 'classroom' && !isHost && hostPage && useLive.getState().board.some((p) => p.id === hostPage)) controller.setPage(hostPage)
  }, [hostPage, room.kind, isHost, controller])

  // Fit the 16:10 board into the available space, at device pixel ratio
  useEffect(() => {
    const el = areaRef.current
    if (!el) return
    const measure = () => {
      const scale = Math.min(el.clientWidth / BOARD_W, el.clientHeight / BOARD_H)
      const next = { w: Math.max(0, Math.floor(BOARD_W * scale)), h: Math.max(0, Math.floor(BOARD_H * scale)), dpr: window.devicePixelRatio || 1 }
      setBox((b) => (b.w === next.w && b.h === next.h && b.dpr === next.dpr ? b : next))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  useEffect(() => paint(baseRef.current, page.strokes, box, false), [page.strokes, box])

  const liveStrokes = useMemo(
    () =>
      Object.values(boardLive)
        .filter((l) => l.pageId === page.id)
        .map((l) => l.stroke),
    [boardLive, page.id],
  )
  const drawLive = useCallback(() => paint(liveRef.current, draft.current ? [...liveStrokes, draft.current] : liveStrokes, box, true), [liveStrokes, box])
  useEffect(() => drawLive(), [drawLive])
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const scheduleLive = () => {
    if (frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      drawLive()
    })
  }

  const toBoard = (clientX: number, clientY: number): [number, number] => {
    const r = liveRef.current!.getBoundingClientRect()
    return [round1(((clientX - r.left) / r.width) * BOARD_W), round1(((clientY - r.top) / r.height) * BOARD_H)]
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (readOnly || (e.pointerType === 'mouse' && e.button !== 0)) return
    const [x, y] = toBoard(e.clientX, e.clientY)
    if (tool === 'text') {
      e.preventDefault()
      setText({ id: uid('st'), x, y, value: '', color, width })
      return
    }
    areaRef.current?.focus({ preventScroll: true })
    e.currentTarget.setPointerCapture(e.pointerId)
    draft.current = {
      id: uid('st'),
      tool,
      color,
      width,
      fill: fill && (tool === 'rect' || tool === 'ellipse'),
      points: FREEHAND.includes(tool) ? [x, y] : [x, y, x, y],
      author: selfId,
    }
    scheduleLive()
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const d = draft.current
    if (!d) return
    if (FREEHAND.includes(d.tool)) {
      const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]
      for (const ev of events.length ? events : [e.nativeEvent]) {
        const [x, y] = toBoard(ev.clientX, ev.clientY)
        const n = d.points.length
        if (Math.hypot(x - d.points[n - 2]!, y - d.points[n - 1]!) >= 1.5) d.points.push(x, y)
      }
    } else {
      const [x, y] = toBoard(e.clientX, e.clientY)
      d.points[2] = x
      d.points[3] = y
    }
    scheduleLive()
    controller.liveStroke(page.id, { ...d, points: [...d.points] })
  }

  const finish = (commit: boolean) => {
    const d = draft.current
    if (!d) return
    draft.current = null
    const big = FREEHAND.includes(d.tool) || Math.hypot(d.points[2]! - d.points[0]!, d.points[3]! - d.points[1]!) > 3
    if (commit && big) controller.commitStroke(page.id, d)
    else controller.liveStroke(page.id, null)
    scheduleLive()
  }

  const commitText = () => {
    if (!text) return
    const value = text.value.trim()
    if (value) controller.commitStroke(page.id, { id: text.id, tool: 'text', color: text.color, width: text.width, fill: false, points: [text.x, text.y], text: value, author: selfId })
    setText(null)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (readOnly || !(e.ctrlKey || e.metaKey)) return
    const key = e.key.toLowerCase()
    if (key === 'z' && !e.shiftKey) {
      e.preventDefault()
      controller.undo(page.id)
    } else if ((key === 'z' && e.shiftKey) || key === 'y') {
      e.preventDefault()
      controller.redo(page.id)
    }
  }

  const addPage = () => {
    let n = board.length + 1
    while (board.some((p) => p.name === `Page ${n}`)) n++
    const id = uid('page-')
    controller.boardOp({ op: 'page-add', page: { id, name: `Page ${n}` } })
    controller.setPage(id)
  }

  const saveRename = () => {
    if (!renaming) return
    const name = renaming.value.trim().slice(0, 40)
    const current = board.find((p) => p.id === renaming.id)
    if (name && current && name !== current.name) controller.boardOp({ op: 'page-rename', pageId: renaming.id, name })
    setRenaming(null)
  }

  const exportPng = async () => {
    const ok = await downloadPagePng(page, room.name)
    toast(ok ? 'Page exported' : 'Couldn’t export the page', { tone: ok ? 'success' : 'error', description: ok ? `${page.name} was saved as a PNG image.` : 'Your browser couldn’t create the image. Try again.' })
  }

  const printAll = () => {
    const ok = printPages(board, room.name)
    if (ok) toast('Print window opened', { description: 'Choose Save as PDF in the print dialog to keep a copy of every page.' })
    else toast('The print window was blocked', { description: 'Allow pop-ups for this site, then try again.', tone: 'error' })
  }

  const scale = box.w / BOARD_W
  const shapeTool = tool === 'rect' || tool === 'ellipse'

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 border-b border-white/10 px-2 py-1.5">
        <div role="radiogroup" aria-label="Drawing tool" className="flex items-center">
          {TOOLS.map((t) => (
            <DarkIconButton key={t.value} label={t.label} role="radio" aria-checked={tool === t.value} active={tool === t.value} disabled={readOnly} onClick={() => setTool(t.value)}>
              <t.icon className="size-4" />
            </DarkIconButton>
          ))}
        </div>
        <Divider />
        <div role="radiogroup" aria-label="Color" className="flex items-center gap-1 px-0.5">
          {SWATCHES.map((sw) => (
            <button
              key={sw.color}
              type="button"
              role="radio"
              aria-checked={color === sw.color}
              aria-label={sw.name}
              title={sw.name}
              disabled={readOnly}
              onClick={() => setColor(sw.color)}
              className={cn('size-5 shrink-0 rounded-full ring-offset-2 ring-offset-chrome transition-shadow disabled:opacity-40', color === sw.color ? 'ring-2 ring-white' : 'ring-1 ring-white/25')}
              style={{ background: sw.color }}
            />
          ))}
        </div>
        <Divider />
        <div role="radiogroup" aria-label="Line width" className="flex items-center">
          {WIDTHS.map((w) => (
            <DarkIconButton key={w.value} label={`${w.name} line`} role="radio" aria-checked={width === w.value} active={width === w.value} disabled={readOnly} onClick={() => setWidth(w.value)}>
              <span className="rounded-full bg-current" style={{ width: 3 + w.value * 0.9, height: 3 + w.value * 0.9 }} aria-hidden />
            </DarkIconButton>
          ))}
          <DarkIconButton
            label={shapeTool ? (fill ? 'Fill shapes: on' : 'Fill shapes: off') : 'Fill works with rectangles and ellipses'}
            aria-pressed={fill}
            active={fill && shapeTool}
            disabled={readOnly || !shapeTool}
            onClick={() => setFill((f) => !f)}
          >
            <PaintBucket className="size-4" />
          </DarkIconButton>
        </div>
        <Divider />
        <DarkIconButton label="Undo" disabled={readOnly || !canUndo} onClick={() => controller.undo(page.id)}>
          <Undo2 className="size-4" />
        </DarkIconButton>
        <DarkIconButton label="Redo" disabled={readOnly || !canRedo} onClick={() => controller.redo(page.id)}>
          <Redo2 className="size-4" />
        </DarkIconButton>
        <div className="ml-auto flex items-center">
          <DarkIconButton label={`Export ${page.name} as PNG`} onClick={() => void exportPng()}>
            <Download className="size-4" />
          </DarkIconButton>
          <DarkIconButton label="Print every page or save as PDF" onClick={printAll}>
            <Printer className="size-4" />
          </DarkIconButton>
          <DarkIconButton
            label={onStage ? 'Move the whiteboard back to the side panel' : 'Put the whiteboard on stage'}
            onClick={() => {
              if (onStage) {
                setStage('videos')
                setPanel('board')
              } else setStage('board')
            }}
          >
            {onStage ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </DarkIconButton>
        </div>
      </div>

      {readOnly && (
        <p className="flex items-center gap-2 border-b border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12.5px] text-white/70" role="status">
          <Lock className="size-3.5 shrink-0" aria-hidden />
          The host made the whiteboard view-only. You can still switch pages and export.
        </p>
      )}

      <div
        ref={areaRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        role="group"
        aria-label={`Whiteboard, ${page.name}. Ctrl+Z undoes your last stroke.`}
        className="relative m-2 min-h-[160px] flex-1 overflow-hidden rounded-lg focus-visible:outline-offset-0"
      >
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg ring-1 ring-white/10"
          style={{
            width: box.w,
            height: box.h,
            backgroundColor: BOARD_BG,
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1.2px)',
            backgroundSize: `${Math.max(8, box.w / 40)}px ${Math.max(8, box.w / 40)}px`,
          }}
        >
          <canvas ref={baseRef} width={Math.round(box.w * box.dpr)} height={Math.round(box.h * box.dpr)} className="absolute inset-0 size-full" aria-hidden />
          <canvas
            ref={liveRef}
            width={Math.round(box.w * box.dpr)}
            height={Math.round(box.h * box.dpr)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={() => finish(true)}
            onPointerCancel={() => finish(false)}
            className={cn('absolute inset-0 size-full touch-none', readOnly ? 'cursor-not-allowed' : tool === 'text' ? 'cursor-text' : 'cursor-crosshair')}
            role="img"
            aria-label={page.strokes.length ? `${page.name}, ${page.strokes.length} items drawn` : `${page.name} is empty`}
          />
          {text && (
            <input
              autoFocus
              value={text.value}
              onChange={(e) => setText({ ...text, value: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  commitText()
                } else if (e.key === 'Escape') {
                  e.preventDefault()
                  setText(null)
                }
              }}
              onBlur={commitText}
              aria-label="Text to add to the whiteboard. Press Enter to place it."
              placeholder="Type, then press Enter"
              className="absolute min-w-[140px] rounded-sm border border-dashed border-white/40 bg-transparent px-0.5 leading-none outline-none placeholder:text-white/35"
              style={{ left: text.x * scale, top: text.y * scale, font: textFont(text.width), fontSize: (TEXT_SIZE[text.width] ?? 40) * scale, color: text.color }}
            />
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 border-t border-white/10 px-2 py-1.5">
        <div className="scrollbar-none flex min-w-0 flex-1 items-center gap-1 overflow-x-auto" role="tablist" aria-label="Whiteboard pages">
          {board.map((p) =>
            renaming?.id === p.id ? (
              <input
                key={p.id}
                autoFocus
                value={renaming.value}
                onChange={(e) => setRenaming({ id: p.id, value: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveRename()
                  if (e.key === 'Escape') setRenaming(null)
                }}
                onBlur={saveRename}
                maxLength={40}
                aria-label={`New name for ${p.name}`}
                className="h-7 w-32 shrink-0 rounded-md border border-white/30 bg-white/10 px-2 text-[12.5px] text-white outline-none"
              />
            ) : (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={p.id === page.id}
                onClick={() => controller.setPage(p.id)}
                onDoubleClick={() => !readOnly && setRenaming({ id: p.id, value: p.name })}
                className={cn('h-7 shrink-0 rounded-md px-2.5 text-[12.5px] transition-colors', p.id === page.id ? 'bg-white font-medium text-ink-fixed' : 'text-white/70 hover:bg-white/10 hover:text-white')}
              >
                {p.name}
                {room.kind === 'classroom' && hostPage === p.id && <span className="sr-only"> (the host is here)</span>}
                {room.kind === 'classroom' && hostPage === p.id && <span className="ml-1.5 inline-block size-1.5 rounded-full bg-dawn align-middle" aria-hidden />}
              </button>
            ),
          )}
          <DarkIconButton label="Add a page" disabled={readOnly} onClick={addPage}>
            <Plus className="size-4" />
          </DarkIconButton>
        </div>
        <DarkPopover
          label="Page actions"
          trigger={({ toggle, open }) => (
            <DarkIconButton label={`Actions for ${page.name}`} aria-expanded={open} disabled={readOnly} onClick={toggle}>
              <Ellipsis className="size-4" />
            </DarkIconButton>
          )}
        >
          {(close) => (
            <div className="flex min-w-[200px] flex-col">
              <DarkMenuItem icon={<Pencil className="size-4" />} onClick={() => (close(), setRenaming({ id: page.id, value: page.name }))}>
                Rename page
              </DarkMenuItem>
              <DarkMenuItem icon={<BrushCleaning className="size-4" />} onClick={() => (close(), setConfirm('clear'))}>
                Clear page
              </DarkMenuItem>
              {board.length > 1 && (
                <DarkMenuItem icon={<Trash2 className="size-4" />} onClick={() => (close(), page.strokes.length ? setConfirm('delete') : controller.boardOp({ op: 'page-delete', pageId: page.id }))}>
                  Delete page
                </DarkMenuItem>
              )}
            </div>
          )}
        </DarkPopover>
      </div>

      <ConfirmDialog
        open={confirm === 'clear'}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          controller.boardOp({ op: 'clear', pageId: page.id })
          toast('Page cleared', { description: `${page.name} is empty for everyone.` })
        }}
        title={`Clear ${page.name}?`}
        description="Everything on this page is erased for everyone in the room. You can’t undo this."
        confirmLabel="Clear page"
        danger
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          controller.boardOp({ op: 'page-delete', pageId: page.id })
          toast('Page deleted', { description: `${page.name} was removed for everyone.` })
        }}
        title={`Delete ${page.name}?`}
        description="The page and everything on it are removed for everyone in the room. You can’t undo this."
        confirmLabel="Delete page"
        danger
      />
    </div>
  )
}
