import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Loader2, MonitorOff, Play } from 'lucide-react'
import { Button, buttonClass } from '@/components/ui'
import { PC_BOOT_MS, PC_PROVISION_MS, type CloudPc } from '@/store/compute'
import { cn } from '@/lib/utils'
import { OsGlyph } from '../OsGlyph'
import { OS_INFO, describePower } from '../pcMeta'
import { isProvisioning } from '../pcStatus'
import { Wallpaper } from './Wallpaper'

/** Dimmed wallpaper with a centered message; used for every state that isn't the live desktop. */
function Backdrop({ pc, children }: { pc?: CloudPc; children: ReactNode }) {
  return (
    <div className="relative grid min-h-0 flex-1 place-items-center overflow-hidden bg-chrome px-6">
      {pc && <Wallpaper os={pc.os} />}
      <div className="absolute inset-0 bg-chrome/75" aria-hidden />
      <div role="status" aria-live="polite" className="relative flex max-w-md flex-col items-center text-center">
        {children}
      </div>
    </div>
  )
}

function Bar({ value }: { value: number | null }) {
  return (
    <div
      className="mt-6 h-1 w-56 overflow-hidden rounded-full bg-white/15"
      role="progressbar"
      aria-label="Progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value === null ? undefined : Math.round(value * 100)}
    >
      <div
        className={cn('h-full rounded-full bg-white/85', value === null ? 'w-1/3 animate-pulse' : 'transition-[width] duration-200')}
        style={value === null ? undefined : { width: `${Math.round(value * 100)}%` }}
      />
    </div>
  )
}

function Title({ children }: { children: ReactNode }) {
  return <h2 className="heading mt-5 text-[22px] text-white">{children}</h2>
}

function Note({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-[14px] leading-relaxed text-white/70">{children}</p>
}

export function MissingPcScreen() {
  return (
    <Backdrop>
      <span className="grid size-14 place-items-center rounded-full bg-white/10 text-white/80">
        <MonitorOff className="size-6" aria-hidden />
      </span>
      <Title>We couldn’t find this PC</Title>
      <Note>It may have been deleted, or the link has a typo. Open it again from your list of cloud PCs.</Note>
      <Link to="/app/pcs" className={buttonClass('inverse', 'md', 'mt-6')}>
        <ArrowLeft className="size-4" aria-hidden />
        Back to cloud PCs
      </Link>
    </Backdrop>
  )
}

function stoppedReason(pc: CloudPc) {
  if (pc.power.mode === 'autosleep') return `It went to sleep after ${pc.power.idleMins} minutes without use. Your files are saved on its disk.`
  if (pc.power.mode === 'schedule') return `It’s outside its power schedule, ${describePower(pc.power)}. Start it now to use it anyway.`
  return 'It was turned off. Your files are saved on its disk, so you can pick up where you left off.'
}

export function StoppedScreen({ pc, onStart }: { pc: CloudPc; onStart: () => void }) {
  return (
    <Backdrop pc={pc}>
      <OsGlyph os={pc.os} size={56} />
      <Title>This PC is stopped</Title>
      <Note>{stoppedReason(pc)}</Note>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button variant="inverse" icon={<Play className="size-4" />} onClick={onStart}>
          Start PC
        </Button>
        <Link to="/app/pcs" className="inline-flex h-10 items-center rounded-[var(--radius-control)] px-4 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white">
          Back to cloud PCs
        </Link>
      </div>
    </Backdrop>
  )
}

/** Booting or provisioning, with a progress bar that fills over the expected time. */
export function BootScreen({ pc, restarting, user }: { pc: CloudPc; restarting: boolean; user: string }) {
  const provisioning = isProvisioning(pc)
  const [since] = useState(() => (provisioning ? new Date(pc.createdAt).getTime() : Date.now()))
  const total = provisioning ? PC_PROVISION_MS : PC_BOOT_MS
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 150)
    return () => clearInterval(id)
  }, [])
  const fraction = Math.min(0.96, Math.max(0.03, (now - since) / total))
  const steps = provisioning
    ? ['Reserving the machine', `Writing ${OS_INFO[pc.os].short} to its disk`, 'Configuring the network', 'Signing in']
    : ['Powering on', `Loading ${OS_INFO[pc.os].short}`, `Signing in as ${user}`]
  const step = steps[Math.min(steps.length - 1, Math.floor(fraction * steps.length))]

  return (
    <Backdrop pc={pc}>
      <OsGlyph os={pc.os} size={56} />
      <Title>{provisioning ? `Setting up ${pc.name}` : restarting ? `Restarting ${pc.name}` : `Starting ${pc.name}`}</Title>
      <Note>{step}. The desktop opens on its own when it’s ready.</Note>
      <Bar value={fraction} />
    </Backdrop>
  )
}

export function ShutdownScreen({ pc, restarting }: { pc: CloudPc; restarting: boolean }) {
  return (
    <Backdrop pc={pc}>
      <Loader2 className="size-8 animate-spin text-white/80" aria-hidden />
      <Title>{restarting ? `Restarting ${pc.name}` : `Shutting down ${pc.name}`}</Title>
      <Note>{restarting ? 'Closing apps first. You reconnect automatically when it’s back.' : 'Closing apps and saving everything to its disk.'}</Note>
      <Bar value={null} />
    </Backdrop>
  )
}

export function ConnectingScreen({ pc }: { pc: CloudPc }) {
  return (
    <Backdrop pc={pc}>
      <OsGlyph os={pc.os} size={56} />
      <Title>Connecting to {pc.name}</Title>
      <Note>Securing the stream and matching your screen.</Note>
      <Bar value={null} />
    </Backdrop>
  )
}
