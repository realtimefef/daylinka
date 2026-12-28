import { useState, type FormEvent } from 'react'
import { Check, Pencil, X } from 'lucide-react'
import { Button, IconButton, Input, Panel, PanelHeader } from '@/components/ui'
import { MAX_PRIORITIES, useDaily, type Priority } from '@/store/daily'
import { cn, dateKey } from '@/lib/utils'

/** The three things that would make the day a success, in order. */
export function Priorities({ date }: { date: string }) {
  const all = useDaily((s) => s.priorities)
  const addPriority = useDaily((s) => s.addPriority)
  const togglePriority = useDaily((s) => s.togglePriority)
  const updatePriority = useDaily((s) => s.updatePriority)
  const removePriority = useDaily((s) => s.removePriority)
  const items = all.filter((p) => p.date === date)
  const [text, setText] = useState('')
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null)
  const done = items.filter((p) => p.done).length
  const isPast = date < dateKey()

  const add = (e: FormEvent) => {
    e.preventDefault()
    const value = text.trim()
    if (!value) return
    if (addPriority(date, value)) setText('')
  }

  const saveEdit = (e: FormEvent) => {
    e.preventDefault()
    if (!editing) return
    const value = editing.text.trim()
    if (value) updatePriority(editing.id, value)
    setEditing(null)
  }

  const row = (p: Priority, i: number) => {
    if (editing?.id === p.id) {
      return (
        <li key={p.id} className="px-5 py-2">
          <form onSubmit={saveEdit} className="flex items-center gap-2">
            <label htmlFor={`priority-${p.id}`} className="sr-only">
              Priority {i + 1}
            </label>
            <Input
              id={`priority-${p.id}`}
              autoFocus
              value={editing.text}
              maxLength={100}
              onChange={(e) => setEditing({ id: p.id, text: e.target.value })}
              onKeyDown={(e) => e.key === 'Escape' && (e.stopPropagation(), setEditing(null))}
              className="h-9!"
            />
            <IconButton type="submit" size="icon-sm" label="Save priority">
              <Check className="size-4" />
            </IconButton>
          </form>
        </li>
      )
    }
    return (
      <li key={p.id} className="flex items-center gap-2 py-1.5 pl-5 pr-3">
        <span className="tnum w-3 shrink-0 text-[12px] text-ink-3" aria-hidden>
          {i + 1}
        </span>
        <button type="button" role="checkbox" aria-checked={p.done} onClick={() => togglePriority(p.id)} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md py-1 text-left">
          <span className={cn('grid size-5 shrink-0 place-items-center rounded-md border-2', p.done ? 'border-night bg-night-fill text-white' : 'border-line')}>
            {p.done && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
          </span>
          <span className={cn('text-[14px] leading-snug', p.done ? 'text-ink-3 line-through' : 'text-ink')}>{p.text}</span>
        </button>
        <IconButton size="icon-sm" label={`Edit priority ${p.text}`} onClick={() => setEditing({ id: p.id, text: p.text })}>
          <Pencil className="size-3.5" />
        </IconButton>
        <IconButton size="icon-sm" label={`Remove priority ${p.text}`} onClick={() => removePriority(p.id)}>
          <X className="size-3.5" />
        </IconButton>
      </li>
    )
  }

  return (
    <Panel>
      <PanelHeader
        title="Top priorities"
        description={items.length ? `${done} of ${items.length} done` : isPast ? 'None were set for this day' : 'Pick up to three things that would make this day count'}
      />
      {items.length > 0 && <ul className="divide-y divide-line-soft">{items.map(row)}</ul>}
      {items.length < MAX_PRIORITIES && (
        <form onSubmit={add} className={cn('flex gap-2 px-5 py-3', items.length > 0 && 'border-t border-line-soft')}>
          <label htmlFor={`new-priority-${date}`} className="sr-only">
            New priority
          </label>
          <Input
            id={`new-priority-${date}`}
            value={text}
            maxLength={100}
            placeholder={items.length ? 'Add another priority' : 'Most important thing today'}
            onChange={(e) => setText(e.target.value)}
            className="h-9!"
          />
          <Button type="submit" size="sm" variant="secondary" className="h-9!" disabled={!text.trim()}>
            Add priority
          </Button>
        </form>
      )}
    </Panel>
  )
}
