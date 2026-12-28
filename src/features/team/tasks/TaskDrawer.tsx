import { useCallback, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button, ConfirmDialog, Drawer, toast } from '@/components/ui'
import { fmtDate } from '@/lib/utils'
import { STATUS_LABEL, useMe, useTeam, type TeamTask } from '@/store/team'
import { announceAssignment } from './assign'
import { draftFromTask, draftToInput, validateDraft, type TaskDraft } from './draft'
import { TaskComments } from './TaskComments'
import { DmCheckbox } from './TaskDialog'
import { TaskFields } from './TaskFields'

/** View and edit one task. Mount with key={task.id}. */
export function TaskDrawer({ task, onClose }: { task: TeamTask; onClose: () => void }) {
  const me = useMe()
  const members = useTeam((s) => s.members)
  const updateTask = useTeam((s) => s.updateTask)
  const removeTask = useTeam((s) => s.removeTask)
  const [draft, setDraft] = useState<TaskDraft>(() => draftFromTask(task))
  const [error, setError] = useState('')
  const [sendDm, setSendDm] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const closeConfirm = useCallback(() => setDeleting(false), [])

  const original = draftFromTask(task)
  const dirty = JSON.stringify(original) !== JSON.stringify(draft)
  const assignee = members.find((m) => m.id === draft.assigneeId)
  const reassigned = draft.assigneeId !== task.assigneeId && !!assignee && assignee.id !== me.id

  const save = () => {
    const problem = validateDraft(draft)
    if (problem) return setError(problem)
    const input = draftToInput(draft)
    updateTask(task.id, input)
    if (reassigned && assignee) announceAssignment({ ...task, ...input }, assignee, me, sendDm)
    toast('Changes saved', { tone: 'success', description: reassigned && assignee ? `${task.key} is now assigned to ${assignee.name}.` : `${task.key} is up to date.` })
    onClose()
  }

  return (
    <>
      <Drawer
        open
        onClose={onClose}
        width="max-w-2xl"
        title={task.title}
        description={
          <span className="tnum">
            {task.key}, {STATUS_LABEL[task.status].toLowerCase()}, created {fmtDate(task.createdAt)}
            {task.completedAt ? `, done ${fmtDate(task.completedAt)}` : ''}
          </span>
        }
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeleting(true)}
              className="mr-auto inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] px-3 text-sm font-medium text-critical-text hover:bg-critical-soft"
            >
              <Trash2 className="size-4" aria-hidden />
              Delete task
            </button>
            {reassigned && assignee && <DmCheckbox name={assignee.name} checked={sendDm} onChange={setSendDm} />}
            <Button variant="secondary" onClick={onClose}>
              {dirty ? 'Discard changes' : 'Close'}
            </Button>
            <Button onClick={save} disabled={!dirty}>
              Save changes
            </Button>
          </>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            save()
          }}
          className="mb-6"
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
        <TaskComments task={task} />
      </Drawer>
      <ConfirmDialog
        open={deleting}
        onClose={closeConfirm}
        danger
        title={`Delete ${task.key}?`}
        description={`“${task.title}”${task.comments.length ? ` and its ${task.comments.length === 1 ? 'comment' : `${task.comments.length} comments`}` : ''} will be removed for everyone. This can’t be undone.`}
        confirmLabel="Delete task"
        onConfirm={() => {
          onClose()
          removeTask(task.id)
          toast('Task deleted', { description: `${task.key} was removed.` })
        }}
      />
    </>
  )
}
