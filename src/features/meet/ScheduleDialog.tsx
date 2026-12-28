import { useEffect, useState, type FormEvent } from 'react'
import { DoorOpen } from 'lucide-react'
import { Button, Dialog, EmptyState, Field, Input, Select, Textarea, toast } from '@/components/ui'
import { useMeet, type Invitee, type MeetSession } from '@/store/meet'
import { dateKey, fmtClock, parseClock, parseDateKey } from '@/lib/utils'
import { InviteePicker, type PickedInvitee } from './InviteePicker'
import { KIND_META, fmtTime, plural } from './meetUtils'

interface Errors {
  room?: string
  title?: string
  date?: string
  time?: string
}

function nextHalfHour() {
  const d = new Date()
  const mins = d.getHours() * 60 + d.getMinutes()
  return Math.min(Math.ceil((mins + 1) / 30) * 30, 23 * 60)
}

function toIso(day: string, clock: string) {
  const d = parseDateKey(day)
  const mins = parseClock(clock)
  d.setHours(Math.floor(mins / 60), mins % 60, 0, 0)
  return d.toISOString()
}

function clockOf(iso: string) {
  const d = new Date(iso)
  return fmtClock(d.getHours() * 60 + d.getMinutes())
}

/** Schedule a session in a room, or edit one when `session` is given. */
export function ScheduleDialog({
  open,
  onClose,
  session,
  defaultRoomId,
  onCreateRoom,
}: {
  open: boolean
  onClose: () => void
  session?: MeetSession | null
  defaultRoomId?: string
  onCreateRoom: () => void
}) {
  const rooms = useMeet((s) => s.rooms)
  const scheduleSession = useMeet((s) => s.scheduleSession)
  const updateSession = useMeet((s) => s.updateSession)

  const [roomId, setRoomId] = useState('')
  const [title, setTitle] = useState('')
  const [titleTouched, setTitleTouched] = useState(false)
  const [day, setDay] = useState(dateKey())
  const [start, setStart] = useState('09:00')
  const [end, setEnd] = useState('09:30')
  const [invitees, setInvitees] = useState<PickedInvitee[]>([])
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Errors>({})

  useEffect(() => {
    if (!open) return
    if (session) {
      setRoomId(session.roomId)
      setTitle(session.title)
      setTitleTouched(true)
      setDay(dateKey(new Date(session.start)))
      setStart(clockOf(session.start))
      setEnd(clockOf(session.end))
      setInvitees(session.invitees.map((i) => ({ email: i.email, memberId: i.memberId })))
      setNotes(session.notes ?? '')
    } else {
      const first = rooms.find((r) => r.id === defaultRoomId) ?? rooms[0]
      const s = nextHalfHour()
      setRoomId(first?.id ?? '')
      setTitle(first?.name ?? '')
      setTitleTouched(false)
      setDay(dateKey())
      setStart(fmtClock(s))
      setEnd(fmtClock(Math.min(s + 30, 23 * 60 + 59)))
      setInvitees([])
      setNotes('')
    }
    setErrors({})
    // Reset only when the dialog opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, session])

  const room = rooms.find((r) => r.id === roomId)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Errors = {}
    if (!room) next.room = 'Pick the room this session happens in.'
    if (!title.trim()) next.title = 'Add a title so invitees know what it’s about.'
    if (!day) next.date = 'Pick a date.'
    const startIso = day ? toIso(day, start) : ''
    const endIso = day ? toIso(day, end) : ''
    if (day && parseClock(end) <= parseClock(start)) next.time = 'The end time must be after the start time.'
    else if (day && !session && new Date(startIso).getTime() < Date.now() - 5 * 60000) next.time = 'That start time has already passed. Pick a later time.'
    else if (day && session && new Date(endIso).getTime() < Date.now()) next.time = 'That session would already be over. Pick a later end time.'
    setErrors(next)
    if (Object.keys(next).length || !room) return

    const previous = new Map((session?.invitees ?? []).map((i) => [i.email.toLowerCase(), i]))
    const list: Invitee[] = invitees.map((p) => previous.get(p.email.toLowerCase()) ?? { email: p.email, memberId: p.memberId, status: 'pending' })
    const added = list.filter((i) => !previous.has(i.email.toLowerCase())).length
    const input = { roomId: room.id, title: title.trim(), start: startIso, end: endIso, notes: notes.trim() || undefined, invitees: list }

    if (session) {
      updateSession(session.id, input)
      toast('Session updated', { description: added ? `Invites sent to ${plural(added, 'new person', 'new people')}.` : 'Invitees see the new details.', tone: 'success' })
    } else {
      scheduleSession(input)
      toast(added ? `Invite${added === 1 ? '' : 's'} sent to ${plural(added, 'person', 'people')}` : 'Session scheduled', {
        description: `${title.trim()} on ${new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(parseDateKey(day))} at ${fmtTime(startIso)}.`,
        tone: 'success',
      })
    }
    onClose()
  }

  if (open && rooms.length === 0) {
    return (
      <Dialog open={open} onClose={onClose} title="Schedule a session">
        <EmptyState
          icon={<DoorOpen className="size-5" aria-hidden />}
          title="Create a room first"
          description="Sessions happen in a room. Create one, then schedule sessions and invite people to it."
          action={
            <Button
              onClick={() => {
                onClose()
                onCreateRoom()
              }}
            >
              Create room
            </Button>
          }
        />
      </Dialog>
    )
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={session ? 'Edit session' : 'Schedule a session'}
      description={session ? 'People already invited keep their response.' : 'Invitees get an email with the time and a link to the room.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="schedule-form">
            {session ? 'Save changes' : invitees.length ? 'Schedule and send invites' : 'Schedule session'}
          </Button>
        </>
      }
    >
      <form id="schedule-form" onSubmit={submit} noValidate className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Room" error={errors.room} hint={room ? `${KIND_META[room.kind].label}, up to ${room.maxParticipants} people` : undefined}>
            {(id) => (
              <Select
                id={id}
                value={roomId}
                onChange={(e) => {
                  setRoomId(e.target.value)
                  const r = rooms.find((x) => x.id === e.target.value)
                  if (r && !titleTouched) setTitle(r.name)
                }}
                aria-invalid={!!errors.room}
              >
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Title" error={errors.title}>
            {(id) => (
              <Input
                id={id}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  setTitleTouched(true)
                }}
                aria-invalid={!!errors.title}
                placeholder="e.g. Sprint review"
                data-autofocus
              />
            )}
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1.4fr_1fr_1fr]">
          <Field label="Date" error={errors.date}>
            {(id) => <Input id={id} type="date" value={day} min={session ? undefined : dateKey()} onChange={(e) => setDay(e.target.value)} aria-invalid={!!errors.date} />}
          </Field>
          <Field label="Starts">
            {(id) => (
              <Input
                id={id}
                type="time"
                step={300}
                value={start}
                onChange={(e) => {
                  const prevLen = parseClock(end) - parseClock(start)
                  setStart(e.target.value)
                  if (e.target.value) setEnd(fmtClock(Math.min(parseClock(e.target.value) + Math.max(prevLen, 15), 23 * 60 + 59)))
                }}
                className="tnum"
                aria-invalid={!!errors.time}
              />
            )}
          </Field>
          <Field label="Ends">
            {(id) => <Input id={id} type="time" step={300} value={end} onChange={(e) => setEnd(e.target.value)} className="tnum" aria-invalid={!!errors.time} />}
          </Field>
        </div>
        {errors.time && (
          <p className="-mt-3 text-[12.5px] text-critical-text" role="alert">
            {errors.time}
          </p>
        )}

        <InviteePicker value={invitees} onChange={setInvitees} label="Invitees" />

        <Field label="Notes" optional hint="Agenda or prep, included in the invite.">
          {(id) => <Textarea id={id} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What to prepare, links, agenda" />}
        </Field>
      </form>
    </Dialog>
  )
}
