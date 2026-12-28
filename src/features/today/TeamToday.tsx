import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowUpRight, CheckCircle2, ClipboardList, FileText, MessagesSquare } from 'lucide-react'
import { Avatar, ButtonLink, Panel, PanelHeader } from '@/components/ui'
import { SERIES } from '@/components/charts/Charts'
import { PRESENCE_LABEL, STATUS_LABEL, useMe, useTeam } from '@/store/team'
import { unreadCount, useMessages } from '@/store/messages'
import { useReports } from '@/store/reports'
import { cn, dateKey, fmtClock, fmtDate, parseDateKey } from '@/lib/utils'

const PRIORITY_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 } as const

/** What the team needs from you today: your tasks, your report, unread messages, who's around. */
export function TeamToday() {
  const me = useMe()
  const members = useTeam((s) => s.members)
  const tasks = useTeam((s) => s.tasks)
  const channels = useMessages((s) => s.channels)
  const messages = useMessages((s) => s.messages)
  const lastRead = useMessages((s) => s.lastRead)
  const reports = useReports((s) => s.reports)
  const settings = useReports((s) => s.settings)
  const todayKey = dateKey()
  const today = parseDateKey(todayKey)

  const mine = tasks
    .filter((t) => t.assigneeId === me.id && t.status !== 'done' && t.status !== 'backlog')
    .sort((a, b) => (a.due ?? '9999').localeCompare(b.due ?? '9999') || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])

  const reportDay = settings.days.includes(today.getDay()) && !settings.excluded.includes(me.id)
  const myReport = reports.find((r) => r.memberId === me.id && r.date === todayKey)
  const reported = reports.filter((r) => r.date === todayKey).length
  const expected = members.filter((m) => !settings.excluded.includes(m.id) && m.statusText !== 'Invite pending').length

  const visible = channels.filter((c) => c.kind === 'channel' || c.memberIds.includes(me.id))
  const unread = visible.map((c) => ({ c, n: unreadCount({ messages, lastRead }, c.id, me.id) })).filter((x) => x.n > 0)
  const unreadTotal = unread.reduce((n, x) => n + x.n, 0)

  const around = members.filter((m) => m.id !== me.id && (m.presence === 'online' || m.presence === 'busy'))

  return (
    <Panel className="flex flex-col">
      <PanelHeader
        title="Team today"
        actions={
          <Link to="/app/tasks" className="flex items-center gap-1 text-[13px] font-medium text-night hover:underline">
            Team tasks <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        }
      />

      <div className="flex items-start gap-3 border-b border-line-soft px-5 py-3.5">
        <FileText className={cn('mt-0.5 size-4 shrink-0', myReport ? 'text-good-text' : 'text-ink-3')} aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-[14px] text-ink">
            {myReport
              ? `Your report went in at ${fmtClock(new Date(myReport.submittedAt).getHours() * 60 + new Date(myReport.submittedAt).getMinutes())}`
              : reportDay
                ? 'Your daily report isn’t in yet'
                : 'No report expected today'}
          </p>
          <p className="tnum text-[12.5px] text-ink-3">
            {reported} of {expected} people have reported today
          </p>
        </div>
        {!myReport && reportDay && (
          <ButtonLink to="/app/reports?new=1" size="sm">
            Write report
          </ButtonLink>
        )}
      </div>

      <div className="border-b border-line-soft">
        <p className="flex items-center gap-2 px-5 pt-3 text-[12.5px] text-ink-3">
          <ClipboardList className="size-3.5" aria-hidden />
          Assigned to you, {mine.length} open
        </p>
        {mine.length === 0 ? (
          <p className="flex items-center gap-2 px-5 py-3 text-[13.5px] text-ink-2">
            <CheckCircle2 className="size-4 text-good-text" aria-hidden />
            Nothing assigned to you right now.
          </p>
        ) : (
          <ul className="py-1">
            {mine.slice(0, 4).map((t) => {
              const overdue = !!t.due && t.due < todayKey
              const dueToday = t.due === todayKey
              return (
                <li key={t.id}>
                  <Link to={`/app/tasks?task=${t.id}`} className="flex items-center gap-3 px-5 py-2 hover:bg-paper">
                    <span className="tnum w-16 shrink-0 text-[12px] text-ink-3">{t.key}</span>
                    <span className="min-w-0 flex-1 truncate text-[14px] text-ink">{t.title}</span>
                    <span className={cn('shrink-0 text-[12px]', overdue ? 'font-medium text-critical-text' : dueToday ? 'font-medium text-warn-text' : 'text-ink-3')}>
                      {overdue ? (
                        <span className="flex items-center gap-1">
                          <AlertTriangle className="size-3.5" aria-hidden />
                          Overdue
                        </span>
                      ) : dueToday ? (
                        'Due today'
                      ) : t.due ? (
                        fmtDate(parseDateKey(t.due), { weekday: 'short' })
                      ) : (
                        STATUS_LABEL[t.status]
                      )}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <Link to="/app/messages" className="flex items-center gap-3 border-b border-line-soft px-5 py-3 hover:bg-paper">
        <MessagesSquare className="size-4 shrink-0 text-ink-3" aria-hidden />
        <span className="min-w-0 flex-1 text-[14px] text-ink">
          {unreadTotal ? `${unreadTotal} unread in ${unread.map((x) => (x.c.kind === 'channel' ? `#${x.c.name}` : 'a direct message')).slice(0, 2).join(' and ')}${unread.length > 2 ? ` and ${unread.length - 2} more` : ''}` : 'You’re caught up on messages'}
        </span>
        <ArrowUpRight className="size-3.5 text-ink-3" aria-hidden />
      </Link>

      <div className="px-5 py-3.5">
        <p className="text-[12.5px] text-ink-3">{around.length ? `${around.length} teammates are around` : 'No teammates online right now'}</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {around.slice(0, 8).map((m) => (
            <li key={m.id}>
              <Link to={`/app/team?person=${m.id}`} title={`${m.name}, ${PRESENCE_LABEL[m.presence]}${m.statusText ? `: ${m.statusText}` : ''}`} className="relative block rounded-full">
                <Avatar name={m.name} size={30} color={SERIES[m.color % SERIES.length]} />
                <span
                  className={cn('absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-surface', m.presence === 'online' ? 'bg-good' : 'bg-critical')}
                  aria-hidden
                />
                <span className="sr-only">
                  {m.name}, {PRESENCE_LABEL[m.presence]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}
