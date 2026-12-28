import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Briefcase, Cloud, Eye, EyeOff, GraduationCap, HardDrive, Home, ShieldCheck, UserPlus } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { DayDial, DIAL_RINGS } from '@/components/DayDial'
import { Button, Checkbox, Field, Input, TimeZoneSelect, toast } from '@/components/ui'
import { DEFAULT_TIME_ZONE } from '@/lib/timezone'
import { useAuth, type Persona } from '@/store/auth'
import { ApiError, api, useServer } from '@/lib/api'
import { cn } from '@/lib/utils'
import { DEMO_DIAL } from '@/features/landing/demoDial'

function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-6 py-6 sm:px-10">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
        <p className="text-[12.5px] text-ink-3">
          Protected by single sign-on, two-step verification and encrypted sessions.
        </p>
      </div>
      <div className="on-dark relative hidden overflow-hidden bg-night-deep lg:flex lg:flex-col lg:items-center lg:justify-center lg:px-12">
        <DayDial items={DEMO_DIAL} rings={DIAL_RINGS} dark className="w-full max-w-[460px]" />
        <p className="mt-8 max-w-sm text-center text-[15px] text-white/70">
          Meetings, always-on machines and your own plans share one clock, so nothing runs late or runs unnoticed.
        </p>
      </div>
    </div>
  )
}

function useAfterAuth() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  return () => navigate(from && from !== '/login' ? from : '/app', { replace: true })
}

function PasswordInput({ id, value, onChange, autoComplete, invalid }: { id: string; value: string; onChange: (v: string) => void; autoComplete: string; invalid?: boolean }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <Input id={id} type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} aria-invalid={invalid} className="pr-10" />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-1 top-1 grid size-8 place-items-center rounded-md text-ink-3 hover:text-ink"
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  )
}

/** Says where the account will live: on the Daylinka server, or only in this browser. */
function StorageNote({ action }: { action: 'sign-in' | 'register' }) {
  const online = useServer((s) => s.online)
  const icon = online ? <Cloud className="mt-0.5 size-4 shrink-0" aria-hidden /> : <HardDrive className="mt-0.5 size-4 shrink-0" aria-hidden />
  let message: string
  if (online === null) message = 'Checking for the Daylinka server…'
  else if (online) message = action === 'register' ? 'Your account is stored on the Daylinka server, so you can sign in and sync from any device.' : 'You’re signing in to the Daylinka server. Your workspace syncs across your devices.'
  else message = 'The Daylinka server isn’t running, so this account and its data stay in this browser only.'
  return (
    <p role="status" className="mt-4 flex items-start gap-2 text-[12.5px] text-ink-3">
      {icon}
      <span>{message}</span>
    </p>
  )
}

function FormError({ message }: { message: string }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-[var(--radius-control)] border border-critical/30 bg-critical-soft px-3 py-2.5 text-[13px] text-critical-text">
      {message}
    </p>
  )
}

function errorMessage(err: unknown) {
  return err instanceof ApiError ? err.message : 'Something went wrong. Try again in a moment.'
}

