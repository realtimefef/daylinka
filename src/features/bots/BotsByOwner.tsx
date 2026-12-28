import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Hash, MessageSquare, UserRound } from 'lucide-react'
import { Button, Panel, PanelHeader, StatusPill } from '@/components/ui'
import type { Bot } from '@/store/compute'
import { PRESENCE_LABEL, useMe, type TeamMember } from '@/store/team'
import { botStatus, needsAttention, scheduleText, uptimePercent } from './botMeta'
import { MemberAvatar, useMemberMap, useOpenDm } from './people'
import { TemplateIcon } from './TemplateIcon'

interface Group {
  member?: TeamMember
  bots: Bot[]
  failed: number
  recovered: number
}

function GroupHealth({ group }: { group: Group }) {
  if (group.failed) return <StatusPill status="failed" label={`${group.failed} failed`} />
  if (group.recovered) return <StatusPill status="warning" label={`${group.recovered} recovered`} />
  if (group.bots.every((b) => b.status === 'stopped')) return <StatusPill status="stopped" label="All stopped" />
  return <StatusPill status="healthy" label="All healthy" />
}

function BotLine({ bot, now, onOpen }: { bot: Bot; now: Date; onOpen: () => void }) {
  const st = botStatus(bot, now)
  const up = uptimePercent(bot, now)
  return (
    <li>
      <button type="button" onClick={onOpen} className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-paper">
        <TemplateIcon template={bot.template} size={26} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13.5px] font-medium text-ink">{bot.name}</span>
          <span className="block truncate text-[12px] text-ink-3">{scheduleText(bot.schedule)}</span>
        </span>
        <span className="tnum hidden w-16 text-right text-[12.5px] text-ink-3 sm:block">{up === null ? 'Off' : `${up.toFixed(1)}%`}</span>
        <StatusPill status={st.status} label={st.label} className="shrink-0" />
      </button>
    </li>
  )
}

function AlertRouting({ bots, members }: { bots: Bot[]; members: Map<string, TeamMember> }) {
  const navigate = useNavigate()
  const routes = useMemo(() => {
    const byMember = new Map<string, Bot[]>()
    bots.forEach((b) => b.alertMemberIds.forEach((id) => byMember.set(id, [...(byMember.get(id) ?? []), b])))
    return [...byMember.entries()]
      .map(([id, list]) => ({ member: members.get(id), bots: list }))
      .filter((r): r is { member: TeamMember; bots: Bot[] } => !!r.member)
      .sort((a, b) => b.bots.length - a.bots.length)
  }, [bots, members])
  const channelBots = bots.filter((b) => b.alertChannel)
  const silent = bots.filter((b) => !b.alertChannel && !b.alertMemberIds.some((id) => members.has(id)))

  return (
    <Panel className="self-start">
      <PanelHeader title="Alert routing" description="Who hears about it when a bot fails." />
      <ul className="divide-y divide-line-soft">
        {routes.map(({ member, bots: list }) => (
          <li key={member.id} className="flex gap-3 px-5 py-3">
            <MemberAvatar member={member} size={28} />
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline justify-between gap-2 text-[13.5px] text-ink">
                <span className="truncate font-medium">{member.name}</span>
                <span className="tnum shrink-0 text-[12.5px] text-ink-3">{list.length}</span>
              </p>
              <p className="truncate text-[12.5px] text-ink-3" title={list.map((b) => b.name).join(', ')}>
                {list.map((b) => b.name).join(', ')}
              </p>
            </div>
          </li>
        ))}
        <li className="flex items-center gap-3 px-5 py-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-night-soft text-night" aria-hidden>
            <Hash className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] font-medium text-ink">#alerts channel</p>
            <p className="text-[12.5px] text-ink-3">
              {channelBots.length} {channelBots.length === 1 ? 'bot posts' : 'bots post'} failures here
            </p>
          </div>
          <Button size="sm" variant="ghost" onClick={() => navigate('/app/messages?channel=ch-alerts')}>
            Open
          </Button>
        </li>
        {silent.length > 0 && (
          <li className="flex gap-3 bg-warn-soft px-5 py-3">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn-text" aria-hidden />
            <p className="text-[12.5px] text-warn-text">
              {silent.map((b) => b.name).join(', ')} {silent.length === 1 ? 'alerts' : 'alert'} no one. Add people or turn on #alerts in its settings.
            </p>
          </li>
        )}
      </ul>
    </Panel>
  )
}

/** A manager's view: bots grouped under the person who owns them, with health and who gets paged. */
export function BotsByOwner({ bots, now, onOpen }: { bots: Bot[]; now: Date; onOpen: (id: string) => void }) {
  const members = useMemberMap()
  const me = useMe()
  const openDm = useOpenDm()
  const t = now.getTime()

  const groups = useMemo(() => {
    const map = new Map<string, Group>()
    bots.forEach((b) => {
      const member = b.ownerId ? members.get(b.ownerId) : undefined
      const key = member?.id ?? 'none'
      const g = map.get(key) ?? { member, bots: [], failed: 0, recovered: 0 }
      g.bots.push(b)
      if (b.status === 'failed') g.failed++
      else if (needsAttention(b, t)) g.recovered++
      map.set(key, g)
    })
    // Problems first, then the biggest portfolios; unowned bots last
    return [...map.values()].sort((a, b) => {
      if (!a.member !== !b.member) return a.member ? -1 : 1
      const pa = a.failed * 2 + a.recovered
      const pb = b.failed * 2 + b.recovered
      return pb - pa || b.bots.length - a.bots.length
    })
  }, [bots, members, t])

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Panel>
        <PanelHeader title="Who owns what" description="Each person and the bots they answer for. Problems are listed first." />
        <ul className="divide-y divide-line-soft">
          {groups.map((g) => (
            <li key={g.member?.id ?? 'none'} className="px-4 py-4 sm:px-5">
              <div className="flex flex-wrap items-center gap-3">
                {g.member ? (
                  <MemberAvatar member={g.member} size={36} />
                ) : (
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-line-soft text-ink-3" aria-hidden>
                    <UserRound className="size-4" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] font-semibold text-ink">
                    {g.member ? `${g.member.name}${g.member.id === me.id ? ' (you)' : ''}` : 'No owner'}
                  </p>
                  <p className="truncate text-[12.5px] text-ink-3">
                    {g.member
                      ? `${g.member.title}, ${PRESENCE_LABEL[g.member.presence].toLowerCase()}`
                      : 'Assign an owner so failures reach someone who can fix them.'}
                  </p>
                </div>
                <span className="tnum text-[12.5px] text-ink-3">
                  {g.bots.length} {g.bots.length === 1 ? 'bot' : 'bots'}
                </span>
                <GroupHealth group={g} />
                {g.member && g.member.id !== me.id && (
                  <Button size="sm" variant="secondary" icon={<MessageSquare className="size-3.5" />} onClick={() => openDm(g.member!.id)}>
                    Message
                  </Button>
                )}
              </div>
              <ul className="mt-3 divide-y divide-line-soft overflow-hidden rounded-[var(--radius-control)] border border-line-soft sm:ml-12">
                {g.bots.map((b) => (
                  <BotLine key={b.id} bot={b} now={now} onOpen={() => onOpen(b.id)} />
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Panel>
      <AlertRouting bots={bots} members={members} />
    </div>
  )
}
