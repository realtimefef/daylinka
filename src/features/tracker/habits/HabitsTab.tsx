import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, Repeat } from 'lucide-react'
import { Button, EmptyState, Panel, PanelHeader, toast } from '@/components/ui'
import { useTracker, type Habit } from '@/store/tracker'
import { cn, dateKey, fmtDate, parseDateKey } from '@/lib/utils'
import { lastDays } from '../lib'
import { ArchivedHabits } from './ArchivedHabits'
import { HabitDialog } from './HabitDialog'
import { HabitInsights } from './HabitInsights'
import { HABIT_COLS, HabitRow } from './HabitRow'

type Editor = { habit?: Habit } | null

export function HabitsTab({ startCreating, onCreateStarted }: { startCreating?: boolean; onCreateStarted?: () => void }) {
  const habits = useTracker((s) => s.habits)
  const setHabitArchived = useTracker((s) => s.setHabitArchived)
  const [editor, setEditor] = useState<Editor>(null)
  const closeEditor = useCallback(() => setEditor(null), [])

  useEffect(() => {
    if (!startCreating) return
    setEditor({})
    onCreateStarted?.()
  }, [startCreating, onCreateStarted])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const active = useMemo(() => habits.filter((h) => !h.archived), [habits])
  const archived = useMemo(() => habits.filter((h) => h.archived), [habits])
  const selected = active.find((h) => h.id === selectedId) ?? null
  const today = dateKey()
  const days = lastDays(7)
  const doneToday = active.filter((h) => h.log.includes(today)).length

  const archive = (h: Habit) => {
    setHabitArchived(h.id, true)
    if (selectedId === h.id) setSelectedId(null)
    toast('Habit archived', { description: `${h.name} is hidden from your list. Restore it from Archived habits.` })
  }

  return (
    <div className="flex flex-col gap-6">
      <Panel>
        <PanelHeader
          title="Your habits"
          description={active.length ? `${doneToday} of ${active.length} done today. Tap a day to check it off or undo it.` : undefined}
          actions={
            <Button size="sm" icon={<Plus className="size-4" />} onClick={() => setEditor({})}>
              Add habit
            </Button>
          }
        />
        {active.length === 0 ? (
          <EmptyState
            icon={<Repeat className="size-5" />}
            title="No habits yet"
            description="Add something you want to do regularly, like a morning walk or reading before bed."
            action={
              <Button size="sm" onClick={() => setEditor({})}>
                Add habit
              </Button>
            }
          />
        ) : (
          <>
            <div className="hidden items-end gap-x-5 border-b border-line-soft px-5 py-2 text-[12px] text-ink-3 xl:flex" aria-hidden>
              <span className="flex-1">Habit</span>
              <span className={cn('flex gap-1', HABIT_COLS.days)}>
                {days.map((k) => (
                  <span key={k} className={cn('flex w-7 flex-col items-center leading-tight', k === today && 'font-semibold text-ink')}>
                    <span>{fmtDate(parseDateKey(k), { weekday: 'short' }).slice(0, 2)}</span>
                    <span className="tnum">{parseDateKey(k).getDate()}</span>
                  </span>
                ))}
              </span>
              <span className={HABIT_COLS.streak}>Streak</span>
              <span className={HABIT_COLS.week}>This week</span>
              <span className="w-8" />
            </div>
            <ul className="divide-y divide-line-soft">
              {active.map((h) => (
                <HabitRow
                  key={h.id}
                  habit={h}
                  days={days}
                  today={today}
                  selected={selectedId === h.id}
                  onSelect={() => setSelectedId(selectedId === h.id ? null : h.id)}
                  onEdit={() => setEditor({ habit: h })}
                  onArchive={() => archive(h)}
                />
              ))}
            </ul>
          </>
        )}
      </Panel>

      {active.length > 0 && <HabitInsights habits={active} selected={selected} onSelect={setSelectedId} />}
      <ArchivedHabits habits={archived} />
      <HabitDialog open={!!editor} habit={editor?.habit} onClose={closeEditor} />
    </div>
  )
}
