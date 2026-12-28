import { EXPENSE_CATEGORIES, useTracker } from '@/store/tracker'
import { dateKey, fmtMoney } from '@/lib/utils'
import { dayLabel, normalize, resolveDate } from '../parse'
import { monthSpend } from '../workspace'
import { DATE_HINT, bool, fail, numberOf, quoted, schema, str, type ActionDef } from './types'

const CATEGORY_WORDS: [RegExp, (typeof EXPENSE_CATEGORIES)[number]][] = [
  [/\b(lunch|dinner|breakfast|brunch|coffee|cafe|restaurant|takeout|takeaway|pizza|drinks?|snacks?)\b/, 'Dining'],
  [/\b(groceries|grocery|supermarket|market|produce)\b/, 'Groceries'],
  [/\b(taxi|uber|cab|bus|train|metro|subway|fuel|gas|petrol|parking|toll|ticket)\b/, 'Transport'],
  [/\b(rent|mortgage)\b/, 'Housing'],
  [/\b(netflix|spotify|subscription|icloud|membership)\b/, 'Subscriptions'],
  [/\b(electric|electricity|water bill|internet|phone bill|utilities|bill)\b/, 'Bills'],
  [/\b(doctor|pharmacy|medicine|dentist|gym|physio)\b/, 'Health'],
  [/\b(movie|cinema|concert|game|games|show|museum)\b/, 'Entertainment'],
  [/\b(flight|hotel|airbnb|trip|travel)\b/, 'Travel'],
  [/\b(clothes|shoes|shirt|book|books|gift|gadget|shopping)\b/, 'Shopping'],
]

/** Expense category from a note like "lunch" or "train ticket". */
export function guessCategory(text: string) {
  const t = normalize(text)
  return CATEGORY_WORDS.find(([re]) => re.test(t))?.[1] ?? 'Other'
}

const logExpense: ActionDef = {
  name: 'log_expense',
  description: 'Log an expense in the tracker. Reports the month total for its category against the budget.',
  input_schema: schema(
    {
      amount: { type: 'number', minimum: 0.01, description: 'Amount spent, in the tracker currency.' },
      category: { type: 'string', enum: EXPENSE_CATEGORIES, description: 'Expense category. Guessed from the note when left out.' },
      note: { type: 'string', description: 'What it was for, e.g. "lunch".' },
      date: { type: 'string', description: `${DATE_HINT} Defaults to today.` },
    },
    ['amount'],
  ),
  run: (input, { now }) => {
    const amount = numberOf(input, 'amount')
    if (!amount || amount <= 0) return fail('Give an amount greater than zero.')
    const note = str(input, 'note')
    const rawCategory = str(input, 'category')
    const category = EXPENSE_CATEGORIES.find((c) => normalize(c) === normalize(rawCategory ?? '')) ?? guessCategory(note ?? '')
    const date = resolveDate(str(input, 'date'), now) ?? dateKey(now)
    const tracker = useTracker.getState()
    const txn = tracker.addTxn({ date, amount: Math.round(amount * 100) / 100, kind: 'expense', category, note })
    const money = fmtMoney(txn.amount, tracker.currency)
    const month = monthSpend(now).byCategory(category)
    const budget = month.limit
      ? ` ${category} this month: ${fmtMoney(month.spent, tracker.currency)} of ${fmtMoney(month.limit, tracker.currency)}${month.spent > month.limit ? ', over budget' : ''}.`
      : ` ${category} this month: ${fmtMoney(month.spent, tracker.currency)}.`
    const what = note ? ` for ${note}` : ''
    const label = dayLabel(date, now)
    const when = date === dateKey(now) ? '' : label === 'yesterday' || label === 'tomorrow' ? ` ${label}` : ` on ${label}`
    return {
      ok: true,
      result: `Logged ${money}${what} under ${category}${when}.${budget}`,
      chip: { label: `Logged ${money}${what} (${category})`, link: '/app/tracker?tab=money' },
      undo: () => useTracker.getState().deleteTxn(txn.id),
    }
  },
}

const toggleHabit: ActionDef = {
  name: 'toggle_habit',
  description: 'Check off a habit for a day, or uncheck it.',
  input_schema: schema(
    {
      habit: { type: 'string', description: 'Habit name as listed in the snapshot.' },
      done: { type: 'boolean', description: 'true to check it off (default), false to uncheck.' },
      date: { type: 'string', description: `${DATE_HINT} Defaults to today.` },
    },
    ['habit'],
  ),
  run: (input, { now }) => {
    const name = str(input, 'habit')
    if (!name) return fail('Say which habit.')
    const habits = useTracker.getState().habits.filter((h) => !h.archived)
    const q = normalize(name)
    const matches = habits.filter((h) => normalize(h.name) === q)
    const loose = matches.length ? matches : habits.filter((h) => normalize(h.name).includes(q) || q.includes(normalize(h.name)))
    if (loose.length !== 1) {
      return fail(loose.length ? `More than one habit matches "${name}": ${loose.map((h) => h.name).join(', ')}.` : `No habit named "${name}". Habits: ${habits.map((h) => h.name).join(', ') || 'none yet'}.`)
    }
    const habit = loose[0]!
    const date = resolveDate(str(input, 'date'), now) ?? dateKey(now)
    const want = bool(input, 'done') ?? true
    const isDone = habit.log.includes(date)
    const when = dayLabel(date, now)
    if (isDone === want) return { ok: true, result: `${quoted(habit.name)} is already ${want ? 'checked off' : 'unchecked'} for ${when}.` }
    useTracker.getState().toggleHabit(habit.id, date)
    const verb = want ? 'Checked off' : 'Unchecked'
    return {
      ok: true,
      result: `${verb} ${quoted(habit.name)} for ${when}.`,
      chip: { label: `${verb} ${quoted(habit.name)} for ${when}`, link: '/app/tracker' },
      undo: () => useTracker.getState().toggleHabit(habit.id, date),
    }
  },
}

export const TRACKER_ACTIONS = [logExpense, toggleHabit]
