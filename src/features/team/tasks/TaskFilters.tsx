import type { ReactNode } from 'react'
import { Search, X } from 'lucide-react'
import { Button, Segmented, Select } from '@/components/ui'
import type { TeamMember } from '@/store/team'
import { activeFilterCount, EMPTY_FILTERS, type DueFilter, type QuickFilter, type TaskFilters } from './filters'
import { PRIORITY_META, PRIORITY_ORDER } from './meta'

function FilterSelect({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <Select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="w-full sm:w-auto sm:min-w-[150px]">
      {children}
    </Select>
  )
}

export function TaskFilterBar({
  filters,
  onChange,
  members,
  projects,
  labels,
  counts,
}: {
  filters: TaskFilters
  onChange: (patch: Partial<TaskFilters>) => void
  members: TeamMember[]
  projects: string[]
  labels: string[]
  counts: Record<QuickFilter, number>
}) {
  const active = activeFilterCount(filters)
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented<QuickFilter>
          label="Quick filters"
          value={filters.quick}
          onChange={(quick) => onChange({ quick })}
          items={[
            { value: 'all', label: <>All <span className="tnum text-ink-3">{counts.all}</span></> },
            { value: 'mine', label: <>Mine <span className="tnum text-ink-3">{counts.mine}</span></> },
            { value: 'unassigned', label: <>Unassigned <span className="tnum text-ink-3">{counts.unassigned}</span></> },
            { value: 'overdue', label: <>Overdue <span className="tnum text-ink-3">{counts.overdue}</span></> },
          ]}
          className="max-w-full overflow-x-auto"
        />
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Search by title, key or label"
            aria-label="Search tasks"
            className="h-10 w-full rounded-[var(--radius-control)] border border-line bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-3/70 hover:border-ink-3/40 focus:border-night focus:outline-none focus:ring-2 focus:ring-night/15"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <FilterSelect label="Assignee" value={filters.assignee} onChange={(assignee) => onChange({ assignee })}>
          <option value="">Anyone</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect label="Project" value={filters.project} onChange={(project) => onChange({ project })}>
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect label="Priority" value={filters.priority} onChange={(priority) => onChange({ priority: priority as TaskFilters['priority'] })}>
          <option value="">Any priority</option>
          {PRIORITY_ORDER.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_META[p].label}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect label="Label" value={filters.label} onChange={(label) => onChange({ label })}>
          <option value="">Any label</option>
          {labels.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect label="Due" value={filters.due} onChange={(due) => onChange({ due: due as DueFilter })}>
          <option value="">Any due date</option>
          <option value="overdue">Overdue</option>
          <option value="week">Due this week</option>
        </FilterSelect>
        {active > 0 && (
          <Button variant="ghost" size="sm" icon={<X className="size-4" />} onClick={() => onChange({ ...EMPTY_FILTERS, quick: filters.quick })}>
            Clear {active === 1 ? 'filter' : `${active} filters`}
          </Button>
        )}
      </div>
    </div>
  )
}
