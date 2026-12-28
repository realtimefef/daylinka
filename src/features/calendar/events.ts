import type { Persona } from '@/store/auth'
import type { Bot } from '@/store/compute'
import { BLOCK_LABELS, type TimeBlock } from '@/store/daily'
import { invoiceState, type Assignment, type Bill, type Client, type Course, type Exam, type ImportantDate, type Invoice, type Task } from '@/store/manager'
import { STATUS_LABEL, type TeamMember, type TeamTask } from '@/store/team'
import { addDays, dateKey, fmtClock, fmtMoney, parseDateKey } from '@/lib/utils'
import { daysIn, minutesOf, type CalendarView, type Range } from './dates'
import { ROOM_KIND_LABEL, type MeetSession, type Room } from './meetAdapter'
import { SOURCE_BY_KEY, type SourceKey } from './sources'

export interface CalEvent {
  id: string
  source: SourceKey
  title: string
  start: Date
  end: Date
  allDay: boolean
  color: string
  /** Page that owns the item */
  link: string
  /** Extra lines for the details popover and the .ics description */
  details: string[]
  /** State worth flagging, always shown with an icon and label */
  flag?: 'overdue' | 'done' | 'failed'
  ref?: { kind: 'block'; id: string } | { kind: 'session'; id: string; roomId: string }
}

export interface CalendarData {
  mode: Persona
  meId: string
  teamScope: 'mine' | 'all'
  now: Date
  sessions: MeetSession[]
  rooms: Room[]
  blocks: TimeBlock[]
  teamTasks: TeamTask[]
  members: TeamMember[]
  tasks: Task[]
  courses: Course[]
  assignments: Assignment[]
  exams: Exam[]
  bills: Bill[]
  invoices: Invoice[]
  clients: Client[]
  dates: ImportantDate[]
  bots: Bot[]
}

const DAY_MS = 86400000

function at(day: Date, minutes: number) {
  const d = new Date(day)
  d.setHours(0, minutes, 0, 0)
  return d
}

function allDay(key: string) {
  const start = parseDateKey(key)
  return { start, end: addDays(start, 1), allDay: true }
}

function inRange(start: Date, end: Date, range: Range) {
  return start < range.end && end > range.start
}

/** Does a cron expression's day-of-month and day-of-week fields allow this day? Supports *, lists, ranges and steps. */
function cronField(field: string, value: number, min: number, max: number) {
  if (field === '*' || field === '?') return true
  return field.split(',').some((part) => {
    const [base, stepRaw] = part.split('/')
    const stepN = stepRaw ? Number(stepRaw) : 1
    let lo = min
    let hi = max
    if (base && base !== '*') {
      const [a, b] = base.split('-').map(Number)
      lo = a!
      hi = b ?? (stepRaw ? max : a!)
    }
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) return false
    for (let v = lo; v <= hi; v += stepN) if (v === value || (max === 7 && v === 7 && value === 0)) return true
    return false
  })
}

export function cronRunsOn(expression: string, day: Date) {
  const parts = expression.trim().split(/\s+/)
  if (parts.length < 5) return true
  const [, , dom, month, dow] = parts as [string, string, string, string, string]
  const domOk = cronField(dom, day.getDate(), 1, 31)
  const dowOk = cronField(dow, day.getDay(), 0, 7)
  const monthOk = cronField(month, day.getMonth() + 1, 1, 12)
  // Standard cron: when both day fields are restricted, either one matching is enough
  const dayOk = dom !== '*' && dow !== '*' ? domOk || dowOk : domOk && dowOk
  return monthOk && dayOk
}

function overdueFlag(key: string, now: Date): CalEvent['flag'] {
  return key < dateKey(now) ? 'overdue' : undefined
}

