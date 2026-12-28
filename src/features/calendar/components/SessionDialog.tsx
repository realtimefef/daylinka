import { useMemo, useState, type FormEvent } from 'react'
import { Button, Checkbox, Dialog, Field, Input, Select, Textarea, toast } from '@/components/ui'
import { useMe, useTeam } from '@/store/team'
import { dateKey, fmtClock, parseClock, parseDateKey } from '@/lib/utils'
import { createMeetRoom, inviteesFrom, ROOM_KIND_LABEL, scheduleMeetSession, updateMeetSession, useMeetData, type RoomKind } from '../meetAdapter'
import { minutesOf } from '../dates'

export interface SessionDraft {
  /** Reschedule this session; otherwise schedule a new one */
  sessionId?: string
  start: Date
}

const DURATIONS = [15, 30, 45, 60, 90, 120]
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const NEW_ROOM = '__new'

/** Schedule a Meet session from the calendar, or move an existing one. */
export function SessionDialog({ draft, onClose }: { draft: SessionDraft; onClose: () => void }) {
  const { rooms, sessions } = useMeetData()
  const members = useTeam((s) => s.members)
  const me = useMe()
  const existing = draft.sessionId ? sessions.find((s) => s.id === draft.sessionId) : undefined
  const initialStart = existing ? new Date(existing.start) : draft.start
  const initialDuration = existing ? Math.round((new Date(existing.end).getTime() - initialStart.getTime()) / 60000) : 30

  const [form, setForm] = useState({
    title: existing?.title ?? '',
    roomId: existing?.roomId ?? NEW_ROOM,
    kind: 'meeting' as RoomKind,
    date: dateKey(initialStart),
    start: fmtClock(minutesOf(initialStart)),
    duration: DURATIONS.includes(initialDuration) ? initialDuration : 30,
    notes: existing?.notes ?? '',
    emails: '',
  })
  const [invited, setInvited] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const teammates = useMemo(() => members.filter((m) => m.id !== me.id), [members, me.id])
  const shown = teammates.filter((m) => !query.trim() || m.name.toLowerCase().includes(query.trim().toLowerCase()))

  const save = (e: FormEvent) => {
    e.preventDefault()
    const start = parseDateKey(form.date || dateKey(new Date()))
    start.setMinutes(parseClock(form.start))
    const end = new Date(start.getTime() + form.duration * 60000)
    const emails = form.emails.split(/[,\s]+/).map((x) => x.trim()).filter(Boolean)
    const next: Record<string, string> = {}
    if (!form.title.trim()) next.title = 'Give the session a title, like “Call with Dana”.'
    if (!form.date) next.date = 'Pick a date.'
    else if (start.getTime() < Date.now() - 5 * 60000) next.start = 'That time has passed. Pick a later time.'
    const bad = emails.find((x) => !EMAIL.test(x))
    if (bad) next.emails = `“${bad}” isn’t an email address. Separate addresses with commas.`
    setErrors(next)
    if (Object.keys(next).length) return

    const title = form.title.trim()
    const when = `${new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(start)}, ${fmtClock(minutesOf(start))}`
    if (existing) {
      updateMeetSession(existing.id, { title, start, end, notes: form.notes.trim() })
      toast('Session rescheduled', { tone: 'success', description: `${title}, ${when}` })
    } else {
      const room = form.roomId === NEW_ROOM ? createMeetRoom({ name: title, kind: form.kind, isPrivate: true }) : rooms.find((r) => r.id === form.roomId)!
      const people = teammates.filter((m) => invited.includes(m.id))
      scheduleMeetSession({ roomId: room.id, title, start, end, invitees: inviteesFrom(people, emails), notes: form.notes.trim() || undefined })
      const count = people.length + emails.length
      toast('Session scheduled', { tone: 'success', description: `${title}, ${when}${count ? `. ${count} invite${count === 1 ? '' : 's'} sent.` : ''}` })
    }
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title={existing ? 'Reschedule session' : 'Schedule a session'}
      description={existing ? 'Invitees see the new time in their invite.' : 'Invitees get an invite they can accept or decline.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="session-form">
            {existing ? 'Save new time' : 'Schedule session'}
          </Button>
        </>
      }
    >
      <form id="session-form" onSubmit={save} className="grid grid-cols-1 gap-4 sm:grid-cols-2" noValidate>
        <Field label="Title" error={errors.title} className="sm:col-span-2">
          {(id) => <Input id={id} data-autofocus value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} aria-invalid={!!errors.title} placeholder="Call with Dana" />}
        </Field>
        {!existing && (
          <>
            <Field label="Room">
              {(id) => (
                <Select id={id} value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })}>
                  <option value={NEW_ROOM}>New private room</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Room type" hint={form.roomId === NEW_ROOM ? undefined : 'Set by the room you picked.'}>
              {(id) => (
                <Select
                  id={id}
                  value={form.roomId === NEW_ROOM ? form.kind : (rooms.find((r) => r.id === form.roomId)?.kind ?? 'meeting')}
                  disabled={form.roomId !== NEW_ROOM}
                  onChange={(e) => setForm({ ...form, kind: e.target.value as RoomKind })}
                >
                  {(Object.keys(ROOM_KIND_LABEL) as RoomKind[]).map((k) => (
                    <option key={k} value={k}>
                      {ROOM_KIND_LABEL[k]}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </>
        )}
        <Field label="Date" error={errors.date}>
          {(id) => <Input id={id} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} aria-invalid={!!errors.date} />}
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Starts" error={errors.start}>
            {(id) => <Input id={id} type="time" step={300} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} aria-invalid={!!errors.start} />}
          </Field>
          <Field label="Length">
            {(id) => (
              <Select id={id} value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}>
                {DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d < 60 ? `${d} min` : d % 60 ? `${Math.floor(d / 60)} h ${d % 60} min` : `${d / 60} h`}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        {!existing && (
          <fieldset className="flex flex-col gap-2 sm:col-span-2">
            <legend className="mb-1.5 text-[13px] font-medium text-ink-2">
              Invite teammates <span className="font-normal text-ink-3">({invited.length} selected)</span>
            </legend>
            {teammates.length > 6 && <Input aria-label="Filter teammates" placeholder="Filter by name" value={query} onChange={(e) => setQuery(e.target.value)} className="h-9" />}
            <div className="grid grid-cols-1 max-h-40 gap-x-4 gap-y-1.5 overflow-y-auto rounded-[var(--radius-control)] border border-line-soft p-2.5 sm:grid-cols-2">
              {shown.map((m) => (
                <Checkbox
                  key={m.id}
                  checked={invited.includes(m.id)}
                  onChange={(on) => setInvited(on ? [...invited, m.id] : invited.filter((x) => x !== m.id))}
                  label={<span className="truncate">{m.name}</span>}
                />
              ))}
              {!shown.length && <p className="text-[13px] text-ink-3">No teammates match.</p>}
            </div>
          </fieldset>
        )}
        {!existing && (
          <Field label="Other people" optional error={errors.emails} hint="Email addresses, separated by commas." className="sm:col-span-2">
            {(id) => <Input id={id} value={form.emails} onChange={(e) => setForm({ ...form, emails: e.target.value })} aria-invalid={!!errors.emails} placeholder="sam@example.com" />}
          </Field>
        )}
        <Field label="Notes" optional className="sm:col-span-2">
          {(id) => <Textarea id={id} rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />}
        </Field>
      </form>
    </Dialog>
  )
}
