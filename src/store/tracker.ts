import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { syncedJSONStorage, syncStore } from '@/lib/sync'
import { addDays, dateKey, parseDateKey, uid } from '@/lib/utils'
import { seedTracker } from '@/features/tracker/data/seed'

export interface Habit {
  id: string
  name: string
  /** Index into SERIES */
  color: number
  targetPerWeek: number
  /** Usual minutes of day */
  time?: number
  durationMins?: number
  /** dateKeys the habit was done */
  log: string[]
  createdAt: string
  archived?: boolean
}

export type TxnKind = 'expense' | 'income'

export interface Txn {
  id: string
  /** dateKey */
  date: string
  amount: number
  kind: TxnKind
  category: string
  note?: string
}

export interface Budget {
  category: string
  /** Per month */
  limit: number
}

export type Mood = 1 | 2 | 3 | 4 | 5

export interface HealthLog {
  date: string
  waterMl?: number
  sleepHours?: number
  steps?: number
  weightKg?: number
  mood?: Mood
}

export type GoalArea = 'career' | 'learning' | 'health' | 'finance' | 'personal'

export interface Milestone {
  id: string
  title: string
  done: boolean
}

export interface Goal {
  id: string
  title: string
  area: GoalArea
  target: number
  current: number
  unit: string
  /** dateKey */
  deadline?: string
  milestones: Milestone[]
}

export const EXPENSE_CATEGORIES = [
  'Housing',
  'Groceries',
  'Dining',
  'Transport',
  'Bills',
  'Subscriptions',
  'Shopping',
  'Health',
  'Entertainment',
  'Travel',
  'Other',
] as const

export const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Refunds', 'Interest', 'Other income'] as const

export const GOAL_AREA_LABELS: Record<GoalArea, string> = {
  career: 'Career',
  learning: 'Learning',
  health: 'Health',
  finance: 'Finance',
  personal: 'Personal',
}

export const MOOD_LABELS: Record<Mood, string> = {
  1: 'Rough',
  2: 'Low',
  3: 'Okay',
  4: 'Good',
  5: 'Great',
}

/** Names for the SERIES palette, used wherever a habit color is picked. */
export const HABIT_COLOR_NAMES = ['Blue', 'Orange', 'Green', 'Amber', 'Pink', 'Leaf', 'Violet', 'Red'] as const

export const DAILY_TARGETS = { waterMl: 2500, steps: 8000, sleepHours: 8 } as const

export interface TrackerData {
  habits: Habit[]
  txns: Txn[]
  budgets: Budget[]
  health: Record<string, HealthLog>
  goals: Goal[]
  currency: string
}

export interface TrackerState extends TrackerData {
  addHabit: (input: Omit<Habit, 'id' | 'log' | 'createdAt' | 'archived'>) => Habit
  updateHabit: (id: string, patch: Partial<Omit<Habit, 'id'>>) => void
  toggleHabit: (id: string, date: string) => void
  setHabitArchived: (id: string, archived: boolean) => void
  deleteHabit: (id: string) => void

  addTxn: (input: Omit<Txn, 'id'>) => Txn
  updateTxn: (id: string, patch: Partial<Omit<Txn, 'id'>>) => void
  deleteTxn: (id: string) => void
  /** A limit of 0 or less removes the budget. */
  setBudget: (category: string, limit: number) => void
  setCurrency: (currency: string) => void

  logHealth: (date: string, patch: Partial<Omit<HealthLog, 'date'>>) => void
  addWater: (date: string, ml: number) => void

  addGoal: (input: Omit<Goal, 'id'>) => Goal
  updateGoal: (id: string, patch: Partial<Omit<Goal, 'id'>>) => void
  deleteGoal: (id: string) => void
  setGoalProgress: (id: string, current: number) => void
  addMilestone: (goalId: string, title: string) => void
  toggleMilestone: (goalId: string, milestoneId: string) => void
  removeMilestone: (goalId: string, milestoneId: string) => void

  resetDemo: () => void
}