/** Every calendar item in the range, from all stores, filtered to the workspace mode's sources. */
export function buildEvents(range: Range, view: CalendarView, data: CalendarData): CalEvent[] {
  const out: CalEvent[] = []
  const days = daysIn(range)
  const color = (s: SourceKey) => SOURCE_BY_KEY[s].color
  const allowed = (s: SourceKey) => SOURCE_BY_KEY[s].modes.includes(data.mode)
  const push = (e: Omit<CalEvent, 'color'>) => {
    if (allowed(e.source) && inRange(e.start, e.end, range)) out.push({ ...e, color: color(e.source) })
  }
  const memberName = (id?: string) => data.members.find((m) => m.id === id)?.name

  for (const s of data.sessions) {
    const room = data.rooms.find((r) => r.id === s.roomId)
    const accepted = s.invitees.filter((i) => i.status === 'accepted').length
    push({
      id: `ses-${s.id}`,
      source: 'sessions',
      title: s.title,
      start: new Date(s.start),
      end: new Date(s.end),
      allDay: false,
      link: '/app/meet',
      details: [
        room ? `${ROOM_KIND_LABEL[room.kind]} room: ${room.name}` : 'Room removed',
        s.invitees.length ? `${s.invitees.length} invited, ${accepted} accepted` : 'No invitees',
      ],
      ref: { kind: 'session', id: s.id, roomId: s.roomId },
    })
  }

  for (const b of data.blocks) {
    const day = parseDateKey(b.date)
    push({
      id: `blk-${b.id}`,
      source: 'blocks',
      title: b.title,
      start: at(day, b.start),
      end: at(day, b.end),
      allDay: false,
      link: '/app/daily',
      details: [BLOCK_LABELS[b.category], ...(b.notes ? [b.notes] : [])],
      flag: b.done ? 'done' : undefined,
      ref: { kind: 'block', id: b.id },
    })
  }

  for (const t of data.teamTasks) {
    if (!t.due || t.status === 'done') continue
    if (data.teamScope === 'mine' && t.assigneeId !== data.meId) continue
    push({
      id: `tt-${t.id}`,
      source: 'team',
      title: `${t.key} ${t.title}`,
      ...allDay(t.due),
      link: '/app/tasks',
      details: [`${STATUS_LABEL[t.status]}, ${t.priority} priority`, `Assigned to ${memberName(t.assigneeId) ?? 'nobody yet'}`, ...(t.project ? [`Project: ${t.project}`] : [])],
      flag: overdueFlag(t.due, data.now),
    })
  }

  for (const t of data.tasks) {
    if (t.persona !== data.mode || !t.due || t.status === 'done') continue
    push({
      id: `task-${t.id}`,
      source: 'tasks',
      title: t.title,
      ...allDay(t.due),
      link: '/app/manager',
      details: [`${t.status === 'doing' ? 'In progress' : 'To do'}, ${t.priority} priority`, ...(t.notes ? [t.notes] : [])],
      flag: overdueFlag(t.due, data.now),
    })
  }

  for (const c of data.courses) {
    for (const m of c.meetings) {
      for (const day of days) {
        if (day.getDay() !== m.day) continue
        push({
          id: `cls-${c.id}-${dateKey(day)}-${m.start}`,
          source: 'classes',
          title: c.name,
          start: at(day, m.start),
          end: at(day, m.end),
          allDay: false,
          link: '/app/manager?view=timetable',
          details: [`${c.code}, room ${m.room}`, c.instructor],
        })
      }
    }
  }

  for (const a of data.assignments) {
    if (a.status === 'graded') continue
    const due = new Date(a.due)
    const course = data.courses.find((c) => c.id === a.courseId)
    push({
      id: `asg-${a.id}`,
      source: 'coursework',
      title: course ? `${a.title} (${course.code})` : a.title,
      ...allDay(dateKey(due)),
      link: '/app/manager?view=assignments',
      details: [`Due at ${fmtClock(minutesOf(due))}`, `${a.weight}% of the grade`, a.status === 'submitted' ? 'Submitted' : a.status === 'in-progress' ? 'In progress' : 'Not started'],
      flag: a.status === 'submitted' ? 'done' : due < data.now ? 'overdue' : undefined,
    })
  }

  for (const e of data.exams) {
    const start = new Date(e.date)
    const course = data.courses.find((c) => c.id === e.courseId)
    push({
      id: `exm-${e.id}`,
      source: 'coursework',
      title: course ? `${e.title} (${course.code})` : e.title,
      start,
      end: new Date(start.getTime() + 2 * 3600000),
      allDay: false,
      link: '/app/manager?view=exams',
      details: [`Exam in ${e.location}`, ...(e.topics ? [`Topics: ${e.topics}`] : [])],
    })
  }

  for (const b of data.bills) {
    if (b.paid) continue
    // Recurring bills repeat forward from their next due date
    let key = b.due
    for (let i = 0; i < 24 && parseDateKey(key) < range.end; i++) {
      push({
        id: `bill-${b.id}-${key}`,
        source: 'bills',
        title: b.name,
        ...allDay(key),
        link: '/app/manager?view=bills',
        details: [`${fmtMoney(b.amount)}${b.autopay ? ', paid automatically' : ''}`, b.recurring === 'none' ? 'One-time' : b.recurring === 'monthly' ? 'Every month' : 'Every year'],
        flag: i === 0 ? overdueFlag(key, data.now) : undefined,
      })
      if (b.recurring === 'none') break
      const d = parseDateKey(key)
      const next = new Date(d.getFullYear() + (b.recurring === 'yearly' ? 1 : 0), d.getMonth() + (b.recurring === 'monthly' ? 1 : 0), 1)
      next.setDate(Math.min(d.getDate(), new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()))
      key = dateKey(next)
    }
  }

  for (const inv of data.invoices) {
    const state = invoiceState(inv, data.now)
    if (state !== 'sent' && state !== 'overdue') continue
    const client = data.clients.find((c) => c.id === inv.clientId)
    const total = inv.items.reduce((acc, i) => acc + i.qty * i.rate, 0) * (1 + inv.taxRate / 100)
    push({
      id: `inv-${inv.id}`,
      source: 'invoices',
      title: `${inv.number}${client ? ` from ${client.name}` : ''}`,
      ...allDay(inv.due),
      link: '/app/manager?view=invoices',
      details: [`${fmtMoney(Math.round(total * 100) / 100)} due`, 'Sent, waiting for payment'],
      flag: state === 'overdue' ? 'overdue' : undefined,
    })
  }

  for (const d of data.dates) {
    for (const day of days) {
      if (day.getMonth() + 1 !== d.month || day.getDate() !== d.day) continue
      push({
        id: `date-${d.id}-${day.getFullYear()}`,
        source: 'dates',
        title: d.name,
        ...allDay(dateKey(day)),
        link: '/app/manager?view=dates',
        details: [d.kind === 'other' ? 'Important date' : `${d.kind[0]!.toUpperCase()}${d.kind.slice(1)}`, ...(d.notes ? [d.notes] : [])],
      })
    }
  }

  if (view !== 'month') {
    for (const bot of data.bots) {
      if (bot.schedule.kind !== 'cron' || bot.status === 'stopped') continue
      const { expression, times, durationMins } = bot.schedule
      for (const day of days) {
        if (!cronRunsOn(expression, day)) continue
        for (const t of times) {
          const start = at(day, t)
          push({
            id: `bot-${bot.id}-${dateKey(day)}-${t}`,
            source: 'bots',
            title: bot.name,
            start,
            end: new Date(start.getTime() + Math.max(15, durationMins) * 60000),
            allDay: false,
            link: '/app/bots',
            details: [`Cron ${expression}`, `Runs about ${durationMins} min`],
            flag: bot.status === 'failed' ? 'failed' : undefined,
          })
        }
      }
    }
  }

  return out.sort((a, b) => Number(b.allDay) - Number(a.allDay) || a.start.getTime() - b.start.getTime() || a.end.getTime() - b.end.getTime())
}

