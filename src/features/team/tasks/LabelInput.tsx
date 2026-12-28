import { useId, useState, type KeyboardEvent } from 'react'
import { X } from 'lucide-react'

/** Labels as removable chips; Enter or comma adds what's typed. */
export function LabelInput({
  id,
  value,
  onChange,
  suggestions,
  lowercase = true,
  placeholder = 'Type a label and press Enter',
  itemName = 'label',
}: {
  id: string
  value: string[]
  onChange: (next: string[]) => void
  suggestions: string[]
  lowercase?: boolean
  placeholder?: string
  itemName?: string
}) {
  const [text, setText] = useState('')
  const listId = useId()
  const add = (raw: string) => {
    const trimmed = raw.trim().replace(/,+$/, '')
    const label = lowercase ? trimmed.toLowerCase() : trimmed
    if (label && !value.includes(label)) onChange([...value, label])
    setText('')
  }
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      add(text)
    } else if (e.key === 'Backspace' && !text && value.length) {
      onChange(value.slice(0, -1))
    }
  }
  return (
    <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-[var(--radius-control)] border border-line bg-surface px-2 py-1.5 focus-within:border-night focus-within:ring-2 focus-within:ring-night/15">
      {value.map((l) => (
        <span key={l} className="inline-flex items-center gap-1 rounded-md bg-ink/[0.06] py-0.5 pl-2 pr-1 text-[12.5px] text-ink-2">
          {l}
          <button type="button" aria-label={`Remove ${itemName} ${l}`} onClick={() => onChange(value.filter((x) => x !== l))} className="grid size-4 place-items-center rounded text-ink-3 hover:bg-ink/10 hover:text-ink">
            <X className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={text}
        list={listId}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => text.trim() && add(text)}
        placeholder={value.length ? '' : placeholder}
        className="h-7 min-w-[8rem] flex-1 bg-transparent px-1 text-sm text-ink placeholder:text-ink-3/70 focus:outline-none"
      />
      <datalist id={listId}>
        {suggestions
          .filter((s) => !value.includes(s))
          .map((s) => (
            <option key={s} value={s} />
          ))}
      </datalist>
    </div>
  )
}