export function LoginPage() {
  const signIn = useAuth((s) => s.signIn)
  const signInDemo = useAuth((s) => s.signInDemo)
  const done = useAfterAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [stay, setStay] = useState(true)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!email.trim()) next.email = 'Enter your email or username.'
    if (!password) next.password = 'Enter your password.'
    setErrors(next)
    setFormError('')
    if (Object.keys(next).length) return
    setLoading(true)
    try {
      await signIn(email.trim(), password)
      toast('Signed in', { tone: 'success', description: 'Welcome back to your workspace.' })
      done()
    } catch (err) {
      if (err instanceof ApiError && err.code === 'invalid_credentials') setErrors({ password: 'That email and password don’t match an account on the Daylinka server. Check both and try again.' })
      else if (err instanceof ApiError && err.code === 'missing_credentials') setErrors({ email: 'Enter your email or username.' })
      else setFormError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <h1 className="heading text-[28px] text-ink">Sign in to Daylinka</h1>
      <p className="mt-1.5 text-[14.5px] text-ink-3">Pick up your meetings, machines and plans where you left them.</p>
      <form onSubmit={submit} className="mt-8 flex flex-col gap-4" noValidate>
        <FormError message={formError} />
        <Field label="Email or username" error={errors.email}>
          {(id) => <Input id={id} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" aria-invalid={!!errors.email} />}
        </Field>
        <Field label="Password" error={errors.password}>
          {(id) => <PasswordInput id={id} value={password} onChange={setPassword} autoComplete="current-password" invalid={!!errors.password} />}
        </Field>
        <div className="flex items-center justify-between">
          <Checkbox checked={stay} onChange={setStay} label="Stay signed in" />
          <button
            type="button"
            className="text-[13px] font-medium text-night hover:underline"
            onClick={() =>
              email.trim()
                ? toast('Reset link sent', { description: `Check ${email} for a link to set a new password.` })
                : setErrors({ email: 'Enter your email first, then request a reset link.' })
            }
          >
            Forgot password?
          </button>
        </div>
        <Button type="submit" size="lg" loading={loading} className="mt-2">
          Sign in
        </Button>
      </form>
      <StorageNote action="sign-in" />
      <div className="my-6 flex items-center gap-3 text-[12.5px] text-ink-3">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="flex flex-col gap-2">
        <Button
          variant="secondary"
          size="lg"
          icon={<ShieldCheck className="size-4" />}
          onClick={() => toast('Single sign-on needs your company domain', { description: 'Ask your admin for your organization’s SSO link.' })}
        >
          Continue with SSO
        </Button>
        <Button
          variant="ghost"
          size="lg"
          onClick={() => {
            signInDemo()
            done()
          }}
        >
          Explore the demo workspace
        </Button>
      </div>
      <p className="mt-8 text-center text-sm text-ink-3">
        New to Daylinka?{' '}
        <Link to="/register" className="font-medium text-night hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}

const personas: { value: Persona; label: string; text: string; icon: ReactNode }[] = [
  { value: 'student', label: 'Student', text: 'Classes, assignments and exams', icon: <GraduationCap className="size-5" /> },
  { value: 'business', label: 'Business', text: 'Team, clients, projects and invoices', icon: <Briefcase className="size-5" /> },
  { value: 'personal', label: 'Personal', text: 'Bills, documents, habits and goals', icon: <Home className="size-5" /> },
]

interface InviteInfo {
  email: string
  role: 'Admin' | 'Member' | 'Guest'
  workspace: { name: string }
  invitedBy: string | null
  expiresAt: string
}

/** Looks up `/register?invite=<token>` on the server. */
function useInvite(token: string | null) {
  const online = useServer((s) => s.online)
  const [invite, setInvite] = useState<InviteInfo | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    if (!token || online !== true) return
    let cancelled = false
    api<{ invite: InviteInfo }>(`/workspace/invites/${encodeURIComponent(token)}`, { anonymous: true })
      .then((res) => {
        if (!cancelled) setInvite(res.invite)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(errorMessage(err))
      })
    return () => {
      cancelled = true
    }
  }, [token, online])
  if (token && online === false) return { invite: null, error: 'Invites need the Daylinka server, and it isn’t running. Start it with npm run dev:all, then open the invite link again.' }
  return { invite, error }
}

