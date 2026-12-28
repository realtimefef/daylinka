import type { DragEvent, KeyboardEvent } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ListChecks, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { IconButton, Kbd } from '@/components/ui'
import { MenuItem, Popover } from '@/components/ui/Popover'
import type { Task, TaskStatus } from '@/store/manager'
import { cn } from '@/lib/utils'
import { COLUMNS, PriorityLabel, TaskDue } from './taskMeta'

export interface TaskCardProps {
  task: Task
  canMoveUp: boolean
  canMoveDown: boolean
  dragging: boolean
  hintId: string
  onOpen: () => void
  onMove: (status: TaskStatus) => void
  onReorder: (direction: -1 | 1) => void
  onDelete: () => void
  onDragStart: (e: DragEvent<HTMLElement>) => void
  onDragEnd: () => void
  onDragOver: (e: DragEvent<HTMLElement>) => void
}

export function TaskCard({ task, canMoveUp, canMoveDown, dragging, hintId, onOpen, onMove, onReorder, onDelete, onDragStart, onDragEnd, onDragOver }: TaskCardProps) {
  const columnIndex = COLUMNS.findIndex((c) => c.status === task.status)
  const done = task.status === 'done'
  const subDone = task.subtasks.filter((s) => s.done).length

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!e.shiftKey) return
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (step) {
      const target = COLUMNS[columnIndex + step]
      if (target) {
        e.preventDefault()
        onMove(target.status)
      }
      return
    }
    if (e.key === 'ArrowUp' && canMoveUp) {
      e.preventDefault()
      onReorder(-1)
    } else if (e.key === 'ArrowDown' && canMoveDown) {
      e.preventDefault()
      onReorder(1)
    }
  }

  return (
    <article
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
      onKeyDown={onKeyDown}
      className={cn(
        'group cursor-grab rounded-[10px] border border-line bg-surface p-3 transition-[opacity,border-color] hover:border-ink-3/40 active:cursor-grabbing',
        dragging && 'opacity-40',
      )}
    >
      <div className="flex items-start gap-1">
        <button
          type="button"
          data-task-focus
          onClick={onOpen}
          aria-describedby={hintId}
          className={cn('min-w-0 flex-1 text-left text-[14px] font-medium leading-snug hover:text-night', done ? 'text-ink-3 line-through decoration-ink-3/50' : 'text-ink')}
        >
          {task.title}
        </button>
        <Popover
          trigger={({ open, toggle }) => (
            <IconButton label={`Actions for “${task.title}”`} size="icon-sm" aria-haspopup="menu" aria-expanded={open} onClick={toggle} className="-mr-1 -mt-1 shrink-0">
              <MoreHorizontal className="size-4" />
            </IconButton>
          )}
        >
          {(close) => (
            <div role="menu" aria-label={`Actions for “${task.title}”`}>
              <MenuItem icon={<Pencil className="size-4" />} onClick={() => (close(), onOpen())}>
                Edit task
              </MenuItem>
              {COLUMNS.filter((c) => c.status !== task.status).map((c) => {
                const right = COLUMNS.findIndex((x) => x.status === c.status) > columnIndex
                return (
                  <MenuItem
                    key={c.status}
                    icon={right ? <ArrowRight className="size-4" /> : <ArrowLeft className="size-4" />}
                    hint={Math.abs(COLUMNS.findIndex((x) => x.status === c.status) - columnIndex) === 1 ? <ShortcutHint dir={right ? 'right' : 'left'} /> : undefined}
                    onClick={() => (close(), onMove(c.status))}
                  >
                    Move to {c.label.toLowerCase()}
                  </MenuItem>
                )
              })}
              {canMoveUp && (
                <MenuItem icon={<ArrowUp className="size-4" />} hint={<ShortcutHint dir="up" />} onClick={() => (close(), onReorder(-1))}>
                  Move up
                </MenuItem>
              )}
              {canMoveDown && (
                <MenuItem icon={<ArrowDown className="size-4" />} hint={<ShortcutHint dir="down" />} onClick={() => (close(), onReorder(1))}>
                  Move down
                </MenuItem>
              )}
              <div className="my-1 h-px bg-line-soft" />
              <MenuItem danger icon={<Trash2 className="size-4" />} onClick={() => (close(), onDelete())}>
                Delete task
              </MenuItem>
            </div>
          )}
        </Popover>
      </div>

      {task.tags.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1" aria-label="Tags">
          {task.tags.map((t) => (
            <li key={t} className="rounded bg-ink/[0.05] px-1.5 py-px text-[11.5px] text-ink-2">
              {t}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
        <TaskDue task={task} />
        {!done && <PriorityLabel priority={task.priority} />}
        {task.subtasks.length > 0 && (
          <span className="tnum inline-flex items-center gap-1 text-[12.5px] text-ink-3">
            <ListChecks className="size-3.5" aria-hidden />
            {subDone}/{task.subtasks.length}
            <span className="sr-only"> subtasks done</span>
          </span>
        )}
      </div>
    </article>
  )
}

const DIR_ICON = { left: ArrowLeft, right: ArrowRight, up: ArrowUp, down: ArrowDown }

function ShortcutHint({ dir }: { dir: keyof typeof DIR_ICON }) {
  const Icon = DIR_ICON[dir]
  return (
    <span className="flex items-center gap-0.5" aria-hidden>
      <Kbd>Shift</Kbd>
      <Kbd>
        <Icon className="size-3" />
      </Kbd>
    </span>
  )
}
