import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ChevronDown, Clock, ListPlus, MessageSquare } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { cn, fmtClock, relativeTime } from '@/lib/utils'
import { MOOD_LABEL, useReports, type DailyReport, type ReportSettings } from '@/store/reports'
import type { TeamMember, TeamTask } from '@/store/team'
import { MemberAvatar } from './MemberAvatar'
import { sentLate } from './stats'

interface ReportItemProps {
  report: DailyReport
  member: TeamMember
  members: TeamMember[]
  tasks: TeamTask[]
  settings: ReportSettings
  meId: string
  expanded: boolean
  onToggle: () => void
  onCreateTask: () => void
  onMessage: () => void
  /** Key of the task already made from this blocker */
  blockerTaskKey?: string
}

function Section({ title, children }: { title: string; children: string }) {
  return (
    <div className="min-w-0">
      <h4 className="text-[12.5px] font-medium text-ink-3">{title}</h4>
      <p className="mt-1 whitespace-pre-line text-[14px] text-ink">{children || 'Nothing listed.'}</p>
    </div>
  )
}

/** One person's report: a summary row that expands into the full report, blocker actions and comments. */
export function ReportItem({ report, member, members, tasks, settings, meId, expanded, onToggle, onCreateTask, onMessage, blockerTaskKey }: ReportItemProps) {
  const comment = useReports((s) => s.comment)
  const [draft, setDraft] = useState('')
  const sent = new Date(report.submittedAt)
  const blocked = !!report.blockers.trim()
  const late = sentLate(report, settings)
  const bodyId = `report-${report.id}`
  const linked = report.taskIds.map((id) => tasks.find((t) => t.id === id)).filter((t): t is TeamTask => !!t)
  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? 'Someone'
  const manager = member.managerId ? members.find((m) => m.id === member.managerId) : undefined

  const addComment = () => {
    if (!draft.trim()) return
    comment(report.id, meId, draft.trim())
    setDraft('')
  }

  return (
    <li>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={bodyId}
        className="flex w-full items-center gap-3 px-5 py-3.5 text-left hover:bg-ink/[0.025]"
      >
        <MemberAvatar member={member} size={34} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-medium text-ink">{member.name}</span>
          <span className="block truncate text-[12.5px] text-ink-3">{expanded ? member.title : report.done.split('\n')[0]}</span>
        </span>
        <span className="hidden shrink-0 items-center gap-2 sm:flex">
          {blocked && (
            <Badge tone="warn">
              <AlertTriangle className="size-3.5" aria-hidden />
              Blocked
            </Badge>
          )}
          {late && (
            <Badge>
              <Clock className="size-3.5" aria-hidden />
              Sent late
            </Badge>
          )}
          <span className="tnum w-12 text-right text-[12.5px] text-ink-3">{fmtClock(sent.getHours() * 60 + sent.getMinutes())}</span>
        </span>
        <ChevronDown className={cn('size-4 shrink-0 text-ink-3 transition-transform', expanded && 'rotate-180')} aria-hidden />
      </button>

      {expanded && (
        <div id={bodyId} className="flex flex-col gap-4 px-5 pb-5 sm:pl-[68px]">
          <div className="flex flex-wrap gap-2 sm:hidden">
            {blocked && (
              <Badge tone="warn">
                <AlertTriangle className="size-3.5" aria-hidden />
                Blocked
              </Badge>
            )}
            {late && (
              <Badge>
                <Clock className="size-3.5" aria-hidden />
                Sent late
              </Badge>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Section title="Done">{report.done}</Section>
            <Section title="Next">{report.next}</Section>
          </div>

          {blocked && (
            <div className="rounded-[var(--radius-control)] border border-warn/40 bg-warn-soft px-4 py-3">
              <p className="flex items-start gap-2 text-[14px] text-ink">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn-text" aria-hidden />
                <span>
                  <span className="font-medium text-warn-text">Blocker: </span>
                  {report.blockers}
                </span>
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 pl-6">
                {blockerTaskKey ? (
                  <Link to="/app/tasks" className="text-[13px] font-medium text-night underline-offset-2 hover:underline">
                    Task {blockerTaskKey} created
                  </Link>
                ) : (
                  <Button size="sm" variant="secondary" icon={<ListPlus className="size-4" aria-hidden />} onClick={onCreateTask}>
                    Create task from blocker
                  </Button>
                )}
                {member.id !== meId && (
                  <Button size="sm" variant="ghost" icon={<MessageSquare className="size-4" aria-hidden />} onClick={onMessage}>
                    Message {member.name.split(' ')[0]}
                  </Button>
                )}
                {!blockerTaskKey && <span className="text-[12.5px] text-ink-3">Assigns it to {!manager || manager.id === meId ? 'you' : manager.name}.</span>}
              </div>
            </div>
          )}

          <dl className="flex flex-wrap gap-x-6 gap-y-1 text-[13px]">
            <div className="flex gap-1.5">
              <dt className="text-ink-3">Mood</dt>
              <dd className="text-ink">{MOOD_LABEL[report.mood]}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-ink-3">Hours</dt>
              <dd className="tnum text-ink">{report.hours}</dd>
            </div>
            {linked.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                <dt className="text-ink-3">Tasks</dt>
                <dd className="tnum text-ink">{linked.map((t) => t.key).join(', ')}</dd>
              </div>
            )}
          </dl>

          <div className="border-t border-line-soft pt-3">
            {report.comments.length > 0 && (
              <ul className="mb-3 flex flex-col gap-2.5">
                {report.comments.map((c) => (
                  <li key={c.id} className="text-[13.5px]">
                    <span className="font-medium text-ink">{nameOf(c.authorId)}</span>{' '}
                    <span className="text-[12px] text-ink-3">{relativeTime(c.at)}</span>
                    <p className="text-ink-2">{c.text}</p>
                  </li>
                ))}
              </ul>
            )}
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                addComment()
              }}
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                aria-label={`Comment on ${member.name}'s report`}
                placeholder="Add a comment"
                className="h-9 min-w-0 flex-1 rounded-[var(--radius-control)] border border-line bg-surface px-3 text-[13.5px] text-ink placeholder:text-ink-3/70 focus:border-night focus:outline-none focus:ring-2 focus:ring-night/15"
              />
              <Button type="submit" size="sm" variant="secondary" disabled={!draft.trim()}>
                Comment
              </Button>
            </form>
          </div>
        </div>
      )}
    </li>
  )
}
