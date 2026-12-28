import { useState, type FormEvent } from 'react'
import { SERIES } from '@/components/charts/Charts'
import { Button, Dialog, Field, Input, Select, toast } from '@/components/ui'
import { HABIT_COLOR_NAMES, useTracker, type Habit } from '@/store/tracker'
import { fmtClock, parseClock } from '@/lib/utils'
import { parseNumber } from '../lib'

interface Draft {
  name: string
  color: number
  targetPerWeek: number
  time: string
  durationMins: string
}

const TARGETS = [1, 2, 3, 4, 5, 6, 7]

function draftFrom(h: Habit | undefined, nextColor: number): Draft {
  return {
    name: h?.name ?? '',
    color: h?.color ?? nextColor,
    targetPerWeek: h?.targetPerWeek ?? 5,
    time: h?.time !== undefined ? fmtClock(h.time) : '',
    durationMins: h?.durationMins !== undefined ? String(h.durationMins) : '',
  }
}

export function HabitDialog({ open, habit, onClose }: { open: boolean; habit?: Habit; onClose: () => void }) {
  return open ? <HabitForm key={habit?.id ?? 'new'} habit={habit} onClose={onClose} /> : null
}

function HabitForm({ habit, onClose }: { habit?: Habit; onClose: () => void }) {
  const habits = useTracker((s) => s.habits)
  const addHabit = useTracker((s) => s.addHabit)
  const updateHabit = useTracker((s) => s.updateHabit)
  const [draft, setDraft] = useState<Draft>(() => draftFrom(habit, habits.length % SERIES.length))
  const [errors, setErrors] = useState<{ name?: string; durationMins?: string }>({})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const name = draft.name.trim()
    const duration = parseNumber(draft.durationMins)
    const next: typeof errors = {}
    if (!name) next.name = 'Name the habit, like "Read 20 pages".'
    else if (habits.some((h) => h.id !== habit?.id && !h.archived && h.name.toLowerCase() === name.toLowerCase())) next.name = 'You already track a habit with this name.'
    if (draft.durationMins.trim() && (duration === null || duration < 1 || duration > 600)) next.durationMins = 'Enter minutes between 1 and 600, or leave it empty.'
    setErrors(next)
    if (Object.keys(next).length) return
    const data = {
      name,
      color: draft.color,
      targetPerWeek: draft.targetPerWeek,
      time: draft.time ? parseClock(draft.time) : undefined,
      durationMins: duration !== null && draft.durationMins.trim() ? Math.round(duration) : undefined,
    }
    if (habit) {
      updateHabit(habit.id, data)
      toast('Habit updated', { tone: 'success', description: `${name} is saved.` })
    } else {
      addHabit(data)
      toast('Habit added', { tone: 'success', description: `Check off ${name} each day you do it.` })
    }
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={habit ? 'Edit habit' : 'Add a habit'}
      description={habit ? undefined : 'Something you want to do regularly. Set a weekly target that feels realistic.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="habit-form">
            {habit ? 'Save changes' : 'Add habit'}
          </Button>
        </>
      }
    >
      <form id="habit-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Name" error={errors.name}>
          {(id) => (
            <Input id={id} value={draft.name} maxLength={60} placeholder="Read 20 pages" onChange={(e) => setDraft({ ...draft, name: e.target.value })} aria-invalid={!!errors.name} />
          )}
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Weekly target">
            {(id) => (
              <Select id={id} value={draft.targetPerWeek} onChange={(e) => setDraft({ ...draft, targetPerWeek: Number(e.target.value) })}>
                {TARGETS.map((n) => (
                  <option key={n} value={n}>
                    {n === 7 ? 'Every day' : `${n} ${n === 1 ? 'day' : 'days'} a week`}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Color" hint="Used for this habit in the calendar.">
            {(id) => (
              <div className="flex items-center gap-2">
                <span className="size-4 shrink-0 rounded-full" style={{ background: SERIES[draft.color] }} aria-hidden />
                <Select id={id} className="flex-1" value={draft.color} onChange={(e) => setDraft({ ...draft, color: Number(e.target.value) })}>
                  {HABIT_COLOR_NAMES.map((name, i) => (
                    <option key={name} value={i}>
                      {name}
                    </option>
                  ))}
                </Select>
              </div>
            )}
          </Field>
          <Field label="Usual time" optional hint="Shows the habit on your day dial.">
            {(id) => <Input id={id} type="time" step={300} value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} />}
          </Field>
          <Field label="Takes (minutes)" optional error={errors.durationMins}>
            {(id) => (
              <Input
                id={id}
                inputMode="numeric"
                className="tnum"
                placeholder="30"
                value={draft.durationMins}
                onChange={(e) => setDraft({ ...draft, durationMins: e.target.value })}
                aria-invalid={!!errors.durationMins}
              />
            )}
          </Field>
        </div>
      </form>
    </Dialog>
  )
}