export function RegisterPage() {
  const signUp = useAuth((s) => s.signUp)
  const done = useAfterAuth()
  const [params] = useSearchParams()
  const inviteToken = params.get('invite')
  const { invite, error: inviteError } = useInvite(inviteToken)
  const [form, setForm] = useState({ name: '', email: '', password: '', org: '' })
  const [persona, setPersona] = useState<Persona>('business')
  const [timezone, setTimezone] = useState(DEFAULT_TIME_ZONE)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }))

  // Invites are tied to one address, so fill it in
  useEffect(() => {
    if (invite) setForm((f) => ({ ...f, email: invite.email }))
  }, [invite])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (form.name.trim().length < 2) next.name = 'Enter your full name.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address, like name@company.com.'
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}/.test(form.password)) next.password = 'Use 8 or more characters with an uppercase letter, a lowercase letter and a number.'
    setErrors(next)
    setFormError('')
    if (Object.keys(next).length) return
    setLoading(true)
    try {
      await signUp({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        persona,
        org: invite ? undefined : form.org.trim() || undefined,
        inviteToken: invite && inviteToken ? inviteToken : undefined,
        timezone,
      })
      toast(invite ? `You joined ${invite.workspace.name}` : 'Account created', { tone: 'success', description: 'Your workspace is ready.' })
      done()
    } catch (err) {
      const code = err instanceof ApiError ? err.code : ''
      const message = errorMessage(err)
      if (code === 'email_taken' || code === 'invalid_email' || code === 'invite_email_mismatch') setErrors({ email: message })
      else if (code === 'weak_password') setErrors({ password: message })
      else if (code === 'invalid_name') setErrors({ name: message })
      else setFormError(message)
    } finally {
      setLoading(false)
    }
  }

  const roleText = invite?.role === 'Admin' ? 'an admin' : invite?.role === 'Guest' ? 'a guest' : 'a member'

  return (
    <AuthLayout>
      {invite ? (
        <>
          <h1 className="heading text-[28px] text-ink">Join {invite.workspace.name}</h1>
          <p className="mt-1.5 text-[14.5px] text-ink-3">
            {invite.invitedBy ? `${invite.invitedBy} invited you` : 'You’re invited'} to join as {roleText}. Create your account to get started.
          </p>
        </>
      ) : (
        <>
          <h1 className="heading text-[28px] text-ink">Create your workspace</h1>
          <p className="mt-1.5 text-[14.5px] text-ink-3">Free for students. Business and personal plans start with a 14-day trial.</p>
        </>
      )}
      <form onSubmit={submit} className="mt-8 flex flex-col gap-4" noValidate>
        {inviteToken && inviteError && (
          <p role="alert" className="flex items-start gap-2 rounded-[var(--radius-control)] border border-warn/40 bg-warn-soft px-3 py-2.5 text-[13px] text-warn-text">
            <UserPlus className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{inviteError} You can still create a workspace of your own below.</span>
          </p>
        )}
        <FormError message={formError} />
        <fieldset>
          <legend className="mb-2 text-[13px] font-medium text-ink-2">I’m using Daylinka for</legend>
          <div className="grid grid-cols-3 gap-2">
            {personas.map((p) => (
              <label
                key={p.value}
                className={cn(
                  'flex cursor-pointer flex-col gap-1.5 rounded-[var(--radius-control)] border p-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-night',
                  persona === p.value ? 'border-night bg-night-soft text-night' : 'border-line bg-surface text-ink-2 hover:border-ink-3/40',
                )}
              >
                <input type="radio" name="persona" value={p.value} checked={persona === p.value} onChange={() => setPersona(p.value)} className="sr-only" />
                {p.icon}
                <span className="text-[13.5px] font-semibold">{p.label}</span>
                <span className="text-[11.5px] leading-snug text-ink-3">{p.text}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Full name" error={errors.name}>
          {(id) => <Input id={id} value={form.name} onChange={(e) => set('name')(e.target.value)} autoComplete="name" aria-invalid={!!errors.name} />}
        </Field>
        <Field label="Email" error={errors.email} hint={invite ? 'This invite works only with this email address.' : undefined}>
          {(id) => (
            <Input
              id={id}
              type="email"
              value={form.email}
              onChange={(e) => set('email')(e.target.value)}
              readOnly={!!invite}
              autoComplete="email"
              aria-invalid={!!errors.email}
            />
          )}
        </Field>
        {persona === 'business' && !invite && (
          <Field label="Company or team name" optional>
            {(id) => <Input id={id} value={form.org} onChange={(e) => set('org')(e.target.value)} autoComplete="organization" />}
          </Field>
        )}
        <Field label="Password" error={errors.password} hint="8+ characters with uppercase, lowercase and a number.">
          {(id) => <PasswordInput id={id} value={form.password} onChange={set('password')} autoComplete="new-password" invalid={!!errors.password} />}
        </Field>
        <Field label="Time zone" hint="All times in Daylinka show in this zone. You can change it later in Settings.">
          {(id) => <TimeZoneSelect id={id} value={timezone} onChange={setTimezone} />}
        </Field>
        <Button type="submit" size="lg" loading={loading} className="mt-2">
          {invite ? `Join ${invite.workspace.name}` : 'Create account'}
        </Button>
        <p className="text-[12.5px] text-ink-3">
          By creating an account you agree to the{' '}
          <Link to="/legal/terms" className="font-medium text-night hover:underline">
            terms of service
          </Link>{' '}
          and{' '}
          <Link to="/legal/privacy" className="font-medium text-night hover:underline">
            privacy policy
          </Link>
          .
        </p>
      </form>
      <StorageNote action="register" />
      <p className="mt-8 text-center text-sm text-ink-3">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-night hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
