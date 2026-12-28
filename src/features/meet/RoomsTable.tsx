import { DoorOpen, Link2, Lock, MailPlus, Pencil, Plus, Trash2, UserCheck } from 'lucide-react'
import { Badge, Button, ButtonLink, EmptyState, IconButton, Panel, PanelHeader } from '@/components/ui'
import { fmtDate } from '@/lib/utils'
import { useMeet, type Room } from '@/store/meet'
import { KIND_META, copyRoomLink, plural } from './meetUtils'

export function RoomsTable({
  onCreate,
  onInvite,
  onEdit,
  onDelete,
}: {
  onCreate: () => void
  onInvite: (room: Room) => void
  onEdit: (room: Room) => void
  onDelete: (room: Room) => void
}) {
  const rooms = useMeet((s) => s.rooms)
  const sessions = useMeet((s) => s.sessions)
  const now = Date.now()
  const upcomingIn = (roomId: string) => sessions.filter((s) => s.roomId === roomId && new Date(s.end).getTime() > now).length

  return (
    <Panel className="overflow-hidden">
      <PanelHeader
        title="Rooms"
        description="Permanent links you can join any time. Sessions are scheduled inside them."
        actions={
          <Button size="sm" variant="secondary" icon={<Plus className="size-4" />} onClick={onCreate}>
            Create room
          </Button>
        }
      />
      {rooms.length === 0 ? (
        <EmptyState
          icon={<DoorOpen className="size-5" aria-hidden />}
          title="No rooms yet"
          description="Create a room for a recurring meeting, an interview loop or a class, then share its link."
          action={<Button onClick={onCreate}>Create room</Button>}
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-[12.5px] text-ink-3">
              <tr className="border-b border-line-soft">
                <th scope="col" className="px-5 py-2.5 font-medium">Room</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Kind</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Access</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Capacity</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Created</th>
                <th scope="col" className="px-5 py-2.5"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {rooms.map((room) => {
                const meta = KIND_META[room.kind]
                const upcoming = upcomingIn(room.id)
                return (
                  <tr key={room.id} className="align-middle">
                    <td className="max-w-[340px] px-5 py-3">
                      <p className="truncate font-medium text-ink">{room.name}</p>
                      <p className="truncate text-[12.5px] text-ink-3">
                        {upcoming ? `${plural(upcoming, 'upcoming session')}, ` : ''}
                        <span className="font-mono text-[12px]">{room.id}</span>
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <Badge>
                        <meta.icon className="size-3.5" aria-hidden />
                        {meta.label}
                      </Badge>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 whitespace-nowrap text-[13px] text-ink-2">
                        {room.password && (
                          <span className="inline-flex items-center gap-1.5" title="Password protected">
                            <Lock className="size-3.5 text-ink-3" aria-hidden />
                            Password
                          </span>
                        )}
                        {room.isPrivate && (
                          <span className="inline-flex items-center gap-1.5">
                            <UserCheck className="size-3.5 text-ink-3" aria-hidden />
                            Invite-only
                          </span>
                        )}
                        {!room.password && !room.isPrivate && <span className="text-ink-3">Anyone with the link</span>}
                      </div>
                    </td>
                    <td className="tnum px-3 py-3 text-right text-ink-2">{room.maxParticipants}</td>
                    <td className="tnum whitespace-nowrap px-3 py-3 text-ink-3">{fmtDate(room.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <ButtonLink to={`/room/${room.id}`} size="sm" variant="secondary" aria-label={`Join ${room.name}`}>
                          Join
                        </ButtonLink>
                        <IconButton label={`Copy link to ${room.name}`} size="icon-sm" onClick={() => void copyRoomLink(room)}>
                          <Link2 className="size-4" />
                        </IconButton>
                        <IconButton label={`Invite people to ${room.name}`} size="icon-sm" onClick={() => onInvite(room)}>
                          <MailPlus className="size-4" />
                        </IconButton>
                        <IconButton label={`Edit ${room.name}`} size="icon-sm" onClick={() => onEdit(room)}>
                          <Pencil className="size-4" />
                        </IconButton>
                        <IconButton label={`Delete ${room.name}`} size="icon-sm" onClick={() => onDelete(room)}>
                          <Trash2 className="size-4" />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  )
}
