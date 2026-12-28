import { BLOCK_CATEGORIES, BLOCK_LABELS, useDaily, type BlockCategory } from '@/store/daily'
import { dateKey, fmtClock, fmtMinutes, minutesOfDay, parseDateKey } from '@/lib/utils'
import { dayLabel, resolveDate, resolveTime } from '../parse'
import { agendaFor, agendaLine, botIssues, dueItems, focusMinutesOn, persona, reportStatus, type DueItem } from '../workspace'
import { DATE_HINT, TIME_HINT, fail, numberOf, quoted, schema, str, whenLabel, type ActionDef } from './types'

function dueLine(d: DueItem, now: Date) {
  const label = dayLabel(d.due, now)
  if (d.kind === 'Exam') return `Exam: ${d.title}, ${label === 'today' || label === 'tomorrow' ? label : `on ${label}`}`
  return `${d.kind}: ${d.title}, ${d.overdue ? `overdue since ${label}` : `due ${label}`}`
}

const summarizeDay: ActionDef = {
  name: 'summarize_day',
  description: 'Summarize a day: agenda (sessions, time blocks, classes), what is due or overdue, bots that need attention and daily report status. Read-only.',
  input_schema: schema({ date: { type: 'string', description: `${DATE_HINT} Defaults to today.` } }),
  run: (input, { now }) => {
    const key = resolveDate(str(input, 'date'), now) ?? dateKey(now)
    const day = parseDateKey(key)
    const isToday = key === dateKey(now)
    const agenda = agendaFor(day)
    const nowMins = minutesOfDay(now)
    const upcoming = isToday ? agenda.filter((a) => a.end > nowMins) : agenda
    const lines: string[] = []
    const label = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(day)

    if (!agenda.length) lines.push(`${label}: nothing on the calendar.`)
    else if (isToday && !upcoming.length) lines.push(`${label}: all ${agenda.length} items on today's plan are behind you.`)
    else {
      lines.push(isToday ? `${label}: ${upcoming.length} of ${agenda.length} items still ahead.` : `${label}: ${agenda.length} items.`)
      upcoming.slice(0, 6).forEach((a) => lines.push(`- ${agendaLine(a)}`))
      if (upcoming.length > 6) lines.push(`- and ${upcoming.length - 6} more`)
    }

    const due = dueItems(now, 0)
    const dayDue = dueItems(now, Math.max(0, Math.round((day.getTime() - parseDateKey(dateKey(now)).getTime()) / 86400000))).filter((d) => d.due === key)
    const overdue = due.filter((d) => d.overdue)
    if (isToday) {
      const today = due.filter((d) => !d.overdue)
      if (overdue.length || today.length) {
        lines.push(`Due: ${today.length} today, ${overdue.length} overdue.`)
        ;[...overdue, ...today].slice(0, 5).forEach((d) => lines.push(`- ${dueLine(d, now)}`))
      } else lines.push('Nothing is due today or overdue.')
    } else if (dayDue.length) {
      lines.push(`Due that day: ${dayDue.map((d) => d.title).join('; ')}.`)
    }

    if (isToday) {
      const issues = botIssues(now)
      if (issues.length) lines.push(`Bots: ${issues.map((i) => `${i.bot.name} ${i.reason}`).join('; ')}.`)
      const reports = reportStatus(now)
      if (persona() === 'business' && reports.expectedToday) {
        lines.push(reports.mine ? 'Your daily report is in.' : `Your daily report isn't submitted yet (${reports.submittedCount} of ${reports.expectedCount} are in).`)
      }
      const focus = focusMinutesOn(now)
      if (focus) lines.push(`Focus so far: ${fmtMinutes(focus)}.`)
    }
    return { ok: true, result: lines.join('\n') }
  },
}

const listDue: ActionDef = {
  name: 'list_due',
  description: 'List open tasks, team tasks assigned to the person, assignments, exams, bills and invoices that are overdue or due soon. Read-only.',
  input_schema: schema({
    range: { type: 'string', enum: ['overdue', 'today', 'week'], description: 'overdue only, due today (and overdue), or the next 7 days (default).' },
  }),
  run: (input, { now }) => {
    const range = str(input, 'range') ?? 'week'
    const items = dueItems(now, range === 'week' ? 7 : 0)
    const today = dateKey(now)
    const picked = range === 'overdue' ? items.filter((d) => d.overdue) : range === 'today' ? items.filter((d) => d.overdue || d.due === today) : items
    if (!picked.length) {
      return { ok: true, result: range === 'overdue' ? 'Nothing is overdue.' : range === 'today' ? 'Nothing is due today and nothing is overdue.' : 'Nothing is due in the next 7 days.' }
    }
    const overdue = picked.filter((d) => d.overdue)
    const head =
      range === 'overdue'
        ? `${overdue.length} overdue:`
        : `${picked.length} ${range === 'today' ? 'due today or overdue' : 'due in the next 7 days'}${overdue.length ? `, ${overdue.length} of them overdue` : ''}:`
    const lines = picked.slice(0, 10).map((d) => `- ${dueLine(d, now)}`)
    if (picked.length > 10) lines.push(`- and ${picked.length - 10} more`)
    return { ok: true, result: [head, ...lines].join('\n') }
  },
}

