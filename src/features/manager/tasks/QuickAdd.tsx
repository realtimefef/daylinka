import { useId, useState, type FormEvent } from 'react'
import { Button, Input } from '@/components/ui'

/** One-line add form shown at the top of a board column. Enter adds, Escape closes. */
export function QuickAdd({ columnLabel, onAdd, onClose }: { columnLabel: string; onAdd: (title: string) => void; onClose: () => void }) {
  const id = useId()
  const [title, setTitle] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const text = title.trim()
    if (!text) return
    onAdd(text)
    setTitle('')
  }

  return (
    <form onSubmit={submit} className="mb-2 rounded-[10px] border border-night/30 bg-surface p-2">
      <label htmlFor={id} className="sr-only">
        New task in {columnLabel}
      </label>
      <Input
        id={id}
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation()
            onClose()
          }
        }}
        placeholder="Task title"
        className="h-9"
      />
      <div className="mt-2 flex justify-end gap-1.5">
        <Button variant="ghost" size="sm" onClick={onClose}>
          Close
        </Button>
        <Button type="submit" size="sm" disabled={!title.trim()}>
          Add task
        </Button>
      </div>
    </form>
  )
}
