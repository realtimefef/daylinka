import { useCompute } from '@/store/compute'
import { useTeam } from '@/store/team'
import { useTracker } from '@/store/tracker'
import { dateKey, fmtClock, fmtMoney, minutesOfDay } from '@/lib/utils'
import { bestNamed, mentioned, normalize, parseAmount, parseDate, parseDuration, parseTimeRange, simplify } from './parse'
import { PAGES } from './tools/day'
import { guessCategory } from './tools/tracker'
import type { ActionInput } from './tools/types'
import { meMember, monthSpend, persona } from './workspace'

/**
 * Deterministic intent parser for when no model is available. It maps a request onto the same
 * actions the model would call, filling dates, times, amounts and names from the text.
 */

export interface LocalPlan {
  calls: { name: string; input: ActionInput }[]
  /** Reply when nothing needs to run, or a question back to the person */
  reply?: string
}

const HELP = [
  'Here is what I can do from your workspace data:',
  '- Summarize your day or list what is due and overdue',
  '- Plan a time block, or open the focus timer',
  '- Create a task, or assign a team task to a teammate',
  '- Schedule a session or create a room in Meet',
  '- Draft and submit your daily report',
  '- Check bots, restart one, and see who is online',
  '- Log an expense or check off a habit',
  'Try "Plan a 2-hour focus block this afternoon" or "Log 12.50 for lunch".',
].join('\n')

function sentenceCase(text: string) {
  const t = text.trim().replace(/[.!?]+$/, '')
  return t ? t[0]!.toUpperCase() + t.slice(1) : t
}

