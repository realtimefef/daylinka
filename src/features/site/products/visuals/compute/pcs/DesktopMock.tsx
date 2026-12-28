import type { ReactNode } from 'react'
import { Clipboard, LayoutGrid, Maximize2, Minus, Signal, Square, Unplug, Volume2, Wifi, X, type LucideIcon } from 'lucide-react'
import { APPS, APP_ORDER } from '@/features/pcs/desktop/apps'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../../../blocks'
import { Mock } from '../kit'
import { DuskWallpaper, OsMark } from '../glyphs'

function Win({ title, icon: Icon, className, children }: { title: string; icon: LucideIcon; className?: string; children: ReactNode }) {
  return (
    <div className={cn('absolute overflow-hidden rounded-lg border border-white/15 bg-chrome/95 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.7)]', className)}>
      <div className="flex items-center gap-2 border-b border-white/10 px-2.5 py-1.5 text-[11px] text-white/80">
        <Icon className="size-3.5 text-white/60" />
        <span className="flex-1 truncate">{title}</span>
        <Minus className="size-3 text-white/45" />
        <Square className="size-2.5 text-white/45" />
        <X className="size-3 text-white/45" />
      </div>
      {children}
    </div>
  )
}

const cores = [64, 81, 72, 58, 91, 77, 69, 84]

function Meter({ label, value, pct, color }: { label: string; value: string; pct: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-[10.5px]">
        <span className="text-white/60">{label}</span>
        <span className="tnum text-white/85">{value}</span>
      </div>
      <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-white/10">
        <span className="block h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </span>
    </div>
  )
}

/** A Windows 11 cloud PC open in a browser tab: connection bar, two windows and the taskbar. */
export function DesktopMock() {
  return (
    <AppFrame path="/desktop/pc_studio" dark>
      <Mock>
        <div className="flex items-center gap-2.5 border-b border-white/10 bg-chrome px-3 py-2 text-[11.5px] text-white">
          <OsMark os="windows11" size={20} />
          <span className="truncate font-medium">Studio workstation</span>
          <span className="hidden items-center gap-1.5 text-white/65 sm:inline-flex">
            <Signal className="size-3.5 text-[#9fe3c4]" />
            <span className="tnum">18 ms to Frankfurt</span>
          </span>
          <span className="ml-auto hidden rounded-md bg-white/[0.08] px-2 py-0.5 text-white/75 md:inline tnum">1920 × 1080</span>
          <span className="grid size-6 place-items-center rounded-md bg-white/[0.14] text-white">
            <Clipboard className="size-3.5" />
          </span>
          <span className="grid size-6 place-items-center rounded-md text-white/70">
            <Maximize2 className="size-3.5" />
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 font-medium text-white">
            <Unplug className="size-3.5" />
            Disconnect
          </span>
        </div>
        <div className="relative h-[280px] overflow-hidden sm:h-[360px]">
          <DuskWallpaper />
          <Win title="Terminal" icon={APPS.terminal.icon} className="left-3 top-3 w-[calc(100%-1.5rem)] sm:left-5 sm:top-5 sm:w-[64%]">
            <pre className="whitespace-pre-wrap px-3 py-2.5 font-mono text-[10.5px] leading-[1.7] text-white/85 sm:text-[11px]">
              <span className="text-white/45">PowerShell 7.5</span>
              {'\n'}
              <span className="text-[#9db4ff]">PS C:\Users\megan&gt;</span> Get-ChildItem .\renders | Measure-Object Length -Sum
              {'\n'}
              Count : <span className="tnum">214</span>
              {'\n'}
              Sum   : <span className="tnum">18.6 GB</span>
              {'\n'}
              <span className="text-[#9db4ff]">PS C:\Users\megan&gt;</span> Compress-Archive .\renders\spring D:\exports\spring.zip
              {'\n'}
              <span className="text-[#9fe3c4]">Done in 41 s</span>
              {'\n'}
              <span className="text-[#9db4ff]">PS C:\Users\megan&gt;</span> <span className="inline-block h-3 w-1.5 translate-y-0.5 bg-dawn" />
            </pre>
          </Win>
          <Win title="System monitor" icon={APPS.monitor.icon} className="bottom-14 right-5 hidden w-[42%] sm:block">
            <div className="flex flex-col gap-2.5 px-3 py-2.5">
              <div>
                <div className="flex justify-between text-[10.5px]">
                  <span className="text-white/60">CPU, 8 cores</span>
                  <span className="tnum text-white/85">74%</span>
                </div>
                <div className="mt-1.5 flex h-8 items-end gap-1">
                  {cores.map((c, i) => (
                    <span key={i} className="flex-1 rounded-t-[3px] bg-[#86b6ef]" style={{ height: `${c}%` }} />
                  ))}
                </div>
              </div>
              <Meter label="Memory" value="21.4 of 32 GB" pct={67} color="#1baf7a" />
              <Meter label="Disk" value="118 of 256 GB" pct={46} color="#f2a93b" />
            </div>
          </Win>
          <div className="absolute inset-x-0 bottom-0 flex items-center border-t border-white/10 bg-chrome/85 px-2 py-1.5 text-white backdrop-blur-md">
            <div className="hidden flex-1 sm:block" />
            <div className="flex items-center gap-1">
              <span className="grid size-8 place-items-center rounded-md text-white/85">
                <LayoutGrid className="size-4" />
              </span>
              {APP_ORDER.map((id) => {
                const app = APPS[id]
                const open = id === 'terminal' || id === 'monitor'
                return (
                  <span key={id} className={cn('relative grid size-8 place-items-center rounded-md', open && 'bg-white/10')}>
                    <span className="grid size-6 place-items-center rounded-[6px]" style={{ background: `linear-gradient(135deg, ${app.tile[0]}, ${app.tile[1]})` }}>
                      <app.icon className="size-3.5 text-white" />
                    </span>
                    {open && <span className="absolute bottom-0 left-1/2 h-[3px] w-3 -translate-x-1/2 rounded-full bg-white" />}
                  </span>
                )
              })}
            </div>
            <div className="flex flex-1 items-center justify-end gap-2.5 pr-1 text-[11px] text-white/80">
              <Wifi className="size-3.5" />
              <Volume2 className="size-3.5" />
              <span className="tnum">14:48</span>
            </div>
          </div>
        </div>
      </Mock>
    </AppFrame>
  )
}
