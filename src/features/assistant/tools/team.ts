import { useDaily } from '@/store/daily'
import { useMessages } from '@/store/messages'
import { useReports, type Mood } from '@/store/reports'
import { useTeam, PRESENCE_LABEL } from '@/store/team'
import { dateKey, fmtClock, fmtMinutes, minutesOfDay } from '@/lib/utils'
import { matchName, normalize } from '../parse'
import { focusMinutesOn, meMember, reportStatus } from '../workspace'
import { fail, numberOf, schema, str, type ActionDef, type ActionInput, type Confirmation } from './types'

const whoIsOnline: ActionDef = {
  name: 'who_is_online',
  description: 'List teammates who are online, busy or away right now, with their status text. Read-only.',
  input_schema: schema({ department: { type: 'string', description: 'Only people in this department, e.g. "Engineering".' } }),
  run: (input) => {
    const me = meMember()
    const dept = str(input, 'department')
    const people = useTeam.getState().members.filter((m) => m.id !== me.id && (!dept || normalize(m.department) === normalize(dept)))
    if (!people.length) return { ok: true, result: dept ? `Nobody in ${dept} besides you.` : 'Nobody else is in the team directory yet.' }
    const group = (p: 'online' | 'busy' | 'away') =>
      people.filter((m) => m.presence === p).map((m) => (m.statusText ? `${m.name} (${m.statusText})` : m.name))
    const lines: string[] = []
    for (const p of ['online', 'busy', 'away'] as const) {
      const names = group(p)
      if (names.length) lines.push(`${PRESENCE_LABEL[p]}: ${names.join(', ')}.`)
    }
    const offline = people.filter((m) => m.presence === 'offline').length
    if (!lines.length) lines.push('Nobody is online right now.')
    if (offline) lines.push(`${offline} offline.`)
    return { ok: true, result: lines.join('\n') }
  },
}

const sendMessage: ActionDef = {
  name: 'send_message',
  description: 'Send a direct message to a teammate by name. The person confirms in the app before it is sent.',
  input_schema: schema(
    {
      to: { type: 'string', description: 'Teammate name as listed in the snapshot.' },
      text: { type: 'string', description: 'The message, written as the person would send it.' },
    },
    ['to', 'text'],
  ),
  confirm: (input) => {
    const to = str(input, 'to')
    const text = str(input, 'text')
    if (!to || !text) return { error: 'Say who the message is for and what it should say.' }
    const me = meMember()
    const { match, candidates } = matchName(to, useTeam.getState().members, me.id)
    if (!match) {
      return { error: candidates.length > 1 ? `More than one teammate matches "${to}": ${candidates.map((c) => c.name).join(', ')}. Which one?` : `No teammate named "${to}" in the directory.` }
    }
    return { title: `Send this message to ${match.name}?`, detail: text, confirmLabel: 'Send message', input: { to: match.id, text } }
  },
  run: (input) => {
    const me = meMember()
    const member = useTeam.getState().members.find((m) => m.id === str(input, 'to'))
    const text = str(input, 'text')
    if (!member || !text) return fail('That teammate is no longer in the directory.')
    const messages = useMessages.getState()
    const channel = messages.openDm([me.id, member.id])
    const message = messages.sendMessage(channel.id, me.id, text)
    return {
      ok: true,
      result: `Sent the message to ${member.name}.`,
      chip: { label: `Sent a message to ${member.name}`, link: '/app/messages' },
      undo: () => useMessages.getState().deleteMessage(message.id),
    }
  },
}

/** Today's work for the person, written as a report draft from the planner and team tasks. */
function draftReport(now: Date) {
  const me = meMember()
  const today = dateKey(now)
  const nowMins = minutesOfDay(now)
  const blocks = useDaily.getState().blocks.filter((b) => b.date === today && b.category !== 'break' && b.category !== 'personal')
  const doneBlocks = blocks.filter((b) => b.done || b.end <= nowMins)
  const laterBlocks = blocks.filter((b) => !b.done && b.end > nowMins && b.category !== 'health')
  const tasks = useTeam.getState().tasks.filter((t) => t.assigneeId === me.id)
  const doneTasks = tasks.filter((t) => t.status === 'done' && t.completedAt && dateKey(new Date(t.completedAt)) === today)
  const openTasks = tasks
    .filter((t) => t.status === 'in-progress' || t.status === 'review' || t.status === 'todo')
    .sort((a, b) => (a.due ?? '9999').localeCompare(b.due ?? '9999'))
  const focus = focusMinutesOn(now)

  const done = [
    ...doneTasks.map((t) => `Finished ${t.key} ${t.title}.`),
    ...doneBlocks.filter((b) => b.category !== 'health').slice(0, 4).map((b) => `${b.title} (${fmtClock(b.start)}–${fmtClock(b.end)}).`),
    ...(focus ? [`${fmtMinutes(focus)} of focused work.`] : []),
  ]
  const next = [
    ...openTasks.slice(0, 3).map((t) => `${t.status === 'review' ? 'Get review on' : 'Continue'} ${t.key} ${t.title}.`),
    ...laterBlocks.slice(0, 2).map((b) => `${b.title} at ${fmtClock(b.start)}.`),
  ]
  const workedMins = doneBlocks.filter((b) => b.category !== 'health').reduce((acc, b) => acc + (b.end - b.start), 0)
  return {
    done: done.join('\n') || 'Planning and smaller tasks.',
    next: next.join('\n') || 'Pick up the next open team task.',
    blockers: '',
    hours: Math.max(1, Math.min(12, Math.round((workedMins / 60) * 2) / 2)),
  }
}