const planTimeBlock: ActionDef = {
  name: 'plan_time_block',
  description: 'Add a time block to the daily planner, e.g. a focus block. Mentions any blocks it overlaps.',
  input_schema: schema(
    {
      title: { type: 'string', description: 'Short title, e.g. "Focus: pricing deck". Defaults to the category name.' },
      date: { type: 'string', description: `${DATE_HINT} Defaults to today.` },
      start: { type: 'string', description: `Start. ${TIME_HINT}` },
      end: { type: 'string', description: `End. ${TIME_HINT} Use either end or duration_minutes.` },
      duration_minutes: { type: 'integer', minimum: 5, maximum: 720, description: 'Length in minutes when no end is given. Defaults to 60.' },
      category: { type: 'string', enum: BLOCK_CATEGORIES, description: 'Block type. Defaults to focus.' },
    },
    ['start'],
  ),
  run: (input, { now }) => {
    const date = resolveDate(str(input, 'date'), now) ?? dateKey(now)
    const start = resolveTime(input.start, now)
    if (start === null) return fail('No valid start time. Give the start as HH:MM.')
    const endInput = resolveTime(input.end, now)
    const end = Math.min(1440, endInput ?? start + (numberOf(input, 'duration_minutes') ?? 60))
    if (end <= start) return fail('The end time has to be after the start time.')
    const raw = str(input, 'category') as BlockCategory | undefined
    const category: BlockCategory = raw && BLOCK_CATEGORIES.includes(raw) ? raw : 'focus'
    const title = str(input, 'title') ?? BLOCK_LABELS[category]
    const daily = useDaily.getState()
    const overlaps = daily.blocks.filter((b) => b.date === date && b.start < end && b.end > start)
    const block = daily.addBlock({ date, start, end, title, category, done: false })
    const when = whenLabel(date, start, end, now)
    const clash = overlaps.length ? ` It overlaps ${overlaps.slice(0, 2).map((b) => `${quoted(b.title)} (${fmtClock(b.start)}–${fmtClock(b.end)})`).join(' and ')}.` : ''
    return {
      ok: true,
      result: `Planned ${quoted(title)} ${when} (${fmtMinutes(end - start)}).${clash}`,
      chip: { label: `Planned ${quoted(title)} ${when}`, link: '/app/daily' },
      undo: () => useDaily.getState().deleteBlock(block.id),
    }
  },
}

const startFocus: ActionDef = {
  name: 'start_focus',
  description: 'Open the focus timer in the daily planner, optionally labelled with what the person will work on.',
  input_schema: schema({ label: { type: 'string', description: 'What the focus round is for.' } }),
  run: (input, { navigate }) => {
    const label = str(input, 'label')
    const daily = useDaily.getState()
    if (label && daily.timer.status === 'idle') daily.setTimerLabel(label)
    navigate('/app/daily?focus=1')
    return { ok: true, result: label ? `Opened the focus timer for ${quoted(label)}. Press start when you're ready.` : 'Opened the focus timer. Press start when you are ready.' }
  },
}

export const PAGES: Record<string, { path: string; label: string }> = {
  today: { path: '/app', label: 'Today' },
  assistant: { path: '/app/assistant', label: 'Assistant' },
  calendar: { path: '/app/calendar', label: 'Calendar' },
  meet: { path: '/app/meet', label: 'Meet' },
  messages: { path: '/app/messages', label: 'Messages' },
  people: { path: '/app/team', label: 'People' },
  team_tasks: { path: '/app/tasks', label: 'Team tasks' },
  reports: { path: '/app/reports', label: 'Daily reports' },
  analytics: { path: '/app/analytics', label: 'Analytics' },
  bots: { path: '/app/bots', label: 'Bot runner' },
  automations: { path: '/app/automations', label: 'Automations' },
  pcs: { path: '/app/pcs', label: 'Cloud PCs' },
  manager: { path: '/app/manager', label: 'Manager' },
  tracker: { path: '/app/tracker', label: 'Tracker' },
  daily: { path: '/app/daily', label: 'Daily planner' },
  settings: { path: '/app/settings', label: 'Settings' },
}

const openPage: ActionDef = {
  name: 'open_page',
  description: 'Navigate the app to a page.',
  input_schema: schema({ page: { type: 'string', enum: Object.keys(PAGES), description: 'Page to open.' } }, ['page']),
  run: (input, { navigate }) => {
    const page = PAGES[str(input, 'page') ?? '']
    if (!page) return fail(`Unknown page. Pick one of: ${Object.keys(PAGES).join(', ')}.`)
    navigate(page.path)
    return { ok: true, result: `Opened ${page.label}.` }
  },
}

export const DAY_ACTIONS = [summarizeDay, listDue, planTimeBlock, startFocus, openPage]
