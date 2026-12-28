import type { ReactNode } from 'react'
import { Bell, Bot, Check, ClipboardList, Hash, PhoneCall, Search, SendHorizontal, Users, Video, X } from 'lucide-react'
import { AppFrame } from '@/features/site/blocks'
import { cn } from '@/lib/utils'
import { person, type MockPresence, type PersonKey } from './data'
import { Caret, Chip, Face, FloatCard, Key, Layered, MockSwitch, PresenceDot } from './primitives'

/* ------------------------------------------------------------------ */
/* Pieces of the Messages screen                                       */
/* ------------------------------------------------------------------ */

function BotAvatar({ size = 28 }: { size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full bg-night-soft text-night" style={{ width: size, height: size }}>
      <Bot className="size-3.5" />
    </span>
  )
}

/** An @mention as the app highlights it; mentions of you get an outline. */
function Mention({ children, me }: { children: ReactNode; me?: boolean }) {
  return <span className={cn('rounded bg-night-soft px-0.5 font-medium text-night', me && 'ring-1 ring-inset ring-night/40')}>{children}</span>
}

/** A task key in running text, linked like the app does. */
function TaskKey({ children }: { children: ReactNode }) {
  return <span className="tnum font-medium text-night underline decoration-night/30 underline-offset-2">{children}</span>
}

function LinkCard({ kind, label }: { kind: 'task' | 'room'; label: string }) {
  const Icon = kind === 'task' ? ClipboardList : Video
  return (
    <span className="mt-1.5 inline-flex max-w-full items-center gap-2 rounded-md border border-line bg-paper px-2 py-1 text-[12px]">
      <Icon className="size-3.5 shrink-0 text-night" />
      <span className="truncate font-medium text-ink">{label}</span>
      <span className="hidden shrink-0 text-ink-3 sm:inline">{kind === 'task' ? 'Team task' : 'Join the call'}</span>
    </span>
  )
}

function Reaction({ emoji, count, mine }: { emoji: string; count: number; mine?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-1.5 py-px text-[11px]', mine ? 'border-night/40 bg-night-soft text-night' : 'border-line bg-surface text-ink-2')}>
      <span className="text-[12px] leading-none">{emoji}</span>
      <span className="tnum font-medium">{count}</span>
    </span>
  )
}

function Msg({
  who,
  bot,
  time,
  children,
  link,
  reactions,
  edited,
  compact,
}: {
  who?: PersonKey
  bot?: string
  time: string
  children: ReactNode
  link?: { kind: 'task' | 'room'; label: string }
  reactions?: { emoji: string; count: number; mine?: boolean }[]
  edited?: boolean
  compact?: boolean
}) {
  const name = bot ?? (who ? person(who).name : '')
  return (
    <li className={cn('flex gap-2.5 px-3 sm:px-4', compact ? 'pt-0.5' : 'pt-2.5')}>
      <span className="w-7 shrink-0">{!compact && (bot ? <BotAvatar /> : who ? <Face who={who} size={28} /> : null)}</span>
      <div className="min-w-0 flex-1">
        {!compact && (
          <p className="flex items-baseline gap-1.5 text-[12.5px]">
            <span className="truncate font-semibold text-ink">{name}</span>
            {bot && <span className="rounded bg-ink/[0.06] px-1 text-[10.5px] font-medium text-ink-3">Bot</span>}
            <span className="tnum shrink-0 text-[11px] text-ink-3">{time}</span>
          </p>
        )}
        <p className="text-[12.5px] leading-snug text-ink">
          {children}
          {edited && <span className="ml-1 text-[11px] text-ink-3">(edited)</span>}
        </p>
        {link && <LinkCard kind={link.kind} label={link.label} />}
        {reactions && (
          <span className="mt-1 flex flex-wrap gap-1">
            {reactions.map((r) => (
              <Reaction key={r.emoji} {...r} />
            ))}
          </span>
        )}
      </div>
    </li>
  )
}

function Divider({ children, tone = 'muted' }: { children: string; tone?: 'muted' | 'new' }) {
  return (
    <li className="flex items-center gap-2.5 px-3 pb-0.5 pt-2.5 sm:px-4">
      <span className={cn('h-px flex-1', tone === 'new' ? 'bg-night/40' : 'bg-line-soft')} />
      <span className={cn('text-[11px]', tone === 'new' ? 'font-semibold text-night' : 'font-medium text-ink-3')}>{children}</span>
      <span className={cn('h-px flex-1', tone === 'new' ? 'bg-night/40' : 'bg-line-soft')} />
    </li>
  )
}

