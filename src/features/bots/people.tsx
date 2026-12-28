import { useCallback, useId, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { SERIES } from '@/components/charts/Charts'
import { Avatar, Badge, Input, Select } from '@/components/ui'
import { useMessages } from '@/store/messages'
import { useMe, useTeam, type TeamMember } from '@/store/team'
import { cn } from '@/lib/utils'

/** Team members as owners and alert recipients. Shared by the bot runner and cloud PCs. */

export function memberColor(m: Pick<TeamMember, 'color'>) {
  return SERIES[Math.abs(m.color) % SERIES.length]
}

export function useMemberMap() {
  const members = useTeam((s) => s.members)
  return useMemo(() => new Map(members.map((m) => [m.id, m])), [members])
}

/** Open (or create) a direct message with a teammate and go to it. */
export function useOpenDm() {
  const navigate = useNavigate()
  const me = useMe()
  return useCallback(
    (memberId: string) => {
      const channel = useMessages.getState().openDm([me.id, memberId])
      navigate(`/app/messages?channel=${encodeURIComponent(channel.id)}`)
    },
    [me.id, navigate],
  )
}

export function firstName(name: string) {
  return name.split(/\s+/)[0] ?? name
}

export function MemberAvatar({ member, size = 24, className }: { member: TeamMember; size?: number; className?: string }) {
  return <Avatar name={member.name} size={size} color={memberColor(member)} className={className} />
}

/** Overlapping avatars with a "+n" chip. The names are in the accessible label. */
export function AvatarStack({ members, max = 4, size = 24 }: { members: TeamMember[]; max?: number; size?: number }) {
  if (!members.length) return null
  const shown = members.slice(0, max)
  const extra = members.length - shown.length
  return (
    <span className="inline-flex items-center" role="img" aria-label={members.map((m) => m.name).join(', ')}>
      {shown.map((m, i) => (
        <span key={m.id} className={cn('rounded-full ring-2 ring-surface', i > 0 && '-ml-1.5')} title={m.name}>
          <MemberAvatar member={m} size={size} />
        </span>
      ))}
      {extra > 0 && (
        <span
          className="tnum -ml-1.5 inline-grid place-items-center rounded-full bg-line-soft text-[11px] font-medium text-ink-2 ring-2 ring-surface"
          style={{ width: size, height: size }}
        >
          +{extra}
        </span>
      )}
    </span>
  )
}

/** Avatar and name on one line, for table cells and summaries. */
export function MemberChip({ member, meId, size = 22 }: { member?: TeamMember; meId?: string; size?: number }) {
  if (!member) return <span className="text-[13px] text-ink-3">No owner</span>
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <MemberAvatar member={member} size={size} />
      <span className="truncate text-[13px] text-ink">{member.id === meId ? `${member.name} (you)` : member.name}</span>
    </span>
  )
}

export function MemberSelect({
  id,
  value,
  onChange,
  noneLabel,
  ariaInvalid,
}: {
  id?: string
  value: string | undefined
  onChange: (id: string | undefined) => void
  /** Offer an empty choice with this label */
  noneLabel?: string
  ariaInvalid?: boolean
}) {
  const members = useTeam((s) => s.members)
  return (
    <Select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value || undefined)} aria-invalid={ariaInvalid}>
      {noneLabel !== undefined && <option value="">{noneLabel}</option>}
      {noneLabel === undefined && !value && (
        <option value="" disabled>
          Choose a team member
        </option>
      )}
      {members.map((m) => (
        <option key={m.id} value={m.id}>
          {m.name}, {m.title}
        </option>
      ))}
    </Select>
  )
}

/**
 * Checkbox list of team members. `locked` ids are shown checked and can't be cleared
 * (the owner always gets alerts, for example); `lockedLabel` explains why.
 */
export function MemberChecklist({
  value,
  onChange,
  label,
  locked = [],
  lockedLabel = 'Owner',
  exclude = [],
}: {
  value: string[]
  onChange: (ids: string[]) => void
  label: string
  locked?: string[]
  lockedLabel?: string
  exclude?: string[]
}) {
  const all = useTeam((s) => s.members)
  const [query, setQuery] = useState('')
  const searchId = useId()
  const members = all.filter((m) => !exclude.includes(m.id))
  const q = query.trim().toLowerCase()
  const visible = q ? members.filter((m) => `${m.name} ${m.title} ${m.department}`.toLowerCase().includes(q)) : members
  const toggle = (id: string, on: boolean) => onChange(on ? Array.from(new Set([...value, id])) : value.filter((v) => v !== id))

  return (
    <div className="overflow-hidden rounded-[var(--radius-control)] border border-line">
      {members.length > 6 && (
        <div className="relative border-b border-line-soft">
          <label htmlFor={searchId} className="sr-only">
            Search people
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
          <Input
            id={searchId}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search people"
            className="h-9 rounded-none border-0 pl-9 focus:ring-0"
          />
        </div>
      )}
      <ul role="group" aria-label={label} className="max-h-60 divide-y divide-line-soft overflow-y-auto">
        {visible.map((m) => {
          const isLocked = locked.includes(m.id)
          const checked = isLocked || value.includes(m.id)
          return (
            <li key={m.id}>
              <label className={cn('flex items-center gap-3 px-3 py-2', isLocked ? 'cursor-default' : 'cursor-pointer hover:bg-paper')}>
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={isLocked}
                  onChange={(e) => toggle(m.id, e.target.checked)}
                  className="size-4 shrink-0 rounded border-line accent-[var(--color-night)]"
                />
                <MemberAvatar member={m} size={26} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] text-ink">{m.name}</span>
                  <span className="block truncate text-[12px] text-ink-3">{m.title}</span>
                </span>
                {isLocked && <Badge tone="night">{lockedLabel}</Badge>}
              </label>
            </li>
          )
        })}
        {!visible.length && <li className="px-3 py-4 text-center text-[13px] text-ink-3">No one matches “{query}”. Try a first name or a team.</li>}
      </ul>
    </div>
  )
}
