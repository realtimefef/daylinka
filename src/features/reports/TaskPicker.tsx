import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { Checkbox, Input } from '@/components/ui'
import { STATUS_LABEL, type TeamTask } from '@/store/team'

/** Pick team tasks to link: your own open and recent tasks first, search for anything else. */
export function TaskPicker({
  tasks,
  meId,
  value,
  onChange,
}: {
  tasks: TeamTask[]
  meId: string
  value: string[]
  onChange: (ids: string[]) => void
}) {
  const [query, setQuery] = useState('')
  const selected = value.map((id) => tasks.find((t) => t.id === id)).filter((t): t is TeamTask => !!t)
  const mine = useMemo(() => {
    const twoDaysAgo = Date.now() - 2 * 86400000
    return tasks
      .filter((t) => t.assigneeId === meId && (t.status !== 'done' || (t.completedAt && new Date(t.completedAt).getTime() > twoDaysAgo)))
      .slice(0, 8)
  }, [tasks, meId])
  const q = query.trim().toLowerCase()
  const results = q ? tasks.filter((t) => t.key.toLowerCase().includes(q) || t.title.toLowerCase().includes(q)).slice(0, 6) : mine
  const toggle = (id: string, on: boolean) => onChange(on ? Array.from(new Set([...value, id])) : value.filter((x) => x !== id))

  return (
    <div className="flex flex-col gap-2.5">
      {selected.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Linked tasks">
          {selected.map((t) => (
            <li key={t.id} className="inline-flex items-center gap-1 rounded-md bg-night-soft py-0.5 pl-2 pr-1 text-[12.5px] text-night">
              <span className="tnum font-medium">{t.key}</span>
              <span className="max-w-[18ch] truncate">{t.title}</span>
              <button type="button" aria-label={`Unlink ${t.key}`} onClick={() => toggle(t.id, false)} className="grid size-5 place-items-center rounded hover:bg-night/10">
                <X className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by key or title, like KAI-104" aria-label="Search team tasks" className="h-9" />
      <div className="max-h-48 overflow-y-auto rounded-[var(--radius-control)] border border-line-soft">
        {results.length === 0 ? (
          <p className="px-3 py-3 text-[13px] text-ink-3">{q ? `No team task matches "${query.trim()}".` : 'You have no open team tasks. Search to link someone else’s.'}</p>
        ) : (
          <ul className="divide-y divide-line-soft">
            {!q && <li className="px-3 py-1.5 text-[12px] text-ink-3">Your open and recently finished tasks</li>}
            {results.map((t) => (
              <li key={t.id} className="px-3 py-2">
                <Checkbox
                  checked={value.includes(t.id)}
                  onChange={(on) => toggle(t.id, on)}
                  label={
                    <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                      <span className="tnum text-[12.5px] font-medium text-ink-3">{t.key}</span>
                      <span className="text-ink">{t.title}</span>
                      <span className="text-[12px] text-ink-3">{STATUS_LABEL[t.status]}</span>
                    </span>
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
