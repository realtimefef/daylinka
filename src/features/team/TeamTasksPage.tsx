import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ClipboardList, Columns3, List, Plus, Users } from 'lucide-react'
import { Button, EmptyState, PageHeader, Panel, Tabs, toast } from '@/components/ui'
import { useNow } from '@/lib/hooks'
import { dateKey } from '@/lib/utils'
import { STATUS_LABEL, useMe, useTeam, type TeamTaskStatus } from '@/store/team'
import { announceAssignment } from './tasks/assign'
import type { DraftDefaults } from './tasks/draft'
import { applyFilters, EMPTY_FILTERS, type QuickFilter, type TaskFilters } from './tasks/filters'
import { allLabels } from './tasks/meta'
import { TaskBoard, type BoardHandlers } from './tasks/TaskBoard'
import { TaskDialog } from './tasks/TaskDialog'
import { TaskDrawer } from './tasks/TaskDrawer'
import { TaskFilterBar } from './tasks/TaskFilters'
import { TaskLanes, type LaneHandlers } from './tasks/TaskLanes'
import { TaskList } from './tasks/TaskList'
import { TaskSummary } from './tasks/TaskSummary'

type View = 'board' | 'list' | 'people'
const VIEW_KEY = 'kairo:team-tasks-view'

function initialView(): View {
  const saved = localStorage.getItem(VIEW_KEY)
  return saved === 'list' || saved === 'people' ? saved : 'board'
}

