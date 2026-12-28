import { Panel, PanelHeader } from '@/components/ui'
import type { TeamMember } from '@/store/team'
import { MemberAvatar, PresenceLabel } from '../components/Presence'

/** Roots are people with no manager, or whose manager left the directory. */
export function buildTree(members: TeamMember[]) {
  const ids = new Set(members.map((m) => m.id))
  const children = new Map<string, TeamMember[]>()
  for (const m of members) {
    if (!m.managerId || !ids.has(m.managerId)) continue
    children.set(m.managerId, [...(children.get(m.managerId) ?? []), m])
  }
  for (const list of children.values()) list.sort((a, b) => a.name.localeCompare(b.name))
  const roots = members.filter((m) => !m.managerId || !ids.has(m.managerId)).sort((a, b) => a.name.localeCompare(b.name))
  // A manager loop (A reports to B, B to A) has no root; surface those people at the top level
  const reached = new Set<string>()
  const walk = (id: string) => {
    if (reached.has(id)) return
    reached.add(id)
    for (const c of children.get(id) ?? []) walk(c.id)
  }
  roots.forEach((r) => walk(r.id))
  for (const m of members) {
    if (reached.has(m.id)) continue
    roots.push(m)
    walk(m.id)
  }
  return { roots, children }
}

/** Everyone who reports to `id`, directly or not. Used to avoid cycles when picking a manager. */
export function descendantsOf(id: string, members: TeamMember[]) {
  const { children } = buildTree(members)
  const out = new Set<string>()
  const walk = (cur: string) => {
    for (const c of children.get(cur) ?? []) {
      if (out.has(c.id)) continue
      out.add(c.id)
      walk(c.id)
    }
  }
  walk(id)
  return out
}

function Node({ member, tree, onOpen, seen }: { member: TeamMember; tree: Map<string, TeamMember[]>; onOpen: (id: string) => void; seen: Set<string> }) {
  const reports = (tree.get(member.id) ?? []).filter((c) => !seen.has(c.id))
  const nextSeen = new Set([...seen, member.id, ...reports.map((r) => r.id)])
  return (
    <li>
      <button type="button" onClick={() => onOpen(member.id)} className="group flex w-full items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-ink/[0.04]">
        <MemberAvatar member={member} size={32} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-medium text-ink group-hover:text-night">{member.name}</span>
          <span className="block truncate text-[12.5px] text-ink-3">
            {member.title}, {member.department}
          </span>
        </span>
        <PresenceLabel presence={member.presence} className="hidden text-[12.5px] sm:inline-flex" />
        {reports.length > 0 && (
          <span className="tnum w-24 shrink-0 text-right text-[12.5px] text-ink-3">
            {reports.length} {reports.length === 1 ? 'report' : 'reports'}
          </span>
        )}
        {reports.length === 0 && <span className="w-24 shrink-0" aria-hidden />}
      </button>
      {reports.length > 0 && (
        <ul className="ml-[23px] border-l border-line pl-3 sm:pl-5">
          {reports.map((r) => (
            <Node key={r.id} member={r} tree={tree} onOpen={onOpen} seen={nextSeen} />
          ))}
        </ul>
      )}
    </li>
  )
}

export function OrgTree({ members, onOpen }: { members: TeamMember[]; onOpen: (id: string) => void }) {
  const { roots, children } = buildTree(members)
  return (
    <Panel>
      <PanelHeader title="Reporting lines" description="Who reports to whom. Change someone's manager from their profile." />
      <ul className="px-3 py-3 sm:px-4">
        {roots.map((r) => (
          <Node key={r.id} member={r} tree={children} onOpen={onOpen} seen={new Set([r.id])} />
        ))}
      </ul>
    </Panel>
  )
}
