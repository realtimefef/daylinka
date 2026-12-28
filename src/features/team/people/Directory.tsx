import { Fragment, useMemo, useState } from 'react'
import { Search, Users } from 'lucide-react'
import { Checkbox, EmptyState, Panel, Select } from '@/components/ui'
import { useNow } from '@/lib/hooks'
import { PRESENCE_LABEL, type Presence, type TeamMember } from '@/store/team'
import { PRESENCE_ORDER, departmentsOf } from '../lib/members'
import type { Workload } from '../lib/workload'
import { DirectoryRow } from './DirectoryRow'

export function Directory({ members, loads, meId, onOpen }: { members: TeamMember[]; loads: Map<string, Workload>; meId: string; onOpen: (id: string) => void }) {
  const now = useNow(30000)
  const [query, setQuery] = useState('')
  const [department, setDepartment] = useState('')
  const [presence, setPresence] = useState<Presence | ''>('')
  const [grouped, setGrouped] = useState(false)
  const departments = departmentsOf(members)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return members
      .filter((m) => !department || m.department === department)
      .filter((m) => !presence || m.presence === presence)
      .filter((m) => !q || `${m.name} ${m.email} ${m.title} ${m.department} ${m.skills.join(' ')}`.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [members, query, department, presence])

  const groups = grouped ? departmentsOf(filtered).map((d) => ({ name: d, people: filtered.filter((m) => m.department === d) })) : [{ name: '', people: filtered }]
  const online = members.filter((m) => m.presence === 'online').length

  return (
    <Panel>
      <div className="flex flex-col gap-3 border-b border-line-soft px-4 py-3 sm:px-5 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, title or skill"
            aria-label="Search people"
            className="h-10 w-full rounded-[var(--radius-control)] border border-line bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-3/70 hover:border-ink-3/40 focus:border-night focus:outline-none focus:ring-2 focus:ring-night/15"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <Select aria-label="Department" value={department} onChange={(e) => setDepartment(e.target.value)} className="sm:min-w-[170px]">
            <option value="">All departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
          <Select aria-label="Availability" value={presence} onChange={(e) => setPresence(e.target.value as Presence | '')} className="sm:min-w-[150px]">
            <option value="">Any availability</option>
            {PRESENCE_ORDER.map((p) => (
              <option key={p} value={p}>
                {PRESENCE_LABEL[p]}
              </option>
            ))}
          </Select>
        </div>
        <Checkbox checked={grouped} onChange={setGrouped} label="Group by department" />
        <p className="tnum text-[12.5px] text-ink-3 lg:ml-auto">
          {online} of {members.length} online
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="size-5" />}
          title="No one matches"
          description="Check the spelling, or clear the department and availability filters."
        />
      ) : (
        <div className="relative overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[12.5px] text-ink-3">
              <tr className="border-b border-line-soft">
                <th scope="col" className="px-4 py-2.5 font-medium sm:px-5">
                  Person
                </th>
                <th scope="col" className="hidden px-3 py-2.5 font-medium lg:table-cell">
                  Role
                </th>
                <th scope="col" className="hidden px-3 py-2.5 font-medium md:table-cell">
                  Local time
                </th>
                <th scope="col" className="hidden px-3 py-2.5 font-medium xl:table-cell">
                  Access
                </th>
                <th scope="col" className="px-3 py-2.5 font-medium">
                  Workload this week
                </th>
                <th scope="col" className="hidden px-5 py-2.5 font-medium xl:table-cell">
                  Skills
                </th>
              </tr>
            </thead>
            {groups.map((g) => (
              <Fragment key={g.name || 'all'}>
                <tbody className="divide-y divide-line-soft">
                  {g.name && (
                    <tr className="bg-paper/60">
                      <th scope="colgroup" colSpan={6} className="px-4 py-2 text-[13px] font-semibold text-ink sm:px-5">
                        {g.name}
                        <span className="tnum ml-2 font-normal text-ink-3">
                          {g.people.length} {g.people.length === 1 ? 'person' : 'people'}
                        </span>
                      </th>
                    </tr>
                  )}
                  {g.people.map((m) => (
                    <DirectoryRow key={m.id} member={m} load={loads.get(m.id)} now={now} isMe={m.id === meId} onOpen={onOpen} />
                  ))}
                </tbody>
              </Fragment>
            ))}
          </table>
        </div>
      )}
    </Panel>
  )
}
