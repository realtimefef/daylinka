import { Link2, Lock, Users } from 'lucide-react'
import { LogoMark } from '@/components/brand/Logo'
import { useNow } from '@/lib/hooks'
import { useRealtimeStatus } from '@/lib/realtime'
import { KIND_META, copyRoomLink } from '../meetUtils'
import { roomStartedAt, useLive } from './liveStore'
import { useRoom } from './roomContext'
import { DarkButton } from './ui'

function fmtElapsed(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const mm = String(m).padStart(h ? 2 : 1, '0')
  return h ? `${h}:${mm}:${String(s).padStart(2, '0')}` : `${mm}:${String(s).padStart(2, '0')}`
}

export function TopBar() {
  const { room, setPanel } = useRoom()
  const now = useNow(1000)
  const startedAt = useLive(roomStartedAt)
  const count = useLive((s) => Object.keys(s.peers).length + 1)
  const mode = useRealtimeStatus((s) => s.mode)
  const meta = KIND_META[room.kind]
  const elapsed = fmtElapsed(now.getTime() - startedAt)

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-white/10 px-3 sm:px-4">
      <LogoMark size={26} className="hidden shrink-0 sm:block" />
      <div className="flex min-w-0 items-center gap-2.5">
        <h1 className="truncate text-[15px] font-semibold stretch-wide">{room.name}</h1>
        <span className="hidden shrink-0 items-center gap-1.5 rounded-md bg-white/[0.08] px-2 py-0.5 text-[12px] text-white/80 sm:inline-flex">
          <meta.icon className="size-3.5" aria-hidden />
          {meta.label}
        </span>
        {room.isPrivate && <Lock className="hidden size-3.5 shrink-0 text-white/50 sm:block" aria-label="Invite-only room" />}
      </div>

      <div className="flex shrink-0 items-center gap-3 text-[13px]">
        <span className="inline-flex items-center gap-1.5 text-white/85" title="Time since the first person joined">
          <span className="size-2 rounded-full bg-dawn" aria-hidden />
          <span className="tnum" aria-label={`Elapsed time ${elapsed}`}>
            {elapsed}
          </span>
        </span>
        <button
          type="button"
          onClick={() => setPanel('people')}
          className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-white/75 hover:bg-white/10 hover:text-white"
          aria-label={`${count} ${count === 1 ? 'person' : 'people'} in the room. Show people`}
        >
          <Users className="size-4" aria-hidden />
          <span className="tnum">{count}</span>
        </button>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-3">
        <span
          className="hidden text-[12.5px] text-white/50 xl:inline"
          title={mode === 'local' ? 'Start the Daylinka server to meet with people on other devices.' : 'Connected through the Daylinka server.'}
        >
          {mode === 'local' ? 'Connected to other tabs in this browser' : 'Connected across devices'}
        </span>
        <DarkButton icon={<Link2 className="size-4" aria-hidden />} onClick={() => void copyRoomLink(room)} aria-label="Copy invite link">
          <span className="hidden sm:inline">Copy invite link</span>
        </DarkButton>
      </div>
    </header>
  )
}
