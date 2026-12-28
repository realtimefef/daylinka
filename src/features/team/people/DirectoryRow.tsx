import { AlertTriangle } from 'lucide-react'
import { Badge, Progress } from '@/components/ui'
import { cn } from '@/lib/utils'
import { PRESENCE_LABEL, type TeamMember } from '@/store/team'
import { MemberAvatar } from '../components/Presence'
import { localClock } from '../lib/members'
import { fmtHours, type Workload } from '../lib/workload'

export function AccessBadge({ access }: { access: TeamMember['access'] }) {
  return <Badge tone={access === 'Owner' ? 'night' : 'neutral'}>{access}</Badge>
}

export function WorkloadCell({ load, name }: { load: Workload; name: string }) {
  return (
    <div className="min-w-[150px] max-w-[220px]">
      <Progress value={load.pct} tone={load.over ? 'critical' : 'night'} label={`${name} workload, ${Math.round(load.pct)}% of capacity`} />
      <p className={cn('tnum mt-1 flex items-center gap-1 text-[12px]', load.over ? 'font-medium text-critical-text' : 'text-ink-3')}>
        {load.over && <AlertTriangle className="size-3.5 shrink-0" aria-hidden />}
        {load.open} open, {fmtHours(load.hours)} of {load.capacity} h{load.over ? ', over capacity' : ''}
      </p>
    </div>
  )
}

export function DirectoryRow({ member: m, load, now, isMe, onOpen }: { member: TeamMember; load?: Workload; now: Date; isMe: boolean; onOpen: (id: string) => void }) {
  const clock = localClock(m.timezone, now)
  return (
    <tr className="cursor-pointer hover:bg-ink/[0.02]" onClick={() => onOpen(m.id)}>
      <td className="px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3">
          <MemberAvatar member={m} size={36} />
          <div className="min-w-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onOpen(m.id)
              }}
              className="truncate text-left font-medium text-ink hover:text-night"
            >
              {m.name}
              {isMe && <span className="ml-1.5 font-normal text-ink-3">(you)</span>}
            </button>
            <p className="truncate text-[12.5px] text-ink-3">
              {m.statusText || (
                <>
                  <span className="lg:hidden">{m.title}</span>
                  <span className="hidden lg:inline">{PRESENCE_LABEL[m.presence]}</span>
                </>
              )}
            </p>
          </div>
        </div>
      </td>
      <td className="hidden px-3 py-3 lg:table-cell">
        <p className="text-ink-2">{m.title}</p>
        <p className="text-[12.5px] text-ink-3">{m.department}</p>
      </td>
      <td className="hidden px-3 py-3 md:table-cell">
        {clock ? (
          <>
            <p className="tnum text-ink-2">
              {clock.time}
              {clock.day && <span className="ml-1 text-ink-3">{clock.day}</span>}
            </p>
            <p className="text-[12.5px] text-ink-3">{clock.diff}</p>
          </>
        ) : (
          <span className="text-ink-3">Unknown time zone</span>
        )}
      </td>
      <td className="hidden px-3 py-3 xl:table-cell">
        <AccessBadge access={m.access} />
      </td>
      <td className="px-3 py-3">{load && <WorkloadCell load={load} name={m.name} />}</td>
      <td className="hidden px-5 py-3 xl:table-cell">
        <ul className="flex max-w-[240px] flex-wrap gap-1" aria-label={`${m.name}'s skills`}>
          {m.skills.slice(0, 3).map((s) => (
            <li key={s} className="rounded bg-ink/[0.06] px-1.5 text-[12px] text-ink-2">
              {s}
            </li>
          ))}
          {m.skills.length > 3 && <li className="tnum px-1 text-[12px] text-ink-3">+{m.skills.length - 3}</li>}
          {m.skills.length === 0 && <li className="text-[12px] text-ink-3">None listed</li>}
        </ul>
      </td>
    </tr>
  )
}
