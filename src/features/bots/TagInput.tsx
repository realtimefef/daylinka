import { useId, useState, type KeyboardEvent } from 'react'
import { Plus, X } from 'lucide-react'

export function normalizeTag(raw: string) {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .slice(0, 24)
}

/** Free-form tags: type and press Enter or comma. Suggestions come from tags already in use. */
export function TagInput({
  value,
  onChange,
  suggestions = [],
  label = 'Tags',
}: {
  value: string[]
  onChange: (tags: string[]) => void
  suggestions?: string[]
  label?: string
}) {
  const [draft, setDraft] = useState('')
  const inputId = useId()
  const hintId = useId()
  const add = (raw: string) => {
    const tag = normalizeTag(raw)
    if (tag && !value.includes(tag)) onChange([...value, tag])
    setDraft('')
  }
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      add(draft)
    } else if (e.key === 'Backspace' && !draft && value.length) {
      onChange(value.slice(0, -1))
    }
  }
  const offered = suggestions.filter((s) => !value.includes(s)).slice(0, 8)

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-[13px] font-medium text-ink-2">
        {label}
        <span className="ml-1 font-normal text-ink-3">(optional)</span>
      </label>
      <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-[var(--radius-control)] border border-line bg-surface px-2 py-1.5 focus-within:border-night focus-within:ring-2 focus-within:ring-night/15">
        {value.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-md bg-ink/[0.06] py-0.5 pl-2 pr-1 text-[12.5px] text-ink-2">
            {t}
            <button type="button" onClick={() => onChange(value.filter((v) => v !== t))} aria-label={`Remove tag ${t}`} className="grid size-4 place-items-center rounded text-ink-3 hover:bg-ink/10 hover:text-ink">
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          id={inputId}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => draft && add(draft)}
          aria-describedby={hintId}
          placeholder={value.length ? '' : 'support, data, ops'}
          className="h-7 min-w-24 flex-1 bg-transparent px-1 text-sm text-ink placeholder:text-ink-3/70 focus:outline-none"
        />
      </div>
      <p id={hintId} className="text-[12.5px] text-ink-3">
        Press Enter after each tag. Tags let you filter the bot list.
      </p>
      {offered.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {offered.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="inline-flex items-center gap-1 rounded-md border border-dashed border-line px-2 py-0.5 text-[12.5px] text-ink-2 hover:border-ink-3/50 hover:text-ink"
            >
              <Plus className="size-3" aria-hidden />
              <span className="sr-only">Add tag</span>
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
