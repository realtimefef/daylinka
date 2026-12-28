import { useState } from 'react'
import { Plus } from 'lucide-react'
import { IconButton, Panel } from '@/components/ui'
import { cn } from '@/lib/utils'
import { STATUS_LABEL, type TeamMember, type TeamTask, type TeamTaskStatus } from '@/store/team'
import { useTaskDrop } from './dnd'
import { STATUS_ORDER, byPriorityThenDue } from './meta'
import { CompactTaskCard, TaskCard } from './TaskCard'

const DONE_LIMIT = 12

export interface BoardHandlers {
  onOpen: (id: string) => void
  onMove: (id: string, status: TeamTaskStatus) => void
  onCreate: (status: TeamTaskStatus) => void
}

function Column({
  status,
  tasks,
  members,
  today,
  dragging,
  setDragging,
  handlers,
}: {
  status: TeamTaskStatus
  tasks: TeamTask[]
  members: Map<string, TeamMember>
  today: string
  dragging: string | null
  setDragging: (id: string | null) => void
  handlers: BoardHandlers
}) {
  const [showAll, setShowAll] = useState(false)
  const [over, dropProps] = useTaskDrop((id) => handlers.onMove(id, status))
  const sorted =
    status === 'done'
      ? [...tasks].sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))
      : [...tasks].sort(byPriorityThenDue)
  const visible = status === 'done' && !showAll ? sorted.slice(0, DONE_LIMIT) : sorted
  const hours = tasks.reduce((a, t) => a + (t.estimateHours ?? 0), 0)
  const headingId = `col-${status}`

  return (
    <section aria-labelledby={headingId} className="flex min-w-0 snap-start flex-col">
      <header className="flex items-center gap-2 px-3 pb-2 pt-3">
        <h3 id={headingId} className="text-[13.5px] font-semibold text-ink">
          {STATUS_LABEL[status]}
        </h3>
        <span className="tnum rounded bg-ink/[0.06] px-1.5 text-[11.5px] text-ink-3">{tasks.length}</span>
        {hours > 0 && status !== 'done' && <span className="tnum text-[12px] text-ink-3">{hours} h</span>}
        <IconButton label={`Add a task to ${STATUS_LABEL[status]}`} size="icon-sm" className="ml-auto" onClick={() => handlers.onCreate(status)}>
          <Plus className="size-4" />
        </IconButton>
      </header>
      <div
        {...dropProps}
        className={cn(
          'flex min-h-[160px] flex-1 flex-col gap-2 rounded-lg p-2 transition-colors',
          over ? 'bg-night-soft outline-2 outline-dashed outline-night/50' : 'bg-paper',
        )}
      >
        {visible.map((t) =>
          status === 'done' ? (
            <CompactTaskCard key={t.id} task={t} dragging={dragging === t.id} onDragging={setDragging} onOpen={handlers.onOpen} onMove={handlers.onMove} />
          ) : (
            <TaskCard
              key={t.id}
              task={t}
              assignee={t.assigneeId ? members.get(t.assigneeId) : undefined}
              today={today}
              dragging={dragging === t.id}
              onDragging={setDragging}
              onOpen={handlers.onOpen}
              onMove={handlers.onMove}
            />
          ),
        )}
        {tasks.length === 0 && <p className="px-2 py-6 text-center text-[12.5px] text-ink-3">Drop a task here or use its move menu.</p>}
        {status === 'done' && sorted.length > DONE_LIMIT && (
          <button type="button" onClick={() => setShowAll((v) => !v)} className="rounded-md px-2 py-1.5 text-[12.5px] font-medium text-night hover:bg-night-soft">
            {showAll ? 'Show the latest only' : `Show all ${sorted.length} done tasks`}
          </button>
        )}
      </div>
    </section>
  )
}

export function TaskBoard({ tasks, members, today, handlers }: { tasks: TeamTask[]; members: Map<string, TeamMember>; today: string; handlers: BoardHandlers }) {
  const [dragging, setDragging] = useState<string | null>(null)
  return (
    <Panel className="p-2">
      <div className="relative grid snap-x auto-cols-[minmax(250px,1fr)] grid-flow-col gap-2 overflow-x-auto pb-1">
        {STATUS_ORDER.map((s) => (
          <Column
            key={s}
            status={s}
            tasks={tasks.filter((t) => t.status === s)}
            members={members}
            today={today}
            dragging={dragging}
            setDragging={setDragging}
            handlers={handlers}
          />
        ))}
      </div>
    </Panel>
  )
}
