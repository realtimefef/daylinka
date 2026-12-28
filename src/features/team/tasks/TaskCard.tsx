import { AlertCircle, ArrowRightLeft, MessageSquare } from 'lucide-react'
import { cn } from '@/lib/utils'
import { STATUS_LABEL, type TeamMember, type TeamTask, type TeamTaskStatus } from '@/store/team'
import { MemberAvatar } from '../components/Presence'
import { isOverdue } from '../lib/workload'
import { taskDragProps } from './dnd'
import { PRIORITY_META, STATUS_ORDER, fmtDue } from './meta'

export function PriorityTag({ priority, compact }: { priority: TeamTask['priority']; compact?: boolean }) {
  const meta = PRIORITY_META[priority]
  const Icon = meta.icon
  return (
    <span className={cn('inline-flex items-center gap-1 text-[12px] font-medium', meta.className)} title={`${meta.label} priority`}>
      <Icon className="size-3.5" aria-hidden />
      {compact ? <span className="sr-only">{meta.label} priority</span> : meta.label}
    </span>
  )
}

export function DueTag({ task, today }: { task: TeamTask; today: string }) {
  if (!task.due) return null
  if (isOverdue(task, today)) {
    return (
      <span className="tnum inline-flex items-center gap-1 text-[12px] font-medium text-critical-text">
        <AlertCircle className="size-3.5" aria-hidden />
        Overdue, {fmtDue(task.due)}
      </span>
    )
  }
  const isToday = task.due === today && task.status !== 'done'
  return (
    <span className={cn('tnum text-[12px]', isToday ? 'font-medium text-dawn-text' : 'text-ink-3')}>
      {isToday ? 'Due today' : `Due ${fmtDue(task.due)}`}
    </span>
  )
}

/** Keyboard and menu alternative to dragging: a native select styled as an icon button. */
export function MoveSelect({ task, onMove }: { task: TeamTask; onMove: (status: TeamTaskStatus) => void }) {
  return (
    <label className="relative grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-ink-3 focus-within:outline focus-within:outline-2 focus-within:outline-night hover:bg-ink/5 hover:text-ink" title="Move to another column">
      <ArrowRightLeft className="size-3.5" aria-hidden />
      <span className="sr-only">Move {task.key} to</span>
      <select value={task.status} onChange={(e) => onMove(e.target.value as TeamTaskStatus)} className="absolute inset-0 cursor-pointer opacity-0">
        {STATUS_ORDER.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABEL[s]}
          </option>
        ))}
      </select>
    </label>
  )
}

export function TaskCard({
  task,
  assignee,
  today,
  dragging,
  onOpen,
  onMove,
  onDragging,
  hideAssignee,
}: {
  task: TeamTask
  assignee?: TeamMember
  today: string
  dragging?: boolean
  onOpen: (id: string) => void
  onMove: (id: string, status: TeamTaskStatus) => void
  onDragging?: (id: string | null) => void
  hideAssignee?: boolean
}) {
  const showPriority = task.priority === 'urgent' || task.priority === 'high'
  return (
    <article
      {...taskDragProps(task.id, onDragging)}
      aria-label={`${task.key} ${task.title}`}
      className={cn(
        'group cursor-grab rounded-lg border border-line bg-surface px-3 py-2.5 transition-[opacity,border-color] hover:border-ink-3/40 active:cursor-grabbing',
        dragging && 'opacity-40',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="tnum text-[12px] text-ink-3">{task.key}</span>
        <div className="flex items-center gap-1">
          {showPriority && <PriorityTag priority={task.priority} />}
          <MoveSelect task={task} onMove={(s) => onMove(task.id, s)} />
        </div>
      </div>
      <button type="button" onClick={() => onOpen(task.id)} className="mt-0.5 block w-full text-left text-[13.5px] font-medium leading-snug text-ink hover:text-night">
        {task.title}
      </button>
      {task.labels.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1" aria-label="Labels">
          {task.labels.slice(0, 3).map((l) => (
            <li key={l} className="rounded bg-ink/[0.06] px-1.5 text-[11.5px] text-ink-2">
              {l}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-2.5 flex items-center gap-3">
        <DueTag task={task} today={today} />
        {task.estimateHours !== undefined && <span className="tnum text-[12px] text-ink-3">{task.estimateHours} h</span>}
        {task.comments.length > 0 && (
          <span className="tnum inline-flex items-center gap-1 text-[12px] text-ink-3" title={`${task.comments.length} comments`}>
            <MessageSquare className="size-3.5" aria-hidden />
            {task.comments.length}
            <span className="sr-only">comments</span>
          </span>
        )}
        {!hideAssignee && (
          <span className="ml-auto" title={assignee ? `Assigned to ${assignee.name}` : 'Unassigned'}>
            {assignee ? (
              <MemberAvatar member={assignee} size={22} presence={false} />
            ) : (
              <span className="grid size-[22px] place-items-center rounded-full border border-dashed border-ink-3/60" aria-hidden />
            )}
            <span className="sr-only">{assignee ? `Assigned to ${assignee.name}` : 'Unassigned'}</span>
          </span>
        )}
      </div>
    </article>
  )
}

/** One-line card for finished work in tight spaces. Still draggable and openable. */
export function CompactTaskCard({
  task,
  dragging,
  onOpen,
  onMove,
  onDragging,
}: {
  task: TeamTask
  dragging?: boolean
  onOpen: (id: string) => void
  onMove: (id: string, status: TeamTaskStatus) => void
  onDragging?: (id: string | null) => void
}) {
  return (
    <article
      {...taskDragProps(task.id, onDragging)}
      aria-label={`${task.key} ${task.title}`}
      className={cn('flex cursor-grab items-center gap-2 rounded-md border border-line-soft bg-surface py-1 pl-2.5 pr-1 active:cursor-grabbing', dragging && 'opacity-40')}
    >
      <span className="tnum shrink-0 text-[11.5px] text-ink-3">{task.key}</span>
      <button type="button" onClick={() => onOpen(task.id)} title={task.title} className="min-w-0 flex-1 truncate text-left text-[12.5px] text-ink-2 hover:text-night">
        {task.title}
      </button>
      <MoveSelect task={task} onMove={(s) => onMove(task.id, s)} />
    </article>
  )
}
