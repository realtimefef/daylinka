import { useId, useState, type FormEvent } from 'react'
import { Camera } from 'lucide-react'
import { Button, Dialog, Field, Input, toast } from '@/components/ui'
import { useCompute, type CloudPc } from '@/store/compute'
import { fmtDate } from '@/lib/utils'

function defaultName() {
  return `Snapshot ${fmtDate(new Date(), { month: 'short', day: 'numeric' })}`
}

/** Name input plus "Take snapshot". Used inline in the drawer and inside the dialog. */
export function SnapshotForm({ pc, onDone, formId, hideButton }: { pc: CloudPc; onDone?: () => void; formId?: string; hideButton?: boolean }) {
  const createSnapshot = useCompute((s) => s.createSnapshot)
  const [name, setName] = useState(defaultName)
  const [error, setError] = useState<string>()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return setError('Name the snapshot so you can find it later, like “Before updates”.')
    createSnapshot(pc.id, trimmed)
    toast('Snapshot created', { tone: 'success', description: `${pc.name} can be restored to “${trimmed}” at any time.` })
    setName(defaultName())
    setError(undefined)
    onDone?.()
  }

  return (
    <form id={formId} onSubmit={submit} noValidate className="flex flex-wrap items-start gap-2">
      <Field label="Snapshot name" error={error} className="min-w-[200px] flex-1">
        {(id) => <Input id={id} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} aria-invalid={!!error} />}
      </Field>
      {!hideButton && (
        <Button type="submit" variant="secondary" icon={<Camera className="size-4" />} className="sm:mt-[26px]">
          Take snapshot
        </Button>
      )}
    </form>
  )
}

export function SnapshotDialog({ pc, onClose }: { pc: CloudPc | null; onClose: () => void }) {
  const formId = useId()
  if (!pc) return null
  return (
    <Dialog
      open
      onClose={onClose}
      title={`Take a snapshot of ${pc.name}`}
      description="Saves the whole disk as it is now. The machine keeps running while it copies."
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} icon={<Camera className="size-4" />}>
            Take snapshot
          </Button>
        </>
      }
    >
      <SnapshotForm pc={pc} onDone={onClose} formId={formId} hideButton />
    </Dialog>
  )
}
