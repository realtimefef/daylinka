import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MailPlus, UserMinus } from 'lucide-react'
import { Avatar, Badge, Button, ConfirmDialog, Dialog, Field, IconButton, Input, Panel, PanelHeader, Select, toast } from '@/components/ui'
import { SERIES } from '@/components/charts/Charts'
import { useWorkspace } from '@/store/workspace'
import { PRESENCE_LABEL, useMe, useTeam, type AccessRole, type TeamMember } from '@/store/team'

const REGIONS = ['US East (us-east)', 'US West (us-west)', 'Frankfurt (eu-central)', 'London (eu-west)', 'Tokyo (ap-northeast)', 'Singapore (ap-southeast)', 'Sydney (ap-australia)', 'São Paulo (sa-east)']

const ROLE_HELP: Record<AccessRole, string> = {
  Owner: 'Full control, including billing and deleting the workspace.',
  Admin: 'Manages members, security settings and all resources.',
  Member: 'Creates rooms, bots and cloud PCs within spend limits.',
  Guest: 'Joins rooms and machines they are invited to.',
}

function InviteDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const addMember = useTeam((s) => s.addMember)
  const log = useWorkspace((s) => s.log)
  const [emails, setEmails] = useState('')
  const [role, setRole] = useState<AccessRole>('Member')
  const [error, setError] = useState('')
  const submit = () => {
    const list = emails
      .split(/[\s,;]+/)
      .map((e) => e.trim())
      .filter(Boolean)
    const bad = list.filter((e) => !/^\S+@\S+\.\S+$/.test(e))
    if (!list.length) return setError('Enter at least one email address.')
    if (bad.length) return setError(`Check these addresses: ${bad.join(', ')}`)
    const existing = new Set(useTeam.getState().members.map((m) => m.email.toLowerCase()))
    const fresh = list.filter((e) => !existing.has(e.toLowerCase()))
    fresh.forEach((email, i) => {
      addMember({
        name: email.split('@')[0]!.replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        email,
        title: 'Invited',
        department: 'Unassigned',
        access: role,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        presence: 'offline',
        statusText: 'Invite pending',
        skills: [],
        capacityHours: 40,
        color: i % SERIES.length,
      })
      log('Invited member', email, 'Access')
    })
    if (!fresh.length) return setError('Everyone on that list is already in the workspace.')
    toast(fresh.length === 1 ? 'Invite sent' : `Invites sent to ${fresh.length} people`, { tone: 'success' })
    setEmails('')
    setError('')
    onClose()
  }
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Invite people"
      description="They get an email with a link to join this workspace."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Send invites</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label="Email addresses" hint="Separate several addresses with commas or spaces." error={error || undefined}>
          {(id) => <Input id={id} value={emails} onChange={(e) => setEmails(e.target.value)} placeholder="name@company.com" aria-invalid={!!error} />}
        </Field>
        <Field label="Role" hint={ROLE_HELP[role]}>
          {(id) => (
            <Select id={id} value={role} onChange={(e) => setRole(e.target.value as AccessRole)}>
              {(['Admin', 'Member', 'Guest'] as AccessRole[]).map((r) => (
                <option key={r}>{r}</option>
              ))}
            </Select>
          )}
        </Field>
      </div>
    </Dialog>
  )
}

export function TeamTab() {
  const members = useTeam((s) => s.members)
  const updateMember = useTeam((s) => s.updateMember)
  const removeMember = useTeam((s) => s.removeMember)
  const me = useMe()
  const { region, setRegion, log } = useWorkspace()
  const [inviting, setInviting] = useState(false)
  const [removing, setRemoving] = useState<TeamMember | null>(null)
  const pending = members.filter((m) => m.statusText === 'Invite pending').length

  return (
    <div className="flex flex-col gap-6">
      <Panel>
        <PanelHeader
          title="Members and access"
          description={`${members.length - pending} members, ${pending} invites pending. Profiles, workload and the org chart are on the People page.`}
          actions={
            <>
              <Link to="/app/team" className="text-[13px] font-medium text-night hover:underline">
                Open People
              </Link>
              <Button size="sm" icon={<MailPlus className="size-4" />} onClick={() => setInviting(true)}>
                Invite people
              </Button>
            </>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="text-[12.5px] text-ink-3">
              <tr className="border-b border-line-soft">
                <th className="px-5 py-2.5 font-medium">Person</th>
                <th className="px-3 py-2.5 font-medium">Role</th>
                <th className="px-3 py-2.5 font-medium">Team</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-5 py-2.5">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {members.map((m) => {
                const invited = m.statusText === 'Invite pending'
                return (
                  <tr key={m.id}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={m.name} size={32} color={invited ? 'var(--color-ink-3)' : SERIES[m.color % SERIES.length]} />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink">
                            {m.name}
                            {m.id === me.id && <span className="ml-1.5 text-[12px] font-normal text-ink-3">(you)</span>}
                          </p>
                          <p className="truncate text-[12.5px] text-ink-3">{m.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      {m.access === 'Owner' ? (
                        <Badge tone="night">Owner</Badge>
                      ) : (
                        <select
                          aria-label={`Role for ${m.name}`}
                          value={m.access}
                          onChange={(e) => {
                            const access = e.target.value as AccessRole
                            updateMember(m.id, { access })
                            log(`Changed role to ${access}`, m.name, 'Workspace')
                            toast('Role changed', { description: `${m.name} is now ${access === 'Admin' ? 'an' : 'a'} ${access}.` })
                          }}
                          className="h-8 rounded-md border border-line bg-surface px-2 text-[13px] text-ink"
                        >
                          {(['Admin', 'Member', 'Guest'] as AccessRole[]).map((r) => (
                            <option key={r}>{r}</option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="px-3 py-3 text-ink-2">{m.department}</td>
                    <td className="px-3 py-3 text-ink-3">{invited ? 'Invite pending' : PRESENCE_LABEL[m.presence]}</td>
                    <td className="px-5 py-3 text-right">
                      {m.access !== 'Owner' && m.id !== me.id && (
                        <IconButton label={`Remove ${m.name}`} size="icon-sm" onClick={() => setRemoving(m)}>
                          <UserMinus className="size-4" />
                        </IconButton>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="Data region" description="Where recordings, files, bot logs and cloud PCs for this workspace are stored." />
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
          <Field label="Region" className="sm:w-80">
            {(id) => (
              <Select id={id} value={region} onChange={(e) => (setRegion(e.target.value), toast('Data region changed', { description: `New data is stored in ${e.target.value}.` }))}>
                {REGIONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </Select>
            )}
          </Field>
          <p className="text-[13px] text-ink-3 sm:pb-2.5">Existing data moves in the background. Machines keep running during the move.</p>
        </div>
      </Panel>

      <InviteDialog open={inviting} onClose={() => setInviting(false)} />
      <ConfirmDialog
        open={!!removing}
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (!removing) return
          removeMember(removing.id)
          log('Removed member', removing.name, 'Access')
          toast('Member removed', { description: `${removing.name} no longer has access. Their open tasks are now unassigned.` })
        }}
        title={`Remove ${removing?.name ?? 'member'}?`}
        description="They lose access to rooms, bots and cloud PCs in this workspace right away. Their open tasks become unassigned."
        confirmLabel="Remove member"
        danger
      />
    </div>
  )
}
