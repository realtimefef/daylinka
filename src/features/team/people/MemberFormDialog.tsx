import { useId, useMemo, useState } from 'react'
import { Button, Dialog, Field, Input, Select, toast, TimeZoneSelect } from '@/components/ui'
import { useTeam, type AccessRole, type TeamMember } from '@/store/team'
import { departmentsOf } from '../lib/members'
import { LabelInput } from '../tasks/LabelInput'
import { descendantsOf } from './OrgTree'

const ACCESS: AccessRole[] = ['Owner', 'Admin', 'Member', 'Guest']
const ACCESS_HELP: Record<AccessRole, string> = {
  Owner: 'Full control, including billing and removing people.',
  Admin: 'Manages people, tasks and settings.',
  Member: 'Works on tasks, messages and rooms.',
  Guest: 'Sees only what they are invited to.',
}

interface FormState {
  name: string
  email: string
  title: string
  department: string
  access: AccessRole
  managerId: string
  capacity: string
  timezone: string
  skills: string[]
}

function initial(member?: TeamMember): FormState {
  return {
    name: member?.name ?? '',
    email: member?.email ?? '',
    title: member?.title ?? '',
    department: member?.department ?? '',
    access: member?.access ?? 'Member',
    managerId: member?.managerId ?? '',
    capacity: String(member?.capacityHours ?? 40),
    timezone: member?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
    skills: member?.skills ?? [],
  }
}

type Errors = Partial<Record<'name' | 'email' | 'capacity', string>>

/** Add a person, or edit one when `member` is given. Mount with a key so it starts fresh. */
export function MemberFormDialog({ open, onClose, member }: { open: boolean; onClose: () => void; member?: TeamMember }) {
  const members = useTeam((s) => s.members)
  const addMember = useTeam((s) => s.addMember)
  const updateMember = useTeam((s) => s.updateMember)
  const [form, setForm] = useState<FormState>(() => initial(member))
  const [errors, setErrors] = useState<Errors>({})
  const deptList = useId()
  const set = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }))

  const managerOptions = useMemo(() => {
    if (!member) return members
    const below = descendantsOf(member.id, members)
    return members.filter((m) => m.id !== member.id && !below.has(m.id))
  }, [members, member])
  const allSkills = useMemo(() => Array.from(new Set(members.flatMap((m) => m.skills))).sort(), [members])

  const validate = (): Errors => {
    const e: Errors = {}
    if (!form.name.trim()) e.name = 'Enter their full name.'
    const email = form.email.trim().toLowerCase()
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Enter an email address like name@company.com.'
    else if (members.some((m) => m.id !== member?.id && m.email.toLowerCase() === email)) e.email = 'Someone in the directory already uses this email.'
    const cap = Number(form.capacity)
    if (!Number.isFinite(cap) || cap < 1 || cap > 80) e.capacity = 'Enter weekly hours between 1 and 80.'
    return e
  }

  const submit = () => {
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return
    const data = {
      name: form.name.trim(),
      email: form.email.trim(),
      title: form.title.trim() || 'Member',
      department: form.department.trim() || 'General',
      access: form.access,
      managerId: form.managerId || undefined,
      capacityHours: Number(form.capacity),
      timezone: form.timezone,
      skills: form.skills,
    }
    if (member) {
      updateMember(member.id, data)
      toast('Changes saved', { tone: 'success', description: `${data.name}'s profile is up to date.` })
    } else {
      addMember({ ...data, presence: 'offline', color: members.length % 8 })
      toast('Person added', { tone: 'success', description: `${data.name} is now in the directory and can be assigned tasks.` })
    }
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={member ? `Edit ${member.name}` : 'Add person'}
      description={member ? undefined : 'Add someone to the team directory so you can assign them work and message them.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>{member ? 'Save changes' : 'Add person'}</Button>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <Field label="Full name" error={errors.name}>
          {(id) => <Input id={id} value={form.name} onChange={(e) => set({ name: e.target.value })} aria-invalid={!!errors.name} autoComplete="off" />}
        </Field>
        <Field label="Email" error={errors.email}>
          {(id) => <Input id={id} type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} aria-invalid={!!errors.email} autoComplete="off" />}
        </Field>
        <Field label="Job title">
          {(id) => <Input id={id} value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="Backend engineer" />}
        </Field>
        <Field label="Department">
          {(id) => (
            <>
              <Input id={id} list={deptList} value={form.department} onChange={(e) => set({ department: e.target.value })} placeholder="Engineering" />
              <datalist id={deptList}>
                {departmentsOf(members).map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </>
          )}
        </Field>
        <Field label="Access" hint={ACCESS_HELP[form.access]}>
          {(id) => (
            <Select id={id} value={form.access} onChange={(e) => set({ access: e.target.value as AccessRole })}>
              {ACCESS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Manager">
          {(id) => (
            <Select id={id} value={form.managerId} onChange={(e) => set({ managerId: e.target.value })}>
              <option value="">No manager</option>
              {managerOptions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Capacity in hours per week" error={errors.capacity}>
          {(id) => <Input id={id} type="number" min={1} max={80} value={form.capacity} onChange={(e) => set({ capacity: e.target.value })} aria-invalid={!!errors.capacity} className="tnum" />}
        </Field>
        <Field label="Time zone">
          {(id) => (
            <TimeZoneSelect id={id} value={form.timezone} onChange={(timezone) => set({ timezone })} />
          )}
        </Field>
        {member && (
          <Field label="Skills" optional hint="Press Enter after each skill." className="sm:col-span-2">
            {(id) => <LabelInput id={id} value={form.skills} onChange={(skills) => set({ skills })} suggestions={allSkills} lowercase={false} placeholder="Type a skill and press Enter" itemName="skill" />}
          </Field>
        )}
        <button type="submit" hidden aria-hidden tabIndex={-1} />
      </form>
    </Dialog>
  )
}
