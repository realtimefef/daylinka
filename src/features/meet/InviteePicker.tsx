import { useId, useMemo, useState, type KeyboardEvent } from 'react'
import { Check, Mail, X } from 'lucide-react'
import { Avatar, Input } from '@/components/ui'
import { useMe, useTeam } from '@/store/team'
import { cn } from '@/lib/utils'
import { EMAIL_RE, seriesColor } from './meetUtils'

export interface PickedInvitee {
  email: string
  memberId?: string
}

/**
 * Pick teammates from the directory (searchable) and add outside guests by typing their
 * email and pressing Enter or a comma.
 */
export function InviteePicker({
  value,
  onChange,
  alreadyInvited = [],
  label = 'Invite people',
}: {
  value: PickedInvitee[]
  onChange: (next: PickedInvitee[]) => void
  /** Emails that are already on the invite list; shown as invited and not selectable */
  alreadyInvited?: string[]
  label?: string
}) {
  const id = useId()
  const members = useTeam((s) => s.members)
  const me = useMe()
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')

  const taken = useMemo(() => new Set(alreadyInvited.map((e) => e.toLowerCase())), [alreadyInvited])
  const picked = useMemo(() => new Set(value.map((v) => v.email.toLowerCase())), [value])
  const teammates = members.filter((m) => m.email.toLowerCase() !== me.email.toLowerCase())
  const q = query.trim().toLowerCase()
  const matches = teammates.filter((m) => !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || m.title.toLowerCase().includes(q))

  const toggleMember = (memberId: string, email: string) => {
    if (picked.has(email.toLowerCase())) onChange(value.filter((v) => v.email.toLowerCase() !== email.toLowerCase()))
    else onChange([...value, { email, memberId }])
  }

  const addTyped = () => {
    const parts = query
      .split(/[\s,;]+/)
      .map((p) => p.trim())
      .filter(Boolean)
    if (!parts.length) return
    const bad = parts.filter((p) => !EMAIL_RE.test(p))
    if (bad.length) {
      setError(`“${bad[0]}” isn’t a full email address. Use the form name@company.com.`)
      return
    }
    const next = [...value]
    for (const email of parts) {
      const lower = email.toLowerCase()
      if (picked.has(lower) || taken.has(lower) || next.some((n) => n.email.toLowerCase() === lower)) continue
      const member = members.find((m) => m.email.toLowerCase() === lower)
      next.push({ email, memberId: member?.id })
    }
    onChange(next)
    setQuery('')
    setError('')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      if (!query.trim()) return
      e.preventDefault()
      if (EMAIL_RE.test(query.trim()) || query.includes(',') || query.includes(' ')) addTyped()
      else if (matches.length === 1) {
        toggleMember(matches[0]!.id, matches[0]!.email)
        setQuery('')
      } else addTyped()
    } else if (e.key === 'Backspace' && !query && value.length) {
      onChange(value.slice(0, -1))
    }
  }

  const memberFor = (email: string) => members.find((m) => m.email.toLowerCase() === email.toLowerCase())

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-ink-2">
        {label}
      </label>
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Selected people">
          {value.map((v) => {
            const m = memberFor(v.email)
            return (
              <li key={v.email} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper py-0.5 pl-0.5 pr-1 text-[13px] text-ink">
                {m ? <Avatar name={m.name} size={22} color={seriesColor(m.color)} /> : <span className="grid size-[22px] place-items-center rounded-full bg-ink/[0.08] text-ink-3"><Mail className="size-3" aria-hidden /></span>}
                <span className="max-w-[200px] truncate">{m?.name ?? v.email}</span>
                <button
                  type="button"
                  onClick={() => onChange(value.filter((x) => x.email !== v.email))}
                  aria-label={`Remove ${m?.name ?? v.email}`}
                  className="grid size-5 place-items-center rounded-full text-ink-3 hover:bg-ink/10 hover:text-ink"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <Input
        id={id}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          if (error) setError('')
        }}
        onKeyDown={onKeyDown}
        onBlur={() => EMAIL_RE.test(query.trim()) && addTyped()}
        placeholder="Search teammates or type an email"
        aria-invalid={!!error}
        aria-describedby={`${id}-hint`}
        autoComplete="off"
      />
      {error ? (
        <p id={`${id}-hint`} className="text-[12.5px] text-critical-text" role="alert">
          {error}
        </p>
      ) : (
        <p id={`${id}-hint`} className="text-[12.5px] text-ink-3">
          Pick teammates below, or type an outside guest’s email and press Enter.
        </p>
      )}
      <ul className="mt-1 max-h-52 divide-y divide-line-soft overflow-y-auto rounded-[var(--radius-control)] border border-line" aria-label="Teammates">
        {matches.length === 0 && (
          <li className="px-3 py-3 text-[13px] text-ink-3">
            {EMAIL_RE.test(query.trim()) ? `Press Enter to invite ${query.trim()} as a guest.` : 'No teammates match. Type a full email to invite someone outside the team.'}
          </li>
        )}
        {matches.map((m) => {
          const already = taken.has(m.email.toLowerCase())
          const selected = picked.has(m.email.toLowerCase())
          return (
            <li key={m.id}>
              <button
                type="button"
                disabled={already}
                aria-pressed={selected}
                onClick={() => toggleMember(m.id, m.email)}
                className={cn('flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-paper disabled:opacity-60 disabled:hover:bg-transparent', selected && 'bg-night-soft/60')}
              >
                <Avatar name={m.name} size={28} color={seriesColor(m.color)} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-medium text-ink">{m.name}</span>
                  <span className="block truncate text-[12px] text-ink-3">{m.title}</span>
                </span>
                {already ? (
                  <span className="text-[12px] text-ink-3">Invited</span>
                ) : (
                  <span
                    aria-hidden
                    className={cn('grid size-5 place-items-center rounded border', selected ? 'border-night bg-night-fill text-white' : 'border-line bg-surface')}
                  >
                    {selected && <Check className="size-3.5" />}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

