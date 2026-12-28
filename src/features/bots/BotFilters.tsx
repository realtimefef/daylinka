import { useId } from 'react'
import { Search } from 'lucide-react'
import { Input, Segmented, Select } from '@/components/ui'
import type { Bot } from '@/store/compute'
import type { TeamMember } from '@/store/team'
import { needsAttention } from './botMeta'

export type StatusFilter = 'all' | 'running' | 'attention' | 'stopped'

export interface BotFilterState {
  status: StatusFilter
  /** '' any owner, 'none' no owner, otherwise a member id */
  owner: string
  /** '' any tag */
  tag: string
  query: string
}

export const EMPTY_FILTERS: BotFilterState = { status: 'all', owner: '', tag: '', query: '' }

export function matchesFilters(bot: Bot, f: BotFilterState, now: number, ownerName?: string) {
  if (f.status === 'running' && bot.status !== 'running' && bot.status !== 'starting') return false
  if (f.status === 'attention' && !needsAttention(bot, now)) return false
  if (f.status === 'stopped' && bot.status !== 'stopped') return false
  if (f.owner === 'none' && bot.ownerId) return false
  if (f.owner && f.owner !== 'none' && bot.ownerId !== f.owner) return false
  if (f.tag && !bot.tags.includes(f.tag)) return false
  const q = f.query.trim().toLowerCase()
  if (q) {
    const repo = bot.source.kind === 'git' ? bot.source.repo : bot.source.kind === 'upload' ? bot.source.fileName : ''
    const hay = `${bot.name} ${bot.tags.join(' ')} ${repo} ${bot.region} ${ownerName ?? ''}`.toLowerCase()
    if (!hay.includes(q)) return false
  }
  return true
}

export function BotFilters({
  value,
  onChange,
  counts,
  owners,
  tags,
  meId,
}: {
  value: BotFilterState
  onChange: (next: BotFilterState) => void
  counts: Record<StatusFilter, number>
  owners: TeamMember[]
  tags: string[]
  meId?: string
}) {
  const searchId = useId()
  const ownerId = useId()
  const tagId = useId()
  const set = (patch: Partial<BotFilterState>) => onChange({ ...value, ...patch })
  const count = (n: number) => <span className="tnum text-ink-3">{n}</span>

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-line-soft px-4 py-3 sm:px-5">
      <div className="max-w-full overflow-x-auto">
        <Segmented<StatusFilter>
          size="sm"
          label="Filter by status"
          value={value.status}
          onChange={(status) => set({ status })}
          items={[
            { value: 'all', label: <>All {count(counts.all)}</> },
            { value: 'running', label: <>Running {count(counts.running)}</> },
            { value: 'attention', label: <>Needs attention {count(counts.attention)}</> },
            { value: 'stopped', label: <>Stopped {count(counts.stopped)}</> },
          ]}
        />
      </div>
      <div className="flex w-full flex-wrap items-center gap-2 lg:ml-auto lg:w-auto">
        <label htmlFor={ownerId} className="sr-only">
          Owner
        </label>
        <Select id={ownerId} value={value.owner} onChange={(e) => set({ owner: e.target.value })} className="min-w-0 flex-1 sm:w-44 sm:flex-none">
          <option value="">Any owner</option>
          {meId && owners.some((o) => o.id === meId) && <option value={meId}>Owned by me</option>}
          {owners
            .filter((o) => o.id !== meId)
            .map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          <option value="none">No owner</option>
        </Select>
        <label htmlFor={tagId} className="sr-only">
          Tag
        </label>
        <Select id={tagId} value={value.tag} onChange={(e) => set({ tag: e.target.value })} className="min-w-0 flex-1 sm:w-36 sm:flex-none">
          <option value="">Any tag</option>
          {tags.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
        <div className="relative w-full sm:w-56">
          <label htmlFor={searchId} className="sr-only">
            Search bots
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
          <Input id={searchId} value={value.query} onChange={(e) => set({ query: e.target.value })} placeholder="Search name, repo or tag" className="pl-9" />
        </div>
      </div>
    </div>
  )
}
