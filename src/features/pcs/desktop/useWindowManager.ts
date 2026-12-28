import { useCallback, useEffect, useMemo, useReducer } from 'react'
import { APPS, type AppId } from './apps'

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface WinState extends Rect {
  id: string
  app: AppId
  title: string
  z: number
  minimized: boolean
  maximized: boolean
  /** File the editor has open */
  path?: string
}

export const MIN_W = 300
export const MIN_H = 200

interface WmState {
  wins: WinState[]
  topZ: number
  seq: number
}

type Action =
  | { type: 'open'; app: AppId; path?: string; title?: string; area: Rect }
  | { type: 'close'; id: string }
  | { type: 'focus'; id: string }
  | { type: 'minimize'; id: string }
  | { type: 'toggleMax'; id: string }
  | { type: 'rect'; id: string; rect: Partial<Rect> }
  | { type: 'retitle'; id: string; title: string; path?: string }
  | { type: 'clamp'; area: Rect }

function clampRect(r: Rect, area: Rect): Rect {
  const w = Math.max(Math.min(MIN_W, area.w), Math.min(r.w, area.w))
  const h = Math.max(Math.min(MIN_H, area.h), Math.min(r.h, area.h))
  const x = Math.min(Math.max(r.x, area.x - w + 120), area.x + area.w - 120)
  const y = Math.min(Math.max(r.y, area.y), area.y + area.h - 40)
  return { x, y, w, h }
}

function reducer(state: WmState, action: Action): WmState {
  const map = (id: string, fn: (w: WinState) => WinState) => state.wins.map((w) => (w.id === id ? fn(w) : w))
  switch (action.type) {
    case 'open': {
      const meta = APPS[action.app]
      const existing = state.wins.find((w) => w.app === action.app && (meta.single || (action.path && w.path === action.path)))
      if (existing) {
        return { ...state, topZ: state.topZ + 1, wins: map(existing.id, (w) => ({ ...w, minimized: false, z: state.topZ + 1 })) }
      }
      const step = state.seq % 7
      const small = action.area.w < 640
      const rect = clampRect(
        { x: action.area.x + 48 + step * 28, y: action.area.y + 20 + step * 26, w: Math.min(meta.w, action.area.w - 24), h: Math.min(meta.h, action.area.h - 24) },
        action.area,
      )
      const win: WinState = {
        id: `w${state.seq + 1}`,
        app: action.app,
        title: action.title ?? meta.title,
        ...rect,
        z: state.topZ + 1,
        minimized: false,
        maximized: small,
        path: action.path,
      }
      return { wins: [...state.wins, win], topZ: state.topZ + 1, seq: state.seq + 1 }
    }
    case 'close':
      return { ...state, wins: state.wins.filter((w) => w.id !== action.id) }
    case 'focus': {
      const win = state.wins.find((w) => w.id === action.id)
      if (!win || (win.z === state.topZ && !win.minimized)) return state
      return { ...state, topZ: state.topZ + 1, wins: map(action.id, (w) => ({ ...w, minimized: false, z: state.topZ + 1 })) }
    }
    case 'minimize':
      return { ...state, wins: map(action.id, (w) => ({ ...w, minimized: true })) }
    case 'toggleMax':
      return { ...state, topZ: state.topZ + 1, wins: map(action.id, (w) => ({ ...w, maximized: !w.maximized, minimized: false, z: state.topZ + 1 })) }
    case 'rect':
      return { ...state, wins: map(action.id, (w) => ({ ...w, ...action.rect })) }
    case 'retitle':
      return { ...state, wins: map(action.id, (w) => ({ ...w, title: action.title, path: action.path ?? w.path })) }
    case 'clamp':
      return { ...state, wins: state.wins.map((w) => ({ ...w, ...clampRect(w, action.area) })) }
  }
}

/** Window manager: open, focus and z-order, minimize, maximize, move, resize, close. */
export function useWindowManager(area: Rect) {
  const [state, dispatch] = useReducer(reducer, { wins: [], topZ: 10, seq: 0 })

  useEffect(() => {
    if (area.w > 0 && area.h > 0) dispatch({ type: 'clamp', area })
  }, [area])

  const activeId = useMemo(() => {
    const visible = state.wins.filter((w) => !w.minimized)
    return visible.length ? visible.reduce((a, b) => (b.z > a.z ? b : a)).id : null
  }, [state.wins])

  const open = useCallback((app: AppId, opts: { path?: string; title?: string } = {}) => dispatch({ type: 'open', app, area, ...opts }), [area])
  const close = useCallback((id: string) => dispatch({ type: 'close', id }), [])
  const focus = useCallback((id: string) => dispatch({ type: 'focus', id }), [])
  const minimize = useCallback((id: string) => dispatch({ type: 'minimize', id }), [])
  const toggleMax = useCallback((id: string) => dispatch({ type: 'toggleMax', id }), [])
  const setRect = useCallback((id: string, rect: Partial<Rect>) => dispatch({ type: 'rect', id, rect }), [])
  const retitle = useCallback((id: string, title: string, path?: string) => dispatch({ type: 'retitle', id, title, path }), [])

  /** Taskbar and dock behavior: restore if minimized, minimize if already in front, otherwise bring forward. */
  const toggleFromBar = useCallback(
    (id: string) => {
      const win = state.wins.find((w) => w.id === id)
      if (!win) return
      if (!win.minimized && win.id === activeId) dispatch({ type: 'minimize', id })
      else dispatch({ type: 'focus', id })
    },
    [state.wins, activeId],
  )

  return { windows: state.wins, activeId, open, close, focus, minimize, toggleMax, setRect, retitle, toggleFromBar }
}

export type WindowManager = ReturnType<typeof useWindowManager>