function Typing({ text }: { text: string }) {
  return (
    <p className="flex h-6 items-center gap-1.5 px-4 text-[11.5px] text-ink-3">
      <span className="flex gap-[3px]">
        {[0, 160, 320].map((d) => (
          <span key={d} className="size-1 animate-pulse rounded-full bg-ink-3" style={{ animationDelay: `${d}ms` }} />
        ))}
      </span>
      {text}
    </p>
  )
}

function Composer({ placeholder, text, hint = true }: { placeholder: string; text?: ReactNode; hint?: boolean }) {
  return (
    <div className="border-t border-line-soft px-3 pb-3 pt-2 sm:px-4">
      <div className={cn('flex items-end gap-2 rounded-[var(--radius-control)] border bg-surface py-1.5 pl-2.5 pr-1.5', text ? 'border-night ring-2 ring-night/15' : 'border-line')}>
        <span className={cn('min-w-0 flex-1 truncate py-0.5 text-[12.5px]', text ? 'text-ink' : 'text-ink-3/80')}>{text ?? placeholder}</span>
        <span className={cn('grid size-7 shrink-0 place-items-center rounded-md text-white', text ? 'bg-night-fill' : 'bg-night/50')}>
          <SendHorizontal className="size-3.5" />
        </span>
      </div>
      {hint && (
        <p className="mt-1.5 hidden flex-wrap items-center gap-1 text-[11px] text-ink-3 sm:flex">
          <Key>Enter</Key> to send, <Key>Shift</Key> + <Key>Enter</Key> for a new line, <Key>@</Key> to mention someone
        </p>
      )}
    </div>
  )
}

function ConvHeader({ icon, title, sub, call = true }: { icon: ReactNode; title: string; sub: ReactNode; call?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 border-b border-line-soft px-3 py-2.5 sm:px-4">
      {icon}
      <div className="min-w-0 flex-1">
        <p className="heading truncate text-[14px] text-ink">{title}</p>
        <div className="truncate text-[11.5px] text-ink-3">{sub}</div>
      </div>
      {call && (
        <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-[var(--radius-control)] border border-line bg-surface px-2 text-[11.5px] font-medium text-ink">
          <PhoneCall className="size-3.5" />
          <span className="hidden sm:inline">Start a call</span>
        </span>
      )}
    </div>
  )
}

function ChannelIcon({ system }: { system?: boolean }) {
  return <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-ink/[0.06] text-ink-3">{system ? <Bot className="size-3.5" /> : <Hash className="size-3.5" />}</span>
}

/* ------------------------------------------------------------------ */
/* Conversation list                                                   */
/* ------------------------------------------------------------------ */

interface ConvRow {
  label: string
  kind: 'channel' | 'system' | 'dm' | 'group'
  who?: PersonKey
  sub?: string
  unread?: number
}

const CHANNELS: ConvRow[] = [
  { label: 'general', kind: 'channel', unread: 2 },
  { label: 'engineering', kind: 'channel' },
  { label: 'design', kind: 'channel' },
  { label: 'alerts', kind: 'system', sub: 'System channel, posted by bots', unread: 1 },
]

const DMS: ConvRow[] = [
  { label: 'Dana Whitfield', kind: 'dm', who: 'dana', sub: 'In interviews until 12:00', unread: 1 },
  { label: 'Ryan Mitchell', kind: 'dm', who: 'ryan', sub: 'Online' },
  { label: 'Megan Taylor', kind: 'dm', who: 'megan', sub: 'Back after lunch' },
  { label: 'Paige Sullivan, Sam Oliver', kind: 'group', sub: '3 people' },
]

