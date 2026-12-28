import { useState, type FormEvent } from 'react'
import { Laptop, Moon, Sun } from 'lucide-react'
import { Avatar, Button, Field, Input, Panel, PanelHeader, Segmented, Select, Switch, TimeZoneSelect, toast } from '@/components/ui'
import { useTheme, type ThemeMode } from '@/store/theme'
import { useAuth, type Persona } from '@/store/auth'
import { PREF_KEYS, useWorkspace } from '@/store/workspace'

export function ProfileTab() {
  const user = useAuth((s) => s.user)!
  const update = useAuth((s) => s.update)
  const [form, setForm] = useState({ name: user.name, username: user.username, phone: user.phone ?? '', timezone: user.timezone, persona: user.persona })
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { prefs, setPref } = useWorkspace()
  const themeMode = useTheme((s) => s.mode)
  const setThemeMode = useTheme((s) => s.setMode)

  const dirty =
    form.name !== user.name || form.username !== user.username || form.phone !== (user.phone ?? '') || form.timezone !== user.timezone || form.persona !== user.persona

  const save = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (form.name.trim().length < 2) next.name = 'Enter your full name.'
    if (!/^[a-z0-9_.]{2,32}$/.test(form.username)) next.username = 'Use 2–32 lowercase letters, numbers, dots or underscores.'
    if (form.phone && !/^\+?[0-9 ()-]{7,20}$/.test(form.phone)) next.phone = 'Enter a phone number with country code, like +49 30 1234567.'
    setErrors(next)
    if (Object.keys(next).length) return
    update({ name: form.name.trim(), username: form.username, phone: form.phone || undefined, timezone: form.timezone, persona: form.persona as Persona })
    toast('Profile saved', { tone: 'success' })
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <Panel>
        <PanelHeader title="Profile" description="How you appear in rooms, invites and the audit log." />
        <form onSubmit={save} className="flex flex-col gap-5 p-5" noValidate>
          <div className="flex items-center gap-4">
            <Avatar name={form.name || user.name} size={56} />
            <div>
              <p className="font-medium text-ink">{user.name}</p>
              <p className="text-[13px] text-ink-3">
                {user.role} of {user.org}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full name" error={errors.name}>
              {(id) => <Input id={id} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={!!errors.name} />}
            </Field>
            <Field label="Username" error={errors.username} hint="People find you by this name when they invite you.">
              {(id) => <Input id={id} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })} aria-invalid={!!errors.username} />}
            </Field>
            <Field label="Phone number" optional error={errors.phone}>
              {(id) => <Input id={id} type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} aria-invalid={!!errors.phone} />}
            </Field>
            <Field
              label="Time zone"
              hint={
                form.timezone !== user.timezone
                  ? 'Every time in Daylinka switches to this zone. The page reloads when you save.'
                  : 'Every time in Daylinka uses this zone: schedules, bot runs, reports and your day dial.'
              }
            >
              {(id) => <TimeZoneSelect id={id} value={form.timezone} onChange={(timezone) => setForm({ ...form, timezone })} />}
            </Field>
            <Field label="Default workspace mode">
              {(id) => (
                <Select id={id} value={form.persona} onChange={(e) => setForm({ ...form, persona: e.target.value as Persona })}>
                  <option value="student">Student</option>
                  <option value="business">Business</option>
                  <option value="personal">Personal</option>
                </Select>
              )}
            </Field>
          </div>
          <div className="flex justify-end gap-2 border-t border-line-soft pt-4">
            <Button
              variant="secondary"
              disabled={!dirty}
              onClick={() => setForm({ name: user.name, username: user.username, phone: user.phone ?? '', timezone: user.timezone, persona: user.persona })}
            >
              Discard changes
            </Button>
            <Button type="submit" disabled={!dirty}>
              Save profile
            </Button>
          </div>
        </form>
      </Panel>

      <div className="flex flex-col gap-6">
        <Panel>
          <PanelHeader title="Sign-in email" description={`Currently ${user.email}`} />
          <form
            className="flex flex-col gap-3 p-5"
            onSubmit={(e) => {
              e.preventDefault()
              if (!/^\S+@\S+\.\S+$/.test(email)) return setErrors({ ...errors, email: 'Enter a valid email address.' })
              if (email.toLowerCase() === user.email.toLowerCase()) return setErrors({ ...errors, email: 'That is already your sign-in email.' })
              setErrors({ ...errors, email: '' })
              toast('Verification link sent', { description: `Open the link sent to ${email} within 24 hours to finish the change.` })
              setEmail('')
            }}
            noValidate
          >
            <Field label="New email" error={errors.email || undefined}>
              {(id) => <Input id={id} type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />}
            </Field>
            <Button type="submit" variant="secondary" className="self-start">
              Send verification link
            </Button>
          </form>
        </Panel>

        <Panel>
          <PanelHeader title="Appearance" description="Dark mode is easier on the eyes at night. Match system follows your device." />
          <div className="p-5">
            <Segmented<ThemeMode>
              label="Theme"
              value={themeMode}
              onChange={setThemeMode}
              items={[
                { value: 'light', label: <><Sun className="size-3.5" aria-hidden />Light</> },
                { value: 'dark', label: <><Moon className="size-3.5" aria-hidden />Dark</> },
                { value: 'system', label: <><Laptop className="size-3.5" aria-hidden />Match system</> },
              ]}
            />
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Notifications" description="Choose where each kind of update reaches you." />
          <div className="px-5 py-2">
            <div className="grid grid-cols-[minmax(0,1fr)_3.5rem_3.5rem] gap-3 border-b border-line-soft py-2 text-[12.5px] text-ink-3">
              <span>Update</span>
              <span className="text-center">Email</span>
              <span className="text-center">Push</span>
            </div>
            {PREF_KEYS.map((p) => (
              <div key={p.key} className="grid grid-cols-[minmax(0,1fr)_3.5rem_3.5rem] items-center gap-3 border-b border-line-soft py-3 last:border-0">
                <div>
                  <p className="text-[14px] text-ink">{p.label}</p>
                  <p className="text-[12.5px] text-ink-3">{p.description}</p>
                </div>
                <div className="flex justify-center" aria-label={`${p.label} by email`}>
                  <Switch checked={prefs[p.key]?.email ?? false} onChange={(v) => setPref(p.key, 'email', v)} />
                </div>
                <div className="flex justify-center" aria-label={`${p.label} as push`}>
                  <Switch checked={prefs[p.key]?.push ?? false} onChange={(v) => setPref(p.key, 'push', v)} />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  )
}
