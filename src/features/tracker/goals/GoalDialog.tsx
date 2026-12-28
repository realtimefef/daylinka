import { useState, type FormEvent } from 'react'
import { Button, Dialog, Field, Input, Select, Textarea, toast } from '@/components/ui'
import { GOAL_AREA_LABELS, useTracker, type Goal, type GoalArea } from '@/store/tracker'
import { uid } from '@/lib/utils'
import { parseNumber } from '../lib'

interface Draft {
  title: string
  area: GoalArea
  current: string
  target: string
  unit: string
  deadline: string
  milestones: string
}

function draftFrom(g: Goal | undefined): Draft {
  return {
    title: g?.title ?? '',
    area: g?.area ?? 'personal',
    current: g ? String(g.current) : '0',
    target: g ? String(g.target) : '',
    unit: g?.unit ?? '',
    deadline: g?.deadline ?? '',
    milestones: '',
  }
}

export function GoalDialog({ open, goal, onClose, onCreated }: { open: boolean; goal?: Goal; onClose: () => void; onCreated?: (g: Goal) => void }) {
  return open ? <GoalForm key={goal?.id ?? 'new'} goal={goal} onClose={onClose} onCreated={onCreated} /> : null
}

function GoalForm({ goal, onClose, onCreated }: { goal?: Goal; onClose: () => void; onCreated?: (g: Goal) => void }) {
  const addGoal = useTracker((s) => s.addGoal)
  const updateGoal = useTracker((s) => s.updateGoal)
  const [draft, setDraft] = useState<Draft>(() => draftFrom(goal))
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const title = draft.title.trim()
    const target = parseNumber(draft.target)
    const parsedCurrent = parseNumber(draft.current)
    const current = parsedCurrent ?? 0
    const next: typeof errors = {}
    if (!title) next.title = 'Say what you want to achieve, like "Run a half marathon".'
    if (target === null || target <= 0) next.target = 'Enter a target above zero.'
    if ((draft.current.trim() && parsedCurrent === null) || current < 0) next.current = 'Enter zero or a positive number.'
    if (!draft.unit.trim()) next.unit = 'Add a unit, like km, books or %.'
    setErrors(next)
    if (Object.keys(next).length || target === null) return
    const data = { title, area: draft.area, target, current, unit: draft.unit.trim(), deadline: draft.deadline || undefined }
    if (goal) {
      updateGoal(goal.id, data)
      toast('Goal updated', { tone: 'success', description: `${title} is saved.` })
    } else {
      const milestones = draft.milestones
        .split('\n')
        .map((m) => m.trim())
        .filter(Boolean)
        .map((t) => ({ id: uid('m_'), title: t, done: false }))
      const created = addGoal({ ...data, milestones })
      onCreated?.(created)
      toast('Goal added', { tone: 'success', description: `Update ${title} as you make progress.` })
    }
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={goal ? 'Edit goal' : 'Add a goal'}
      description={goal ? undefined : 'Something measurable with a number to reach. A deadline is optional.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="goal-form">
            {goal ? 'Save changes' : 'Add goal'}
          </Button>
        </>
      }
    >
      <form id="goal-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Goal" error={errors.title}>
          {(id) => (
            <Input id={id} value={draft.title} maxLength={80} placeholder="Run a half marathon" onChange={(e) => setDraft({ ...draft, title: e.target.value })} aria-invalid={!!errors.title} />
          )}
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Area">
            {(id) => (
              <Select id={id} value={draft.area} onChange={(e) => setDraft({ ...draft, area: e.target.value as GoalArea })}>
                {(Object.keys(GOAL_AREA_LABELS) as GoalArea[]).map((a) => (
                  <option key={a} value={a}>
                    {GOAL_AREA_LABELS[a]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Deadline" optional>
            {(id) => <Input id={id} type="date" value={draft.deadline} onChange={(e) => setDraft({ ...draft, deadline: e.target.value })} />}
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Field label="Progress so far" error={errors.current}>
            {(id) => (
              <Input id={id} inputMode="decimal" className="tnum" value={draft.current} onChange={(e) => setDraft({ ...draft, current: e.target.value })} aria-invalid={!!errors.current} />
            )}
          </Field>
          <Field label="Target" error={errors.target}>
            {(id) => (
              <Input id={id} inputMode="decimal" className="tnum" placeholder="21.1" value={draft.target} onChange={(e) => setDraft({ ...draft, target: e.target.value })} aria-invalid={!!errors.target} />
            )}
          </Field>
          <Field label="Unit" error={errors.unit} className="col-span-2 sm:col-span-1" hint="Use a currency code like USD for money.">
            {(id) => <Input id={id} value={draft.unit} maxLength={16} placeholder="km" onChange={(e) => setDraft({ ...draft, unit: e.target.value })} aria-invalid={!!errors.unit} />}
          </Field>
        </div>
        {!goal && (
          <Field label="Milestones" optional hint="One per line. You can add more later.">
            {(id) => (
              <Textarea
                id={id}
                rows={4}
                value={draft.milestones}
                placeholder={'Run 10 km without stopping\nRegister for the race'}
                onChange={(e) => setDraft({ ...draft, milestones: e.target.value })}
              />
            )}
          </Field>
        )}
      </form>
    </Dialog>
  )
}