export const useTracker = create<TrackerState>()(
  persist(
    (set, get) => ({
      ...seedTracker(),

      addHabit: (input) => {
        const habit: Habit = { ...input, id: uid('h_'), log: [], createdAt: new Date().toISOString() }
        set({ habits: [...get().habits, habit] })
        return habit
      },
      updateHabit: (id, patch) => set({ habits: get().habits.map((h) => (h.id === id ? { ...h, ...patch } : h)) }),
      toggleHabit: (id, date) =>
        set({
          habits: get().habits.map((h) => {
            if (h.id !== id) return h
            const done = h.log.includes(date)
            return { ...h, log: done ? h.log.filter((d) => d !== date) : [...h.log, date].sort() }
          }),
        }),
      setHabitArchived: (id, archived) => set({ habits: get().habits.map((h) => (h.id === id ? { ...h, archived } : h)) }),
      deleteHabit: (id) => set({ habits: get().habits.filter((h) => h.id !== id) }),

      addTxn: (input) => {
        const txn: Txn = { ...input, id: uid('x_') }
        set({ txns: [...get().txns, txn] })
        return txn
      },
      updateTxn: (id, patch) => set({ txns: get().txns.map((t) => (t.id === id ? { ...t, ...patch } : t)) }),
      deleteTxn: (id) => set({ txns: get().txns.filter((t) => t.id !== id) }),
      setBudget: (category, limit) => {
        const rest = get().budgets.filter((b) => b.category !== category)
        set({ budgets: limit > 0 ? [...rest, { category, limit }] : rest })
      },
      setCurrency: (currency) => set({ currency }),

      logHealth: (date, patch) => {
        const prev = get().health[date] ?? { date }
        set({ health: { ...get().health, [date]: { ...prev, ...patch, date } } })
      },
      addWater: (date, ml) => {
        const prev = get().health[date] ?? { date }
        const waterMl = Math.max(0, (prev.waterMl ?? 0) + ml)
        set({ health: { ...get().health, [date]: { ...prev, waterMl } } })
      },

      addGoal: (input) => {
        const goal: Goal = { ...input, id: uid('g_') }
        set({ goals: [...get().goals, goal] })
        return goal
      },
      updateGoal: (id, patch) => set({ goals: get().goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) }),
      deleteGoal: (id) => set({ goals: get().goals.filter((g) => g.id !== id) }),
      setGoalProgress: (id, current) =>
        set({ goals: get().goals.map((g) => (g.id === id ? { ...g, current: Math.max(0, current) } : g)) }),
      addMilestone: (goalId, title) =>
        set({
          goals: get().goals.map((g) =>
            g.id === goalId ? { ...g, milestones: [...g.milestones, { id: uid('m_'), title, done: false }] } : g,
          ),
        }),
      toggleMilestone: (goalId, milestoneId) =>
        set({
          goals: get().goals.map((g) =>
            g.id === goalId
              ? { ...g, milestones: g.milestones.map((m) => (m.id === milestoneId ? { ...m, done: !m.done } : m)) }
              : g,
          ),
        }),
      removeMilestone: (goalId, milestoneId) =>
        set({
          goals: get().goals.map((g) =>
            g.id === goalId ? { ...g, milestones: g.milestones.filter((m) => m.id !== milestoneId) } : g,
          ),
        }),

      resetDemo: () => set(seedTracker()),
    }),
    {
      name: 'kairo:tracker',
      version: 1,
      storage: syncedJSONStorage,
      partialize: (s): TrackerData => ({
        habits: s.habits,
        txns: s.txns,
        budgets: s.budgets,
        health: s.health,
        goals: s.goals,
        currency: s.currency,
      }),
    },
  ),
)
syncStore(useTracker)

/**
 * Consecutive days a habit was done. The current streak counts today when it is
 * already checked off; otherwise it runs through yesterday, so an unfinished
 * today never breaks it early.
 */
export function habitStreak(h: Habit, today: Date = new Date()): { current: number; best: number } {
  const done = new Set(h.log)
  let current = 0
  let cursor = today
  if (!done.has(dateKey(cursor))) cursor = addDays(cursor, -1)
  while (done.has(dateKey(cursor))) {
    current++
    cursor = addDays(cursor, -1)
  }
  let best = 0
  let run = 0
  let prev: Date | null = null
  for (const key of [...done].sort()) {
    const d = parseDateKey(key)
    run = prev && Math.round((d.getTime() - prev.getTime()) / 86400000) === 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  return { current, best: Math.max(best, current) }
}

/** Monday of the week that contains `d`. */
export function startOfWeek(d: Date = new Date()) {
  const day = (d.getDay() + 6) % 7
  const start = addDays(d, -day)
  start.setHours(0, 0, 0, 0)
  return start
}

/** How many times the habit was done in the Monday-to-Sunday week containing `ref`. */
export function habitWeekCount(h: Habit, ref: Date = new Date()) {
  const start = startOfWeek(ref)
  const keys = new Set(Array.from({ length: 7 }, (_, i) => dateKey(addDays(start, i))))
  return h.log.filter((k) => keys.has(k)).length
}

/** "2026-10" for the month that contains `d`. */
export function monthKey(d: Date = new Date()) {
  return dateKey(d).slice(0, 7)
}