function ConvItem({ row, active, subs }: { row: ConvRow; active?: boolean; subs?: boolean }) {
  return (
    <li className={cn('flex items-center gap-2 rounded-md px-2 py-1.5 text-[12.5px]', active ? 'bg-night-soft text-ink' : 'text-ink-2')}>
      <span className="grid size-5 shrink-0 place-items-center">
        {row.kind === 'channel' ? (
          <Hash className="size-3.5 text-ink-3" />
        ) : row.kind === 'system' ? (
          <Bot className="size-3.5 text-ink-3" />
        ) : row.kind === 'group' ? (
          <Users className="size-3.5 text-ink-3" />
        ) : row.who ? (
          <Face who={row.who} size={20} presence />
        ) : null}
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn('block truncate', !!row.unread && 'font-semibold text-ink')}>{row.label}</span>
        {subs && row.sub && <span className="block truncate text-[11px] text-ink-3">{row.sub}</span>}
      </span>
      {!!row.unread && <span className="tnum min-w-[18px] shrink-0 rounded-full bg-night-fill px-1 text-center text-[10.5px] font-semibold leading-[18px] text-white">{row.unread}</span>}
    </li>
  )
}

function ConvList({ active, subs, className }: { active?: string; subs?: boolean; className?: string }) {
  return (
    <nav className={cn('min-w-0 px-2 py-2.5', className)}>
      <span className="flex h-7 items-center gap-1.5 rounded-[var(--radius-control)] border border-line px-2 text-[11.5px] text-ink-3">
        <Search className="size-3.5 shrink-0" />
        <span className="truncate">Find a conversation</span>
      </span>
      <p className="px-2 pb-1 pt-3 text-[11px] font-semibold text-ink-3">Channels</p>
      <ul className="flex flex-col gap-px">
        {CHANNELS.map((r) => (
          <ConvItem key={r.label} row={r} active={r.label === active} subs={subs} />
        ))}
      </ul>
      <p className="px-2 pb-1 pt-3 text-[11px] font-semibold text-ink-3">Direct messages</p>
      <ul className="flex flex-col gap-px">
        {DMS.map((r) => (
          <ConvItem key={r.label} row={r} active={r.label === active} subs={subs} />
        ))}
      </ul>
    </nav>
  )
}

/* ------------------------------------------------------------------ */
/* Hero: #engineering                                                  */
/* ------------------------------------------------------------------ */

