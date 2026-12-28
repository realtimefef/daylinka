import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from '@/components/ui'
import { useAuth } from '@/store/auth'
import { useCompute, type CloudPc } from '@/store/compute'
import { ConnectionBar } from './desktop/ConnectionBar'
import { Desktop } from './desktop/Desktop'
import { safeUser } from './desktop/paths'
import { Screen } from './desktop/Screen'
import { loadResolution, saveResolution, type ResolutionId } from './desktop/resolution'
import { BootScreen, ConnectingScreen, MissingPcScreen, ShutdownScreen, StoppedScreen } from './desktop/SessionScreens'
import { pcActions } from './pcActions'
import { markPcActivity, usePcSimulator } from './sim'

const CONNECT_MS = 900
const ACTIVITY_THROTTLE_MS = 5000

function Session({ pc }: { pc: CloudPc }) {
  const navigate = useNavigate()
  const user = safeUser(useAuth((s) => s.user?.username))
  const [resolution, setResolution] = useState<ResolutionId>(() => loadResolution(pc.id))
  const [restarting, setRestarting] = useState(false)
  const [connected, setConnected] = useState(false)
  const lastActivity = useRef(0)
  const running = pc.status === 'running'

  // Opening the desktop counts as use, so an auto-sleep machine doesn't doze off mid-connect
  const markActivity = useCallback(() => {
    const now = Date.now()
    if (now - lastActivity.current < ACTIVITY_THROTTLE_MS) return
    lastActivity.current = now
    markPcActivity(pc.id)
  }, [pc.id])
  useEffect(markActivity, [markActivity])

  // A short handshake each time the machine comes up, then the desktop
  useEffect(() => {
    if (!running) {
      setConnected(false)
      return
    }
    setRestarting(false)
    const id = setTimeout(() => setConnected(true), CONNECT_MS)
    return () => clearTimeout(id)
  }, [running])

  const disconnect = useCallback(() => {
    navigate('/app/pcs')
    toast(`Disconnected from ${pc.name}`, {
      description: pc.status === 'running' ? 'It keeps running, so your apps and jobs carry on.' : 'You can connect again from your list of cloud PCs.',
    })
  }, [navigate, pc.name, pc.status])

  const restart = useCallback(() => {
    setRestarting(true)
    useCompute.getState().restartPc(pc.id)
  }, [pc.id])

  const changeResolution = (id: ResolutionId) => {
    setResolution(id)
    saveResolution(pc.id, id)
  }

  const live = running && connected

  return (
    <div
      className="on-dark fixed inset-0 flex flex-col bg-chrome text-white"
      onPointerDown={markActivity}
      onPointerMove={markActivity}
      onKeyDown={markActivity}
    >
      <ConnectionBar pc={pc} live={live} resolution={resolution} onResolution={changeResolution} onDisconnect={disconnect} />
      <main aria-label={`Desktop of ${pc.name}`} className="relative flex min-h-0 flex-1 flex-col">
        {live ? (
          <Screen resolution={resolution}>
            {(size, scale) => (
              <Desktop
                pc={pc}
                size={size}
                scale={scale}
                resolutionText={`${size.w}x${size.h}`}
                onDisconnect={disconnect}
                onRestart={restart}
              />
            )}
          </Screen>
        ) : running ? (
          <ConnectingScreen pc={pc} />
        ) : pc.status === 'starting' ? (
          <BootScreen key={`boot-${pc.startedAt ?? ''}`} pc={pc} restarting={restarting} user={user} />
        ) : pc.status === 'stopping' ? (
          <ShutdownScreen pc={pc} restarting={restarting} />
        ) : (
          <StoppedScreen pc={pc} onStart={() => pcActions.start(pc)} />
        )}
      </main>
    </div>
  )
}

/** Full-screen remote desktop for one cloud PC, at /desktop/:pcId. */
export default function PcDesktopPage() {
  usePcSimulator()
  const { pcId = '' } = useParams()
  const pc = useCompute((s) => s.pcs.find((p) => p.id === pcId))

  useEffect(() => {
    const previous = document.title
    if (pc) document.title = `${pc.name} – Daylinka`
    return () => {
      document.title = previous
    }
  }, [pc?.name])

  if (!pc) {
    return (
      <div className="on-dark fixed inset-0 flex flex-col bg-chrome text-white">
        <main className="flex min-h-0 flex-1 flex-col">
          <MissingPcScreen />
        </main>
      </div>
    )
  }
  return <Session key={pc.id} pc={pc} />
}
