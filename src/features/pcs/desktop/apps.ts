import { Activity, FileText, Folder, Globe, SquareTerminal, type LucideIcon } from 'lucide-react'

export type AppId = 'files' | 'terminal' | 'editor' | 'monitor' | 'browser'

export interface AppMeta {
  id: AppId
  title: string
  icon: LucideIcon
  /** Default window size */
  w: number
  h: number
  /** Only one window of this app at a time */
  single: boolean
  /** Icon tile gradient */
  tile: [string, string]
}

export const APPS: Record<AppId, AppMeta> = {
  files: { id: 'files', title: 'Files', icon: Folder, w: 760, h: 480, single: false, tile: ['#f2a93b', '#c97a12'] },
  terminal: { id: 'terminal', title: 'Terminal', icon: SquareTerminal, w: 720, h: 440, single: false, tile: ['#3a4658', '#0e1a2b'] },
  editor: { id: 'editor', title: 'Text editor', icon: FileText, w: 680, h: 480, single: false, tile: ['#2a78d6', '#1b2a6b'] },
  monitor: { id: 'monitor', title: 'System monitor', icon: Activity, w: 720, h: 520, single: true, tile: ['#1baf7a', '#0a6e4a'] },
  browser: { id: 'browser', title: 'Browser', icon: Globe, w: 860, h: 560, single: true, tile: ['#6250d6', '#3b2b9a'] },
}

export const APP_ORDER: AppId[] = ['files', 'terminal', 'editor', 'monitor', 'browser']
