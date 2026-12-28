import { useState, type FormEvent } from 'react'
import { Trash2 } from 'lucide-react'
import { Button, Checkbox, Dialog, Field, Input, Select, Textarea, toast } from '@/components/ui'
import { BLOCK_CATEGORIES, BLOCK_COLORS, BLOCK_LABELS, useDaily, type BlockCategory, type TimeBlock } from '@/store/daily'
import { fmtClock, fmtDate, parseClock, parseDateKey } from '@/lib/utils'
import { DAY_MINS, fmtRange, isDateKey } from './lib'

export type BlockEditor = { block: TimeBlock } | { defaults: { date: string; start: number; end: number } } | null

interface Draft {
  title: string
  category: BlockCategory
  date: string
  start: string
  end: string
  notes: string
  done: boolean
}

function draftFrom(editor: NonNullable<BlockEditor>): Draft {
  if ('block' in editor) {
    const b = editor.block
    return { title: b.title, category: b.category, date: b.date, start: fmtClock(b.start), end: fmtClock(b.end % DAY_MINS), notes: b.notes ?? '', done: b.done }
  }
  const d = editor.defaults
  return { title: '', category: 'focus', date: d.date, start: fmtClock(d.start), end: fmtClock(d.end % DAY_MINS), notes: '', done: false }
}

/** Create or edit a time block. This is the keyboard path for everything drag does on the timeline. */
export function BlockDialog({ editor, onClose }: { editor: BlockEditor; onClose: () => void }) {
  if (!editor) return null
  const key = 'block' in editor ? editor.block.id : `new-${editor.defaults.date}-${editor.defaults.start}`
  return <BlockForm key={key} editor={editor} onClose={onClose} />
}

function BlockForm({ editor, onClose }: { editor: NonNullable<BlockEditor>; onClose: () => void }) {
  const addBlock = useDaily((s) => s.addBlock)
  const updateBlock = useDaily((s) => s.updateBlock)
  const deleteBlock = useDaily((s) => s.deleteBlock)
  const block = 'block' in editor ? editor.block : null
  const [draft, setDraft] = useState<Draft>(() => draftFrom(editor))
  const [errors, setErrors] = useState<{ title?: string; end?: string; date?: string; start?: string }>({})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const title = draft.title.trim()
    const start = parseClock(draft.start)
    let end = parseClock(draft.end)
    if (end === 0 && draft.end) end = DAY_MINS
    const next: typeof errors = {}
    if (!title) next.title = 'Give the block a title, like "Write the report".'
    if (!isDateKey(draft.date)) next.date = 'Pick a day for this block.'
    if (!draft.start) next.start = 'Pick a start time.'
    if (!draft.end) next.end = 'Pick an end time.'
    else if (end <= start) next.end = 'End time must be after the start time. Use 00:00 for midnight.'
    setErrors(next)
    if (Object.keys(next).length) return
    const data = { title, category: draft.category, date: draft.date, start, end, notes: draft.notes.trim() || undefined, done: draft.done }
    const when = `${fmtDate(parseDateKey(draft.date), { weekday: 'short', month: 'short', day: 'numeric' })}, ${fmtRange(start, end)}`
    if (block) {
      updateBlock(block.id, data)
      toast('Block updated', { tone: 'success', description: `${title} on ${when}.` })
    } else {
      addBlock(data)
      toast('Block planned', { tone: 'success', description: `${title} on ${when}.` })
    }
    onClose()
  }

  const remove = () => {
    if (!block) return
    deleteBlock(block.id)
    toast('Block deleted', { description: `${block.title} is off your plan.` })
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={block ? 'Edit time block' : 'Plan a time block'}
      footer={
        <>
          {block && (
            <Button variant="ghost" className="mr-auto text-critical-text! hover:bg-critical-soft!" icon={<Trash2 className="size-4" />} onClick={remove}>
              Delete block
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="block-form">
            {block ? 'Save changes' : 'Plan block'}
          </Button>
        </>
      }
    >
      <form id="block-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Title" error={errors.title}>
          {(id) => (
            <Input id={id} value={draft.title} maxLength={80} placeholder="Deep work: project proposal" onChange={(e) => setDraft({ ...draft, title: e.target.value })} aria-invalid={!!errors.title} />
          )}
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Category">
            {(id) => (
              <div className="flex items-center gap-2">
                <span className="size-3 shrink-0 rounded-sm" style={{ background: BLOCK_COLORS[draft.category] }} aria-hidden />
                <Select id={id} className="flex-1" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as BlockCategory })}>
                  {BLOCK_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {BLOCK_LABELS[c]}
                    </option>
                  ))}
                </Select>
              </div>
            )}
          </Field>
          <Field label="Day" error={errors.date}>
            {(id) => <Input id={id} type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} aria-invalid={!!errors.date} />}
          </Field>
          <Field label="Starts" error={errors.start}>
            {(id) => (
              <Input id={id} type="time" step={900} className="tnum" value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} aria-invalid={!!errors.start} />
            )}
          </Field>
          <Field label="Ends" error={errors.end}>
            {(id) => <Input id={id} type="time" step={900} className="tnum" value={draft.end} onChange={(e) => setDraft({ ...draft, end: e.target.value })} aria-invalid={!!errors.end} />}
          </Field>
        </div>
        <Field label="Notes" optional>
          {(id) => <Textarea id={id} rows={3} value={draft.notes} placeholder="What done looks like, links, agenda" onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />}
        </Field>
        <Checkbox checked={draft.done} onChange={(done) => setDraft({ ...draft, done })} label="Mark as done" />
      </form>
    </Dialog>
  )
}
