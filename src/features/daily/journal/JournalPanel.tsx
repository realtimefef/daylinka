import { useState, type FormEvent } from 'react'
import { Button, Field, Panel, PanelHeader, Textarea, toast } from '@/components/ui'
import { ENERGY_LABELS, useDaily, type JournalEntry, type Scale } from '@/store/daily'
import { MOOD_LABELS } from '@/store/tracker'
import { dateKey, fmtDate, parseDateKey } from '@/lib/utils'
import { ScalePicker } from '@/features/tracker/components/ScalePicker'
import { PastEntries } from './PastEntries'

interface Draft {
  mood?: Scale
  energy?: Scale
  wentWell: string
  gratitude: string
  notes: string
}

function draftFrom(e: JournalEntry | undefined): Draft {
  return { mood: e?.mood, energy: e?.energy, wentWell: e?.wentWell ?? '', gratitude: e?.gratitude ?? '', notes: e?.notes ?? '' }
}

/** End-of-day review for the selected date, with past reviews beside it. */
export function JournalPanel({ date, onPickDate }: { date: string; onPickDate: (date: string) => void }) {
  const entry = useDaily((s) => s.journal[date])
  return (
    <Panel className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <JournalForm key={`${date}-${entry ? 'saved' : 'new'}`} date={date} entry={entry} />
      <PastEntries selected={date} onPick={onPickDate} />
    </Panel>
  )
}

function JournalForm({ date, entry }: { date: string; entry: JournalEntry | undefined }) {
  const saveJournal = useDaily((s) => s.saveJournal)
  const deleteJournal = useDaily((s) => s.deleteJournal)
  const [draft, setDraft] = useState<Draft>(() => draftFrom(entry))
  const [errors, setErrors] = useState<{ mood?: string; energy?: string }>({})
  const today = dateKey()
  const label = date === today ? 'today' : fmtDate(parseDateKey(date), { weekday: 'long', month: 'short', day: 'numeric' })
  const future = date > today

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!draft.mood) next.mood = 'Choose how the day felt.'
    if (!draft.energy) next.energy = 'Choose your energy level.'
    setErrors(next)
    if (!draft.mood || !draft.energy) return
    saveJournal({ date, mood: draft.mood, energy: draft.energy, wentWell: draft.wentWell.trim(), gratitude: draft.gratitude.trim(), notes: draft.notes.trim() })
    toast(entry ? 'Review updated' : 'Review saved', { tone: 'success', description: `Your review for ${label} is in the journal.` })
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col border-b border-line-soft lg:border-b-0 lg:border-r">
      <PanelHeader
        title={date === today ? 'End-of-day review' : `Review for ${label}`}
        description={future ? 'This day hasn’t happened yet. You can still jot down intentions.' : entry ? 'Saved. Edit anything and save again.' : 'A few minutes to close the day.'}
      />
      <div className="flex flex-col gap-4 p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <ScalePicker label="Mood" value={draft.mood} labels={MOOD_LABELS} error={errors.mood} onChange={(mood) => setDraft({ ...draft, mood })} />
          <ScalePicker label="Energy" value={draft.energy} labels={ENERGY_LABELS} error={errors.energy} onChange={(energy) => setDraft({ ...draft, energy })} />
        </div>
        <Field label="What went well">
          {(id) => <Textarea id={id} rows={2} value={draft.wentWell} placeholder="Finished the draft before lunch" onChange={(e) => setDraft({ ...draft, wentWell: e.target.value })} />}
        </Field>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Grateful for">
            {(id) => <Textarea id={id} rows={2} value={draft.gratitude} placeholder="A long walk at lunch" onChange={(e) => setDraft({ ...draft, gratitude: e.target.value })} />}
          </Field>
          <Field label="Notes for tomorrow">
            {(id) => <Textarea id={id} rows={2} value={draft.notes} placeholder="Start deep work half an hour earlier" onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />}
          </Field>
        </div>
      </div>
      <div className="mt-auto flex flex-wrap justify-end gap-2 border-t border-line-soft px-5 py-3">
        {entry && (
          <Button
            variant="ghost"
            className="mr-auto"
            onClick={() => {
              deleteJournal(date)
              toast('Review deleted', { description: `The review for ${label} is removed.` })
            }}
          >
            Delete review
          </Button>
        )}
        <Button type="submit">{entry ? 'Save changes' : 'Save review'}</Button>
      </div>
    </form>
  )
}
