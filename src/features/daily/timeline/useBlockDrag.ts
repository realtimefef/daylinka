import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { TimeBlock } from '@/store/daily'
import { clamp } from '@/lib/utils'
import { DAY_MINS, SNAP_MINS, snap } from '../lib'

export type DragMode = 'move' | 'start' | 'end'

export interface DragPreview {
  id: string
  start: number
  end: number
}

interface Session {
  id: string
  mode: DragMode
  originY: number
  start: number
  end: number
  moved: boolean
}

/**
 * Mouse and pen drag for timeline blocks: move the whole block or drag an edge to resize,
 * snapping to 15 minutes. Touch is left to scrolling; a tap opens the edit dialog instead.
 * Escape cancels a drag in progress.
 */
export function useBlockDrag(pxPerMin: number, onCommit: (id: string, start: number, end: number) => void) {
  const session = useRef<Session | null>(null)
  const latest = useRef<DragPreview | null>(null)
  const suppressClick = useRef(false)
  const [preview, setPreview] = useState<DragPreview | null>(null)
  const commit = useRef(onCommit)
  useEffect(() => {
    commit.current = onCommit
  }, [onCommit])

  const stop = useCallback((apply: boolean) => {
    const s = session.current
    session.current = null
    const p = latest.current
    latest.current = null
    setPreview(null)
    document.body.style.removeProperty('user-select')
    if (!s?.moved) return
    suppressClick.current = true
    // The click that ends a drag fires right after pointerup; drop the guard once it has passed
    setTimeout(() => (suppressClick.current = false), 0)
    if (apply && p && (p.start !== s.start || p.end !== s.end)) commit.current(p.id, p.start, p.end)
  }, [])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const s = session.current
      if (!s) return
      const dy = e.clientY - s.originY
      if (!s.moved && Math.abs(dy) < 4) return
      s.moved = true
      const delta = dy / pxPerMin
      let start = s.start
      let end = s.end
      if (s.mode === 'move') {
        const length = s.end - s.start
        start = clamp(snap(s.start + delta), 0, DAY_MINS - length)
        end = start + length
      } else if (s.mode === 'start') {
        start = clamp(snap(s.start + delta), 0, s.end - SNAP_MINS)
      } else {
        end = clamp(snap(s.end + delta), s.start + SNAP_MINS, DAY_MINS)
      }
      const next = { id: s.id, start, end }
      const prev = latest.current
      if (!prev || prev.start !== start || prev.end !== end) {
        latest.current = next
        setPreview(next)
      }
    }
    const onUp = () => session.current && stop(true)
    const onCancel = () => session.current && stop(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && session.current) {
        e.preventDefault()
        stop(false)
      }
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onCancel)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onCancel)
      window.removeEventListener('keydown', onKey)
    }
  }, [pxPerMin, stop])

  const begin = useCallback((e: ReactPointerEvent, block: TimeBlock, mode: DragMode) => {
    if (e.pointerType === 'touch' || e.button !== 0) return
    e.stopPropagation()
    if (mode !== 'move') e.preventDefault()
    document.body.style.setProperty('user-select', 'none')
    session.current = { id: block.id, mode, originY: e.clientY, start: block.start, end: block.end, moved: false }
  }, [])

  /** True once right after a drag, so the click that ends it doesn't also open the dialog. */
  const consumeClick = useCallback(() => {
    const was = suppressClick.current
    suppressClick.current = false
    return was
  }, [])

  return { preview, begin, consumeClick }
}
