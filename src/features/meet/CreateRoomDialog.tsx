import { useEffect, useState, type FormEvent } from 'react'
import { Button, Dialog, Field, Input, Select, Switch, Textarea, toast } from '@/components/ui'
import { useAuth } from '@/store/auth'
import { CLASS_SIZE_LIMIT, useMeet, type Room, type RoomKind } from '@/store/meet'
import { cn } from '@/lib/utils'
import { CLASS_SIZES, KIND_META, LANGUAGES, isCodeLanguage, type CodeLanguage } from './meetUtils'

const KIND_LIMIT: Record<Exclude<RoomKind, 'classroom'>, { min: number; max: number; fallback: number }> = {
  meeting: { min: 2, max: 100, fallback: 25 },
  interview: { min: 2, max: 10, fallback: 4 },
}

type ClassSize = NonNullable<Room['classSize']>

interface Errors {
  name?: string
  password?: string
  max?: string
}

/** Create a room, or edit one when `room` is given. */
export function CreateRoomDialog({
  open,
  onClose,
  room,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  room?: Room | null
  onCreated?: (room: Room) => void
}) {
  const user = useAuth((s) => s.user)
  const createRoom = useMeet((s) => s.createRoom)
  const updateRoom = useMeet((s) => s.updateRoom)

  const [name, setName] = useState('')
  const [kind, setKind] = useState<RoomKind>('meeting')
  const [description, setDescription] = useState('')
  const [usePassword, setUsePassword] = useState(false)
  const [password, setPassword] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const [max, setMax] = useState('25')
  const [classSize, setClassSize] = useState<ClassSize>('small')
  const [language, setLanguage] = useState<CodeLanguage>('javascript')
  const [errors, setErrors] = useState<Errors>({})

  useEffect(() => {
    if (!open) return
    setName(room?.name ?? '')
    setKind(room?.kind ?? 'meeting')
    setDescription(room?.description ?? '')
    setUsePassword(!!room?.password)
    setPassword(room?.password ?? '')
    setIsPrivate(room?.isPrivate ?? false)
    setMax(String(room?.maxParticipants ?? 25))
    setClassSize(room?.classSize ?? 'small')
    const lang = room?.language
    setLanguage(isCodeLanguage(lang) ? lang : 'javascript')
    setErrors({})
  }, [open, room])

  const changeKind = (next: RoomKind) => {
    setKind(next)
    if (next !== 'classroom') {
      const limit = KIND_LIMIT[next]
      const n = Number(max)
      if (!Number.isFinite(n) || n > limit.max || n < limit.min) setMax(String(limit.fallback))
    }
    setErrors((e) => ({ ...e, max: undefined }))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Errors = {}
    const trimmed = name.trim()
    if (!trimmed) next.name = 'Give the room a name so people know what they’re joining.'
    else if (trimmed.length > 60) next.name = 'Keep the name under 60 characters.'
    if (usePassword && password.trim().length < 4) next.password = 'Use at least 4 characters, or turn the password off.'
    let maxParticipants: number = CLASS_SIZE_LIMIT[classSize]
    if (kind !== 'classroom') {
      const limit = KIND_LIMIT[kind]
      const n = Number(max)
      if (!Number.isInteger(n) || n < limit.min || n > limit.max) next.max = `Enter a whole number from ${limit.min} to ${limit.max}.`
      maxParticipants = n
    }
    setErrors(next)
    if (Object.keys(next).length) return

    const input: Omit<Room, 'id' | 'createdAt'> = {
      name: trimmed,
      kind,
      description: description.trim() || undefined,
      password: usePassword ? password.trim() : undefined,
      isPrivate,
      maxParticipants,
      classSize: kind === 'classroom' ? classSize : undefined,
      language: kind === 'interview' ? language : undefined,
      ownerName: room?.ownerName ?? user?.name ?? 'You',
    }
    if (room) {
      updateRoom(room.id, input)
      toast('Room updated', { description: `Changes to ${trimmed} apply the next time someone joins.`, tone: 'success' })
      onClose()
    } else {
      const created = createRoom(input)
      toast('Room created', { description: `${created.name} is ready. Share the link or schedule a session.`, tone: 'success' })
      onClose()
      onCreated?.(created)
    }
  }

  const limit = kind === 'classroom' ? null : KIND_LIMIT[kind]

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={room ? `Edit ${room.name}` : 'Create a room'}
      description={room ? 'Update who can join and how the room is set up.' : 'Rooms are permanent links. Join any time or schedule sessions in them.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="room-form">
            {room ? 'Save changes' : 'Create room'}
          </Button>
        </>
      }
    >
      <form id="room-form" onSubmit={submit} noValidate className="flex flex-col gap-5">
        <Field label="Room name" error={errors.name}>
          {(id) => (
            <Input
              id={id}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Weekly design review"
              aria-invalid={!!errors.name}
              maxLength={80}
              data-autofocus
            />
          )}
        </Field>

        <fieldset>
          <legend className="mb-1.5 text-[13px] font-medium text-ink-2">Kind of room</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(Object.keys(KIND_META) as RoomKind[]).map((k) => {
              const meta = KIND_META[k]
              const active = kind === k
              return (
                <label
                  key={k}
                  className={cn(
                    'relative flex cursor-pointer flex-col gap-1 rounded-[var(--radius-control)] border p-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-night',
                    active ? 'border-night bg-night-soft/50' : 'border-line hover:border-ink-3/50',
                  )}
                >
                  <input type="radio" name="room-kind" value={k} checked={active} onChange={() => changeKind(k)} className="sr-only" />
                  <span className="flex items-center gap-2 text-sm font-medium text-ink">
                    <meta.icon className={cn('size-4', active ? 'text-night' : 'text-ink-3')} aria-hidden />
                    {meta.label}
                  </span>
                  <span className="text-[12.5px] leading-snug text-ink-3">{meta.blurb}</span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <Field label="Description" optional hint="Shown in the lobby before people join.">
          {(id) => <Textarea id={id} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What this room is for" />}
        </Field>

        {kind === 'classroom' ? (
          <fieldset>
            <legend className="mb-1.5 text-[13px] font-medium text-ink-2">Class size</legend>
            <div className="grid grid-cols-3 gap-2">
              {CLASS_SIZES.map((s) => {
                const active = classSize === s.value
                return (
                  <label
                    key={s.value}
                    className={cn(
                      'flex cursor-pointer flex-col rounded-[var(--radius-control)] border px-3 py-2 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-night',
                      active ? 'border-night bg-night-soft/50' : 'border-line hover:border-ink-3/50',
                    )}
                  >
                    <input type="radio" name="class-size" value={s.value} checked={active} onChange={() => setClassSize(s.value)} className="sr-only" />
                    <span className="text-sm font-medium text-ink">{s.label}</span>
                    <span className="tnum text-[12.5px] text-ink-3">{s.detail}</span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Max participants" error={errors.max} hint={limit ? `${limit.min} to ${limit.max} people` : undefined}>
              {(id) => (
                <Input
                  id={id}
                  type="number"
                  inputMode="numeric"
                  min={limit?.min}
                  max={limit?.max}
                  value={max}
                  onChange={(e) => setMax(e.target.value)}
                  aria-invalid={!!errors.max}
                  className="tnum"
                />
              )}
            </Field>
            {kind === 'interview' && (
              <Field label="Default editor language" hint="Candidates can switch it in the room.">
                {(id) => (
                  <Select id={id} value={language} onChange={(e) => setLanguage(e.target.value as CodeLanguage)}>
                    {LANGUAGES.map((l) => (
                      <option key={l.value} value={l.value}>
                        {l.label}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            )}
          </div>
        )}

        <div className="flex flex-col divide-y divide-line-soft rounded-[var(--radius-control)] border border-line">
          <div className="p-3.5">
            <Switch
              checked={usePassword}
              onChange={setUsePassword}
              label="Require a password"
              description="People enter it before they reach the lobby. You skip it as the owner."
            />
            {usePassword && (
              <Field label="Password" error={errors.password} className="mt-3">
                {(id) => (
                  <Input
                    id={id}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    aria-invalid={!!errors.password}
                    placeholder="At least 4 characters"
                  />
                )}
              </Field>
            )}
          </div>
          <div className="p-3.5">
            <Switch checked={isPrivate} onChange={setIsPrivate} label="Invite-only" description="Only you and people invited to a session in this room can join." />
          </div>
        </div>
      </form>
    </Dialog>
  )
}
