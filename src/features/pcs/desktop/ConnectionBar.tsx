import { useId, type ReactNode } from 'react'
import { ClipboardCheck, ClipboardX, Maximize, Minimize, Signal, Unplug } from 'lucide-react'
import { toast } from '@/components/ui'
import { useCompute, type CloudPc } from '@/store/compute'
import { cn } from '@/lib/utils'
import { OsGlyph } from '../OsGlyph'
import { RESOLUTIONS, type ResolutionId } from './resolution'
import { latencyQuality, useFullscreen, useLatency } from './session'

function BarButton({
  label,
  pressed,
  onClick,
  children,
  className,
}: {
  label: string
  pressed?: boolean
  onClick: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn('inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[13px] text-white/80 transition-colors hover:bg-white/10 hover:text-white', className)}
    >
      {children}
    </button>
  )
}

function Latency({ pc, live }: { pc: CloudPc; live: boolean }) {
  const ms = useLatency(pc.region, live)
  if (!live) return <span className="text-[12.5px] text-white/50">Not connected</span>
  return (
    <span className="inline-flex items-center gap-1.5 text-[12.5px] text-white/70" title={`${latencyQuality(ms)} to ${pc.region}`}>
      <Signal className="size-3.5" aria-hidden />
      <span className="tnum">{ms} ms</span>
      <span className="sr-only">round trip, {latencyQuality(ms).toLowerCase()}</span>
    </span>
  )
}

interface Props {
  pc: CloudPc
  live: boolean
  resolution: ResolutionId
  onResolution: (id: ResolutionId) => void
  onDisconnect: () => void
}

/** The strip above the remote screen: which machine, how the link is, and session controls. */
export function ConnectionBar({ pc, live, resolution, onResolution, onDisconnect }: Props) {
  const fullscreen = useFullscreen()
  const updateAccess = useCompute((s) => s.updateAccess)
  const resolutionId = useId()
  const clipboard = pc.access.clipboard

  const toggleClipboard = () => {
    updateAccess(pc.id, { clipboard: !clipboard })
    toast(`Clipboard sync turned ${clipboard ? 'off' : 'on'}`, {
      description: clipboard ? 'Copying no longer crosses between this computer and the PC.' : 'Copy here, paste on the PC, and back.',
    })
  }

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-white/10 bg-chrome px-2 sm:gap-3 sm:px-3">
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <OsGlyph os={pc.os} size={24} />
        <div className="flex min-w-0 items-baseline gap-3">
          <h1 className="truncate text-[14px] font-semibold text-white">{pc.name}</h1>
          <Latency pc={pc} live={live} />
        </div>
      </div>

      <div className="hidden items-center gap-2 sm:flex">
        <label htmlFor={resolutionId} className="text-[12.5px] text-white/60">
          Resolution
        </label>
        <select
          id={resolutionId}
          value={resolution}
          onChange={(e) => onResolution(e.target.value as ResolutionId)}
          className="h-8 rounded-md border border-white/15 bg-white/10 px-2 text-[13px] text-white hover:border-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-dawn [&>option]:bg-chrome [&>option]:text-white"
        >
          {RESOLUTIONS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      <BarButton label={clipboard ? 'Clipboard sync is on. Turn it off' : 'Clipboard sync is off. Turn it on'} pressed={clipboard} onClick={toggleClipboard}>
        {clipboard ? <ClipboardCheck className="size-4" aria-hidden /> : <ClipboardX className="size-4" aria-hidden />}
        <span className="hidden lg:inline">{clipboard ? 'Clipboard on' : 'Clipboard off'}</span>
      </BarButton>

      {fullscreen.supported && (
        <BarButton label={fullscreen.active ? 'Exit fullscreen' : 'Fullscreen'} pressed={fullscreen.active} onClick={() => void fullscreen.toggle()}>
          {fullscreen.active ? <Minimize className="size-4" aria-hidden /> : <Maximize className="size-4" aria-hidden />}
        </BarButton>
      )}

      <button
        type="button"
        onClick={onDisconnect}
        aria-label="Disconnect"
        className="inline-flex h-8 items-center gap-1.5 rounded-md bg-white/10 px-2.5 text-[13px] font-medium text-white transition-colors hover:bg-white/20"
      >
        <Unplug className="size-4" aria-hidden />
        <span className="hidden sm:inline">Disconnect</span>
      </button>
    </header>
  )
}
