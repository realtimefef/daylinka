import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Cloud, HardDrive, RefreshCw } from 'lucide-react'
import { Button, toast } from '@/components/ui'
import { Popover } from '@/components/ui/Popover'
import { useServer } from '@/lib/api'
import { connectServer, useSyncActivity } from '@/lib/bootstrap'
import { useRealtimeStatus } from '@/lib/realtime'
import { useAuth } from '@/store/auth'
import { cn, relativeTime } from '@/lib/utils'

type SyncState = 'synced' | 'syncing' | 'local'

const LABEL: Record<SyncState, string> = {
  synced: 'Synced',
  syncing: 'Syncing',
  local: 'Saved on this device',
}

export function useSyncState(): SyncState {
  const online = useServer((s) => s.online)
  const authenticated = useServer((s) => s.authenticated)
  const isServerAccount = useAuth((s) => !!s.user?.workspaceId)
  const syncing = useSyncActivity((s) => s.syncing)
  if (!authenticated || !isServerAccount) return 'local'
  if (online === null || syncing) return 'syncing'
  return online ? 'synced' : 'local'
}

/** Top-bar indicator: where changes are saved right now, with a way to reconnect. */
export function SyncStatus() {
  const state = useSyncState()
  const online = useServer((s) => s.online)
  const authenticated = useServer((s) => s.authenticated)
  const isServerAccount = useAuth((s) => !!s.user?.workspaceId)
  const { lastSyncedAt, error } = useSyncActivity()
  const realtime = useRealtimeStatus((s) => s.mode)
  const signOut = useAuth((s) => s.signOut)
  const navigate = useNavigate()
  const [retrying, setRetrying] = useState(false)
  const sessionEnded = isServerAccount && !authenticated

  const retry = async () => {
    setRetrying(true)
    const ok = await connectServer()
    setRetrying(false)
    if (!ok) toast('The Daylinka server isn’t reachable', { tone: 'warning', description: 'Start it with npm run dev:all, then try again. Your changes stay on this device meanwhile.' })
    else if (useServer.getState().authenticated) toast('Connected to the Daylinka server', { tone: 'success', description: 'Your workspace is up to date.' })
    else toast('Connected to the Daylinka server', { description: 'Sign in with an account on the server to sync across devices.' })
  }

  let title: string
  let body: string
  if (state === 'synced') {
    title = 'Your workspace is synced'
    body = 'Changes save on this device first, then go to the Daylinka server so your other devices and your team see them.'
  } else if (state === 'syncing') {
    title = 'Syncing with the Daylinka server'
    body = 'Getting the latest copy of your workspace. You can keep working.'
  } else if (sessionEnded) {
    title = 'Your server session ended'
    body = 'Changes are saved on this device but no longer sync. Sign in again to pick up syncing where you left off.'
  } else if (online && !isServerAccount) {
    title = 'Saved on this device'
    body = 'The Daylinka server is running, but you’re using an account that lives only in this browser. Sign in with a server account to sync across devices.'
  } else if (online === false && authenticated) {
    title = 'Can’t reach the Daylinka server'
    body = 'Your changes are saved on this device and sync once the server is back. Daylinka checks again every 30 seconds.'
  } else {
    title = 'Saved on this device'
    body = 'No Daylinka server is running, so everything stays in this browser. Run npm run dev:all to sync across devices and with your team.'
  }

  const Icon = state === 'local' ? HardDrive : state === 'syncing' ? RefreshCw : Cloud

  return (
    <Popover
      className="w-[300px]"
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          className={cn(
            'flex h-10 items-center gap-2 rounded-[var(--radius-control)] px-2.5 text-[13px] font-medium transition-colors hover:bg-ink/5',
            state === 'synced' ? 'text-good-text' : 'text-ink-3 hover:text-ink',
          )}
        >
          <Icon className={cn('size-4 shrink-0', state === 'syncing' && 'animate-spin')} aria-hidden />
          <span className="sr-only xl:not-sr-only">{LABEL[state]}</span>
        </button>
      )}
    >
      {(close) => (
        <div className="p-2.5">
          <p className="text-sm font-semibold text-ink">{title}</p>
          <p className="mt-1 text-[13px] text-ink-3">{body}</p>
          {error && state !== 'local' && (
            <p className="mt-2 text-[13px] text-critical-text" role="alert">
              {error}
            </p>
          )}
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[12.5px]">
            <dt className="text-ink-3">Server</dt>
            <dd className="text-ink">{online === null ? 'Checking' : online ? 'Connected' : 'Not running'}</dd>
            <dt className="text-ink-3">Live updates</dt>
            <dd className="text-ink">{realtime === 'server' ? 'Across devices' : 'Between tabs in this browser'}</dd>
            {isServerAccount && lastSyncedAt && (
              <>
                <dt className="text-ink-3">Last synced</dt>
                <dd className="text-ink">{relativeTime(lastSyncedAt)}</dd>
              </>
            )}
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            {sessionEnded && online ? (
              <Button
                size="sm"
                onClick={() => {
                  close()
                  signOut()
                  navigate('/login')
                }}
              >
                Sign in again
              </Button>
            ) : (
              <Button size="sm" variant="secondary" loading={retrying} icon={<RefreshCw className="size-4" aria-hidden />} onClick={retry}>
                Retry connection
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                close()
                navigate('/app/settings?tab=server')
              }}
            >
              Sync settings
            </Button>
          </div>
        </div>
      )}
    </Popover>
  )
}
