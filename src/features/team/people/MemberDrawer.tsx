import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardPlus, MessageSquare, Pencil, PhoneCall, UserMinus } from 'lucide-react'
import { Button, Drawer } from '@/components/ui'
import { useNow } from '@/lib/hooks'
import { fmtDate } from '@/lib/utils'
import { useMessages } from '@/store/messages'
import { useMe, useTeam, type TeamMember } from '@/store/team'
import { MemberAvatar, PresenceLabel } from '../components/Presence'
import { startCall } from '../lib/call'
import { localClock } from '../lib/members'
import { workloadFor } from '../lib/workload'
import { AccessBadge, WorkloadCell } from './DirectoryRow'
import { MemberReports } from './MemberReports'
import { MemberTasks } from './MemberTasks'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line-soft py-5">
      <h3 className="heading mb-3 text-[14.5px] text-ink">{title}</h3>
      {children}
    </section>
  )
}

function PersonLink({ member, onOpen }: { member: TeamMember; onOpen: (id: string) => void }) {
  return (
    <button type="button" onClick={() => onOpen(member.id)} className="flex w-full items-center gap-2.5 rounded-md px-1.5 py-1.5 text-left hover:bg-ink/[0.04]">
      <MemberAvatar member={member} size={26} />
      <span className="min-w-0">
        <span className="block truncate text-[13.5px] font-medium text-ink">{member.name}</span>
        <span className="block truncate text-[12px] text-ink-3">{member.title}</span>
      </span>
    </button>
  )
}

export function MemberDrawer({
  member,
  onClose,
  onOpen,
  onEdit,
  onRemove,
  onAssign,
}: {
  member: TeamMember
  onClose: () => void
  onOpen: (id: string) => void
  onEdit: () => void
  onRemove: () => void
  onAssign: () => void
}) {
  const me = useMe()
  const navigate = useNavigate()
  const members = useTeam((s) => s.members)
  const tasks = useTeam((s) => s.tasks)
  const openDm = useMessages((s) => s.openDm)
  const now = useNow(30000)
  const isMe = member.id === me.id
  const manager = members.find((m) => m.id === member.managerId)
  const reports = members.filter((m) => m.managerId === member.id)
  const clock = localClock(member.timezone, now)
  const load = workloadFor(member, tasks, now)

  const message = () => {
    const dm = openDm([me.id, member.id])
    navigate(`/app/messages?channel=${encodeURIComponent(dm.id)}`)
  }
  const call = () => startCall(navigate, `Call with ${member.name}`, [member.name])

  return (
    <Drawer
      open
      onClose={onClose}
      title={member.name}
      description={`${member.title}, ${member.department}`}
      footer={
        <>
          <button
            type="button"
            onClick={onRemove}
            disabled={isMe}
            title={isMe ? 'You can’t remove yourself' : undefined}
            className="mr-auto inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] px-3 text-sm font-medium text-critical-text hover:bg-critical-soft disabled:opacity-50 disabled:hover:bg-transparent"
          >
            <UserMinus className="size-4" aria-hidden />
            Remove from team
          </button>
          <Button variant="secondary" icon={<Pencil className="size-4" />} onClick={onEdit}>
            Edit profile
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-4 pb-5">
        <MemberAvatar member={member} size={56} />
        <div className="min-w-0">
          <PresenceLabel presence={member.presence} />
          <p className="mt-0.5 text-[14px] text-ink-2">{member.statusText || 'No status message'}</p>
          {clock && (
            <p className="tnum mt-1 text-[13px] text-ink-3">
              {clock.time}
              {clock.day ? ` ${clock.day}` : ''} local time, {clock.diff.charAt(0).toLowerCase() + clock.diff.slice(1)}
            </p>
          )}
        </div>
      </div>

      {!isMe ? (
        <div className="flex flex-wrap gap-2 pb-5">
          <Button icon={<MessageSquare className="size-4" />} onClick={message}>
            Message
          </Button>
          <Button variant="secondary" icon={<PhoneCall className="size-4" />} onClick={call}>
            Call
          </Button>
          <Button variant="secondary" icon={<ClipboardPlus className="size-4" />} onClick={onAssign}>
            Assign task
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 pb-5">
          <Button variant="secondary" icon={<ClipboardPlus className="size-4" />} onClick={onAssign}>
            Add a task for yourself
          </Button>
        </div>
      )}

      <Section title="Profile">
        <dl className="grid grid-cols-[120px_minmax(0,1fr)] gap-x-4 gap-y-2.5 text-[13.5px]">
          <dt className="text-ink-3">Email</dt>
          <dd className="truncate">
            <a href={`mailto:${member.email}`} className="text-night hover:underline">
              {member.email}
            </a>
          </dd>
          <dt className="text-ink-3">Access</dt>
          <dd>
            <AccessBadge access={member.access} />
          </dd>
          <dt className="text-ink-3">Manager</dt>
          <dd className="text-ink-2">
            {manager ? (
              <button type="button" onClick={() => onOpen(manager.id)} className="text-night hover:underline">
                {manager.name}
              </button>
            ) : (
              'No manager'
            )}
          </dd>
          <dt className="text-ink-3">Time zone</dt>
          <dd className="text-ink-2">{member.timezone.replace(/_/g, ' ')}</dd>
          <dt className="text-ink-3">Capacity</dt>
          <dd className="tnum text-ink-2">{member.capacityHours} h per week</dd>
          <dt className="text-ink-3">Joined</dt>
          <dd className="tnum text-ink-2">{fmtDate(member.joinedAt, { month: 'long', day: 'numeric', year: 'numeric' })}</dd>
          <dt className="text-ink-3">This week</dt>
          <dd>
            <WorkloadCell load={load} name={member.name} />
          </dd>
        </dl>
      </Section>

      <Section title="Skills">
        {member.skills.length ? (
          <ul className="flex flex-wrap gap-1.5">
            {member.skills.map((s) => (
              <li key={s} className="rounded-md bg-ink/[0.06] px-2 py-0.5 text-[13px] text-ink-2">
                {s}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[13.5px] text-ink-3">No skills listed. Add some with Edit profile so people know who to ask.</p>
        )}
      </Section>

      {reports.length > 0 && (
        <Section title={`Direct reports (${reports.length})`}>
          <ul className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
            {reports.map((r) => (
              <li key={r.id}>
                <PersonLink member={r} onOpen={onOpen} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Open tasks">
        <MemberTasks member={member} />
      </Section>

      <Section title="Recent daily reports">
        <MemberReports memberId={member.id} />
      </Section>
    </Drawer>
  )
}
