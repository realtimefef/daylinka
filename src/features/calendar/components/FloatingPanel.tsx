import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useMediaQuery } from '@/lib/hooks'

export interface Anchor {
  left: number
  top: number
  right: number
  bottom: number
}

export function anchorOf(el: Element): Anchor {
  const r = el.getBoundingClientRect()
  return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
}

export function anchorAt(x: number, y: number): Anchor {
  return { left: x, top: y, right: x, bottom: y }
}

const MARGIN = 8

/**
 * Small panel anchored next to a point or element: details for an event, choices for an empty slot.
 * Closes on outside click and Escape, moves focus in, and gives it back on close. A bottom sheet on phones.
 */
export function FloatingPanel({ anchor, onClose, label, children, width = 320 }: { anchor: Anchor; onClose: () => void; label: string; children: ReactNode; width?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const phone = useMediaQuery('(max-width: 639px)')
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useLayoutEffect(() => {
    if (phone) return
    const el = ref.current
    if (!el) return
    const h = el.offsetHeight
    const vw = window.innerWidth
    const vh = window.innerHeight
    // Prefer the right side of the anchor, then the left; when neither fits, go below (or above) it
    let left = anchor.right + MARGIN
    let top = anchor.top
    if (left + width > vw - MARGIN) {
      left = anchor.left - width - MARGIN
      if (left < MARGIN) {
        left = Math.min(Math.max(MARGIN, anchor.left), vw - width - MARGIN)
        top = anchor.bottom + MARGIN + h < vh ? anchor.bottom + MARGIN : anchor.top - h - MARGIN
      }
    }
    top = Math.min(Math.max(MARGIN, top), vh - h - MARGIN)
    setPos({ left, top })
  }, [anchor, width, phone])

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const first = ref.current?.querySelector<HTMLElement>('button, a[href], input, select, textarea')
    ;(first ?? ref.current)?.focus({ preventScroll: true })
    const close = () => closeRef.current()
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close()
      }
    }
    const onScroll = (e: Event) => {
      if (ref.current && e.target instanceof Node && ref.current.contains(e.target)) return
      close()
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    document.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('scroll', onScroll, true)
      if (previous && document.contains(previous)) previous.focus()
    }
  }, [])

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      className={
        phone
          ? 'fixed inset-x-0 bottom-0 z-50 animate-rise rounded-t-[var(--radius-panel)] border-t border-line bg-surface p-4 pb-6 shadow-[0_-16px_40px_-16px_rgba(14,26,43,0.4)]'
          : 'fixed z-50 animate-rise rounded-[var(--radius-panel)] border border-line bg-surface p-4 shadow-[0_16px_40px_-16px_rgba(14,26,43,0.4)]'
      }
      style={phone ? undefined : { width, left: pos?.left ?? -9999, top: pos?.top ?? -9999 }}
    >
      {children}
    </div>,
    document.body,
  )
}