function submitConfirmation(input: ActionInput, now: Date): Confirmation | { error: string } {
  const done = str(input, 'done')
  const next = str(input, 'next')
  if (!done || !next) return { error: 'A daily report needs what got done and what is next.' }
  const existing = reportStatus(now).mine
  return {
    title: existing ? 'Replace today’s daily report with this one?' : 'Submit this daily report for today?',
    detail: `Done: ${done}\nNext: ${next}\nBlockers: ${str(input, 'blockers') ?? 'none'}`,
    confirmLabel: existing ? 'Replace report' : 'Submit report',
    input: { ...input, done, next },
  }
}

const draftDailyReport: ActionDef = {
  name: 'draft_daily_report',
  description: "Draft today's daily report (done, next, blockers) from the planner and the person's team tasks. Shows a confirmation card to submit it; does not submit by itself.",
  input_schema: schema({}),
  run: (_input, { now }) => {
    const draft = draftReport(now)
    const status = reportStatus(now)
    const confirmation = submitConfirmation({ done: draft.done, next: draft.next, blockers: draft.blockers, hours: draft.hours }, now)
    const intro = status.mine ? `You already submitted today's report at ${fmtClock(minutesOfDay(new Date(status.mine.submittedAt)))}. Here's a fresh draft:` : "Here's a draft of today's report:"
    const body = `${intro}\nDone:\n${draft.done.split('\n').map((l) => `- ${l}`).join('\n')}\nNext:\n${draft.next.split('\n').map((l) => `- ${l}`).join('\n')}\nBlockers: none noted.`
    return {
      ok: true,
      result: body,
      followUp: 'error' in confirmation ? undefined : { name: 'submit_daily_report', confirmation },
    }
  },
}

const submitDailyReport: ActionDef = {
  name: 'submit_daily_report',
  description: "Submit today's daily report. The person confirms in the app before it is sent.",
  input_schema: schema(
    {
      done: { type: 'string', description: 'What got done today.' },
      next: { type: 'string', description: 'What is planned next.' },
      blockers: { type: 'string', description: 'Anything in the way. Empty when nothing is blocking.' },
      mood: { type: 'integer', minimum: 1, maximum: 5, description: '1 rough to 5 great. Defaults to 4.' },
      hours: { type: 'number', minimum: 0, maximum: 16, description: 'Hours worked today.' },
    },
    ['done', 'next'],
  ),
  confirm: (input, { now }) => submitConfirmation(input, now),
  run: (input, { now }) => {
    const done = str(input, 'done')
    const next = str(input, 'next')
    if (!done || !next) return fail('A daily report needs what got done and what is next.')
    const me = meMember()
    const reports = useReports.getState()
    const date = dateKey(now)
    const existed = reports.reports.some((r) => r.memberId === me.id && r.date === date)
    const mood = Math.min(5, Math.max(1, Math.round(numberOf(input, 'mood') ?? 4))) as Mood
    const report = reports.submit({
      memberId: me.id,
      date,
      done,
      next,
      blockers: str(input, 'blockers') ?? '',
      mood,
      hours: numberOf(input, 'hours') ?? draftReport(now).hours,
      taskIds: [],
    })
    return {
      ok: true,
      result: existed ? 'Replaced today’s daily report.' : 'Submitted today’s daily report.',
      chip: { label: existed ? 'Replaced today’s daily report' : 'Submitted today’s daily report', link: '/app/reports' },
      undo: existed ? undefined : () => useReports.getState().remove(report.id),
    }
  },
}

export const TEAM_ACTIONS = [whoIsOnline, sendMessage, draftDailyReport, submitDailyReport]
