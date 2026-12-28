import { Checkbox } from '@/components/ui'
import type { TeamMember } from '@/store/team'
import type { AutomationTrigger } from '@/store/automations'
import { MemberAvatar } from '@/features/reports/MemberAvatar'
import { tokenLabel, tokensFor } from './describe'

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Pick people, or a placeholder resolved when the automation runs. */
export function RecipientPicker({
  label,
  value,
  onChange,
  trigger,
  members,
  error,
}: {
  label: string
  value: string[]
  onChange: (ids: string[]) => void
  trigger: AutomationTrigger
  members: TeamMember[]
  error?: string
}) {
  const tokens = tokensFor(trigger)
  const toggle = (id: string, on: boolean) => onChange(on ? Array.from(new Set([...value, id])) : value.filter((x) => x !== id))
  return (
    <fieldset className="flex min-w-0 flex-col gap-1.5">
      <legend className="mb-1.5 text-[13px] font-medium text-ink-2">{label}</legend>
      <div className="max-h-52 overflow-y-auto rounded-[var(--radius-control)] border border-line" aria-invalid={!!error}>
        <div className="border-b border-line-soft px-3 py-2">
          <p className="mb-1 text-[12px] text-ink-3">Decided when it runs</p>
          <ul className="flex flex-col gap-1.5">
            {tokens.map((t) => (
              <li key={t}>
                <Checkbox checked={value.includes(t)} onChange={(on) => toggle(t, on)} label={<span className="text-ink">{cap(tokenLabel(t, trigger))}</span>} />
              </li>
            ))}
          </ul>
        </div>
        <div className="px-3 py-2">
          <p className="mb-1 text-[12px] text-ink-3">Specific people</p>
          <ul className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
            {members.map((m) => (
              <li key={m.id} className="flex min-w-0 items-center gap-2">
                <MemberAvatar member={m} size={20} />
                <Checkbox checked={value.includes(m.id)} onChange={(on) => toggle(m.id, on)} label={<span className="truncate text-ink">{m.name}</span>} />
              </li>
            ))}
          </ul>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-[12.5px] text-critical-text">
          {error}
        </p>
      )}
    </fieldset>
  )
}
