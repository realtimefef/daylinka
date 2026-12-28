import { useCallback, useEffect } from 'react'
import { APP_ORDER, APPS, type AppId } from './apps'
import { useDesktop } from './context'
import type { WindowManager } from './useWindowManager'

/** Apps whose name matches a search, in launcher order. */
export function filterApps(query: string, family: 'windows' | 'linux'): AppId[] {
  const q = query.trim().toLowerCase()
  if (!q) return APP_ORDER
  return APP_ORDER.filter((app) => {
    const extra = app === 'files' ? (family === 'windows' ? 'explorer this pc folders' : 'folders nautilus') : app === 'terminal' ? 'shell console command' : ''
    return `${APPS[app].title} ${extra}`.toLowerCase().includes(q)
  })
}

/**
 * Taskbar and dock behavior for an app button: open it when nothing is open,
 * toggle the window when there is one, cycle through windows when there are several.
 */
export function useAppButtons(wm: WindowManager) {
  const { openApp } = useDesktop()
  const { windows, activeId, toggleFromBar, focus } = wm

  const stateOf = useCallback(
    (app: AppId) => {
      const wins = windows.filter((w) => w.app === app)
      return { count: wins.length, active: wins.some((w) => w.id === activeId && !w.minimized) }
    },
    [windows, activeId],
  )

  const press = useCallback(
    (app: AppId) => {
      const wins = windows.filter((w) => w.app === app).sort((a, b) => a.z - b.z)
      if (!wins.length) return openApp(app)
      if (wins.length === 1) return toggleFromBar(wins[0]!.id)
      const current = wins.findIndex((w) => w.id === activeId)
      // Not in front yet: bring the most recent one forward; otherwise step to the next
      focus(current === -1 ? wins[wins.length - 1]!.id : wins[(current + wins.length - 1) % wins.length]!.id)
    },
    [windows, activeId, openApp, toggleFromBar, focus],
  )

  return { stateOf, press }
}

/** Close a menu or overlay with Escape. */
export function useEscape(active: boolean, onClose: () => void) {
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [active, onClose])
}
