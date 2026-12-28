import { useId, useState } from 'react'
import { Search } from 'lucide-react'
import { APPS } from './apps'
import { useDesktop } from './context'
import { AppTile } from './DesktopIcons'
import { filterApps } from './launcher'

/** Linux-style full-screen app grid with search. Escape or a click on the background closes it. */
export function AppGrid({ top, bottom, onClose }: { top: number; bottom: number; onClose: () => void }) {
  const { family, openApp } = useDesktop()
  const [query, setQuery] = useState('')
  const searchId = useId()
  const apps = filterApps(query, family)

  const launch = (app: (typeof apps)[number]) => {
    onClose()
    openApp(app)
  }

  return (
    <div
      role="dialog"
      aria-label="Apps"
      className="on-dark absolute inset-x-0 z-[4999] flex animate-fade-in flex-col items-center overflow-y-auto bg-chrome/80 px-4 pt-10 text-white backdrop-blur-md"
      style={{ top, bottom }}
      onPointerDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (apps[0]) launch(apps[0])
        }}
        className="relative w-full max-w-sm"
      >
        <label htmlFor={searchId} className="sr-only">
          Search apps
        </label>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/50" aria-hidden />
        <input
          id={searchId}
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type to search"
          autoComplete="off"
          className="h-10 w-full rounded-full border border-white/15 bg-white/10 pl-10 pr-4 text-[14px] text-white placeholder:text-white/45 focus:border-white/40 focus:outline-none"
        />
      </form>
      {apps.length ? (
        <ul className="mt-10 grid w-full max-w-2xl grid-cols-3 gap-2 sm:grid-cols-5">
          {apps.map((app) => (
            <li key={app}>
              <button
                type="button"
                onClick={() => launch(app)}
                className="flex w-full flex-col items-center gap-2 rounded-xl px-2 py-4 text-center hover:bg-white/10"
              >
                <AppTile app={app} size={60} />
                <span className="text-[13px] [text-shadow:0_1px_3px_rgba(0,0,0,0.6)]">{APPS[app].title}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-10 text-[14px] text-white/70">No apps match “{query}”. Try Files, Terminal or Browser.</p>
      )}
    </div>
  )
}
