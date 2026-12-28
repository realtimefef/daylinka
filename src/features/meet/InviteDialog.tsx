import { useEffect, useId, useMemo, useState } from 'react'
import { Copy } from 'lucide-react'
import { Button, Dialog, Field, Select, toast } from '@/components/ui'
import { useMeet, type Room } from '@/store/meet'
import { InviteePicker, type PickedInvitee } from './InviteePicker'
import { copyRoomLink, fmtTime, plural, roomLink } from './meetUtils'

const LINK_ONLY = 'link'

/** Share a room: copy its link, or invite teammates and guests (optionally to one of its sessions). */
export function InviteDialog({ room, sessionId, onClose }: { room: Room | null; sessionId?: string; onClose: () => void }) {
  const linkId = useId()
  const allSessions = useMeet((s) => s.sessions)
  const updateSession = useMeet((s) => s.updateSession)
  const [target, setTarget] = useState(LINK_ONLY)
  const [people, setPeople] = useState<PickedInvitee[]>([])

  const sessions = useMemo(
    () => (room ? allSessions.filter((s) => s.roomId === room.id && new Date(s.end).getTime() > Date.now()) : []),
    [allSessions, room],
  )

  useEffect(() => {
    if (!room) return
    setTarget(sessionId ?? sessions[0]?.id ?? LINK_ONLY)
    setPeople([])
    // Reset when a different room or session is opened
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.id, sessionId])

  const session = sessions.find((s) => s.id === target)
  const already = session?.invitees.map((i) => i.email) ?? []

  const send = () => {
    if (!room || !people.length) return
    if (session) {
      updateSession(session.id, {
        invitees: [...session.invitees, ...people.map((p) => ({ email: p.email, memberId: p.memberId, status: 'pending' as const }))],
      })
    }
    toast(`Invite${people.length === 1 ? '' : 's'} sent to ${plural(people.length, 'person', 'people')}`, {
      description: session ? `They’re added to ${session.title}.` : `They get a link to ${room.name}.`,
      tone: 'success',
    })
    onClose()
  }

  const dayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' })

  return (
    <Dialog
      open={!!room}
      onClose={onClose}
      size="lg"
      title={room ? `Invite people to ${room.name}` : 'Invite people'}
      description={room?.password ? 'This room has a password. Share it separately from the link.' : 'Anyone with the link can open the lobby.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button onClick={send} disabled={!people.length}>
            {people.length ? `Send ${plural(people.length, 'invite')}` : 'Send invites'}
          </Button>
        </>
      }
    >
      {room && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={linkId} className="text-[13px] font-medium text-ink-2">
              Room link
            </label>
            <div className="flex gap-2">
              <input
                id={linkId}
                readOnly
                value={roomLink(room.id)}
                onFocus={(e) => e.currentTarget.select()}
                className="h-10 min-w-0 flex-1 rounded-[var(--radius-control)] border border-line bg-paper px-3 font-mono text-[13px] text-ink-2 focus:border-night focus:outline-none"
              />
              <Button variant="secondary" icon={<Copy className="size-4" />} onClick={() => void copyRoomLink(room)}>
                Copy link
              </Button>
            </div>
          </div>

          {sessions.length > 0 && (
            <Field label="Add them to" hint={session ? `They’ll see it in their calendar with ${plural(session.invitees.length, 'other invitee')}.` : 'They get the link without a scheduled time.'}>
              {(id) => (
                <Select id={id} value={target} onChange={(e) => setTarget(e.target.value)}>
                  {sessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}, {dayFmt.format(new Date(s.start))} at {fmtTime(s.start)}
                    </option>
                  ))}
                  <option value={LINK_ONLY}>No session, just send the room link</option>
                </Select>
              )}
            </Field>
          )}

          <InviteePicker value={people} onChange={setPeople} alreadyInvited={already} label="People to invite" />
        </div>
      )}
    </Dialog>
  )
}
