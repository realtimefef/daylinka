import { useState, type FormEvent } from 'react'
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import { RingProgress } from '@/components/charts/Charts'
import { Badge, Button, ConfirmDialog, Field, IconButton, Input, Panel, Progress, toast } from '@/components/ui'
import { GOAL_AREA_LABELS, useTracker, type Goal } from '@/store/tracker'
import { cn } from '@/lib/utils'
import { fmtGoalValue, goalRatio, isGoalDone, parseNumber } from '../lib'
import { GoalStatus } from './GoalStatus'

export function GoalDetail({ goal, onEdit, onDeleted }: { goal: Goal; onEdit: () => void; onDeleted: () => void }) {
  const setGoalProgress = useTracker((s) => s.setGoalProgress)
  const addMilestone = useTracker((s) => s.addMilestone)
  const toggleMilestone = useTracker((s) => s.toggleMilestone)
  const removeMilestone = useTracker((s) => s.removeMilestone)
  const deleteGoal = useTracker((s) => s.deleteGoal)
  const [progress, setProgress] = useState(String(goal.current))
  const [progressError, setProgressError] = useState<string>()
  const [milestone, setMilestone] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [lastCurrent, setLastCurrent] = useState(goal.current)

  // Follow outside changes to the stored progress (another tab or device)
  if (lastCurrent !== goal.current) {
    setLastCurrent(goal.current)
    setProgress(String(goal.current))
  }

  const ratio = goalRatio(goal)
  const done = goal.milestones.filter((m) => m.done).length
  const reached = isGoalDone(goal)

  const saveProgress = (e: FormEvent) => {
    e.preventDefault()
    const n = parseNumber(progress)
    if (n === null || n < 0) return setProgressError('Enter a number of zero or more.')
    setProgressError(undefined)
    setGoalProgress(goal.id, n)
    const nowReached = goal.target > 0 && n >= goal.target
    toast(nowReached ? 'Goal reached' : 'Progress updated', {
      tone: 'success',
      description: `${goal.title}: ${fmtGoalValue(n, goal.unit)} of ${fmtGoalValue(goal.target, goal.unit)}.`,
    })
  }

  const submitMilestone = (e: FormEvent) => {
    e.preventDefault()
    const title = milestone.trim()
    if (!title) return
    addMilestone(goal.id, title)
    setMilestone('')
  }

  return (
    <Panel className="flex flex-col">
      <div className="flex flex-col gap-5 border-b border-line-soft p-5 sm:flex-row sm:items-center">
        <RingProgress value={ratio} size={112} stroke={9} color={reached ? 'var(--color-good)' : 'var(--color-night)'} label={`${Math.round(ratio * 100)}% of ${goal.title}`}>
          <span className="tnum text-[22px] font-semibold text-ink stretch-wide">{Math.round(ratio * 100)}%</span>
        </RingProgress>
        <div className="min-w-0 flex-1">
          <Badge tone="neutral">{GOAL_AREA_LABELS[goal.area]}</Badge>
          <h2 className="heading mt-2 text-[20px] text-ink">{goal.title}</h2>
          <p className="tnum mt-1 text-[14px] text-ink-2">
            {fmtGoalValue(goal.current, goal.unit)} <span className="text-ink-3">of {fmtGoalValue(goal.target, goal.unit)}</span>
          </p>
          <GoalStatus goal={goal} showDate className="mt-1.5" />
        </div>
        <div className="flex gap-1 self-start">
          <IconButton label={`Edit ${goal.title}`} size="icon-sm" onClick={onEdit}>
            <Pencil className="size-4" />
          </IconButton>
          <IconButton label={`Delete ${goal.title}`} size="icon-sm" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="size-4" />
          </IconButton>
        </div>
      </div>

      <form onSubmit={saveProgress} noValidate className="flex flex-wrap items-end gap-3 border-b border-line-soft p-5">
        <Field label={`Progress (${goal.unit})`} error={progressError} className="w-[11rem]">
          {(id) => (
            <Input id={id} inputMode="decimal" className="tnum" value={progress} onChange={(e) => setProgress(e.target.value)} aria-invalid={!!progressError} />
          )}
        </Field>
        <Button type="submit" variant="secondary" className={progressError ? 'mb-[22px]' : undefined}>
          Update progress
        </Button>
      </form>

      <div className="p-5">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h3 className="heading text-[14px] text-ink">Milestones</h3>
          {goal.milestones.length > 0 && (
            <span className="tnum text-[12.5px] text-ink-3">
              {done} of {goal.milestones.length} done
            </span>
          )}
        </div>
        {goal.milestones.length > 0 && (
          <>
            <Progress value={(done / goal.milestones.length) * 100} className="mb-3" label="Milestones done" />
            <ul className="mb-4 divide-y divide-line-soft border-y border-line-soft">
              {goal.milestones.map((m) => (
                <li key={m.id} className="group flex items-center gap-3 py-2">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={m.done}
                    onClick={() => toggleMilestone(goal.id, m.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-md text-left"
                  >
                    <span className={cn('grid size-5 shrink-0 place-items-center rounded-md border-2', m.done ? 'border-night bg-night-fill text-white' : 'border-line')}>
                      {m.done && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
                    </span>
                    <span className={cn('text-[14px]', m.done ? 'text-ink-3 line-through' : 'text-ink')}>{m.title}</span>
                  </button>
                  <IconButton size="icon-sm" label={`Remove milestone ${m.title}`} onClick={() => removeMilestone(goal.id, m.id)}>
                    <X className="size-3.5" />
                  </IconButton>
                </li>
              ))}
            </ul>
          </>
        )}
        <form onSubmit={submitMilestone} className="flex gap-2">
          <label htmlFor={`milestone-${goal.id}`} className="sr-only">
            New milestone
          </label>
          <Input id={`milestone-${goal.id}`} value={milestone} maxLength={80} placeholder="Add a milestone" onChange={(e) => setMilestone(e.target.value)} />
          <Button type="submit" variant="secondary" icon={<Plus className="size-4" />} disabled={!milestone.trim()}>
            Add milestone
          </Button>
        </form>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        danger
        title={`Delete ${goal.title}?`}
        description="The goal, its progress and its milestones are removed. This can't be undone."
        confirmLabel="Delete goal"
        onConfirm={() => {
          deleteGoal(goal.id)
          onDeleted()
          toast('Goal deleted', { description: `${goal.title} is no longer tracked.` })
        }}
      />
    </Panel>
  )
}
