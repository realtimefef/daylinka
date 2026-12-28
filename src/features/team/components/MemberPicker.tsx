import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown, Search, UserRound } from 'lucide-react'
import { Popover } from '@/components/ui/Popover'
import { cn } from '@/lib/utils'
import { PRESENCE_LABEL, type TeamMember } from '@/store/team'
import { MemberAvatar } from './Presence'

/** Directory picker: a button that opens a searchable list of people. */
export function MemberPicker({
  id,
  members,
  value,
  onChange,
  allowNone = true,
  noneLabel = 'Unassigned',
  describe,
}: {
  id?: string
  members: TeamMember[]
  value: string | undefined
  onChange: (id: string | undefined) => void
  allowNone?: boolean
  noneLabel?: string
  /** Second line under each name, e.g. workload */
  describe?: (m: TeamMember) => string
}) {
  const selected = members.find((m) => m.id === value)
  const trigger = useRef<HTMLButtonElement>(null)
  // Popover doesn't move focus back; do it so keyboard users stay in place
  const refocus = () => requestAnimationFrame(() => trigger.current?.focus())
  return (
    <Popover
      align="start"
      className="w-[min(340px,calc(100vw-3rem))]"
      trigger={({ open, toggle }) => (
        <button
          ref={trigger}
          id={id}
          type="button"
          onClick={toggle}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="flex h-10 w-full items-center gap-2.5 rounded-[var(--radius-control)] border border-line bg-surface px-3 text-left text-sm text-ink hover:border-ink-3/40"
        >
          {selected ? (
            <>
              <MemberAvatar member={selected} size={22} presence={false} />
              <span className="truncate">{selected.name}</span>
            </>
          ) : (
            <>
              <UserRound className="size-4 text-ink-3" aria-hidden />
              <span className="text-ink-3">{noneLabel}</span>
            </>
          )}
          <ChevronDown className="ml-auto size-4 shrink-0 text-ink-3" aria-hidden />
        </button>
      )}
    >
      {(close) => (
        <PickerList
          members={members}
          value={value}
          allowNone={allowNone}
          noneLabel={noneLabel}
          describe={describe}
          onPick={(next) => {
            onChange(next)
            close()
            refocus()
          }}
          onCancel={() => {
            close()
            refocus()
          }}
        />
      )}
    </Popover>
  )
}

interface Option {
  id: string | undefined
  member: TeamMember | undefined
}

function PickerList({
  members,
  value,
  allowNone,
  noneLabel,
  describe,
  onPick,
  onCancel,
}: {
  members: TeamMember[]
  value: string | undefined
  allowNone: boolean
  noneLabel: string
  describe?: (m: TeamMember) => string
  onPick: (id: string | undefined) => void
  onCancel: () => void
}) {
  const listId = useId()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const options = useMemo<Option[]>(() => {
    const q = query.trim().toLowerCase()
    const found = members
      .filter((m) => !q || `${m.name} ${m.title} ${m.department}`.toLowerCase().includes(q))
      .map((m) => ({ id: m.id, member: m }))
    return allowNone && !q ? [{ id: undefined, member: undefined }, ...found] : found
  }, [members, query, allowNone])
  const optionId = (o: Option) => `${listId}-${o.id ?? 'none'}`

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(options.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const opt = options[active]
      if (opt) onPick(opt.id)
    } else if (e.key === 'Escape') {
      // Close only the picker, not a dialog around it
      e.stopPropagation()
      onCancel()
    }
  }

  return (
    <div>
      <div className="relative mb-1.5">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
        <input
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          placeholder="Search people"
          aria-label="Search people"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={options[active] ? optionId(options[active]!) : undefined}
          className="h-9 w-full rounded-md border border-line bg-surface pl-8 pr-2 text-sm text-ink placeholder:text-ink-3/70 focus:border-night focus:outline-none"
        />
      </div>
      <ul id={listId} role="listbox" aria-label="People" className="max-h-64 overflow-y-auto">
        {options.length === 0 && <li className="px-2.5 py-3 text-[13px] text-ink-3">No one matches “{query}”. Try a first name or a department.</li>}
        {options.map((opt, i) => {
          const selected = opt.id === value
          return (
            <li
              key={opt.id ?? 'none'}
              id={optionId(opt)}
              role="option"
              aria-selected={selected}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onPick(opt.id)}
              className={cn('flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2', i === active && 'bg-ink/5')}
            >
              {opt.member ? (
                <MemberAvatar member={opt.member} size={26} />
              ) : (
                <span className="grid size-[26px] place-items-center rounded-full border border-dashed border-line text-ink-3">
                  <UserRound className="size-3.5" aria-hidden />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] text-ink">{opt.member?.name ?? noneLabel}</span>
                {opt.member && (
                  <span className="block truncate text-[12px] text-ink-3">
                    {describe ? describe(opt.member) : `${opt.member.title}, ${PRESENCE_LABEL[opt.member.presence].toLowerCase()}`}
                  </span>
                )}
              </span>
              {selected && <Check className="size-4 shrink-0 text-night" aria-hidden />}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
