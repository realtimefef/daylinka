import { useState } from 'react'
import { Button, Checkbox, Dialog, toast } from '@/components/ui'
import { useMe, useTeam } from '@/store/team'
import { firstName } from '../lib/members'
import { announceAssignment } from './assign'
import { draftToInput, newDraft, validateDraft, type DraftDefaults, type TaskDraft } from './draft'
import { TaskFields } from './TaskFields'

export function DmCheckbox({ name, checked, onChange }: { name: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <Checkbox checked={checked} onChange={onChange} label={`Send ${firstName(name)} a direct message about this assignment`} />
}

/** Create a team task. Mount with a `key` to reset the form for new defaults. */
export function TaskDialog({ open, onClose, defaults, onCreated }: { open: boolean; onClose: () => void; defaults?: DraftDefaults; onCreated?: (id: string) => void }) {
  const me = useMe()
  const members = useTeam((s) => s.members)
  const nextKey = useTeam((s) => s.nextKey)
  const addTask = useTeam((s) => s.addTask)
  const [draft, setDraft] = useState<TaskDraft>(() => newDraft(me.id, defaults))
  const [error, setError] = useState('')
  const [sendDm, setSendDm] = useState(true)

  const assignee = members.find((m) => m.id === draft.assigneeId)
  const assigningOther = !!assignee && assignee.id !== me.id

  const submit = () => {
    const problem = validateDraft(draft)
    if (problem) return setError(problem)
    const task = addTask(draftToInput(draft))
    if (assignee) announceAssignment(task, assignee, me, sendDm)
    toast('Task created', {
      tone: 'success',
      description: assignee ? `${task.key} is assigned to ${assignee.id === me.id ? 'you' : assignee.name}.` : `${task.key} is unassigned. Pick an owner when you're ready.`,
    })
    setDraft(newDraft(me.id, defaults))
    setError('')
    onCreated?.(task.id)
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title="New team task"
      description={`This task will be KAI-${nextKey}.`}
      footer={
        <>
          {assigningOther && (
            <div className="mr-auto">
              <DmCheckbox name={assignee.name} checked={sendDm} onChange={setSendDm} />
            </div>
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Create task</Button>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <TaskFields
          draft={draft}
          error={error}
          onChange={(patch) => {
            setDraft((d) => ({ ...d, ...patch }))
            if (patch.title !== undefined && error) setError('')
          }}
        />
        <button type="submit" hidden aria-hidden tabIndex={-1} />
      </form>
    </Dialog>
  )
}