/** Events that touch a day. */
export function eventsOn(events: CalEvent[], day: Date) {
  const start = new Date(day)
  start.setHours(0, 0, 0, 0)
  const end = new Date(start.getTime() + DAY_MS)
  return events.filter((e) => e.start < end && e.end > start)
}

export interface Placed {
  event: CalEvent
  top: number
  height: number
  column: number
  columns: number
}

/** Lays out timed events in one day column: overlapping events share the width. Minutes of day. */
export function layoutDay(events: CalEvent[], day: Date): Placed[] {
  const dayStart = new Date(day)
  dayStart.setHours(0, 0, 0, 0)
  const items = events
    .filter((e) => !e.allDay)
    .map((event) => {
      const top = Math.max(0, (event.start.getTime() - dayStart.getTime()) / 60000)
      const bottom = Math.min(1440, (event.end.getTime() - dayStart.getTime()) / 60000)
      return { event, top, height: Math.max(15, bottom - top) }
    })
    .sort((a, b) => a.top - b.top || b.height - a.height)

  const placed: Placed[] = []
  let cluster: (Placed & { bottom: number })[] = []
  let clusterEnd = -1
  const flush = () => {
    const columns = Math.max(1, ...cluster.map((c) => c.column + 1))
    cluster.forEach((c) => placed.push({ event: c.event, top: c.top, height: c.height, column: c.column, columns }))
    cluster = []
  }
  for (const item of items) {
    if (item.top >= clusterEnd && cluster.length) flush()
    const taken = new Set(cluster.filter((c) => c.bottom > item.top).map((c) => c.column))
    let column = 0
    while (taken.has(column)) column++
    cluster.push({ ...item, column, columns: 1, bottom: item.top + item.height })
    clusterEnd = Math.max(clusterEnd, item.top + item.height)
  }
  if (cluster.length) flush()
  return placed
}
