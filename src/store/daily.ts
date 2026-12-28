import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { syncedJSONStorage, syncStore } from '@/lib/sync'
import { SERIES } from '@/components/charts/Charts'
import { dateKey, uid } from '@/lib/utils'
import { seedDaily } from '@/features/daily/data/seed'

export type BlockCategory = 'focus' | 'meeting' | 'study' | 'personal' | 'health' | 'break'

export interface TimeBlock {
  id: string
  /** dateKey */
  date: string
  /** Minutes of day */
  start: number
  /** Minutes of day, up to 1440 */
  end: number
  title: string
  category: BlockCategory
  notes?: string
  done: boolean
}

export interface FocusSession {
  id: string
  /** dateKey */
  date: string
  /** ISO timestamp */
  startedAt: string
  minutes: number
  label: string
  completed: boolean
}

export interface Priority {
  id: string
  date: string
  text: string
  done: boolean
}

export type Scale = 1 | 2 | 3 | 4 | 5

export interface JournalEntry {
  date: string
  mood: Scale
  energy: Scale
  wentWell: string
  gratitude: string
  notes: string
}

export interface FocusSettings {
  focusMins: number
  breakMins: number
  longBreakMins: number
  /** Focus rounds before a long break */
  roundsUntilLong: number
  sound: boolean
}

export type FocusPhase = 'focus' | 'break' | 'longBreak'

export interface FocusTimer {
  phase: FocusPhase
  status: 'idle' | 'running' | 'paused'
  /** Epoch ms when the running phase ends */
  endsAt: number | null
  /** Time left while idle or paused */
  remainingMs: number
  /** Focus rounds finished in the current cycle */
  round: number
  label: string
  /** ISO time the current focus round first started */
  startedAt: string | null
}

export const BLOCK_CATEGORIES: BlockCategory[] = ['focus', 'meeting', 'study', 'personal', 'health', 'break']

export const BLOCK_COLORS: Record<BlockCategory, string> = {
  focus: SERIES[0],
  meeting: SERIES[1],
  study: SERIES[6],
  personal: SERIES[4],
  health: SERIES[2],
  break: SERIES[5],
}

export const BLOCK_LABELS: Record<BlockCategory, string> = {
  focus: 'Focus',
  meeting: 'Meeting',
  study: 'Study',
  personal: 'Personal',
  health: 'Health',
  break: 'Break',
}

export const ENERGY_LABELS: Record<Scale, string> = {
  1: 'Drained',
  2: 'Tired',
  3: 'Steady',
  4: 'Energized',
  5: 'Charged',
}

export const PHASE_LABELS: Record<FocusPhase, string> = {
  focus: 'Focus',
  break: 'Short break',
  longBreak: 'Long break',
}

export const MAX_PRIORITIES = 3

export const DEFAULT_FOCUS_SETTINGS: FocusSettings = {
  focusMins: 25,
  breakMins: 5,
  longBreakMins: 15,
  roundsUntilLong: 4,
  sound: true,
}

export function phaseDurationMs(phase: FocusPhase, s: FocusSettings) {
  const mins = phase === 'focus' ? s.focusMins : phase === 'break' ? s.breakMins : s.longBreakMins
  return Math.max(1, mins) * 60000
}

/** Milliseconds left on the timer at `now`. */
export function timerRemainingMs(t: FocusTimer, now: number = Date.now()) {
  return t.status === 'running' && t.endsAt !== null ? Math.max(0, t.endsAt - now) : t.remainingMs
}

export function idleTimer(settings: FocusSettings, label = ''): FocusTimer {
  return { phase: 'focus', status: 'idle', endsAt: null, remainingMs: phaseDurationMs('focus', settings), round: 0, label, startedAt: null }
}

export interface DailyData {
  blocks: TimeBlock[]
  focusSessions: FocusSession[]
  priorities: Priority[]
  journal: Record<string, JournalEntry>
  focusSettings: FocusSettings
  timer: FocusTimer
}

export interface DailyState extends DailyData {
  addBlock: (input: Omit<TimeBlock, 'id'>) => TimeBlock
  updateBlock: (id: string, patch: Partial<Omit<TimeBlock, 'id'>>) => void
  deleteBlock: (id: string) => void
  toggleBlockDone: (id: string) => void

  /** Returns null when the day already has three priorities. */
  addPriority: (date: string, text: string) => Priority | null
  togglePriority: (id: string) => void
  updatePriority: (id: string, text: string) => void
  removePriority: (id: string) => void

  saveJournal: (entry: JournalEntry) => void
  deleteJournal: (date: string) => void

  logFocusSession: (input: Omit<FocusSession, 'id'>) => FocusSession
  deleteFocusSession: (id: string) => void

  updateFocusSettings: (patch: Partial<FocusSettings>) => void
  setTimerLabel: (label: string) => void
  startTimer: () => void
  pauseTimer: () => void
  /** Puts the current phase back to its full length. */
  resetTimer: () => void
  /** Ends the current phase early. A focus round of at least a minute is logged as incomplete. */
  skipPhase: () => void
  /** Finishes the current phase; a finished focus round is logged. Returns the phase that ended. */
  completePhase: () => FocusPhase

  resetDemo: () => void
}

