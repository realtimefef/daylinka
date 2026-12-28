import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { Panel } from '@/components/ui'
import { STATUS_LABEL, type TeamMember, type TeamTask } from '@/store/team'
import { MemberAvatar } from '../components/Presence'
import { DueTag, MoveSelect, PriorityTag } from './TaskCard'
import { PRIORITY_META, STATUS_ORDER } from './meta'
import type { BoardHandlers } from './TaskBoard'

type SortKey = 'key' | 'title' | 'assignee' | 'status' | 'priority' | 'due' | 'estimate' | 'project'

const COLUMNS: { key: SortKey; label: string; className?: string }[] = [
  { key: 'key', label: 'Key', className: 'w-24' },
  { key: 'title', label: 'Title' },
  { key: 'assignee', label: 'Assignee' },
  { key: 'status', label: 'Status' },
  { key: 'priority', label: 'Priority' },
  { key: 'due', label: 'Due' },
  { key: 'estimate', label: 'Estimate', className: 'text-right' },
  { key: 'project', label: 'Project' },
]

/** Sorts after any real name, so empty values go last */
const LAST = String.fromCharCode(0xffff)

function keyNumber(key: string) {
  return Number(key.split('-')[1] ?? 0)
}

export function TaskList({ tasks, members, today, handlers }: { tasks: TeamTask[]; members: Map<string, TeamMember>; today: string; handlers: BoardHandlers }) {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'due', dir: 1 })

  const sorted = useMemo(() => {
    const value = (t: TeamTask): string | number => {
      switch (sort.key) {
        case 'key':
          return keyNumber(t.key)
        case 'title':
          return t.title.toLowerCase()
        case 'assignee':
          return t.assigneeId ? members.get(t.assigneeId)?.name.toLowerCase() ?? '' : LAST
        case 'status':
          return STATUS_ORDER.indexOf(t.status)
        case 'priority':
          return PRIORITY_META[t.priority].rank
        case 'due':
          return t.due ?? '9999-99-99'
        case 'estimate':
          return t.estimateHours ?? -1
        case 'project':
          return t.project?.toLowerCase() ?? LAST
      }
    }
    return [...tasks].sort((a, b) => {
      const va = value(a)
      const vb = value(b)
      const cmp = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb))
      return cmp * sort.dir || keyNumber(b.key) - keyNumber(a.key)
    })
  }, [tasks, members, sort])

  const toggle = (key: SortKey) => setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: 1 }))

  return (
    <Panel className="overflow-hidden">
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead className="text-[12.5px] text-ink-3">
            <tr className="border-b border-line-soft">
              {COLUMNS.map((c) => {
                const active = sort.key === c.key
                const Icon = active ? (sort.dir === 1 ? ArrowUp : ArrowDown) : ChevronsUpDown
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
                    className={`px-3 py-2 font-medium first:pl-5 ${c.className ?? ''}`}
                  >
                    <button type="button" onClick={() => toggle(c.key)} className="inline-flex items-center gap-1 rounded hover:text-ink">
                      {c.label}
                      <Icon className={`size-3.5 ${active ? 'text-ink' : 'opacity-50'}`} aria-hidden />
                    </button>
                  </th>
                )
              })}
              <th className="px-5 py-2" aria-label="Move" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {sorted.map((t) => {
              const assignee = t.assigneeId ? members.get(t.assigneeId) : undefined
              return (
                <tr key={t.id} className="hover:bg-ink/[0.02]">
                  <td className="tnum px-3 py-2.5 pl-5 text-[13px] text-ink-3">{t.key}</td>
                  <td className="max-w-[340px] px-3 py-2.5">
                    <button type="button" onClick={() => handlers.onOpen(t.id)} className="block truncate text-left font-medium text-ink hover:text-night" title={t.title}>
                      {t.title}
                    </button>
                  </td>
                  <td className="px-3 py-2.5">
                    {assignee ? (
                      <span className="flex items-center gap-2">
                        <MemberAvatar member={assignee} size={22} presence={false} />
                        <span className="truncate text-ink-2">{assignee.name}</span>
                      </span>
                    ) : (
                      <span className="text-ink-3">Unassigned</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-ink-2">{STATUS_LABEL[t.status]}</td>
                  <td className="px-3 py-2.5">
                    <PriorityTag priority={t.priority} />
                  </td>
                  <td className="px-3 py-2.5">{t.due ? <DueTag task={t} today={today} /> : <span className="text-[12px] text-ink-3">No date</span>}</td>
                  <td className="tnum px-3 py-2.5 text-right text-ink-2">{t.estimateHours !== undefined ? `${t.estimateHours} h` : ''}</td>
                  <td className="px-3 py-2.5 text-ink-2">{t.project ?? ''}</td>
                  <td className="px-5 py-2.5">
                    <MoveSelect task={t} onMove={(s) => handlers.onMove(t.id, s)} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}
