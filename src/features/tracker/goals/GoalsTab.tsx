import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, Target } from 'lucide-react'
import { RingProgress } from '@/components/charts/Charts'
import { Button, EmptyState, Panel, PanelHeader } from '@/components/ui'
import { GOAL_AREA_LABELS, useTracker, type Goal } from '@/store/tracker'
import { cn } from '@/lib/utils'
import { goalRatio, isGoalDone } from '../lib'
import { GoalDetail } from './GoalDetail'
import { GoalDialog } from './GoalDialog'
import { GoalStatus } from './GoalStatus'

type Editor = { goal?: Goal } | null

/** Open goals by nearest deadline first, then goals without one, then reached goals. */
function sortGoals(goals: Goal[]) {
  const rank = (g: Goal) => (isGoalDone(g) ? 2 : g.deadline ? 0 : 1)
  return [...goals].sort((a, b) => rank(a) - rank(b) || (a.deadline ?? '').localeCompare(b.deadline ?? '') || a.title.localeCompare(b.title))
}

export function GoalsTab({ startCreating, onCreateStarted }: { startCreating?: boolean; onCreateStarted?: () => void }) {
  const goals = useTracker((s) => s.goals)
  const sorted = useMemo(() => sortGoals(goals), [goals])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editor, setEditor] = useState<Editor>(null)
  const closeEditor = useCallback(() => setEditor(null), [])

  useEffect(() => {
    if (!startCreating) return
    setEditor({})
    onCreateStarted?.()
  }, [startCreating, onCreateStarted])
  const selected = sorted.find((g) => g.id === selectedId) ?? sorted[0] ?? null
  const reached = goals.filter(isGoalDone).length

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <Panel>
        <PanelHeader
          title="Goals"
          description={goals.length ? `${goals.length - reached} in progress, ${reached} reached` : undefined}
          actions={
            <Button size="sm" icon={<Plus className="size-4" />} onClick={() => setEditor({})}>
              Add goal
            </Button>
          }
        />
        {sorted.length === 0 ? (
          <EmptyState
            icon={<Target className="size-5" />}
            title="No goals yet"
            description="Add something you want to reach, with a number to measure it by, like 24 books or 21 km."
            action={
              <Button size="sm" onClick={() => setEditor({})}>
                Add goal
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-line-soft">
            {sorted.map((g) => {
              const active = selected?.id === g.id
              const ratio = goalRatio(g)
              return (
                <li key={g.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedId(g.id)}
                    className={cn('relative flex w-full items-center gap-4 px-5 py-3.5 text-left transition-colors', active ? 'bg-night-soft/50' : 'hover:bg-paper')}
                  >
                    {active && <span className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-night-fill" aria-hidden />}
                    <RingProgress value={ratio} size={46} stroke={5} color={isGoalDone(g) ? 'var(--color-good)' : 'var(--color-night)'} label={`${Math.round(ratio * 100)}% done`}>
                      <span className="tnum text-[11.5px] font-semibold text-ink">{Math.round(ratio * 100)}%</span>
                    </RingProgress>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14.5px] font-medium text-ink">{g.title}</span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                        <span className="text-[12.5px] text-ink-3">{GOAL_AREA_LABELS[g.area]}</span>
                        <GoalStatus goal={g} />
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </Panel>

      {selected && (
        <GoalDetail key={selected.id} goal={selected} onEdit={() => setEditor({ goal: selected })} onDeleted={() => setSelectedId(null)} />
      )}

      <GoalDialog open={!!editor} goal={editor?.goal} onClose={closeEditor} onCreated={(g) => setSelectedId(g.id)} />
    </div>
  )
}