export function MessagesHeroVisual() {
  return (
    <AppFrame path="/app/messages?channel=ch-engineering">
      <div className="grid grid-cols-1 md:grid-cols-[176px_minmax(0,1fr)] lg:grid-cols-[156px_minmax(0,1fr)] xl:grid-cols-[180px_minmax(0,1fr)]">
        <ConvList active="engineering" className="hidden border-r border-line-soft md:block" />
        <div className="flex min-w-0 flex-col">
          <ConvHeader icon={<ChannelIcon />} title="#engineering" sub="Releases, incidents and code review" />
          <ul className="pb-1">
            <Msg who="dana" time="11:02">
              Release 4.2 freeze is Wednesday. Please get checkout PRs in review by Tuesday evening.
            </Msg>
            <Msg who="ryan" time="12:10" link={{ kind: 'task', label: 'KAI-102 Migrate order events' }}>
              Warehouse migration is 70% done. Order events backfill finishes overnight.
            </Msg>
            <Msg who="sam" time="14:47" reactions={[{ emoji: '✅', count: 2, mine: true }]}>
              Found a flaky test in the Safari login flow, fixed and merged.
            </Msg>
            <Divider tone="new">New messages</Divider>
            <Msg who="paige" time="15:57" link={{ kind: 'task', label: 'KAI-101 Saved cards' }}>
              Saved cards UI is up for review. <Mention>@Dana Whitfield</Mention> can you take a look after your interviews?
            </Msg>
          </ul>
          <Typing text="Ryan Mitchell is typing" />
          <Composer placeholder="Message #engineering" />
        </div>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Mentions and typing: #design                                        */
/* ------------------------------------------------------------------ */

const MENTION_OPTIONS: { who: PersonKey; active?: boolean }[] = [{ who: 'paige', active: true }, { who: 'sam' }]

export function MentionsVisual() {
  return (
    <AppFrame path="/app/messages?channel=ch-design">
      <ConvHeader icon={<ChannelIcon />} title="#design" sub="Critiques and research notes" />
      <ul className="pb-1">
        <Divider>Yesterday</Divider>
        <Msg who="megan" time="16:20">
          Dark theme tokens are merged. Shout if any contrast looks off.
        </Msg>
        <Msg who="alex" time="17:05" reactions={[{ emoji: '👀', count: 3 }]}>
          Looks great on the dashboard. The sidebar reads much better now.
        </Msg>
        <Divider>Today</Divider>
        <Msg who="megan" time="09:41" edited>
          <Mention me>@Alex Morgan</Mention> could you check the chart colors on the analytics page too? Notes are in <TaskKey>KAI-111</TaskKey>.
        </Msg>
      </ul>
      <Typing text="Paige Sullivan and Sam Oliver are typing" />
      <div className="relative">
        <ul className="absolute bottom-full left-3 right-3 z-10 mb-1 max-w-[260px] rounded-[var(--radius-panel)] border border-line bg-surface p-1 shadow-[0_12px_32px_-12px_rgba(14,26,43,0.35)] sm:left-4">
          {MENTION_OPTIONS.map((o) => {
            const p = person(o.who)
            return (
              <li key={o.who} className={cn('flex items-center gap-2 rounded-md px-2 py-1.5', o.active && 'bg-ink/5')}>
                <Face who={o.who} size={22} presence />
                <span className="min-w-0">
                  <span className="block truncate text-[12.5px] text-ink">{p.name}</span>
                  <span className="block truncate text-[11px] text-ink-3">{p.title}</span>
                </span>
              </li>
            )
          })}
        </ul>
        <Composer
          placeholder="Message #design"
          text={
            <>
              On it. Looping in @s
              <Caret />
            </>
          }
        />
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* A direct message with a task hand-off and a call                    */
/* ------------------------------------------------------------------ */

export function HandoffVisual() {
  return (
    <Layered
      base={
        <AppFrame path="/app/messages?channel=dm-m1-m2">
          <ConvHeader
            icon={<Face who="dana" size={30} />}
            title="Dana Whitfield"
            sub={
              <span className="flex items-center gap-x-2">
                <span className="inline-flex items-center gap-1">
                  <PresenceDot presence="busy" />
                  Busy
                </span>
                <span className="hidden truncate sm:inline">In interviews until 12:00</span>
                <span className="tnum">09:58 local time</span>
              </span>
            }
          />
          <ul className="pb-3">
            <Divider>Today</Divider>
            <Msg who="alex" time="08:05" link={{ kind: 'task', label: 'KAI-109 Interview loop for senior backend role' }}>
              Assigned you KAI-109: Interview loop for senior backend role
            </Msg>
            <Msg who="dana" time="08:21">
              Can we move our 1:1 to tomorrow? The interview loop is running long today.
            </Msg>
            <Msg who="alex" time="08:26">
              Sure, tomorrow 10:00 works.
            </Msg>
            <Msg who="dana" time="08:27" reactions={[{ emoji: '👍', count: 1, mine: true }]}>
              Perfect, thanks!
            </Msg>
            <Msg who="alex" time="10:58" link={{ kind: 'room', label: 'Call with Dana Whitfield' }}>
              Started a call. Join when you can.
            </Msg>
          </ul>
          <Composer placeholder="Message Dana Whitfield" hint={false} />
        </AppFrame>
      }
      float={
        <FloatCard className="p-3.5">
          <p className="flex items-center gap-2 text-[12.5px] font-semibold text-ink">
            <Bell className="size-3.5 text-night" />
            Dana’s notifications
          </p>
          <ul className="mt-2">
            <li className="flex gap-2.5 py-1">
              <Face who="alex" size={22} />
              <span className="min-w-0 text-[12px] leading-snug text-ink-2">
                <span className="font-medium text-ink">Alex Morgan</span> assigned you KAI-109: Interview loop for senior backend role
                <span className="tnum mt-0.5 block text-[11px] text-ink-3">08:05</span>
              </span>
            </li>
          </ul>
        </FloatCard>
      }
    />
  )
}

/* ------------------------------------------------------------------ */
/* #alerts, fed by bots and automations                                */
/* ------------------------------------------------------------------ */

export function AlertsVisual() {
  return (
    <Layered
      base={
        <AppFrame path="/app/messages?channel=ch-alerts">
          <ConvHeader icon={<ChannelIcon system />} title="#alerts" sub="System channel. Automations and bots post failures, missed reports and overdue work here." call={false} />
          <ul className="pb-3">
            <Divider>Yesterday</Divider>
            <Msg bot="Automations" time="10:30">
              Daily reports missing at 10:30: Jordan Ellis, Tomás Rivera.
            </Msg>
            <Divider>Today</Divider>
            <Msg bot="Automations" time="03:12">
              Nightly backup failed at 03:12. Ryan Mitchell owns it and has been notified.
            </Msg>
            <Msg who="ryan" time="08:40" reactions={[{ emoji: '🙏', count: 2 }]}>
              Bumped Nightly backup to 1 GB of memory. It’s running again.
            </Msg>
            <Msg bot="Bot runner" time="10:24">
              price-watcher crashed (out of memory) and is restarting automatically. Owner: Ryan Mitchell.
            </Msg>
          </ul>
          <div className="sm:pt-10">
            <Composer placeholder="Message #alerts" hint={false} />
          </div>
        </AppFrame>
      }
      float={
        <FloatCard className="p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="truncate text-[13px] font-semibold text-ink">Bot failure alerts</p>
            <MockSwitch on />
          </div>
          <dl className="mt-3 grid grid-cols-[44px_minmax(0,1fr)] gap-x-2 gap-y-1.5 text-[12px]">
            <dt className="text-ink-3">When</dt>
            <dd className="text-ink">A bot fails</dd>
            <dt className="text-ink-3">Then</dt>
            <dd className="text-ink">
              Post in a channel <Chip>#alerts</Chip>
            </dd>
            <dt />
            <dd className="text-ink">Send a notification to the owner</dd>
          </dl>
          <p className="tnum mt-3 border-t border-line-soft pt-2 text-[11.5px] text-ink-3">Last ran today at 10:24</p>
        </FloatCard>
      }
    />
  )
}

/* ------------------------------------------------------------------ */
/* Presence, unread and group conversations                            */
/* ------------------------------------------------------------------ */

const PICKER: { who: PersonKey; picked?: boolean }[] = [{ who: 'paige', picked: true }, { who: 'sam', picked: true }, { who: 'abigail' }, { who: 'jordan' }]

const PRESENCE_WORD: Record<MockPresence, string> = { online: 'Online', away: 'Away', busy: 'Busy', offline: 'Offline' }

export function PresenceVisual() {
  return (
    <AppFrame path="/app/messages">
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="min-w-0 sm:border-r sm:border-line-soft">
          <ConvList subs active="Dana Whitfield" />
          <p className="border-t border-line-soft px-4 py-2.5 text-[11.5px] text-ink-3">
            <span className="tnum font-semibold text-ink">4</span> unread, also counted on Messages in the sidebar
          </p>
        </div>
        <div className="grid place-items-center bg-paper p-3 sm:p-4">
          <div className="w-full max-w-[300px] rounded-[var(--radius-panel)] border border-line bg-surface p-4 shadow-[0_24px_48px_-18px_rgba(14,26,43,0.42)]">
            <p className="heading text-[14px] text-ink">New message</p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-ink-3">Pick one person for a direct message, or several for a group conversation.</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {PICKER.filter((p) => p.picked).map((p) => (
                <span key={p.who} className="inline-flex items-center gap-1 rounded-full bg-night-soft py-0.5 pl-0.5 pr-1.5 text-[11.5px] text-night">
                  <Face who={p.who} size={18} />
                  {person(p.who).first}
                  <X className="size-3" />
                </span>
              ))}
            </div>
            <ul className="mt-2 divide-y divide-line-soft">
              {PICKER.map((p) => {
                const m = person(p.who)
                return (
                  <li key={p.who} className="flex items-center gap-2 py-1.5">
                    <Face who={p.who} size={22} presence />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] text-ink">{m.name}</span>
                      <span className="block truncate text-[11px] text-ink-3">
                        {m.title}, {PRESENCE_WORD[m.presence].toLowerCase()}
                      </span>
                    </span>
                    <span className={cn('grid size-4 shrink-0 place-items-center rounded border', p.picked ? 'border-night bg-night-fill text-white' : 'border-line')}>{p.picked && <Check className="size-3" />}</span>
                  </li>
                )
              })}
            </ul>
            <p className="mt-2.5 grid h-8 place-items-center rounded-[var(--radius-control)] bg-night-fill text-[12.5px] font-medium text-white">Message 2 people</p>
          </div>
        </div>
      </div>
    </AppFrame>
  )
}
