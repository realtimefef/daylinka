import { useState } from 'react'
import { ArchiveRestore, Trash2 } from 'lucide-react'
import { ConfirmDialog, IconButton, Panel, PanelHeader, toast } from '@/components/ui'
import { habitStreak, useTracker, type Habit } from '@/store/tracker'
import { fmtNumber } from '@/lib/utils'

export function ArchivedHabits({ habits }: { habits: Habit[] }) {
  const setHabitArchived = useTracker((s) => s.setHabitArchived)
  const deleteHabit = useTracker((s) => s.deleteHabit)
  const [pending, setPending] = useState<Habit | null>(null)
  if (!habits.length) return null

  return (
    <Panel>
      <PanelHeader title="Archived habits" description="Hidden from your daily list. Their history is kept until you delete them." />
      <ul className="divide-y divide-line-soft">
        {habits.map((h) => (
          <li key={h.id} className="flex items-center gap-3 px-5 py-2.5">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] text-ink">{h.name}</p>
              <p className="tnum text-[12.5px] text-ink-3">
                {fmtNumber(h.log.length)} check-ins, best streak {habitStreak(h).best} days
              </p>
            </div>
            <IconButton
              size="icon-sm"
              label={`Restore ${h.name}`}
              onClick={() => {
                setHabitArchived(h.id, false)
                toast('Habit restored', { tone: 'success', description: `${h.name} is back on your list.` })
              }}
            >
              <ArchiveRestore className="size-4" />
            </IconButton>
            <IconButton size="icon-sm" label={`Delete ${h.name}`} onClick={() => setPending(h)}>
              <Trash2 className="size-4" />
            </IconButton>
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={!!pending}
        onClose={() => setPending(null)}
        danger
        title={`Delete ${pending?.name ?? 'habit'}?`}
        description="Its whole check-in history is removed. This can't be undone."
        confirmLabel="Delete habit"
        onConfirm={() => {
          if (!pending) return
          deleteHabit(pending.id)
          toast('Habit deleted', { description: `${pending.name} and its history are gone.` })
        }}
      />
    </Panel>
  )
}
