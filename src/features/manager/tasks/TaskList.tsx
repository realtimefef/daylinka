import { CheckCircle2, Circle, ListChecks } from 'lucide-react'
import { Panel, Select, toast } from '@/components/ui'
import { useManager, type Task, type TaskStatus } from '@/store/manager'
import { cn } from '@/lib/utils'
import { COLUMNS, PriorityLabel, TaskDue, compareTasks } from './taskMeta'

export function TaskList({ tasks, onOpen }: { tasks: Task[]; onOpen: (task: Task) => void }) {
  const updateTask = useManager((s) => s.updateTask)
  const sorted = [...tasks].sort(compareTasks)
  const open = sorted.filter((t) => t.status !== 'done')
  const done = sorted.filter((t) => t.status === 'done')

  const setStatus = (task: Task, status: TaskStatus) => {
    updateTask(task.id, { status })
    if (status === 'done') toast('Task completed', { tone: 'success', description: task.title })
  }

  const row = (task: Task) => {
    const isDone = task.status === 'done'
    const subDone = task.subtasks.filter((s) => s.done).length
    return (
      <li key={task.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:flex-nowrap sm:px-5">
        <button
          type="button"
          role="checkbox"
          aria-checked={isDone}
          aria-label={`Done: ${task.title}`}
          onClick={() => setStatus(task, isDone ? 'todo' : 'done')}
          className={cn('grid size-6 shrink-0 place-items-center rounded-full', isDone ? 'text-good-text' : 'text-ink-3 hover:text-ink')}
        >
          {isDone ? <CheckCircle2 className="size-5" /> : <Circle className="size-5" />}
        </button>
        <div className="min-w-0 flex-1 basis-48">
          <button
            type="button"
            onClick={() => onOpen(task)}
            className={cn('text-left text-[14px] font-medium hover:text-night', isDone ? 'text-ink-3 line-through decoration-ink-3/50' : 'text-ink')}
          >
            {task.title}
          </button>
          {(task.tags.length > 0 || task.subtasks.length > 0) && (
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-ink-3">
              {task.tags.map((t) => (
                <span key={t}>#{t}</span>
              ))}
              {task.subtasks.length > 0 && (
                <span className="tnum inline-flex items-center gap-1">
                  <ListChecks className="size-3.5" aria-hidden />
                  {subDone} of {task.subtasks.length} subtasks
                </span>
              )}
            </p>
          )}
        </div>
        <div className="flex w-full items-center gap-4 pl-10 sm:w-auto sm:pl-0">
          <span className="min-w-0 sm:w-36">
            <TaskDue task={task} />
          </span>
          <span className="sm:w-20">{!isDone && <PriorityLabel priority={task.priority} />}</span>
          <Select aria-label={`Status of ${task.title}`} value={task.status} onChange={(e) => setStatus(task, e.target.value as TaskStatus)} className="ml-auto w-36 shrink-0 sm:ml-0 [&_select]:h-8 [&_select]:text-[13px]">
            {COLUMNS.map((c) => (
              <option key={c.status} value={c.status}>
                {c.label}
              </option>
            ))}
          </Select>
        </div>
      </li>
    )
  }

  return (
    <Panel>
      <ul className="divide-y divide-line-soft">{open.map(row)}</ul>
      {open.length === 0 && <p className="px-5 py-6 text-[13.5px] text-ink-3">No open tasks. Add one to plan what’s next.</p>}
      {done.length > 0 && (
        <>
          <h3 className="border-y border-line-soft bg-paper/60 px-5 py-2 text-[12.5px] font-medium text-ink-3">
            Done <span className="tnum">({done.length})</span>
          </h3>
          <ul className="divide-y divide-line-soft">{done.map(row)}</ul>
        </>
      )}
    </Panel>
  )
}
