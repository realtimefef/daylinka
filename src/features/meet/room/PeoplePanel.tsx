import { Hand, Link2, MicOff, MonitorUp, VideoOff } from 'lucide-react'
import { Avatar, toast } from '@/components/ui'
import { useNow } from '@/lib/hooks'
import { cn } from '@/lib/utils'
import { copyRoomLink, nameColor } from '../meetUtils'
import { everyone, hostId, useLive } from './liveStore'
import type { Participant } from './protocol'
import { useRoom } from './roomContext'
import { DarkButton, DarkSwitch } from './ui'

function since(ts: number, now: number) {
  const mins = Math.floor((now - ts) / 60000)
  return mins < 1 ? 'just now' : `${mins} min ago`
}

function HostControls() {
  const { controller } = useRoom()
  const controls = useLive((s) => s.controls)
  const hands = useLive((s) => Object.values(s.peers).filter((p) => p.hand).length)
  const students = useLive((s) => Object.keys(s.peers).length)

  return (
    <section className="border-b border-white/10 px-4 py-4" aria-labelledby="host-controls">
      <h3 id="host-controls" className="text-[13px] font-medium text-white">
        Host controls
      </h3>
      <p className="mt-0.5 text-[12px] text-white/55">Apply to everyone except you. Students can unmute and turn cameras back on themselves.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <DarkButton
          disabled={!students}
          onClick={() => {
            controller.command('mute-all')
            toast('Students muted', { description: 'They can unmute when they want to speak.' })
          }}
        >
          Mute all students
        </DarkButton>
        <DarkButton
          disabled={!students}
          onClick={() => {
            controller.command('cams-off')
            toast('Student cameras turned off')
          }}
        >
          Turn off student cameras
        </DarkButton>
        <DarkButton
          disabled={!hands}
          onClick={() => {
            controller.command('lower-hands')
            toast('All hands lowered')
          }}
        >
          Lower all hands
        </DarkButton>
      </div>
      <div className="mt-4 flex flex-col gap-3">
        <DarkSwitch
          checked={!controls.blockScreenShare}
          onChange={(allowed) => controller.setControls({ blockScreenShare: !allowed })}
          label="Students can share their screen"
          description="Turning this off stops any student who is presenting."
        />
        <DarkSwitch
          checked={!controls.boardLocked}
          onChange={(allowed) => controller.setControls({ boardLocked: !allowed })}
          label="Students can draw on the whiteboard"
          description="When off, the board is view-only for students."
        />
      </div>
    </section>
  )
}

function PersonRow({ p, isSelf, isHost, canLower }: { p: Participant; isSelf: boolean; isHost: boolean; canLower: boolean }) {
  const { controller } = useRoom()
  return (
    <li className="flex items-center gap-3 px-4 py-2.5">
      <Avatar name={p.name || '?'} size={30} color={nameColor(p.name)} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] text-white">
          {p.name}
          {isSelf && <span className="text-white/55"> (you)</span>}
        </p>
        {isHost && <p className="text-[12px] text-white/55">Host</p>}
      </div>
      <div className="flex shrink-0 items-center gap-1.5 text-white/60">
        {p.screen && (
          <span title="Presenting" className="inline-flex">
            <MonitorUp className="size-4" aria-hidden />
            <span className="sr-only">Presenting</span>
          </span>
        )}
        {!p.cam && (
          <span title="Camera off" className="inline-flex">
            <VideoOff className="size-4" aria-hidden />
            <span className="sr-only">Camera off</span>
          </span>
        )}
        {!p.mic && (
          <span title="Muted" className="inline-flex">
            <MicOff className="size-4" aria-hidden />
            <span className="sr-only">Muted</span>
          </span>
        )}
        {p.hand && (
          <span title="Hand raised" className="inline-flex text-dawn">
            <Hand className="size-4" aria-hidden />
            <span className="sr-only">Hand raised</span>
          </span>
        )}
        {p.hand && (isSelf || canLower) && (
          <DarkButton size="sm" className="ml-1" onClick={() => (isSelf ? controller.setHand(false) : controller.command('lower-hand', p.id))}>
            Lower
          </DarkButton>
        )}
      </div>
    </li>
  )
}

export function PeoplePanel() {
  const { room } = useRoom()
  const now = useNow(30000).getTime()
  const self = useLive((s) => s.self)
  const selfId = useLive((s) => s.selfId)
  const peers = useLive((s) => s.peers)
  const host = useLive(hostId)
  const isHost = host === selfId
  const list = everyone({ self, selfId, peers }).sort((a, b) => a.joinedAt - b.joinedAt)
  const hands = list.filter((p) => p.hand).sort((a, b) => a.hand! - b.hand!)
  const hostName = list.find((p) => p.id === host)?.name

  return (
    <div className="h-full overflow-y-auto">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <p className="text-[13px] text-white/70">
          <span className="tnum">{list.length}</span> in the room
        </p>
        <DarkButton icon={<Link2 className="size-4" aria-hidden />} onClick={() => void copyRoomLink(room)}>
          Copy invite link
        </DarkButton>
      </div>

      {room.kind === 'classroom' && isHost && <HostControls />}
      {room.kind === 'classroom' && !isHost && hostName && (
        <p className="border-y border-white/10 px-4 py-3 text-[12.5px] text-white/60">
          {hostName} is hosting. They can mute students, turn off cameras and make the whiteboard view-only.
        </p>
      )}

      {hands.length > 0 && (
        <section aria-labelledby="hands-heading" className="border-b border-white/10 py-2">
          <h3 id="hands-heading" className="flex items-center gap-2 px-4 py-1.5 text-[13px] font-medium text-white">
            <Hand className="size-4 text-dawn" aria-hidden />
            Raised hands
            <span className="tnum text-white/55">{hands.length}</span>
          </h3>
          <ol>
            {hands.map((p, i) => (
              <li key={p.id} className="flex items-center gap-3 px-4 py-1.5 text-[13px]">
                <span className="tnum w-4 text-white/45">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-white">{p.id === selfId ? 'You' : p.name}</span>
                <span className="tnum shrink-0 text-white/45">{since(p.hand!, now)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <ul className={cn('divide-y divide-white/[0.06] py-1')} aria-label="Everyone in the room">
        {list.map((p) => (
          <PersonRow key={p.id || 'self'} p={p} isSelf={p.id === selfId} isHost={p.id === host} canLower={isHost} />
        ))}
      </ul>
    </div>
  )
}
