import { useEffect, useRef, useState } from 'react'

export type ResolutionId = 'fit' | '1280x720' | '1600x900' | '1920x1080'

export interface ResolutionOption {
  id: ResolutionId
  label: string
  w?: number
  h?: number
}

export const RESOLUTIONS: ResolutionOption[] = [
  { id: 'fit', label: 'Fit to window' },
  { id: '1280x720', label: '1280 × 720', w: 1280, h: 720 },
  { id: '1600x900', label: '1600 × 900', w: 1600, h: 900 },
  { id: '1920x1080', label: '1920 × 1080', w: 1920, h: 1080 },
]

const key = (pcId: string) => `kairo:pcres:${pcId}`

/** Last resolution picked for this machine on this browser. */
export function loadResolution(pcId: string): ResolutionId {
  try {
    const saved = localStorage.getItem(key(pcId))
    return RESOLUTIONS.find((r) => r.id === saved)?.id ?? 'fit'
  } catch {
    return 'fit'
  }
}

export function saveResolution(pcId: string, id: ResolutionId) {
  try {
    localStorage.setItem(key(pcId), id)
  } catch {
    /* storage unavailable: the choice lasts for this session only */
  }
}

export interface Size {
  w: number
  h: number
}

/** Content size of an element, kept current with a ResizeObserver. */
export function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState<Size>({ w: 0, h: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setSize((prev) => (prev.w === el.clientWidth && prev.h === el.clientHeight ? prev : { w: el.clientWidth, h: el.clientHeight }))
    const ro = new ResizeObserver(update)
    ro.observe(el)
    update()
    return () => ro.disconnect()
  }, [])
  return [ref, size] as const
}

/**
 * Logical screen size and scale. "Fit" uses the space available; a fixed resolution
 * renders at that size and shrinks to fit (never enlarged, so text stays sharp).
 */
export function fitScreen(resolution: ResolutionId, box: Size) {
  const option = RESOLUTIONS.find((r) => r.id === resolution)
  if (!option?.w || !option.h) return { w: box.w, h: box.h, scale: 1 }
  const scale = Math.min(1, box.w / option.w, box.h / option.h)
  return { w: option.w, h: option.h, scale: scale > 0 ? scale : 1 }
}
