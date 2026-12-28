import { useState, type FormEvent } from 'react'
import { Button, Dialog, Field, Input, Select, Textarea, toast } from '@/components/ui'
import { BLOCK_CATEGORIES, BLOCK_LABELS, useDaily, type BlockCategory } from '@/store/daily'
import { fmtClock, parseClock } from '@/lib/utils'

export interface BlockDraft {
  /** Edit this block; otherwise create a new one */
  blockId?: string
  date: string
  start: number
  end: number
}

/** Plan or edit a time block in the daily planner. */
export function BlockDialog({ draft, onClose }: { draft: BlockDraft; onClose: () => void }) {
  const existing = useDaily((s) => (draft.blockId ? s.blocks.find((b) => b.id === draft.blockId) : undefined))
  const addBlock = useDaily((s) => s.addBlock)
  const updateBlock = useDaily((s) => s.updateBlock)
  const deleteBlock = useDaily((s) => s.deleteBlock)
  const [form, setForm] = useState({
    title: existing?.title ?? '',
    date: existing?.date ?? draft.date,
    start: fmtClock(existing?.start ?? draft.start),
    end: fmtClock(existing?.end ?? draft.end),
    category: existing?.category ?? ('focus' as BlockCategory),
    notes: existing?.notes ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [confirmDelete, setConfirmDelete] = useState(false)

  const save = (e: FormEvent) => {
    e.preventDefault()
    const start = parseClock(form.start)
    const end = form.end === '00:00' ? 1440 : parseClock(form.end)
    const next: Record<string, string> = {}
    if (!form.title.trim()) next.title = 'Give the block a title, like “Focus: pricing deck”.'
    if (!form.date) next.date = 'Pick a date.'
    if (end <= start) next.end = 'End the block after it starts.'
    setErrors(next)
    if (Object.keys(next).length) return
    const input = { title: form.title.trim(), date: form.date, start, end, category: form.category, notes: form.notes.trim() || undefined }
    if (existing) {
      updateBlock(existing.id, input)
      toast('Time block updated', { tone: 'success', description: `${input.title}, ${fmtClock(start)}–${fmtClock(end)}` })
    } else {
      addBlock({ ...input, done: false })
      toast('Time block planned', { tone: 'success', description: `${input.title}, ${fmtClock(start)}–${fmtClock(end)}` })
    }
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={existing ? 'Edit time block' : 'Plan a time block'}
      description="Blocks show up in the daily planner, on Today and in this calendar."
      footer={
        <>
          {existing &&
            (confirmDelete ? (
              <span className="mr-auto flex flex-wrap items-center gap-2">
                <span className="text-[13px] text-ink-2">Delete this block?</span>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    deleteBlock(existing.id)
                    toast('Time block deleted', { description: existing.title })
                    onClose()
                  }}
                >
                  Delete block
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                  Keep it
                </Button>
              </span>
            ) : (
              <Button variant="ghost" className="mr-auto text-critical-text hover:bg-critical-soft hover:text-critical-text" onClick={() => setConfirmDelete(true)}>
                Delete block
              </Button>
            ))}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="block-form">
            {existing ? 'Save block' : 'Plan block'}
          </Button>
        </>
      }
    >
      <form id="block-form" onSubmit={save} className="grid grid-cols-1 gap-4 sm:grid-cols-2" noValidate>
        <Field label="Title" error={errors.title} className="sm:col-span-2">
          {(id) => <Input id={id} data-autofocus value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} aria-invalid={!!errors.title} placeholder="Focus: pricing deck" />}
        </Field>
        <Field label="Date" error={errors.date}>
          {(id) => <Input id={id} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} aria-invalid={!!errors.date} />}
        </Field>
        <Field label="Type">
          {(id) => (
            <Select id={id} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as BlockCategory })}>
              {BLOCK_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {BLOCK_LABELS[c]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Starts">
          {(id) => <Input id={id} type="time" step={300} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />}
        </Field>
        <Field label="Ends" error={errors.end}>
          {(id) => <Input id={id} type="time" step={300} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} aria-invalid={!!errors.end} />}
        </Field>
        <Field label="Notes" optional className="sm:col-span-2">
          {(id) => <Textarea id={id} rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />}
        </Field>
      </form>
    </Dialog>
  )
}
