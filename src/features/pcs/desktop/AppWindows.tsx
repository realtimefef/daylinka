import { useCallback, type ComponentType } from 'react'
import type { AppId } from './apps'
import { BrowserApp } from './apps/Browser'
import { EditorApp } from './apps/Editor'
import { FilesApp } from './apps/Files'
import { MonitorApp } from './apps/Monitor'
import { TerminalApp } from './apps/Terminal'
import type { AppWindowProps } from './context'
import type { OsFamily } from './paths'
import type { Rect, WindowManager, WinState } from './useWindowManager'
import { WindowFrame } from './WindowFrame'

const APP_COMPONENTS: Record<AppId, ComponentType<AppWindowProps>> = {
  files: FilesApp,
  terminal: TerminalApp,
  editor: EditorApp,
  monitor: MonitorApp,
  browser: BrowserApp,
}

interface SlotProps {
  win: WinState
  active: boolean
  area: Rect
  scale: number
  family: OsFamily
  wm: WindowManager
}

/** One window. Callbacks are bound per window so apps get stable functions. */
function WindowSlot({ win, active, area, scale, family, wm }: SlotProps) {
  const { retitle: wmRetitle, close: wmClose, focus, minimize, toggleMax, setRect } = wm
  const retitle = useCallback((title: string, path?: string) => wmRetitle(win.id, title, path), [wmRetitle, win.id])
  const close = useCallback(() => wmClose(win.id), [wmClose, win.id])
  const App = APP_COMPONENTS[win.app]
  return (
    <WindowFrame
      win={win}
      active={active}
      area={area}
      scale={scale}
      family={family}
      onFocus={() => focus(win.id)}
      onClose={close}
      onMinimize={() => minimize(win.id)}
      onToggleMax={() => toggleMax(win.id)}
      onRect={(rect) => setRect(win.id, rect)}
    >
      <App winId={win.id} path={win.path} active={active} close={close} retitle={retitle} />
    </WindowFrame>
  )
}

export function AppWindows({ wm, area, scale, family }: { wm: WindowManager; area: Rect; scale: number; family: OsFamily }) {
  return (
    <>
      {wm.windows.map((win) => (
        <WindowSlot key={win.id} win={win} active={win.id === wm.activeId} area={area} scale={scale} family={family} wm={wm} />
      ))}
    </>
  )
}
