import { useEffect, useMemo, useRef, useState } from 'react'
import { SearchX } from 'lucide-react'
import { Button, EmptyState, Panel } from '@/components/ui'
import type { Bot } from '@/store/compute'
import { useMe, type TeamMember } from '@/store/team'
import { needsAttention } from './botMeta'
import { BotFilters, EMPTY_FILTERS, matchesFilters, type BotFilterState, type StatusFilter } from './BotFilters'
import { BotTableRow } from './BotTableRow'
import { BulkBar } from './BulkBar'
import { useMemberMap } from './people'

function SelectAll({ checked, partial, onChange }: { checked: boolean; partial: boolean; onChange: (next: boolean) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = partial
  }, [partial])
  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      aria-label="Select all bots in this list"
      className="size-4 rounded border-line accent-[var(--color-night)]"
    />
  )
}

/** Every bot in a table: filters, selection with bulk actions, live status and CPU. */
export function BotTable({ bots, now, onOpen }: { bots: Bot[]; now: Date; onOpen: (id: string) => void }) {
  const [filters, setFilters] = useState<BotFilterState>(EMPTY_FILTERS)
  const [selected, setSelected] = useState<Set<string>>(() => new Set())
  const members = useMemberMap()
  const me = useMe()
  const t = now.getTime()

  const counts = useMemo<Record<StatusFilter, number>>(
    () => ({
      all: bots.length,
      running: bots.filter((b) => b.status === 'running' || b.status === 'starting').length,
      attention: bots.filter((b) => needsAttention(b, t)).length,
      stopped: bots.filter((b) => b.status === 'stopped').length,
    }),
    [bots, t],
  )
  const owners = useMemo(() => {
    const ids = new Set(bots.map((b) => b.ownerId).filter((id): id is string => !!id))
    return [...ids].map((id) => members.get(id)).filter((m): m is TeamMember => !!m)
  }, [bots, members])
  const tags = useMemo(() => [...new Set(bots.flatMap((b) => b.tags))].sort(), [bots])

  const rows = bots.filter((b) => matchesFilters(b, filters, t, b.ownerId ? members.get(b.ownerId)?.name : undefined))
  // Selection only ever covers bots that still exist
  const chosen = bots.filter((b) => selected.has(b.id))
  const visibleChosen = rows.filter((b) => selected.has(b.id)).length

  const toggle = (id: string, on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  const toggleAll = (on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev)
      rows.forEach((b) => (on ? next.add(b.id) : next.delete(b.id)))
      return next
    })

  return (
    <Panel>
      <BotFilters value={filters} onChange={setFilters} counts={counts} owners={owners} tags={tags} meId={me.id} />
      {chosen.length > 0 && <BulkBar bots={chosen} onClear={() => setSelected(new Set())} />}
      {rows.length === 0 ? (
        <EmptyState
          icon={<SearchX className="size-5" />}
          title="No bots match these filters"
          description="Try another status, owner or tag, or clear the search."
          action={
            <Button variant="secondary" onClick={() => setFilters(EMPTY_FILTERS)}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[12.5px] text-ink-3">
              <tr className="border-b border-line-soft">
                <th className="w-10 py-2.5 pl-4 pr-1 font-medium sm:pl-5">
                  <SelectAll checked={rows.length > 0 && visibleChosen === rows.length} partial={visibleChosen > 0 && visibleChosen < rows.length} onChange={toggleAll} />
                </th>
                <th className="px-3 py-2.5 font-medium">Bot</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="hidden px-3 py-2.5 font-medium xl:table-cell">Runtime</th>
                <th className="hidden px-3 py-2.5 font-medium sm:table-cell">Schedule</th>
                <th className="hidden px-3 py-2.5 font-medium md:table-cell">Owner</th>
                <th className="hidden px-3 py-2.5 font-medium lg:table-cell">Region</th>
                <th className="hidden px-3 py-2.5 font-medium lg:table-cell">CPU, last 5 min</th>
                <th className="py-2.5 pl-2 pr-4 text-right font-medium sm:pr-5">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {rows.map((bot) => (
                <BotTableRow
                  key={bot.id}
                  bot={bot}
                  now={now}
                  owner={bot.ownerId ? members.get(bot.ownerId) : undefined}
                  meId={me.id}
                  selected={selected.has(bot.id)}
                  onSelect={(on) => toggle(bot.id, on)}
                  onOpen={() => onOpen(bot.id)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  )
}
