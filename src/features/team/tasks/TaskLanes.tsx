import { useState } from 'react'
import { AlertTriangle, UserRound } from 'lucide-react'
import { Panel, Progress } from '@/components/ui'
import { addDays, cn } from '@/lib/utils'
import { STATUS_LABEL, type TeamMember, type TeamTask, type TeamTaskStatus } from '@/store/team'
import { MemberAvatar, PresenceLabel } from '../components/Presence'
import { fmtHours, workloadFor } from '../lib/workload'
import { useTaskDrop } from './dnd'
import { STATUS_ORDER, byPriorityThenDue } from './meta'
import { CompactTaskCard, TaskCard } from './TaskCard'

const GRID = 'grid grid-cols-[220px_repeat(5,minmax(210px,1fr))]'

export interface LaneHandlers {
  onOpen: (id: string) => void
  onMove: (id: string, status: TeamTaskStatus) => void
  /** Dropped into another person's lane: reassign and move */
  onReassign: (id: string, assigneeId: string | undefined, status: TeamTaskStatus) => void
}

function Cell({
  tasks,
  assigneeId,
  status,
  today,
  dragging,
  setDragging,
  handlers,
}: {
  tasks: TeamTask[]
  assigneeId: string | undefined
  status: TeamTaskStatus
  today: string
  dragging: string | null
  setDragging: (id: string | null) => void
  handlers: LaneHandlers
}) {
  const [over, dropProps] = useTaskDrop((id) => handlers.onReassign(id, assigneeId, status))
  return (
    <div
      {...dropProps}
      className={cn('flex min-h-[72px] flex-col gap-1.5 rounded-lg p-1.5 transition-colors', over ? 'bg-night-soft outline-2 outline-dashed outline-night/50' : 'bg-paper/60')}
    >
      <span className="sr-only">{STATUS_LABEL[status]}</span>
      {tasks.map((t) =>
        status === 'done' ? (
          <CompactTaskCard key={t.id} task={t} dragging={dragging === t.id} onDragging={setDragging} onOpen={handlers.onOpen} onMove={handlers.onMove} />
        ) : (
          <TaskCard key={t.id} task={t} today={today} hideAssignee dragging={dragging === t.id} onDragging={setDragging} onOpen={handlers.onOpen} onMove={handlers.onMove} />
        ),
      )}
    </div>
  )
}

export function TaskLanes({
  tasks,
  allTasks,
  members,
  today,
  handlers,
}: {
  tasks: TeamTask[]
  /** Unfiltered tasks, for workload */
  allTasks: TeamTask[]
  members: TeamMember[]
  today: string
  handlers: LaneHandlers
}) {
  const [dragging, setDragging] = useState<string | null>(null)
  const recent = addDays(new Date(), -7).toISOString()
  const shown = tasks.filter((t) => t.status !== 'done' || (t.completedAt ?? '') >= recent)
  const people = members.filter((m) => shown.some((t) => t.assigneeId === m.id)).sort((a, b) => a.name.localeCompare(b.name))
  const lanes: { id: string | undefined; member?: TeamMember }[] = [...people.map((m) => ({ id: m.id, member: m })), ...(shown.some((t) => !t.assigneeId) ? [{ id: undefined }] : [])]

  return (
    <Panel className="overflow-hidden">
      <div className="relative overflow-x-auto">
        <div className="min-w-[1300px]">
          <div className={cn(GRID, 'gap-2 border-b border-line-soft px-3 py-2 text-[12.5px] font-medium text-ink-3')} aria-hidden>
            <span>Person</span>
            {STATUS_ORDER.map((s) => (
              <span key={s}>{s === 'done' ? 'Done in the last 7 days' : STATUS_LABEL[s]}</span>
            ))}
          </div>
          <ul className="divide-y divide-line-soft">
            {lanes.map((lane) => {
              const laneTasks = shown.filter((t) => t.assigneeId === lane.id)
              const load = lane.member ? workloadFor(lane.member, allTasks) : null
              return (
                <li key={lane.id ?? 'unassigned'} className={cn(GRID, 'gap-2 px-3 py-3')} aria-label={lane.member ? lane.member.name : 'Unassigned'}>
                  <div className="flex min-w-0 flex-col gap-2 pr-2">
                    {lane.member ? (
                      <>
                        <div className="flex items-center gap-2.5">
                          <MemberAvatar member={lane.member} size={30} />
                          <div className="min-w-0">
                            <p className="truncate text-[13.5px] font-medium text-ink">{lane.member.name}</p>
                            <PresenceLabel presence={lane.member.presence} className="text-[12px]" />
                          </div>
                        </div>
                        {load && (
                          <div>
                            <Progress value={load.pct} tone={load.over ? 'critical' : 'night'} label={`${lane.member.name} workload`} />
                            <p className={cn('tnum mt-1 flex items-center gap-1 text-[12px]', load.over ? 'font-medium text-critical-text' : 'text-ink-3')}>
                              {load.over && <AlertTriangle className="size-3.5" aria-hidden />}
                              {fmtHours(load.hours)} of {load.capacity} h{load.over ? ', over capacity' : ' this week'}
                            </p>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-[30px] place-items-center rounded-full border border-dashed border-ink-3/60 text-ink-3">
                          <UserRound className="size-4" aria-hidden />
                        </span>
                        <div>
                          <p className="text-[13.5px] font-medium text-ink">Unassigned</p>
                          <p className="text-[12px] text-ink-3">Drag to a person to assign</p>
                        </div>
                      </div>
                    )}
                  </div>
                  {STATUS_ORDER.map((s) => (
                    <Cell
                      key={s}
                      status={s}
                      assigneeId={lane.id}
                      tasks={laneTasks.filter((t) => t.status === s).sort(byPriorityThenDue)}
                      today={today}
                      dragging={dragging}
                      setDragging={setDragging}
                      handlers={handlers}
                    />
                  ))}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </Panel>
  )
}
