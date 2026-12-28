import { Grip } from 'lucide-react'
import { cn } from '@/lib/utils'
import { APP_ORDER, APPS } from './apps'
import { AppTile } from './DesktopIcons'
import { useAppButtons } from './launcher'
import type { WindowManager } from './useWindowManager'

/** Space kept free above the bottom edge for the dock. */
export const DOCK_H = 74

/** Linux-style dock: favorite apps with running dots, plus the app grid. */
export function Dock({ wm, appsOpen, onToggleApps }: { wm: WindowManager; appsOpen: boolean; onToggleApps: () => void }) {
  const { stateOf, press } = useAppButtons(wm)
  return (
    <nav
      aria-label="Dock"
      className="on-dark absolute bottom-2 left-1/2 z-[5000] flex max-w-[calc(100%-16px)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-2xl border border-white/10 bg-chrome/70 p-1.5 backdrop-blur-md scrollbar-none"
    >
      {APP_ORDER.map((app) => {
        const s = stateOf(app)
        const title = APPS[app].title
        return (
          <button
            key={app}
            type="button"
            onClick={() => press(app)}
            aria-label={s.count ? `${title}, ${s.active ? 'in front' : 'open'}` : title}
            title={title}
            className={cn('relative grid size-[52px] shrink-0 place-items-center rounded-xl transition-colors hover:bg-white/10', s.active && 'bg-white/10')}
          >
            <AppTile app={app} size={40} />
            {s.count > 0 && <span aria-hidden className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-white" />}
          </button>
        )
      })}
      <span className="mx-1 h-8 w-px shrink-0 bg-white/15" aria-hidden />
      <button
        type="button"
        onClick={onToggleApps}
        aria-label="Show apps"
        aria-expanded={appsOpen}
        title="Show apps"
        className="grid size-[52px] shrink-0 place-items-center rounded-xl text-white/85 transition-colors hover:bg-white/10 hover:text-white aria-expanded:bg-white/15"
      >
        <Grip className="size-6" aria-hidden />
      </button>
    </nav>
  )
}
