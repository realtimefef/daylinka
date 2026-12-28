import type { BoardOp, BoardPage, Stroke } from '../protocol'

/** Logical board size. Every client draws in these units and scales to fit its screen. */
export const BOARD_W = 1600
export const BOARD_H = 1000

/** The board is always a dark "chalkboard" so strokes look the same for everyone. Canvas content, not UI chrome. */
export const BOARD_BG = '#101c31'

export const SWATCHES = [
  { color: '#f4f6fb', name: 'White' },
  { color: '#f2a93b', name: 'Amber' },
  { color: '#5ab0ff', name: 'Sky' },
  { color: '#4fd18b', name: 'Green' },
  { color: '#ff7a9c', name: 'Pink' },
  { color: '#ff5a52', name: 'Red' },
  { color: '#a594ff', name: 'Violet' },
] as const

export const WIDTHS = [
  { value: 3, name: 'Thin' },
  { value: 6, name: 'Medium' },
  { value: 12, name: 'Thick' },
] as const

export const TEXT_SIZE: Record<number, number> = { 3: 28, 6: 40, 12: 60 }

export const FIRST_PAGE: BoardPage = { id: 'page-1', name: 'Page 1', strokes: [] }

export function applyBoardOp(pages: BoardPage[], op: BoardOp): BoardPage[] {
  switch (op.op) {
    case 'stroke':
      return pages.map((p) => (p.id === op.pageId && !p.strokes.some((s) => s.id === op.stroke.id) ? { ...p, strokes: [...p.strokes, op.stroke] } : p))
    case 'remove':
      return pages.map((p) => (p.id === op.pageId ? { ...p, strokes: p.strokes.filter((s) => s.id !== op.strokeId) } : p))
    case 'clear':
      return pages.map((p) => (p.id === op.pageId ? { ...p, strokes: [] } : p))
    case 'page-add':
      return pages.some((p) => p.id === op.page.id) ? pages : [...pages, { ...op.page, strokes: [] }]
    case 'page-rename':
      return pages.map((p) => (p.id === op.pageId ? { ...p, name: op.name } : p))
    case 'page-delete': {
      const next = pages.filter((p) => p.id !== op.pageId)
      return next.length ? next : [FIRST_PAGE]
    }
  }
}

/** Merge a snapshot from someone already in the room with whatever we drew before it arrived. */
export function mergeBoards(local: BoardPage[], incoming: BoardPage[]): BoardPage[] {
  const pristine = local.length === 1 && local[0]!.id === FIRST_PAGE.id && local[0]!.strokes.length === 0 && local[0]!.name === FIRST_PAGE.name
  if (pristine) return incoming.length ? incoming : local
  const merged: BoardPage[] = incoming.map((p) => {
    const mine = local.find((l) => l.id === p.id)
    if (!mine) return p
    const ids = new Set(p.strokes.map((s) => s.id))
    return { ...p, strokes: [...p.strokes, ...mine.strokes.filter((s) => !ids.has(s.id))] }
  })
  for (const l of local) if (!merged.some((m) => m.id === l.id)) merged.push(l)
  return merged
}

export function round1(n: number) {
  return Math.round(n * 10) / 10
}

export function strokeBounds(s: Stroke) {
  const xs = s.points.filter((_, i) => i % 2 === 0)
  const ys = s.points.filter((_, i) => i % 2 === 1)
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) }
}
