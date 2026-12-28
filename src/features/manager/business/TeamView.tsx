import { Circle, CircleDashed, MinusCircle, Moon, Users, type LucideIcon } from 'lucide-react'
import { Avatar, Badge, ButtonLink, EmptyState, Panel, PanelHeader } from '@/components/ui'
import { useManager } from '@/store/manager'
import { PRESENCE_LABEL, useMe, useTeam, type Presence } from '@/store/team'
import { plural } from '../lib'
import { TableWrap, Td, Th, rowClass } from '../components/Table'

const PRESENCE: Record<Presence, { tone: 'good' | 'warn' | 'neutral'; Icon: LucideIcon }> = {
  online: { tone: 'good', Icon: Circle },
  busy: { tone: 'warn', Icon: MinusCircle },
  away: { tone: 'neutral', Icon: Moon },
  offline: { tone: 'neutral', Icon: CircleDashed },
}

function PresenceBadge({ presence }: { presence: Presence }) {
  const { tone, Icon } = PRESENCE[presence]
  return (
    <Badge tone={tone}>
      <Icon className="size-3.5" aria-hidden />
      {PRESENCE_LABEL[presence]}
    </Badge>
  )
}

/**
 * Business team view. People live in the shared team directory (the People page);
 * this view shows who is on which client project.
 */
export function TeamView() {
  const members = useTeam((s) => s.members)
  const projects = useManager((s) => s.projects)
  const me = useMe()

  const current = projects.filter((p) => p.status !== 'done')
  const projectsFor = (id: string) => current.filter((p) => p.team.includes(id))
  const people = [...members].sort((a, b) => (a.id === me.id ? -1 : b.id === me.id ? 1 : a.name.localeCompare(b.name)))
  const load = members
    .map((m) => ({ member: m, projects: projectsFor(m.id) }))
    .filter((x) => x.projects.length > 0)
    .sort((a, b) => b.projects.length - a.projects.length || a.member.name.localeCompare(b.member.name))
  const free = members.filter((m) => projectsFor(m.id).length === 0)

  const manage = (
    <ButtonLink to="/app/team" variant="secondary" icon={<Users className="size-4" aria-hidden />}>
      Manage people
    </ButtonLink>
  )

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <Panel>
        <PanelHeader
          title="People"
          description={`${plural(members.length, 'person', 'people')} in your team directory. Invite, edit or remove people on the People page.`}
          actions={manage}
        />
        {people.length === 0 ? (
          <EmptyState
            icon={<Users className="size-5" />}
            title="No one in the directory yet"
            description="Invite teammates on the People page, then add them to projects here."
          />
        ) : (
          <TableWrap label="Team members" minWidth={680}>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Role</Th>
                <Th>Availability</Th>
                <Th className="text-right">Current projects</Th>
              </tr>
            </thead>
            <tbody>
              {people.map((m) => (
                <tr key={m.id} className={rowClass}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <Avatar name={m.name} size={34} />
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 font-medium text-ink">
                          {m.name}
                          {m.id === me.id && <Badge tone="neutral">You</Badge>}
                        </p>
                        <a href={`mailto:${m.email}`} className="block truncate text-[12.5px] text-ink-3 hover:text-night hover:underline">
                          {m.email}
                        </a>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <p className="text-ink-2">{m.title}</p>
                    <p className="text-[12.5px] text-ink-3">{m.department}</p>
                  </Td>
                  <Td>
                    <PresenceBadge presence={m.presence} />
                    {m.statusText && <p className="mt-1 text-[12.5px] text-ink-3">{m.statusText}</p>}
                  </Td>
                  <Td className="tnum text-right text-ink-2">{projectsFor(m.id).length}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Panel>

      <Panel>
        <PanelHeader title="Project load" description="Current projects per person" />
        {load.length === 0 ? (
          <p className="px-5 py-4 text-[13.5px] text-ink-3">Add people to a project from the Projects tab to see who’s on what.</p>
        ) : (
          <ul className="divide-y divide-line-soft">
            {load.map(({ member, projects: list }) => (
              <li key={member.id} className="px-5 py-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate text-[13.5px] font-medium text-ink">{member.name}</span>
                  <span className="tnum shrink-0 text-[12.5px] text-ink-3">{plural(list.length, 'project')}</span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-[12.5px] text-ink-3">{list.map((p) => p.name).join(', ')}</p>
              </li>
            ))}
          </ul>
        )}
        {free.length > 0 && load.length > 0 && (
          <p className="border-t border-line-soft px-5 py-3 text-[12.5px] text-ink-3">
            Not on a current project: {free.map((m) => m.name).join(', ')}
          </p>
        )}
      </Panel>
    </div>
  )
}