/** Removes date and time phrases so what's left can be used as a title. */
function stripWhen(text: string) {
  return text
    .replace(/\b(by|due|on|before|until|for|at|from)?\s*(today|tonight|tomorrow|tmrw|day after tomorrow|yesterday|next week|this (morning|afternoon|evening))\b/gi, ' ')
    .replace(/\b(by|due|on|before|until|next|this)?\s*(mon|tues?|wed(nes)?|thu(rs)?|fri|sat(ur)?|sun)(day)?\b/gi, ' ')
    .replace(/\b(at|from|by)?\s*\d{1,2}(:\d{2})?\s*(am|pm)?(\s*(-|to|until)\s*\d{1,2}(:\d{2})?\s*(am|pm)?)?\b/gi, ' ')
    .replace(/\b(by|due|on)\s+(the\s+)?\d{1,2}(st|nd|rd|th)?\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function minutesNow(now: Date) {
  return Math.ceil((minutesOfDay(now) + 5) / 15) * 15
}

function planBlock(text: string, now: Date): LocalPlan {
  const t = normalize(text)
  const date = parseDate(text, now) ?? now
  const isToday = dateKey(date) === dateKey(now)
  const range = parseTimeRange(text, now)
  const duration = parseDuration(text) ?? (range?.end !== undefined ? range.end - range.start : 60)
  let start = range?.start ?? (isToday ? minutesNow(now) : 9 * 60)
  if (isToday && !range && start + duration > 1440) start = 9 * 60
  const end = range?.end ?? Math.min(1440, start + duration)
  const category = /\bstudy|revise|revision|homework|reading\b/.test(t)
    ? 'study'
    : /\b(workout|gym|run|walk|yoga|exercise)\b/.test(t)
      ? 'health'
      : /\b(break|lunch|rest)\b/.test(t)
        ? 'break'
        : /\bmeeting\b/.test(t)
          ? 'meeting'
          : /\b(errand|personal|family)\b/.test(t)
            ? 'personal'
            : 'focus'
  const about = text.match(/\b(?:for|on)\s+(?!a\b|an\b|the\s+(?:afternoon|morning|evening)\b)(.+)$/i)?.[1]
  const topic = about ? stripWhen(about) : ''
  const title = topic && !/^(\d|an?\s|half)/i.test(topic) ? `${category === 'focus' ? 'Focus' : sentenceCase(category)}: ${topic}` : category === 'focus' ? 'Focus' : sentenceCase(category)
  return { calls: [{ name: 'plan_time_block', input: { title, date: dateKey(date), start: fmtClock(start), end: fmtClock(end), category } }] }
}

function planSession(text: string, now: Date): LocalPlan {
  const me = meMember()
  const people = mentioned(text, useTeam.getState().members, me.id)
  const emails = text.match(/[^\s@,]+@[^\s@,]+\.[^\s@,]+/g) ?? []
  const range = parseTimeRange(text, now)
  if (!range) return { calls: [], reply: 'What time should it start? For example: "tomorrow at 10".' }
  const date = parseDate(text, now) ?? (range.start > minutesOfDay(now) ? now : new Date(now.getTime() + 86400000))
  const duration = range.end !== undefined ? range.end - range.start : parseDuration(text) ?? 30
  const t = normalize(text)
  const kindWord = t.match(/\b(call|meeting|interview|sync|catch-?up|review|1:1|one-on-one|standup|session|chat|class)\b/)?.[1] ?? 'meeting'
  const firstNames = people.map((p) => p.name.split(' ')[0]).join(' and ')
  const label = kindWord === '1:1' || kindWord === 'one-on-one' ? '1:1' : sentenceCase(kindWord.replace('catchup', 'catch-up'))
  const quoted = text.match(/["“‘']([^"”’']{3,60})["”’']/)?.[1]
  const title = quoted ?? (firstNames ? `${label} with ${firstNames}` : label)
  return {
    calls: [
      {
        name: 'schedule_session',
        input: {
          title,
          date: dateKey(date),
          start: fmtClock(range.start),
          duration_minutes: duration,
          with: [...people.map((p) => p.name), ...emails],
          kind: kindWord === 'interview' ? 'interview' : kindWord === 'class' ? 'classroom' : 'meeting',
        },
      },
    ],
  }
}

function planMessage(text: string): LocalPlan {
  const m = text.match(/^(?:please\s+)?(?:send\s+(?:a\s+)?(?:message|dm|note)\s+to|message|dm|tell|ping|text|write to)\s+(.+?)(?:\s*[:,]\s*|\s+(?:that|saying|to say)\s+)(.+)$/i)
  if (!m) return { calls: [], reply: 'Who should get the message, and what should it say? For example: "Message Dana: running 5 minutes late".' }
  const text2 = m[2]!.trim()
  return { calls: [{ name: 'send_message', input: { to: m[1]!.trim(), text: text2[0]!.toUpperCase() + text2.slice(1) } }] }
}

function planAssign(text: string, now: Date): LocalPlan | null {
  const m = text.match(/^(?:please\s+)?(?:assign|give)\s+(.+?)\s+to\s+(.+?)$/i)
  if (!m) return null
  let rest = m[2]!
  const dueMatch = rest.match(/\s+(?:by|due|for|on|before)\s+(.+)$/i)
  const due = parseDate(rest, now)
  if (dueMatch) rest = rest.slice(0, dueMatch.index)
  const assignee = stripWhen(rest).replace(/[.!?]+$/, '')
  const title = sentenceCase(stripWhen(m[1]!).replace(/^(the|a|an)\s+/i, ''))
  if (!title || !assignee) return null
  return { calls: [{ name: 'create_team_task', input: { title, assignee, ...(due ? { due: dateKey(due) } : {}) } }] }
}

function planTask(text: string, now: Date): LocalPlan {
  const due = parseDate(text, now)
  const raw =
    text.match(/\bremind me to\s+(.+)$/i)?.[1] ??
    text.match(/\b(?:task|to-?do)\s*(?::|to|called|named)\s*(.+)$/i)?.[1] ??
    text.match(/\b(?:add|create|new)\s+(?:a\s+)?(?:task|to-?do)\s+(.+)$/i)?.[1] ??
    text.match(/^(?:add|create)\s+(.+?)\s+to my (?:tasks|list|to-?dos?)/i)?.[1]
  const title = raw ? sentenceCase(stripWhen(raw).replace(/^(to|for)\s+/i, '')) : ''
  if (!title) return { calls: [], reply: 'What is the task? For example: "Add a task to pay rent by Friday".' }
  const priority = /\b(urgent|important|asap|high priority)\b/i.test(text) ? 'high' : undefined
  return { calls: [{ name: 'create_task', input: { title, ...(due ? { due: dateKey(due) } : {}), ...(priority ? { priority } : {}) } }] }
}

function planExpense(text: string, now: Date): LocalPlan {
  const amount = parseAmount(text)
  if (!amount) return { calls: [], reply: 'How much was it? For example: "Log 12.50 for lunch".' }
  const note = text.match(/\b(?:for|on)\s+(.+)$/i)?.[1]
  const cleanNote = note ? stripWhen(note).replace(/[.!?]+$/, '') : undefined
  const date = parseDate(text, now)
  return {
    calls: [
      {
        name: 'log_expense',
        input: { amount, ...(cleanNote ? { note: cleanNote, category: guessCategory(cleanNote) } : {}), ...(date ? { date: dateKey(date) } : {}) },
      },
    ],
  }
}

function planHabit(text: string, now: Date): LocalPlan | null {
  const habits = useTracker.getState().habits.filter((h) => !h.archived)
  const hits = bestNamed(text, habits)
  if (hits.length !== 1) return null
  const undo = /\b(uncheck|undo|didn'?t|did not|not done|unmark)\b/i.test(text)
  const date = parseDate(text, now)
  return { calls: [{ name: 'toggle_habit', input: { habit: hits[0]!.name, done: !undo, ...(date ? { date: dateKey(date) } : {}) } }] }
}

function planPage(text: string): LocalPlan | null {
  const target = simplify(text.replace(/^(open|go to|show( me)?|take me to|navigate to)\s+(the\s+)?/i, ''))
  const entry = Object.entries(PAGES).find(([key, p]) => target === simplify(key.replace('_', ' ')) || target === simplify(p.label) || target.startsWith(simplify(p.label)))
  return entry ? { calls: [{ name: 'open_page', input: { page: entry[0] } }] } : null
}

function spendReply(now: Date) {
  const m = monthSpend(now)
  return m.budget
    ? `This month you've spent ${fmtMoney(m.spent, m.currency)} of your ${fmtMoney(m.budget, m.currency)} budget.`
    : `This month you've spent ${fmtMoney(m.spent, m.currency)}.`
}

/** Turns a request into action calls (or a direct reply) without a model. */
export function planLocal(input: string, now: Date = new Date()): LocalPlan {
  const text = input.trim()
  const t = normalize(text)

  if (!t || /^(help|what can you do|what do you do|commands|\?)\b/.test(t)) return { calls: [], reply: HELP }
  if (/^(hi|hello|hey|good (morning|afternoon|evening))\b[\s!.]*$/.test(t)) return { calls: [], reply: 'Hello. Ask about your day, or tell me what to plan, create or check.' }
  if (/^(thanks|thank you|thx|cheers)\b/.test(t)) return { calls: [], reply: 'You’re welcome.' }

  if (/\b(draft|write|prepare|submit|send)\b.*\b(daily )?(report|stand-?up|check-?in)\b/.test(t)) return { calls: [{ name: 'draft_daily_report', input: {} }] }

  if (/\brestart\b/.test(t)) {
    const bots = bestNamed(text, useCompute.getState().bots)
    if (bots.length === 1) return { calls: [{ name: 'restart_bot', input: { bot: bots[0]!.name } }] }
    const failing = useCompute.getState().bots.filter((b) => b.status === 'failed').map((b) => b.name)
    return { calls: [], reply: `Which bot should restart?${failing.length ? ` Failed right now: ${failing.join(', ')}.` : ''}` }
  }

  if (/^(please\s+)?(send\s+(a\s+)?(message|dm|note)\s+to|message|dm|tell|ping|text|write to)\s+/.test(t)) return planMessage(text)

  if (/^(please\s+)?(assign|give)\s+.+\s+to\s+/.test(t)) {
    const plan = planAssign(text, now)
    if (plan) return plan
  }

  if (/\bremind me to\b|\b(add|create|new)\s+(a\s+)?(task|to-?do)\b|^(task|to-?do)\s*:|\bto my (tasks|list|to-?dos?)\b/.test(t)) return planTask(text, now)

  if (/\b(log|spent|spend|paid|bought|expense)\b/.test(t) && parseAmount(text) !== null && !/\bhow much\b/.test(t)) return planExpense(text, now)

  if (/\b(schedule|book|set up|arrange|organi[sz]e|plan)\b.*\b(call|meeting|interview|sync|catch-?up|1:1|one-on-one|standup|session|chat)\b/.test(t) || /^(call|meeting) with\b/.test(t)) {
    return planSession(text, now)
  }

  if (/\b(create|make|new|open|set up)\b.*\broom\b/.test(t)) {
    const name = text.match(/["“‘']([^"”’']{2,60})["”’']/)?.[1] ?? text.match(/\b(?:called|named|for)\s+(.+)$/i)?.[1]
    if (!name) return { calls: [], reply: 'What should the room be called? For example: "Create a room called Design review".' }
    const kind = /\binterview\b/.test(t) ? 'interview' : /\b(class|classroom|lecture)\b/.test(t) ? 'classroom' : 'meeting'
    return { calls: [{ name: 'create_room', input: { name: sentenceCase(name), kind } }] }
  }

  if (/^(open|go to|show( me)?|take me to|navigate to)\b/.test(t)) {
    const page = planPage(text)
    if (page) return page
  }

  if (/\b(start|begin|open|run)\b.*\b(focus|pomodoro|timer)\b|^focus( now| timer)?$|\bpomodoro\b/.test(t) && !/\bblock\b/.test(t)) {
    const label = text.match(/\b(?:on|for)\s+(.+)$/i)?.[1]?.replace(/^(the|my|a)\s+/i, '')
    return { calls: [{ name: 'start_focus', input: label ? { label: sentenceCase(label) } : {} }] }
  }

  if (/\b(plan|block|book|schedule|reserve|add)\b.*\b(block|focus|deep work|study|time|workout|gym|break)\b|\b(focus|time|study) block\b/.test(t)) return planBlock(text, now)

  const habit = /\b(did|done|finished|completed|check(ed)?( off)?|mark(ed)?|uncheck|log(ged)?)\b/.test(t) ? planHabit(text, now) : null
  if (habit) return habit

  if (/\b(bots?|bot runner|cron|jobs?)\b/.test(t)) {
    const bots = bestNamed(text, useCompute.getState().bots)
    return { calls: [{ name: 'bot_status', input: bots.length === 1 ? { bot: bots[0]!.name } : {} }] }
  }

  if (/\b(online|around|available|presence|who('?s| is) (in|free|here))\b/.test(t)) return { calls: [{ name: 'who_is_online', input: {} }] }

  if (/\b(overdue|late|behind|missed)\b/.test(t)) return { calls: [{ name: 'list_due', input: { range: 'overdue' } }] }
  if (/\b(due|deadlines?|assignments?|homework|bills?|invoices?|exams?)\b/.test(t)) {
    return { calls: [{ name: 'list_due', input: { range: /\btoday\b/.test(t) ? 'today' : 'week' } }] }
  }

  if (/\b(spent|spend|spending|budget|money)\b/.test(t)) return { calls: [], reply: spendReply(now) }

  if (/\b(summar|my day|today|tomorrow|agenda|schedule|calendar|what('?s| is) (on|up|next|planned)|plan for|day look)\b/.test(t)) {
    const date = parseDate(text, now)
    return { calls: [{ name: 'summarize_day', input: date ? { date: dateKey(date) } : {} }] }
  }

  const mode = persona()
  const example = mode === 'student' ? '"What’s due this week?"' : mode === 'business' ? '"Which bots need attention?"' : '"Log 12.50 for lunch"'
  return {
    calls: [],
    reply: `I couldn’t match that to something I can do on this device. Try rephrasing, for example ${example}, or ask "What can you do?" for the full list.`,
  }
}
