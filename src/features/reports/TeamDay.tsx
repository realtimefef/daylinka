import { useCallback, useMemo, useState } from 'react'
import { AlertTriangle, ChevronLeft, ChevronRight, Clock, Download, FileText, Send } from 'lucide-react'
import { Badge, Button, EmptyState, IconButton, Panel, PanelHeader, Progress, toast } from '@/components/ui'
import { MenuItem, Popover } from '@/components/ui/Popover'
import { addDays, dateKey, fmtClock, parseDateKey } from '@/lib/utils'
import { useMessages } from '@/store/messages'
import { expectedReporterIds, isPastDue, isReportDay, missingReporterIds, useReports } from '@/store/reports'
import { useMe, useTeam, type TeamMember } from '@/store/team'
import { createBlockerTask, findBlockerTask } from './blockerTask'
import { longDate, moodText, reportDigest, reportsCsvRows, reportsMarkdown } from './digest'
import { downloadFile, firstName, toCsv } from './download'
import { MemberAvatar } from './MemberAvatar'
import { MessageDialog, type MessageTarget } from './MessageDialog'
import { ReportItem } from './ReportItem'

/** Everyone's reports for one date: who sent, who hasn't, blockers, comments and exports. */
export function TeamDay({ date, onDate, onWriteMine }: { date: string; onDate: (d: string) => void; onWriteMine: () => void }) {
  const me = useMe()
  const members = useTeam((s) => s.members)
  const tasks = useTeam((s) => s.tasks)
  const reports = useReports((s) => s.reports)
  const settings = useReports((s) => s.settings)
  const sendMessage = useMessages((s) => s.sendMessage)
  const openDm = useMessages((s) => s.openDm)
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const [messageTo, setMessageTo] = useState<MessageTarget | null>(null)
  const closeMessage = useCallback(() => setMessageTo(null), [])

  const today = dateKey()
  const byId = (id: string) => members.find((m) => m.id === id)
  const day = useMemo(
    () =>
      reports
        .filter((r) => r.date === date && members.some((m) => m.id === r.memberId))
        .sort((a, b) => Number(!!b.blockers.trim()) - Number(!!a.blockers.trim()) || a.submittedAt.localeCompare(b.submittedAt)),
    [reports, date, members],
  )
  const ids = members.map((m) => m.id)
  const expected = expectedReporterIds(ids, settings)
  const missing = missingReporterIds(ids, reports, settings, date).map(byId).filter((m): m is TeamMember => !!m)
  const pastDue = isPastDue(settings, date)
  const blocked = day.filter((r) => r.blockers.trim())
  const avgMood = day.length ? day.reduce((a, r) => a + r.mood, 0) / day.length : null
  const reportDay = isReportDay(settings, parseDateKey(date))
  const defaultOpen = day.length <= 3
  const isOpen = (id: string, hasBlocker: boolean) => open[id] ?? (defaultOpen || hasBlocker)
  const allOpen = day.every((r) => isOpen(r.id, !!r.blockers.trim()))
  const taskKey = (id: string) => tasks.find((t) => t.id === id)?.key
  const input = { reports, members, settings }

  const shift = (days: number) => {
    const next = dateKey(addDays(parseDateKey(date), days))
    if (next <= today) onDate(next)
  }

  const exportFile = (kind: 'md' | 'csv') => {
    if (kind === 'md') downloadFile(`daily-reports-${date}.md`, reportsMarkdown(date, input, taskKey), 'text/markdown;charset=utf-8')
    else downloadFile(`daily-reports-${date}.csv`, toCsv(reportsCsvRows(date, input, taskKey)), 'text/csv;charset=utf-8')
    toast(kind === 'md' ? 'Markdown downloaded' : 'CSV downloaded', { tone: 'success', description: `${day.length} ${day.length === 1 ? 'report' : 'reports'} for ${longDate(date)}.` })
  }

  const postSummary = () => {
    sendMessage('ch-general', me.id, reportDigest(date, input))
    toast('Summary posted to #general', { tone: 'success' })
  }

  const remind = (m: TeamMember) => {
    const ch = openDm([me.id, m.id])
    sendMessage(ch.id, me.id, `Hi ${firstName(m.name)}, could you send your daily report for ${date === today ? 'today' : longDate(date)} when you have a moment?`)
    toast(`Reminder sent to ${m.name}`, { tone: 'success' })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <IconButton label="Previous day" size="icon-sm" onClick={() => shift(-1)}>
            <ChevronLeft className="size-4" />
          </IconButton>
          <label className="sr-only" htmlFor="report-date">
            Report date
          </label>
          <input
            id="report-date"
            type="date"
            value={date}
            max={today}
            onChange={(e) => e.target.value && e.target.value <= today && onDate(e.target.value)}
            className="tnum h-8 rounded-[var(--radius-control)] border border-line bg-surface px-2 text-[13.5px] text-ink focus:border-night focus:outline-none focus:ring-2 focus:ring-night/15"
          />
          <IconButton label="Next day" size="icon-sm" onClick={() => shift(1)} disabled={date >= today}>
            <ChevronRight className="size-4" />
          </IconButton>
          {date !== today && (
            <Button size="sm" variant="ghost" onClick={() => onDate(today)}>
              Today
            </Button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Popover
            trigger={({ toggle, open: o }) => (
              <Button size="sm" variant="secondary" icon={<Download className="size-4" aria-hidden />} onClick={toggle} aria-expanded={o} disabled={!day.length}>
                Export
              </Button>
            )}
          >
            {(close) => (
              <>
                <MenuItem
                  icon={<FileText className="size-4" />}
                  onClick={() => {
                    exportFile('md')
                    close()
                  }}
                >
                  Download as Markdown
                </MenuItem>
                <MenuItem
                  icon={<Download className="size-4" />}
                  onClick={() => {
                    exportFile('csv')
                    close()
                  }}
                >
                  Download as CSV
                </MenuItem>
              </>
            )}
          </Popover>
          <Button size="sm" variant="secondary" icon={<Send className="size-4" aria-hidden />} onClick={postSummary} disabled={!day.length && !missing.length}>
            Post summary to #general
          </Button>
        </div>
      </div>

      <Panel className="grid grid-cols-2 divide-line-soft sm:grid-cols-4 sm:divide-x">
        <div className="px-5 py-4">
          <p className="text-[13px] text-ink-3">Sent</p>
          <p className="mt-1 text-[22px] font-semibold leading-none text-ink stretch-wide">
            {day.length} <span className="text-[14px] font-normal text-ink-3">of {expected.length}</span>
          </p>
          <Progress value={expected.length ? (day.length / expected.length) * 100 : 0} className="mt-2.5" label="Share of reports sent" />
        </div>
        <div className="px-5 py-4">
          <p className="text-[13px] text-ink-3">Not sent</p>
          <p className="mt-1 text-[22px] font-semibold leading-none text-ink stretch-wide">{missing.length}</p>
          <p className="tnum mt-2 text-[12.5px] text-ink-3">{pastDue ? (missing.length ? 'All late' : 'Everyone is in') : `Due by ${fmtClock(settings.dueBy)}`}</p>
        </div>
        <div className="px-5 py-4">
          <p className="text-[13px] text-ink-3">Blockers</p>
          <p className="mt-1 text-[22px] font-semibold leading-none text-ink stretch-wide">{blocked.length}</p>
          <p className="mt-2 text-[12.5px] text-ink-3">{blocked.length ? 'Listed first below' : 'Nothing in the way'}</p>
        </div>
        <div className="px-5 py-4">
          <p className="text-[13px] text-ink-3">Average mood</p>
          <p className="mt-1 text-[22px] font-semibold leading-none text-ink stretch-wide">{avgMood ? moodText(avgMood).split(' (')[0] : 'None yet'}</p>
          <p className="tnum mt-2 text-[12.5px] text-ink-3">{avgMood ? `${avgMood.toFixed(1)} of 5` : 'From sent reports'}</p>
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Panel>
          <PanelHeader
            title={`Reports for ${longDate(date)}`}
            description={reportDay ? undefined : 'Reports aren’t expected on this day, but anyone can still send one.'}
            actions={
              day.length > 1 ? (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setOpen(Object.fromEntries(day.map((r) => [r.id, !allOpen])))}
                >
                  {allOpen ? 'Collapse all' : 'Expand all'}
                </Button>
              ) : undefined
            }
          />
          {day.length === 0 ? (
            <EmptyState
              icon={<FileText className="size-5" aria-hidden />}
              title="No reports for this day"
              description={date === today ? 'Reports show up here as people send them. Start with yours.' : 'Nobody sent a report for this date. Pick another day.'}
              action={date === today ? <Button onClick={onWriteMine}>Write my report</Button> : undefined}
            />
          ) : (
            <ul className="divide-y divide-line-soft">
              {day.map((r) => {
                const member = byId(r.memberId)!
                const hasBlocker = !!r.blockers.trim()
                const existing = hasBlocker ? findBlockerTask(tasks, member, r) : undefined
                return (
                  <ReportItem
                    key={r.id}
                    report={r}
                    member={member}
                    members={members}
                    tasks={tasks}
                    settings={settings}
                    meId={me.id}
                    expanded={isOpen(r.id, hasBlocker)}
                    onToggle={() => setOpen((o) => ({ ...o, [r.id]: !isOpen(r.id, hasBlocker) }))}
                    blockerTaskKey={existing?.key}
                    onCreateTask={() => {
                      const task = createBlockerTask(r, member, me.id)
                      const assignee = byId(task.assigneeId ?? '')
                      toast('Task created', { tone: 'success', description: `${task.key} is assigned to ${assignee?.id === me.id ? 'you' : assignee?.name ?? 'you'}.` })
                    }}
                    onMessage={() =>
                      setMessageTo({
                        member,
                        text: `Hi ${firstName(member.name)}, saw your blocker: "${r.blockers.trim()}". How can I help?`,
                        link: { kind: 'report', id: r.id, label: `${member.name}'s daily report` },
                      })
                    }
                  />
                )
              })}
            </ul>
          )}
        </Panel>

        <aside className="flex flex-col gap-6">
          {blocked.length > 0 && (
            <Panel>
              <PanelHeader title="Blockers" description="People waiting on something to move." />
              <ul className="divide-y divide-line-soft">
                {blocked.map((r) => {
                  const m = byId(r.memberId)!
                  return (
                    <li key={r.id} className="flex gap-3 px-5 py-3">
                      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn-text" aria-hidden />
                      <div className="min-w-0 text-[13.5px]">
                        <p className="font-medium text-ink">{m.name}</p>
                        <p className="text-ink-2">{r.blockers}</p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </Panel>
          )}
          <Panel>
            <PanelHeader title="Not sent" description={reportDay ? `Due by ${fmtClock(settings.dueBy)}` : 'Not a report day'} />
            {missing.length === 0 ? (
              <p className="px-5 py-4 text-[13.5px] text-ink-3">{reportDay ? 'Everyone expected has sent a report.' : 'No reports are expected on this day.'}</p>
            ) : (
              <ul className="divide-y divide-line-soft">
                {missing.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 px-5 py-2.5">
                    <MemberAvatar member={m} size={28} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-medium text-ink">{m.id === me.id ? `${m.name} (you)` : m.name}</p>
                      {pastDue ? (
                        <Badge tone="critical" className="mt-0.5">
                          <Clock className="size-3.5" aria-hidden />
                          Late
                        </Badge>
                      ) : (
                        <p className="text-[12px] text-ink-3">Not sent yet</p>
                      )}
                    </div>
                    {m.id === me.id ? (
                      date === today && (
                        <Button size="sm" variant="secondary" onClick={onWriteMine}>
                          Write it
                        </Button>
                      )
                    ) : (
                      <Button size="sm" variant="ghost" onClick={() => remind(m)}>
                        Remind
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </aside>
      </div>

      <MessageDialog target={messageTo} onClose={closeMessage} />
    </div>
  )
}
