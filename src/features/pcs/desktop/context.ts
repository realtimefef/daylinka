import { createContext, useContext } from 'react'
import type { CloudPc } from '@/store/compute'
import type { AppId } from './apps'
import type { FsDir, FsOps } from './fs'
import type { OsFamily } from './paths'

export interface DesktopEnv {
  pc: CloudPc
  family: OsFamily
  user: string
  hostname: string
  home: string
  resolution: string
  root: FsDir
  fs: FsOps
  openApp: (app: AppId, opts?: { path?: string; title?: string }) => void
  disconnect: () => void
  restart: () => void
}

export const DesktopContext = createContext<DesktopEnv | null>(null)

export function useDesktop() {
  const env = useContext(DesktopContext)
  if (!env) throw new Error('useDesktop must be used inside the desktop')
  return env
}

/** Props every app window receives from the window manager. */
export interface AppWindowProps {
  winId: string
  path?: string
  active: boolean
  close: () => void
  retitle: (title: string, path?: string) => void
}
