import { useId, useState, type DragEvent } from 'react'
import { Plus } from 'lucide-react'
import { ConfirmDialog, IconButton, toast } from '@/components/ui'
import type { Persona } from '@/store/auth'
import { useManager, type Task, type TaskStatus } from '@/store/manager'
import { cn } from '@/lib/utils'
import { COLUMNS, STATUS_LABEL } from './taskMeta'
import { TaskCard } from './TaskCard'
import { QuickAdd } from './QuickAdd'

interface DropTarget {
  status: TaskStatus
  beforeId?: string
}

function focusTask(id: string) {
  requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-task-id="${id}"] [data-task-focus]`)?.focus())
}

export function TaskBoard({ tasks, persona, onOpen }: { tasks: Task[]; persona: Persona; onOpen: (task: Task) => void }) {
  const moveTask = useManager((s) => s.moveTask)
  const addTask = useManager((s) => s.addTask)
  const removeTask = useManager((s) => s.removeTask)
  const hintId = useId()
  const [dragId, setDragId] = useState<string | null>(null)
  const [over, setOver] = useState<DropTarget | null>(null)
  const [adding, setAdding] = useState<TaskStatus | null>(null)
  const [deleting, setDeleting] = useState<Task | null>(null)
  const [announcement, setAnnouncement] = useState('')

  const updateOver = (next: DropTarget | null) =>
    setOver((prev) => (prev?.status === next?.status && prev?.beforeId === next?.beforeId ? prev : next))

  const move = (task: Task, status: TaskStatus, beforeId?: string, keepFocus = true) => {
    moveTask(task.id, status, beforeId)
    setAnnouncement(`${task.title} moved to ${STATUS_LABEL[status].toLowerCase()}.`)
    if (keepFocus) focusTask(task.id)
  }

  const reorder = (task: Task, column: Task[], direction: -1 | 1) => {
    const index = column.findIndex((t) => t.id === task.id)
    const beforeId = direction === -1 ? column[index - 1]?.id : column[index + 2]?.id
    if (direction === -1 && !beforeId) return
    moveTask(task.id, task.status, beforeId)
    setAnnouncement(`${task.title} moved ${direction === -1 ? 'up' : 'down'}.`)
    focusTask(task.id)
  }

  const onColumnDragOver = (e: DragEvent<HTMLElement>, status: TaskStatus) => {
    if (!dragId) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (!over || over.status !== status) updateOver({ status })
  }

  const onColumnDrop = (e: DragEvent<HTMLElement>, status: TaskStatus) => {
    e.preventDefault()
    const id = dragId ?? e.dataTransfer.getData('text/plain')
    const task = tasks.find((t) => t.id === id)
    const beforeId = over?.status === status ? over.beforeId : undefined
    if (task && beforeId !== task.id) move(task, status, beforeId, false)
    setDragId(null)
    setOver(null)
  }

  return (
    <>
      <p id={hintId} className="sr-only">
        Drag to move between columns, or press Shift with the left or right arrow key. Shift with up or down changes the order.
      </p>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-3">
        {COLUMNS.map((col) => {
          const column = tasks.filter((t) => t.status === col.status)
          const isOver = !!dragId && over?.status === col.status
          return (
            <section
              key={col.status}
              aria-label={col.label}
              onDragOver={(e) => onColumnDragOver(e, col.status)}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver((o) => (o?.status === col.status ? null : o))
              }}
              onDrop={(e) => onColumnDrop(e, col.status)}
              className={cn(
                'flex min-h-48 flex-col rounded-[var(--radius-panel)] border p-2 transition-colors',
                isOver ? 'border-night/40 bg-night-soft/60' : 'border-transparent bg-ink/[0.035]',
              )}
            >
              <header className="flex h-10 items-center gap-2 px-2">
                <col.Icon className={cn('size-4', col.status === 'done' ? 'text-good-text' : col.status === 'doing' ? 'text-night' : 'text-ink-3')} aria-hidden />
                <h3 className="text-[13.5px] font-semibold text-ink">{col.label}</h3>
                <span className="tnum rounded bg-ink/[0.06] px-1.5 text-[11.5px] text-ink-3">{column.length}</span>
                <IconButton label={`Add task to ${col.label.toLowerCase()}`} size="icon-sm" className="ml-auto" onClick={() => setAdding(adding === col.status ? null : col.status)} aria-expanded={adding === col.status}>
                  <Plus className="size-4" />
                </IconButton>
              </header>

              {adding === col.status && (
                <QuickAdd
                  columnLabel={col.label.toLowerCase()}
                  onClose={() => setAdding(null)}
                  onAdd={(title) => {
                    addTask({ title, status: col.status, persona, priority: 'medium', tags: [], subtasks: [] })
                    setAnnouncement(`${title} added to ${col.label.toLowerCase()}.`)
                    toast('Task added', { tone: 'success' })
                  }}
                />
              )}

              <ul className="flex flex-1 flex-col gap-2">
                {column.map((task, index) => (
                  <li key={task.id} data-task-id={task.id}>
                    {isOver && over?.beforeId === task.id && dragId !== task.id && <div className="mb-2 h-0.5 rounded-full bg-night-fill" aria-hidden />}
                    <TaskCard
                      task={task}
                      hintId={hintId}
                      dragging={dragId === task.id}
                      canMoveUp={index > 0}
                      canMoveDown={index < column.length - 1}
                      onOpen={() => onOpen(task)}
                      onMove={(status) => move(task, status)}
                      onReorder={(dir) => reorder(task, column, dir)}
                      onDelete={() => setDeleting(task)}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', task.id)
                        e.dataTransfer.effectAllowed = 'move'
                        setDragId(task.id)
                      }}
                      onDragEnd={() => {
                        setDragId(null)
                        setOver(null)
                      }}
                      onDragOver={(e) => {
                        if (!dragId) return
                        e.preventDefault()
                        e.stopPropagation()
                        e.dataTransfer.dropEffect = 'move'
                        const rect = e.currentTarget.getBoundingClientRect()
                        const after = e.clientY > rect.top + rect.height / 2
                        updateOver({ status: col.status, beforeId: after ? column[index + 1]?.id : task.id })
                      }}
                    />
                  </li>
                ))}
                {isOver && !over?.beforeId && <li className="h-0.5 rounded-full bg-night-fill" aria-hidden />}
                {column.length === 0 && !isOver && adding !== col.status && (
                  <li className="grid flex-1 place-items-center rounded-[10px] border border-dashed border-line px-4 py-8 text-center text-[13px] text-ink-3">
                    {col.status === 'done' ? 'Finished tasks land here.' : 'Nothing here. Drag a task in or use the plus button to add one.'}
                  </li>
                )}
              </ul>
            </section>
          )
        })}
      </div>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return
          removeTask(deleting.id)
          toast('Task deleted')
        }}
        title="Delete this task?"
        description={deleting ? `“${deleting.title}” and its subtasks will be removed. This can’t be undone.` : ''}
        confirmLabel="Delete task"
        danger
      />
    </>
  )
}
