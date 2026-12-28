import { useCallback, useMemo, useState } from 'react'
import type { CloudPc } from '@/store/compute'
import { useAuth } from '@/store/auth'
import { OS_INFO } from '../pcMeta'
import { AppGrid } from './AppGrid'
import { AppWindows } from './AppWindows'
import { DesktopContext, type DesktopEnv } from './context'
import { DesktopIcons } from './DesktopIcons'
import { Dock, DOCK_H } from './Dock'
import { useFs } from './fs'
import { useEscape } from './launcher'
import { homeFor, safeUser, slugHost } from './paths'
import type { Size } from './resolution'
import { TASKBAR_H, Taskbar } from './Taskbar'
import { PANEL_H, TopPanel } from './TopPanel'
import { useWindowManager, type Rect } from './useWindowManager'
import { Wallpaper } from './Wallpaper'

interface Props {
  pc: CloudPc
  /** Logical screen size the desktop lays out in */
  size: Size
  /** How much the screen is shrunk on this display; window drags divide by it */
  scale: number
  resolutionText: string
  onDisconnect: () => void
  onRestart: () => void
}

/** The remote desktop itself: wallpaper, icons, windows and the OS bars. */
export function Desktop({ pc, size, scale, resolutionText, onDisconnect, onRestart }: Props) {
  const family = OS_INFO[pc.os].family
  const username = useAuth((s) => s.user?.username)
  const user = safeUser(username)
  const hostname = slugHost(pc.name)
  const home = homeFor(family, user)
  const { root, ops } = useFs(pc, family, user, hostname)
  const isWindows = family === 'windows'
  const [appsOpen, setAppsOpen] = useState(false)
  const closeApps = useCallback(() => setAppsOpen(false), [])
  useEscape(appsOpen, closeApps)

  const area = useMemo<Rect>(
    () =>
      isWindows
        ? { x: 0, y: 0, w: size.w, h: Math.max(0, size.h - TASKBAR_H) }
        : { x: 0, y: PANEL_H, w: size.w, h: Math.max(0, size.h - PANEL_H - DOCK_H) },
    [isWindows, size.w, size.h],
  )
  const wm = useWindowManager(area)

  const env = useMemo<DesktopEnv>(
    () => ({
      pc,
      family,
      user,
      hostname,
      home,
      resolution: resolutionText,
      root,
      fs: ops,
      openApp: wm.open,
      disconnect: onDisconnect,
      restart: onRestart,
    }),
    [pc, family, user, hostname, home, resolutionText, root, ops, wm.open, onDisconnect, onRestart],
  )

  return (
    <DesktopContext.Provider value={env}>
      <div className="absolute inset-0 overflow-hidden">
        <Wallpaper os={pc.os} />
        <DesktopIcons area={area} />
        <AppWindows wm={wm} area={area} scale={scale} family={family} />
        {isWindows ? (
          <Taskbar wm={wm} />
        ) : (
          <>
            <TopPanel appsOpen={appsOpen} onToggleApps={() => setAppsOpen((o) => !o)} />
            {appsOpen && <AppGrid top={PANEL_H} bottom={0} onClose={closeApps} />}
            <Dock wm={wm} appsOpen={appsOpen} onToggleApps={() => setAppsOpen((o) => !o)} />
          </>
        )}
      </div>
    </DesktopContext.Provider>
  )
}
