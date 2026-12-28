import { useCallback, useRef, useState } from 'react'
import { Wifi } from 'lucide-react'
import { LogoMark } from '@/components/brand/Logo'
import { cn } from '@/lib/utils'
import { APP_ORDER, APPS, type AppId } from './apps'
import { Clock } from './Clock'
import { AppTile } from './DesktopIcons'
import { useAppButtons, useEscape } from './launcher'
import { StartMenu } from './StartMenu'
import type { WindowManager } from './useWindowManager'

export const TASKBAR_H = 48

function TaskButton({ app, count, active, onPress }: { app: AppId; count: number; active: boolean; onPress: () => void }) {
  const title = APPS[app].title
  const label = count ? `${title}, ${active ? 'in front' : count === 1 ? 'open' : `${count} windows open`}` : title
  return (
    <button
      type="button"
      onClick={onPress}
      aria-label={label}
      title={title}
      className={cn('relative grid size-10 place-items-center rounded-md transition-colors hover:bg-white/10', active && 'bg-white/10')}
    >
      <AppTile app={app} size={26} />
      {count > 0 && (
        <span
          aria-hidden
          className={cn('absolute bottom-0.5 left-1/2 h-[3px] -translate-x-1/2 rounded-full transition-[width]', active ? 'w-4 bg-white' : 'w-1.5 bg-white/55')}
        />
      )}
    </button>
  )
}

/** Windows-style bottom bar: start menu, pinned apps that double as open windows, and a tray clock. */
export function Taskbar({ wm }: { wm: WindowManager }) {
  const [menu, setMenu] = useState(false)
  const startRef = useRef<HTMLButtonElement>(null)
  const { stateOf, press } = useAppButtons(wm)
  const close = useCallback(() => {
    setMenu(false)
    startRef.current?.focus()
  }, [])
  useEscape(menu, close)

  return (
    <>
      {menu && <StartMenu onClose={close} />}
      <nav
        aria-label="Taskbar"
        className="on-dark absolute inset-x-0 bottom-0 z-[5000] flex items-center border-t border-white/10 bg-chrome/85 px-2 text-white backdrop-blur-md"
        style={{ height: TASKBAR_H }}
      >
        <div className="hidden flex-1 sm:block" />
        <ul className="flex items-center gap-1">
          <li>
            <button
              ref={startRef}
              type="button"
              aria-label="Start"
              aria-expanded={menu}
              title="Start"
              onClick={() => setMenu((m) => !m)}
              className={cn('grid size-10 place-items-center rounded-md transition-colors hover:bg-white/10', menu && 'bg-white/10')}
            >
              <LogoMark size={24} />
            </button>
          </li>
          {APP_ORDER.map((app) => {
            const s = stateOf(app)
            return (
              <li key={app}>
                <TaskButton app={app} count={s.count} active={s.active} onPress={() => press(app)} />
              </li>
            )
          })}
        </ul>
        <div className="flex flex-1 items-center justify-end gap-3 pr-1">
          <span role="img" aria-label="Network connected" title="Network connected">
            <Wifi className="size-4 text-white/80" aria-hidden />
          </span>
          <Clock variant="tray" />
        </div>
      </nav>
    </>
  )
}
