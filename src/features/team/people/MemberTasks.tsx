import { Link } from 'react-router-dom'
import { dateKey } from '@/lib/utils'
import { STATUS_LABEL, useTeam, type TeamMember } from '@/store/team'
import { isOpen } from '../lib/workload'
import { byPriorityThenDue, taskPath } from '../tasks/meta'
import { DueTag, PriorityTag } from '../tasks/TaskCard'

const LIMIT = 6

export function MemberTasks({ member }: { member: TeamMember }) {
  const tasks = useTeam((s) => s.tasks)
  const open = tasks.filter((t) => t.assigneeId === member.id && isOpen(t)).sort(byPriorityThenDue)
  const today = dateKey()

  if (!open.length) return <p className="text-[13.5px] text-ink-3">Nothing open. Use Assign task to give {member.name.split(' ')[0]} something to work on.</p>

  return (
    <>
      <ul className="divide-y divide-line-soft rounded-lg border border-line-soft">
        {open.slice(0, LIMIT).map((t) => (
          <li key={t.id}>
            <Link to={taskPath(t.id)} className="flex flex-col gap-1 px-3 py-2.5 hover:bg-ink/[0.03] sm:flex-row sm:items-center sm:gap-3">
              <span className="tnum w-16 shrink-0 text-[12px] text-ink-3">{t.key}</span>
              <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-ink">{t.title}</span>
              <span className="flex shrink-0 items-center gap-3">
                <span className="text-[12px] text-ink-3">{STATUS_LABEL[t.status]}</span>
                {(t.priority === 'urgent' || t.priority === 'high') && <PriorityTag priority={t.priority} />}
                <DueTag task={t} today={today} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link to={`/app/tasks?assignee=${encodeURIComponent(member.id)}`} className="mt-3 inline-block text-[13px] font-medium text-night hover:underline">
        {open.length > LIMIT ? `See all ${open.length} open tasks in Team tasks` : 'Open in Team tasks'}
      </Link>
    </>
  )
}
