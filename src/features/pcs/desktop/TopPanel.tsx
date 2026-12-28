import { useCallback, useRef, useState } from 'react'
import { Power, RotateCw, Unplug, Volume2, Wifi } from 'lucide-react'
import { fmtUptime } from '@/lib/utils'
import { Clock } from './Clock'
import { useDesktop } from './context'
import { useEscape } from './launcher'
import { uptimeSeconds } from './shellInfo'

export const PANEL_H = 32

function SystemMenu({ onClose }: { onClose: () => void }) {
  const { pc, hostname, restart, disconnect } = useDesktop()
  const item = 'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] text-white/85 hover:bg-white/10 hover:text-white'
  return (
    <div className="absolute inset-0 z-[5001]" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        role="menu"
        aria-label="System"
        className="on-dark absolute right-2 top-10 w-64 animate-rise rounded-xl border border-white/10 bg-chrome/95 p-1.5 text-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)] backdrop-blur-xl"
      >
        <div className="px-2.5 pb-2 pt-1.5">
          <p className="truncate text-[13px] font-medium">{hostname}</p>
          <p className="tnum text-[12px] text-white/55">Up for {fmtUptime(uptimeSeconds(pc))}</p>
        </div>
        <div className="my-1 h-px bg-white/10" />
        <button
          type="button"
          role="menuitem"
          autoFocus
          className={item}
          onClick={() => {
            onClose()
            restart()
          }}
        >
          <RotateCw className="size-4" aria-hidden />
          Restart
        </button>
        <button type="button" role="menuitem" className={item} onClick={disconnect}>
          <Unplug className="size-4" aria-hidden />
          Disconnect
        </button>
      </div>
    </div>
  )
}

/** Linux-style top bar: app launcher on the left, clock in the middle, system menu on the right. */
export function TopPanel({ appsOpen, onToggleApps }: { appsOpen: boolean; onToggleApps: () => void }) {
  const [menu, setMenu] = useState(false)
  const menuRef = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => {
    setMenu(false)
    menuRef.current?.focus()
  }, [])
  useEscape(menu, close)

  return (
    <>
      <div
        className="on-dark absolute inset-x-0 top-0 z-[5000] flex items-center justify-between bg-chrome/90 px-1.5 text-[12.5px] text-white backdrop-blur"
        style={{ height: PANEL_H }}
      >
        <button
          type="button"
          onClick={onToggleApps}
          aria-expanded={appsOpen}
          className="h-6 rounded-full px-3 font-medium transition-colors hover:bg-white/15 aria-expanded:bg-white/20"
        >
          Apps
        </button>
        <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 font-medium">
          <Clock variant="panel" />
        </div>
        <button
          ref={menuRef}
          type="button"
          aria-label="System menu"
          aria-expanded={menu}
          onClick={() => setMenu((m) => !m)}
          className="flex h-6 items-center gap-2 rounded-full px-2.5 transition-colors hover:bg-white/15 aria-expanded:bg-white/20"
        >
          <Wifi className="size-3.5" aria-hidden />
          <Volume2 className="hidden size-3.5 sm:block" aria-hidden />
          <Power className="size-3.5" aria-hidden />
        </button>
      </div>
      {menu && <SystemMenu onClose={close} />}
    </>
  )
}