export default function TeamTasksPage() {
  const me = useMe()
  const { tasks, members, projects, moveTask, updateTask } = useTeam()
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState<View>(initialView)
  const [filters, setFilters] = useState<TaskFilters>(() => ({ ...EMPTY_FILTERS, assignee: params.get('assignee') ?? '' }))
  const [creating, setCreating] = useState<DraftDefaults | null>(null)
  const [createKey, setCreateKey] = useState(0)
  const today = dateKey(useNow(60000))

  const updateParams = useCallback(
    (fn: (p: URLSearchParams) => void) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          fn(next)
          return next
        },
        { replace: true },
      ),
    [setParams],
  )

  // Quick actions link here with ?new=1, possibly while the page is already open
  useEffect(() => {
    if (params.get('new') !== '1') return
    setCreateKey((k) => k + 1)
    setCreating({})
    updateParams((p) => p.delete('new'))
  }, [params, updateParams])

  // People links here with ?assignee=<id>
  useEffect(() => {
    const assignee = params.get('assignee')
    if (assignee === null) return
    setFilters((f) => ({ ...f, quick: 'all', assignee }))
    updateParams((p) => p.delete('assignee'))
  }, [params, updateParams])

  const taskId = params.get('task')
  const openTask = taskId ? tasks.find((t) => t.id === taskId) : undefined
  useEffect(() => {
    if (taskId && !tasks.some((t) => t.id === taskId)) {
      toast('That task no longer exists', { tone: 'warning', description: 'It may have been deleted. Showing all team tasks instead.' })
      updateParams((p) => p.delete('task'))
    }
  }, [taskId, tasks, updateParams])

  const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m])), [members])
  const filtered = useMemo(() => applyFilters(tasks, filters, me.id), [tasks, filters, me.id])
  const counts = useMemo(() => {
    const quicks: QuickFilter[] = ['all', 'mine', 'unassigned', 'overdue']
    return Object.fromEntries(quicks.map((q) => [q, applyFilters(tasks, { ...filters, quick: q }, me.id).length])) as Record<QuickFilter, number>
  }, [tasks, filters, me.id])

  const changeView = (v: View) => {
    setView(v)
    localStorage.setItem(VIEW_KEY, v)
  }
  const openCreate = (defaults: DraftDefaults = {}) => {
    setCreateKey((k) => k + 1)
    setCreating(defaults)
  }

  const closeCreate = useCallback(() => setCreating(null), [])
  const closeTask = useCallback(() => updateParams((p) => p.delete('task')), [updateParams])
  const onOpen = useCallback((id: string) => updateParams((p) => p.set('task', id)), [updateParams])
  const onMove = useCallback(
    (id: string, status: TeamTaskStatus) => {
      const task = useTeam.getState().tasks.find((t) => t.id === id)
      if (!task || task.status === status) return
      moveTask(id, status)
      toast(`Moved ${task.key} to ${STATUS_LABEL[status]}`)
    },
    [moveTask],
  )
  const boardHandlers: BoardHandlers = { onOpen, onMove, onCreate: (status) => openCreate({ status }) }
  const laneHandlers: LaneHandlers = {
    onOpen,
    onMove,
    onReassign: (id, assigneeId, status) => {
      const task = useTeam.getState().tasks.find((t) => t.id === id)
      if (!task) return
      if (task.assigneeId === assigneeId) return onMove(id, status)
      updateTask(id, { assigneeId, status })
      const assignee = assigneeId ? memberMap.get(assigneeId) : undefined
      if (assignee) announceAssignment({ ...task, assigneeId, status }, assignee, me, false)
      toast(assignee ? `Assigned ${task.key} to ${assignee.id === me.id ? 'you' : assignee.name}` : `Unassigned ${task.key}`, {
        description: task.status === status ? undefined : `It's now in ${STATUS_LABEL[status]}.`,
      })
    },
  }

  const filtersActive = filtered.length !== tasks.length

  return (
    <>
      <PageHeader
        title="Team tasks"
        description="Assign work, follow it through review and see who has room for more this week."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => openCreate()}>
            New task
          </Button>
        }
      />

      <TaskSummary tasks={tasks} today={today} />

      <Tabs<View>
        className="mb-4"
        value={view}
        onChange={changeView}
        items={[
          { value: 'board', label: <><Columns3 className="size-4" aria-hidden />Board</> },
          { value: 'list', label: <><List className="size-4" aria-hidden />List</> },
          { value: 'people', label: <><Users className="size-4" aria-hidden />By person</> },
        ]}
      />

      <div className="mb-4">
        <TaskFilterBar
          filters={filters}
          onChange={(patch) => setFilters((f) => ({ ...f, ...patch }))}
          members={members}
          projects={projects}
          labels={allLabels(tasks)}
          counts={counts}
        />
      </div>

      {tasks.length === 0 ? (
        <Panel>
          <EmptyState
            icon={<ClipboardList className="size-5" />}
            title="No team tasks yet"
            description="Create the first task and assign it to someone. They get a notification and a direct message."
            action={
              <Button icon={<Plus className="size-4" />} onClick={() => openCreate()}>
                New task
              </Button>
            }
          />
        </Panel>
      ) : filtered.length === 0 ? (
        <Panel>
          <EmptyState
            icon={<ClipboardList className="size-5" />}
            title="No tasks match these filters"
            description="Try another quick filter or clear the filters to see every task."
            action={
              <Button variant="secondary" onClick={() => setFilters(EMPTY_FILTERS)}>
                Clear filters
              </Button>
            }
          />
        </Panel>
      ) : view === 'board' ? (
        <TaskBoard tasks={filtered} members={memberMap} today={today} handlers={boardHandlers} />
      ) : view === 'list' ? (
        <TaskList tasks={filtered} members={memberMap} today={today} handlers={boardHandlers} />
      ) : (
        <TaskLanes tasks={filtered} allTasks={tasks} members={members} today={today} handlers={laneHandlers} />
      )}

      {filtersActive && filtered.length > 0 && (
        <p className="tnum mt-3 text-[12.5px] text-ink-3">
          Showing {filtered.length} of {tasks.length} tasks.
        </p>
      )}

      <TaskDialog key={createKey} open={creating !== null} defaults={creating ?? undefined} onClose={closeCreate} />
      {openTask && <TaskDrawer key={openTask.id} task={openTask} onClose={closeTask} />}
    </>
  )
}
