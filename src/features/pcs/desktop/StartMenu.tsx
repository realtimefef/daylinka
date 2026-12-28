import { useId, useState } from 'react'
import { RotateCw, Search, Unplug } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { useAuth } from '@/store/auth'
import { APPS } from './apps'
import { useDesktop } from './context'
import { AppTile } from './DesktopIcons'
import { filterApps } from './launcher'

/** Windows-style start menu: search, apps, and the session's power actions. */
export function StartMenu({ onClose }: { onClose: () => void }) {
  const { family, openApp, restart, disconnect, pc } = useDesktop()
  const name = useAuth((s) => s.user?.name) ?? 'You'
  const [query, setQuery] = useState('')
  const searchId = useId()
  const apps = filterApps(query, family)

  const launch = (app: (typeof apps)[number]) => {
    onClose()
    openApp(app)
  }

  return (
    <div className="absolute inset-0 z-[5001]" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        role="dialog"
        aria-label="Start"
        className="on-dark absolute bottom-14 left-1/2 w-[min(520px,calc(100%-16px))] -translate-x-1/2 animate-rise rounded-xl border border-white/10 bg-chrome/95 p-4 text-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)] backdrop-blur-xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (apps[0]) launch(apps[0])
          }}
          className="relative"
        >
          <label htmlFor={searchId} className="sr-only">
            Search apps on {pc.name}
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-white/50" aria-hidden />
          <input
            id={searchId}
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps"
            autoComplete="off"
            className="h-9 w-full rounded-full border border-white/15 bg-white/10 pl-9 pr-3 text-[13px] text-white placeholder:text-white/45 focus:border-white/40 focus:outline-none"
          />
        </form>

        <p className="mb-2 mt-4 text-[12.5px] text-white/60">{query ? 'Matching apps' : 'Apps'}</p>
        {apps.length ? (
          <ul className="grid grid-cols-4 gap-1 sm:grid-cols-5">
            {apps.map((app) => (
              <li key={app}>
                <button
                  type="button"
                  onClick={() => launch(app)}
                  className="flex w-full flex-col items-center gap-1.5 rounded-md px-1 py-2.5 text-center hover:bg-white/10"
                >
                  <AppTile app={app} size={38} />
                  <span className="line-clamp-2 text-[12px] leading-tight">{APPS[app].title}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-6 text-center text-[13px] text-white/60">No apps match “{query}”. Try Files, Terminal or Browser.</p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <span className="flex min-w-0 items-center gap-2 text-[13px]">
            <Avatar name={name} size={26} />
            <span className="truncate">{name}</span>
          </span>
          <span className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                onClose()
                restart()
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] text-white/85 hover:bg-white/10 hover:text-white"
            >
              <RotateCw className="size-4" aria-hidden />
              Restart
            </button>
            <button
              type="button"
              onClick={disconnect}
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] text-white/85 hover:bg-white/10 hover:text-white"
            >
              <Unplug className="size-4" aria-hidden />
              Disconnect
            </button>
          </span>
        </div>
      </div>
    </div>
  )
}
