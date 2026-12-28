import type { DialItem } from '@/components/DayDial'
import type { Bot, CloudPc } from '@/store/compute'
import type { MeetSession } from '@/store/meet'
import type { TimeBlock } from '@/store/daily'
import type { Habit } from '@/store/tracker'
import type { Course } from '@/store/manager'
import { dateKey } from '@/lib/utils'

function minsOf(iso: string) {
  const d = new Date(iso)
  return d.getHours() * 60 + d.getMinutes()
}

function sameDay(iso: string, day: Date) {
  return dateKey(new Date(iso)) === dateKey(day)
}

export interface UpNextItem {
  id: string
  start: number
  end: number
  title: string
  kind: 'Meeting' | 'Interview' | 'Class' | 'Bot run' | 'Focus' | 'Study' | 'Personal' | 'Health' | 'Break' | 'Habit'
  roomId?: string
}

const blockKind: Record<TimeBlock['category'], UpNextItem['kind']> = {
  focus: 'Focus',
  meeting: 'Meeting',
  study: 'Study',
  personal: 'Personal',
  health: 'Health',
  break: 'Break',
}

/** Everything happening today, mapped onto the four dial rings and an "up next" list. */
export function buildToday(
  day: Date,
  data: {
    pcs: CloudPc[]
    bots: Bot[]
    sessions: MeetSession[]
    roomKind: (roomId: string) => string | undefined
    blocks: TimeBlock[]
    habits: Habit[]
    courses: Course[]
    showCourses: boolean
  },
) {
  const dial: DialItem[] = []
  const agenda: UpNextItem[] = []
  const key = dateKey(day)
  const weekday = day.getDay()

  for (const pc of data.pcs) {
    if (pc.status === 'stopped') continue
    const spec = `${pc.size.vcpu} vCPU, ${pc.size.ramGb} GB`
    if (pc.power.mode === 'schedule') {
      if (!pc.power.days.includes(weekday)) continue
      dial.push({ ring: 0, start: pc.power.start, end: pc.power.end, label: pc.name, detail: spec })
    } else {
      dial.push({ ring: 0, start: 0, end: 1440, label: pc.name, detail: pc.power.mode === 'always' ? spec : 'Wakes when you connect' })
    }
  }

  for (const bot of data.bots) {
    if (bot.status === 'stopped') continue
    if (bot.schedule.kind === 'always') {
      if (bot.status === 'running' || bot.status === 'starting') dial.push({ ring: 1, start: 0, end: 1440, label: bot.name, detail: 'Always on' })
    } else {
      for (const t of bot.schedule.times) {
        const end = Math.min(1439, t + Math.max(10, bot.schedule.durationMins))
        dial.push({ ring: 1, start: t, end, label: bot.name, detail: bot.schedule.expression })
        agenda.push({ id: `${bot.id}-${t}`, start: t, end, title: bot.name, kind: 'Bot run' })
      }
    }
  }

  for (const s of data.sessions) {
    if (!sameDay(s.start, day)) continue
    const start = minsOf(s.start)
    const end = Math.max(start + 15, sameDay(s.end, day) ? minsOf(s.end) : 1439)
    const kind = data.roomKind(s.roomId)
    dial.push({ ring: 2, start, end, label: s.title, detail: `${s.invitees.length} invited` })
    agenda.push({ id: s.id, start, end, title: s.title, kind: kind === 'interview' ? 'Interview' : kind === 'classroom' ? 'Class' : 'Meeting', roomId: s.roomId })
  }

  if (data.showCourses) {
    for (const c of data.courses) {
      for (const m of c.meetings) {
        if (m.day !== weekday) continue
        dial.push({ ring: 2, start: m.start, end: m.end, label: c.name, detail: `${c.code}, ${m.room}` })
        agenda.push({ id: `${c.id}-${m.start}`, start: m.start, end: m.end, title: `${c.name} (${m.room})`, kind: 'Class' })
      }
    }
  }

  for (const b of data.blocks) {
    if (b.date !== key || b.category === 'meeting') continue
    dial.push({ ring: 3, start: b.start, end: b.end, label: b.title, detail: blockKind[b.category] })
    agenda.push({ id: b.id, start: b.start, end: b.end, title: b.title, kind: blockKind[b.category] })
  }

  for (const h of data.habits) {
    if (h.archived || h.time === undefined) continue
    const end = h.time + (h.durationMins ?? 20)
    const done = h.log.includes(key)
    dial.push({ ring: 3, start: h.time, end, label: h.name, detail: done ? 'Done today' : 'Not done yet' })
    if (!data.blocks.some((b) => b.date === key && Math.abs(b.start - h.time!) < 15)) {
      agenda.push({ id: `habit-${h.id}`, start: h.time, end, title: h.name, kind: 'Habit' })
    }
  }

  agenda.sort((a, b) => a.start - b.start)
  return { dial, agenda }
}
