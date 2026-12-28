import { useState, type FormEvent, type ReactNode } from 'react'
import { Trash2 } from 'lucide-react'
import { Button, Field, Input, Switch, toast } from '@/components/ui'
import { MemberChecklist, MemberSelect } from '@/features/bots/people'
import { useCompute, type CloudPc, type PcAccess } from '@/store/compute'
import { useTeam } from '@/store/team'
import { ResizePanel } from './ResizePanel'

const ACCESS: { key: keyof PcAccess; label: string; description: string }[] = [
  { key: 'clipboard', label: 'Clipboard sync', description: 'Copy on this computer, paste on the cloud PC, and back.' },
  { key: 'fileTransfer', label: 'File transfer', description: 'Drag files into the desktop window to upload them.' },
  { key: 'audio', label: 'Audio', description: 'Play the cloud PC’s sound through this browser.' },
  { key: 'multiMonitor', label: 'Multiple monitors', description: 'Stretch the desktop across every screen you connect.' },
]

function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-line-soft pt-5 first:border-t-0 first:pt-0">
      <h3 id={id} className="heading text-[14.5px] text-ink">
        {title}
      </h3>
      {description && <p className="mt-0.5 text-[12.5px] text-ink-3">{description}</p>}
      <div className="mt-3">{children}</div>
    </section>
  )
}

function RenameForm({ pc }: { pc: CloudPc }) {
  const renamePc = useCompute((s) => s.renamePc)
  const [name, setName] = useState(pc.name)
  const [error, setError] = useState<string>()
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return setError('Enter a name for this PC.')
    setError(undefined)
    renamePc(pc.id, trimmed)
    toast('PC renamed', { description: `It now shows as ${trimmed}.` })
  }
  return (
    <form onSubmit={submit} noValidate className="flex flex-wrap items-start gap-2">
      <Field label="Name" error={error} className="min-w-[200px] flex-1">
        {(id) => <Input id={id} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} aria-invalid={!!error} />}
      </Field>
      <Button type="submit" variant="secondary" disabled={name.trim() === pc.name} className="sm:mt-[26px]">
        Rename
      </Button>
    </form>
  )
}

function OwnerAndSharing({ pc }: { pc: CloudPc }) {
  const setPcOwner = useCompute((s) => s.setPcOwner)
  const setPcSharing = useCompute((s) => s.setPcSharing)
  const members = useTeam((s) => s.members)
  const nameOf = (id: string | undefined) => members.find((m) => m.id === id)?.name

  const changeOwner = (ownerId: string | undefined) => {
    setPcOwner(pc.id, ownerId)
    const name = nameOf(ownerId)
    toast('Owner changed', { description: name ? `${name} now owns ${pc.name}.` : `${pc.name} has no owner now.` })
  }

  const changeSharing = (ids: string[]) => {
    const added = ids.find((id) => !pc.sharedWith.includes(id))
    const removed = pc.sharedWith.find((id) => !ids.includes(id))
    setPcSharing(pc.id, ids)
    if (added) toast(`Shared with ${nameOf(added) ?? 'a teammate'}`, { description: `They can connect to ${pc.name} now.` })
    else if (removed) toast(`${nameOf(removed) ?? 'Teammate'} removed`, { description: `They can no longer connect to ${pc.name}.` })
  }

  return (
    <div className="flex flex-col gap-4">
      <Field label="Owner" hint="The owner answers for this machine and its cost.">
        {(id) => <MemberSelect id={id} value={pc.ownerId} onChange={changeOwner} noneLabel="No owner" />}
      </Field>
      <div>
        <p className="mb-1.5 text-[13px] font-medium text-ink-2">Shared with</p>
        <p className="mb-2 text-[12.5px] text-ink-3">People here can connect to this PC from their own Daylinka account.</p>
        <MemberChecklist label={`People who can connect to ${pc.name}`} value={pc.sharedWith} onChange={changeSharing} exclude={pc.ownerId ? [pc.ownerId] : []} />
      </div>
    </div>
  )
}

export function PcSettings({ pc, onDelete }: { pc: CloudPc; onDelete: () => void }) {
  const updateAccess = useCompute((s) => s.updateAccess)
  return (
    <div className="flex flex-col gap-5">
      <Section id="pc-name" title="Name">
        <RenameForm pc={pc} />
      </Section>
      <Section id="pc-people" title="Owner and sharing" description="Who owns this machine and who else can open its desktop.">
        <OwnerAndSharing pc={pc} />
      </Section>
      <Section id="pc-access" title="Access" description="What a connection from this browser can do.">
        <div className="flex flex-col gap-4">
          {ACCESS.map((a) => (
            <Switch
              key={a.key}
              label={a.label}
              description={a.description}
              checked={pc.access[a.key]}
              onChange={(next) => {
                updateAccess(pc.id, { [a.key]: next })
                toast(`${a.label} turned ${next ? 'on' : 'off'}`)
              }}
            />
          ))}
        </div>
      </Section>
      <Section id="pc-resize" title="Size" description="Change processors, memory and disk. Billing switches to the new plan right away.">
        <ResizePanel pc={pc} />
      </Section>
      <Section id="pc-delete" title="Delete this PC" description="Erases the machine, its disk and every snapshot. This can’t be undone.">
        <Button variant="danger" icon={<Trash2 className="size-4" />} onClick={onDelete}>
          Delete PC
        </Button>
      </Section>
    </div>
  )
}
