import { useState, type ReactNode } from 'react'
import { FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import { APP_ORDER, APPS, type AppId } from './apps'
import { useDesktop } from './context'
import { getNode } from './fs'
import type { Rect } from './useWindowManager'

export function AppTile({ app, size = 44 }: { app: AppId; size?: number }) {
  const meta = APPS[app]
  return (
    <span
      className="grid shrink-0 place-items-center rounded-[22%] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
      style={{ width: size, height: size, background: `linear-gradient(160deg, ${meta.tile[0]}, ${meta.tile[1]})` }}
      aria-hidden
    >
      <meta.icon style={{ width: size * 0.5, height: size * 0.5 }} strokeWidth={1.8} />
    </span>
  )
}

interface Item {
  key: string
  label: string
  icon: ReactNode
  open: () => void
}

export function DesktopIcons({ area }: { area: Rect }) {
  const { openApp, home, family, root } = useDesktop()
  const [selected, setSelected] = useState<string | null>(null)
  const notesPath = `${home}/Documents/notes.md`
  const hasNotes = getNode(root, notesPath)?.type === 'file'
  const items: Item[] = [
    ...APP_ORDER.map((app) => ({
      key: app,
      label: app === 'files' && family === 'windows' ? 'This PC' : APPS[app].title,
      icon: <AppTile app={app} />,
      open: () => openApp(app),
    })),
    ...(hasNotes
      ? [
          {
            key: 'notes',
            label: 'notes.md',
            icon: (
              <span className="grid size-11 place-items-center rounded-md bg-white/90 text-ink-fixed" aria-hidden>
                <FileText className="size-6" strokeWidth={1.6} />
              </span>
            ),
            open: () => openApp('editor', { path: notesPath, title: 'notes.md' }),
          },
        ]
      : []),
  ]

  return (
    <ul
      aria-label="Desktop"
      className="absolute flex flex-col flex-wrap content-start gap-1 p-2"
      style={{ left: area.x, top: area.y, height: area.h }}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) setSelected(null)
      }}
    >
      {items.map((item) => (
        <li key={item.key}>
          <button
            type="button"
            onClick={() => setSelected(item.key)}
            onDoubleClick={item.open}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                item.open()
              }
            }}
            aria-label={`${item.label}. Press Enter to open.`}
            className={cn(
              'flex w-[84px] flex-col items-center gap-1.5 rounded-md border px-1 py-2 text-center',
              selected === item.key ? 'border-white/40 bg-white/20' : 'border-transparent hover:bg-white/10',
            )}
          >
            {item.icon}
            <span className="line-clamp-2 text-[12px] leading-tight text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">{item.label}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