function nextPhase(t: FocusTimer, s: FocusSettings): Pick<FocusTimer, 'phase' | 'round'> {
  if (t.phase !== 'focus') return { phase: 'focus', round: t.round >= s.roundsUntilLong ? 0 : t.round }
  const round = t.round + 1
  return { phase: round >= s.roundsUntilLong ? 'longBreak' : 'break', round }
}

export const useDaily = create<DailyState>()(
  persist(
    (set, get) => ({
      ...seedDaily(),
      focusSettings: DEFAULT_FOCUS_SETTINGS,
      timer: idleTimer(DEFAULT_FOCUS_SETTINGS),

      addBlock: (input) => {
        const block: TimeBlock = { ...input, id: uid('b_') }
        set({ blocks: [...get().blocks, block] })
        return block
      },
      updateBlock: (id, patch) => set({ blocks: get().blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)) }),
      deleteBlock: (id) => set({ blocks: get().blocks.filter((b) => b.id !== id) }),
      toggleBlockDone: (id) => set({ blocks: get().blocks.map((b) => (b.id === id ? { ...b, done: !b.done } : b)) }),

      addPriority: (date, text) => {
        if (get().priorities.filter((p) => p.date === date).length >= MAX_PRIORITIES) return null
        const priority: Priority = { id: uid('p_'), date, text, done: false }
        set({ priorities: [...get().priorities, priority] })
        return priority
      },
      togglePriority: (id) => set({ priorities: get().priorities.map((p) => (p.id === id ? { ...p, done: !p.done } : p)) }),
      updatePriority: (id, text) => set({ priorities: get().priorities.map((p) => (p.id === id ? { ...p, text } : p)) }),
      removePriority: (id) => set({ priorities: get().priorities.filter((p) => p.id !== id) }),

      saveJournal: (entry) => set({ journal: { ...get().journal, [entry.date]: entry } }),
      deleteJournal: (date) => {
        const next = { ...get().journal }
        delete next[date]
        set({ journal: next })
      },

      logFocusSession: (input) => {
        const session: FocusSession = { ...input, id: uid('f_') }
        set({ focusSessions: [...get().focusSessions, session] })
        return session
      },
      deleteFocusSession: (id) => set({ focusSessions: get().focusSessions.filter((f) => f.id !== id) }),

      updateFocusSettings: (patch) => {
        const focusSettings = { ...get().focusSettings, ...patch }
        const t = get().timer
        const timer = t.status === 'idle' ? { ...t, remainingMs: phaseDurationMs(t.phase, focusSettings) } : t
        set({ focusSettings, timer })
      },
      setTimerLabel: (label) => set({ timer: { ...get().timer, label } }),
      startTimer: () => {
        const t = get().timer
        if (t.status === 'running') return
        set({
          timer: {
            ...t,
            status: 'running',
            endsAt: Date.now() + t.remainingMs,
            startedAt: t.phase === 'focus' ? (t.startedAt ?? new Date().toISOString()) : t.startedAt,
          },
        })
      },
      pauseTimer: () => {
        const t = get().timer
        if (t.status !== 'running') return
        set({ timer: { ...t, status: 'paused', endsAt: null, remainingMs: timerRemainingMs(t) } })
      },
      resetTimer: () => {
        const t = get().timer
        set({ timer: { ...t, status: 'idle', endsAt: null, remainingMs: phaseDurationMs(t.phase, get().focusSettings), startedAt: null } })
      },
      skipPhase: () => {
        const { timer: t, focusSettings: s } = get()
        if (t.phase === 'focus') {
          const elapsed = phaseDurationMs('focus', s) - timerRemainingMs(t)
          const minutes = Math.round(elapsed / 60000)
          if (minutes >= 1 && t.startedAt) {
            get().logFocusSession({ date: dateKey(new Date(t.startedAt)), startedAt: t.startedAt, minutes, label: t.label.trim() || 'Focus', completed: false })
          }
        }
        const next = t.phase === 'focus' ? { phase: 'break' as const, round: t.round } : nextPhase(t, s)
        set({ timer: { ...t, ...next, status: 'idle', endsAt: null, remainingMs: phaseDurationMs(next.phase, s), startedAt: null } })
      },
      completePhase: () => {
        const { timer: t, focusSettings: s } = get()
        if (t.phase === 'focus') {
          const startedAt = t.startedAt ?? new Date(Date.now() - phaseDurationMs('focus', s)).toISOString()
          get().logFocusSession({ date: dateKey(new Date(startedAt)), startedAt, minutes: s.focusMins, label: t.label.trim() || 'Focus', completed: true })
        }
        const next = nextPhase(t, s)
        set({ timer: { ...t, ...next, status: 'idle', endsAt: null, remainingMs: phaseDurationMs(next.phase, s), startedAt: null } })
        return t.phase
      },

      resetDemo: () => set({ ...seedDaily(), focusSettings: DEFAULT_FOCUS_SETTINGS, timer: idleTimer(DEFAULT_FOCUS_SETTINGS) }),
    }),
    {
      name: 'kairo:daily',
      version: 1,
      storage: syncedJSONStorage,
      partialize: (s): DailyData => ({
        blocks: s.blocks,
        focusSessions: s.focusSessions,
        priorities: s.priorities,
        journal: s.journal,
        focusSettings: s.focusSettings,
        timer: s.timer,
      }),
    },
  ),
)
syncStore(useDaily)
