import { useState, type FormEvent, type ReactNode } from 'react'
import { DoorClosed, KeyRound, Loader2, UserCheck } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { Button, ButtonLink, Field, Input, ThemeToggle } from '@/components/ui'
import { KIND_META } from '../meetUtils'
import { hashPassword, type RoomInfo } from './protocol'

/** Themed full-screen shell for everything before the room itself. */
export function Screen({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="flex h-16 shrink-0 items-center justify-between px-5 sm:px-8">
        <Logo to="/app/meet" />
        <ThemeToggle />
      </header>
      <main className={`mx-auto flex w-full flex-1 items-start justify-center px-4 pb-16 pt-4 sm:items-center sm:pt-0 ${wide ? 'max-w-6xl' : 'max-w-md'}`}>{children}</main>
    </div>
  )
}

function Message({ icon, title, children, action }: { icon: ReactNode; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex w-full flex-col items-center py-10 text-center">
      <div className="mb-4 grid size-12 place-items-center rounded-full bg-night-soft text-night">{icon}</div>
      <h1 className="heading text-[24px] text-ink">{title}</h1>
      <div className="mt-2 max-w-sm text-[14.5px] text-ink-3">{children}</div>
      <div className="mt-6 flex flex-wrap justify-center gap-2">{action ?? <ButtonLink to="/app/meet">Back to Meet</ButtonLink>}</div>
    </div>
  )
}

export function SearchingRoom() {
  return (
    <Screen>
      <Message icon={<Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden />} title="Looking for this room" action={<ButtonLink to="/app/meet" variant="secondary">Back to Meet</ButtonLink>}>
        <p role="status">Checking your workspace and anyone already in the room.</p>
      </Message>
    </Screen>
  )
}

export function RoomNotFound() {
  return (
    <Screen>
      <Message icon={<DoorClosed className="size-5" aria-hidden />} title="This room isn’t available">
        <p>The link may be mistyped, or the room was deleted. If someone shared it from another workspace, ask them to open the room first, then try the link again.</p>
      </Message>
    </Screen>
  )
}

export function InviteOnly({ info, email }: { info: RoomInfo; email: string }) {
  return (
    <Screen>
      <Message icon={<UserCheck className="size-5" aria-hidden />} title={`${info.room.name} is invite-only`}>
        <p>
          Only people invited to a session in this room can join. Ask {info.room.ownerName} to invite <span className="font-medium text-ink-2">{email}</span>.
        </p>
      </Message>
    </Screen>
  )
}

export function PasswordGate({ info, onUnlock }: { info: RoomInfo; onUnlock: () => void }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const meta = KIND_META[info.room.kind]

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!value) return setError('Enter the room password.')
    if (hashPassword(info.room.id, value) !== info.passwordHash) return setError('That password doesn’t match. Check the invite and try again.')
    onUnlock()
  }

  return (
    <Screen>
      <form onSubmit={submit} className="w-full rounded-[var(--radius-panel)] border border-line bg-surface p-6 sm:p-8" noValidate>
        <div className="mb-5 flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-night-soft text-night">
            <KeyRound className="size-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h1 className="heading truncate text-[19px] text-ink">{info.room.name}</h1>
            <p className="flex items-center gap-1.5 text-[13px] text-ink-3">
              <meta.icon className="size-3.5" aria-hidden />
              {meta.label} room, hosted by {info.room.ownerName}
            </p>
          </div>
        </div>
        <Field label="Room password" error={error || undefined} hint="It’s in the invite you received.">
          {(id) => (
            <Input
              id={id}
              type="password"
              value={value}
              onChange={(e) => {
                setValue(e.target.value)
                if (error) setError('')
              }}
              aria-invalid={!!error}
              autoComplete="off"
              autoFocus
            />
          )}
        </Field>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <ButtonLink to="/app/meet" variant="ghost">
            Back to Meet
          </ButtonLink>
          <Button type="submit">Continue to the lobby</Button>
        </div>
      </form>
    </Screen>
  )
}
