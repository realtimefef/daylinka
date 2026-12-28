import { useMemo, useState } from 'react'
import { Check, Search, X } from 'lucide-react'
import { Button, Dialog } from '@/components/ui'
import { cn } from '@/lib/utils'
import { PRESENCE_LABEL, useTeam, type TeamMember } from '@/store/team'
import { MemberAvatar } from '@/features/team/components/Presence'

/** Pick one or more people to message. Mount with a key to reset. */
export function NewMessageDialog({ open, onClose, me, onStart }: { open: boolean; onClose: () => void; me: TeamMember; onStart: (memberIds: string[]) => void }) {
  const members = useTeam((s) => s.members)
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string[]>([])

  const people = useMemo(() => {
    const q = query.trim().toLowerCase()
    return members
      .filter((m) => m.id !== me.id)
      .filter((m) => !q || `${m.name} ${m.title} ${m.department}`.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [members, me.id, query])

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  const chosen = picked.map((id) => members.find((m) => m.id === id)).filter((m): m is TeamMember => !!m)
  const start = () => {
    if (!picked.length) return
    onStart(picked)
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="New message"
      description="Pick one person for a direct message, or several for a group conversation."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={start} disabled={!picked.length}>
            {picked.length > 1 ? `Message ${picked.length} people` : 'Start conversation'}
          </Button>
        </>
      }
    >
      {chosen.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-1.5" aria-label="Selected people">
          {chosen.map((m) => (
            <li key={m.id} className="inline-flex items-center gap-1.5 rounded-full border border-line py-0.5 pl-0.5 pr-1 text-[13px] text-ink">
              <MemberAvatar member={m} size={22} presence={false} />
              {m.name}
              <button type="button" aria-label={`Remove ${m.name}`} onClick={() => toggle(m.id)} className="grid size-5 place-items-center rounded-full text-ink-3 hover:bg-ink/10 hover:text-ink">
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="relative mb-2">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
        <input
          data-autofocus
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              if (people.length === 1) toggle(people[0]!.id)
              else start()
            }
          }}
          placeholder="Search by name, title or department"
          aria-label="Search people"
          className="h-10 w-full rounded-[var(--radius-control)] border border-line bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-3/70 focus:border-night focus:outline-none focus:ring-2 focus:ring-night/15"
        />
      </div>
      <ul className="max-h-[320px] divide-y divide-line-soft overflow-y-auto" aria-label="People">
        {people.length === 0 && <li className="py-6 text-center text-[13.5px] text-ink-3">No one matches “{query}”. Add people from the People page first.</li>}
        {people.map((m) => {
          const on = picked.includes(m.id)
          return (
            <li key={m.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => toggle(m.id)}
                className={cn('flex w-full items-center gap-3 px-1.5 py-2 text-left hover:bg-ink/[0.03]', on && 'bg-night-soft/60')}
              >
                <MemberAvatar member={m} size={32} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium text-ink">{m.name}</span>
                  <span className="block truncate text-[12.5px] text-ink-3">
                    {m.title}, {PRESENCE_LABEL[m.presence].toLowerCase()}
                  </span>
                </span>
                <span className={cn('grid size-5 shrink-0 place-items-center rounded border', on ? 'border-night bg-night-fill text-white' : 'border-line')} aria-hidden>
                  {on && <Check className="size-3.5" />}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </Dialog>
  )
}
