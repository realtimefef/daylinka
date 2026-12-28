import { useMemo } from 'react'
import { useAuth } from '@/store/auth'
import { useCalendarPrefs } from '@/store/calendar'
import { useCompute } from '@/store/compute'
import { useDaily } from '@/store/daily'
import { useManager } from '@/store/manager'
import { useMe, useTeam } from '@/store/team'
import { buildEvents } from './events'
import type { CalendarView, Range } from './dates'
import { useMeetData } from './meetAdapter'

/** All calendar events for the visible range, honoring the workspace mode, team scope and source filter. */
export function useCalendarEvents(range: Range, view: CalendarView, now: Date) {
  const mode = useAuth((s) => s.user?.persona ?? 'personal')
  const me = useMe()
  const { hidden, teamScope } = useCalendarPrefs()
  const { rooms, sessions } = useMeetData()
  const blocks = useDaily((s) => s.blocks)
  const teamTasks = useTeam((s) => s.tasks)
  const members = useTeam((s) => s.members)
  const tasks = useManager((s) => s.tasks)
  const courses = useManager((s) => s.courses)
  const assignments = useManager((s) => s.assignments)
  const exams = useManager((s) => s.exams)
  const bills = useManager((s) => s.bills)
  const invoices = useManager((s) => s.invoices)
  const clients = useManager((s) => s.clients)
  const dates = useManager((s) => s.dates)
  const bots = useCompute((s) => s.bots)
  // Re-derive overdue flags once a day, not on every clock tick
  const today = now.toDateString()

  const all = useMemo(
    () =>
      buildEvents(range, view, {
        mode,
        meId: me.id,
        teamScope,
        now: new Date(),
        sessions,
        rooms,
        blocks,
        teamTasks,
        members,
        tasks,
        courses,
        assignments,
        exams,
        bills,
        invoices,
        clients,
        dates,
        bots,
      }),
    [range.start.getTime(), range.end.getTime(), view, mode, me.id, teamScope, sessions, rooms, blocks, teamTasks, members, tasks, courses, assignments, exams, bills, invoices, clients, dates, bots, today],
  )
  const visible = useMemo(() => all.filter((e) => !hidden.includes(e.source)), [all, hidden])
  return { all, visible, mode }
}
