import { useMemo, useState } from 'react'
import { AlertTriangle, Clock, Columns3, List, ListTodo, Plus } from 'lucide-react'
import { Button, EmptyState, Segmented } from '@/components/ui'
import type { Persona } from '@/store/auth'
import { useManager, type Task, type TaskStatus } from '@/store/manager'
import { daysFromToday, plural } from '../lib'
import { SearchInput } from '../components/SearchInput'
import { Toolbar } from '../components/Toolbar'
import { TaskBoard } from './TaskBoard'
import { TaskList } from './TaskList'
import { TaskDialog } from './TaskDialog'

type Layout = 'board' | 'list'

export function TasksView({ persona }: { persona: Persona }) {
  const allTasks = useManager((s) => s.tasks)
  const [layout, setLayout] = useState<Layout>('board')
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState<{ task?: Task; status?: TaskStatus } | null>(null)

  const tasks = useMemo(() => allTasks.filter((t) => t.persona === persona), [allTasks, persona])
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return tasks
    return tasks.filter((t) => `${t.title} ${t.notes ?? ''} ${t.tags.join(' ')}`.toLowerCase().includes(q))
  }, [tasks, query])

  const open = tasks.filter((t) => t.status !== 'done')
  const overdue = open.filter((t) => t.due && daysFromToday(t.due) < 0).length
  const dueToday = open.filter((t) => t.due && daysFromToday(t.due) === 0).length

  return (
    <div>
      <Toolbar
        actions={
          <>
            <Segmented<Layout>
              label="Task layout"
              value={layout}
              onChange={setLayout}
              items={[
                { value: 'board', label: <><Columns3 className="size-4" aria-hidden />Board</> },
                { value: 'list', label: <><List className="size-4" aria-hidden />List</> },
              ]}
            />
            <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => setDialog({})}>
              Add task
            </Button>
          </>
        }
      >
        <SearchInput value={query} onChange={setQuery} label="Search tasks" placeholder="Search tasks or tags" />
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-3" aria-live="polite">
          <span className="tnum">{plural(open.length, 'open task')}</span>
          {overdue > 0 && (
            <span className="tnum inline-flex items-center gap-1 font-medium text-critical-text">
              <AlertTriangle className="size-3.5" aria-hidden />
              {overdue} overdue
            </span>
          )}
          {dueToday > 0 && (
            <span className="tnum inline-flex items-center gap-1 font-medium text-warn-text">
              <Clock className="size-3.5" aria-hidden />
              {dueToday} due today
            </span>
          )}
        </p>
      </Toolbar>

      {tasks.length === 0 ? (
        <EmptyState
          className="rounded-[var(--radius-panel)] border border-line bg-surface"
          icon={<ListTodo className="size-5" />}
          title="No tasks yet"
          description="Add your first task, give it a due date, and it shows up here and in your countdowns."
          action={
            <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => setDialog({})}>
              Add task
            </Button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          className="rounded-[var(--radius-panel)] border border-line bg-surface"
          title={`No tasks match “${query}”`}
          description="Try a shorter word, or clear the search to see every task."
          action={
            <Button variant="secondary" onClick={() => setQuery('')}>
              Clear search
            </Button>
          }
        />
      ) : layout === 'board' ? (
        <TaskBoard tasks={visible} persona={persona} onOpen={(task) => setDialog({ task })} />
      ) : (
        <TaskList tasks={visible} onOpen={(task) => setDialog({ task })} />
      )}

      <TaskDialog key={dialog?.task?.id ?? 'new'} open={!!dialog} onClose={() => setDialog(null)} persona={persona} task={dialog?.task} defaultStatus={dialog?.status} />
    </div>
  )
}
