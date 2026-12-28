import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CalendarView } from '@/features/calendar/dates'
import type { SourceKey } from '@/features/calendar/sources'

/** Calendar view preferences for this device. */
interface CalendarPrefs {
  view: CalendarView
  hidden: SourceKey[]
  /** Team tasks: only mine, or everyone's */
  teamScope: 'mine' | 'all'
  setView: (view: CalendarView) => void
  toggleSource: (key: SourceKey) => void
  setTeamScope: (scope: 'mine' | 'all') => void
}

export const useCalendarPrefs = create<CalendarPrefs>()(
  persist(
    (set, get) => ({
      view: 'week',
      hidden: [],
      teamScope: 'mine',
      setView: (view) => set({ view }),
      toggleSource: (key) => {
        const hidden = get().hidden
        set({ hidden: hidden.includes(key) ? hidden.filter((k) => k !== key) : [...hidden, key] })
      },
      setTeamScope: (teamScope) => set({ teamScope }),
    }),
    { name: 'kairo:calendar', version: 1 },
  ),
)
