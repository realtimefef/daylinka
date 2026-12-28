import { useId, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Plus, X } from 'lucide-react'
import { Button, Checkbox, Dialog, Field, IconButton, Input, Progress, Select, Textarea, toast } from '@/components/ui'
import type { Persona } from '@/store/auth'
import { useManager, type Subtask, type Task, type TaskPriority, type TaskStatus } from '@/store/manager'
import { uid } from '@/lib/utils'
import { ConfirmInline } from '../components/ConfirmInline'
import { COLUMNS, parseTags } from './taskMeta'

interface TaskDialogProps {
  open: boolean
  onClose: () => void
  persona: Persona
  task?: Task
  defaultStatus?: TaskStatus
}

export function TaskDialog(props: TaskDialogProps) {
  if (!props.open) return null
  return <TaskDialogBody {...props} />
}

function TaskDialogBody({ onClose, persona, task, defaultStatus = 'todo' }: TaskDialogProps) {
  const addTask = useManager((s) => s.addTask)
  const updateTask = useManager((s) => s.updateTask)
  const removeTask = useManager((s) => s.removeTask)
  const formId = useId()
  const [title, setTitle] = useState(task?.title ?? '')
  const [notes, setNotes] = useState(task?.notes ?? '')
  const [due, setDue] = useState(task?.due ?? '')
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'medium')
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? defaultStatus)
  const [tags, setTags] = useState(task?.tags.join(', ') ?? '')
  const [subtasks, setSubtasks] = useState<Subtask[]>(task?.subtasks ?? [])
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string>()

  const addSubtask = () => {
    const text = draft.trim()
    if (!text) return
    setSubtasks((list) => [...list, { id: uid('st'), title: text, done: false }])
    setDraft('')
  }

  const onDraftKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addSubtask()
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('Give the task a title, like “Send the proposal”.')
      return
    }
    const finalSubtasks = draft.trim() ? [...subtasks, { id: uid('st'), title: draft.trim(), done: false }] : subtasks
    const data = {
      title: title.trim(),
      notes: notes.trim() || undefined,
      due: due || undefined,
      priority,
      status,
      tags: parseTags(tags),
      subtasks: finalSubtasks,
    }
    if (task) {
      updateTask(task.id, data)
      toast('Task updated', { tone: 'success' })
    } else {
      addTask({ ...data, persona })
      toast('Task added', { tone: 'success', description: due ? undefined : 'Add a due date any time to see it in your countdowns.' })
    }
    onClose()
  }

  const doneCount = subtasks.filter((s) => s.done).length

  return (
    <Dialog
      open
      onClose={onClose}
      title={task ? 'Edit task' : 'Add task'}
      size="lg"
      footer={
        <>
          {task && (
            <ConfirmInline
              label="Delete task"
              confirmLabel="Delete task"
              onConfirm={() => {
                removeTask(task.id)
                toast('Task deleted')
                onClose()
              }}
            />
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            {task ? 'Save changes' : 'Add task'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="Title" error={error}>
          {(id) => (
            <Input
              id={id}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (error) setError(undefined)
              }}
              aria-invalid={!!error}
              placeholder="What needs to happen?"
            />
          )}
        </Field>
        <Field label="Notes" optional>
          {(id) => <Textarea id={id} value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Links, context or the first step" />}
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Due date" optional>
            {(id) => <Input id={id} type="date" value={due} onChange={(e) => setDue(e.target.value)} className="tnum" />}
          </Field>
          <Field label="Priority">
            {(id) => (
              <Select id={id} value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </Select>
            )}
          </Field>
          <Field label="Status">
            {(id) => (
              <Select id={id} value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
                {COLUMNS.map((c) => (
                  <option key={c.status} value={c.status}>
                    {c.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <Field label="Tags" optional hint="Separate tags with commas.">
          {(id) => <Input id={id} value={tags} onChange={(e) => setTags(e.target.value)} placeholder="finance, follow-up" />}
        </Field>

        <fieldset className="rounded-[var(--radius-control)] border border-line-soft p-4">
          <legend className="px-1 text-[13px] font-medium text-ink-2">Subtasks</legend>
          {subtasks.length > 0 && (
            <div className="mb-3 flex items-center gap-3">
              <Progress value={(doneCount / subtasks.length) * 100} label="Subtasks done" className="flex-1" />
              <span className="tnum text-[12.5px] text-ink-3">
                {doneCount} of {subtasks.length} done
              </span>
            </div>
          )}
          <ul className="flex flex-col divide-y divide-line-soft">
            {subtasks.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 py-1.5">
                <Checkbox
                  checked={s.done}
                  onChange={(next) => setSubtasks((list) => list.map((x) => (x.id === s.id ? { ...x, done: next } : x)))}
                  label={<span className={s.done ? 'text-ink-3 line-through' : 'text-ink'}>{s.title}</span>}
                />
                <IconButton label={`Remove subtask “${s.title}”`} size="icon-sm" onClick={() => setSubtasks((list) => list.filter((x) => x.id !== s.id))}>
                  <X className="size-4" />
                </IconButton>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-end gap-2">
            <Field label="New subtask" className="flex-1">
              {(id) => <Input id={id} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onDraftKey} placeholder="Press Enter to add" />}
            </Field>
            <Button variant="secondary" icon={<Plus className="size-4" aria-hidden />} onClick={addSubtask} disabled={!draft.trim()}>
              Add subtask
            </Button>
          </div>
        </fieldset>
      </form>
    </Dialog>
  )
}
