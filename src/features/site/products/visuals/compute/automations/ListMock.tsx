import { Bot, LayoutTemplate, Play, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../../../blocks'
import { AppScene, Face, FakeButton, MockHeader, Toggle } from '../kit'
import { PEOPLE, type PersonId } from '../people'
import { RunState } from './RunState'

const rows: { name: string; sentence: string; owner: PersonId; on: boolean; last?: { state: RunState; when: string }; bot?: string }[] = [
  {
    name: 'Bot failure alerts',
    sentence: 'When a bot fails, post in #alerts and notify the bot’s owner.',
    owner: 'ryan',
    on: true,
    last: { state: 'success', when: '18 min ago' },
  },
  {
    name: 'Daily report reminder',
    sentence: 'At 10:30 on weekdays, send a direct message to people who haven’t reported today.',
    owner: 'dana',
    on: true,
    last: { state: 'success', when: '4 h ago' },
    bot: 'Webhook relay',
  },
  {
    name: 'Daily summary to #general',
    sentence: 'At 18:00 on weekdays, post the daily summary in #general.',
    owner: 'alex',
    on: true,
    last: { state: 'success', when: 'Yesterday' },
  },
  {
    name: 'Overdue follow-ups',
    sentence: 'When a team task is past its due date, create a high-priority task for the assignee’s manager.',
    owner: 'dana',
    on: true,
    last: { state: 'success', when: '3 days ago' },
  },
  {
    name: 'Weekly team digest',
    sentence: 'At 16:00 on Fridays, post the weekly digest in #general.',
    owner: 'alex',
    on: false,
  },
]

/** The automations list: each rule as a sentence, with its switch, owner and last run. */
export function ListMock() {
  return (
    <AppFrame path="/app/automations">
      <AppScene active="/app/automations" className="p-4 sm:p-5">
        <MockHeader
          title="Automations"
          sub="4 on, 1 paused"
          right={
            <>
              <span className="hidden sm:inline-flex">
                <FakeButton icon={LayoutTemplate}>Templates</FakeButton>
              </span>
              <FakeButton variant="primary" icon={Plus}>
                New automation
              </FakeButton>
            </>
          }
        />
        <ul className="mt-4 divide-y divide-line-soft overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface">
          {rows.map((r) => (
            <li key={r.name} className="flex gap-3 px-3.5 py-3">
              <Toggle on={r.on} className="mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className={cn('flex items-center gap-2 text-[13px] font-semibold', r.on ? 'text-ink' : 'text-ink-2')}>
                  <span className="truncate">{r.name}</span>
                  {!r.on && <span className="rounded-md bg-ink/[0.06] px-1.5 py-px text-[10.5px] font-medium text-ink-2">Paused</span>}
                </p>
                <p className="mt-0.5 text-[12px] leading-snug text-ink-2">{r.sentence}</p>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-3">
                  <span className="inline-flex items-center gap-1.5">
                    <Face id={r.owner} size={16} ring={false} />
                    {PEOPLE[r.owner].name}
                  </span>
                  {r.bot && (
                    <span className="hidden items-center gap-1 sm:inline-flex">
                      <Bot className="size-3" />
                      Runs on {r.bot}
                    </span>
                  )}
                </p>
              </div>
              <div className="hidden shrink-0 flex-col items-end gap-1.5 sm:flex">
                {r.last ? (
                  <span className="text-right">
                    <RunState state={r.last.state} />
                    <span className="block text-[11px] text-ink-3">{r.last.when}</span>
                  </span>
                ) : (
                  <span className="text-[11.5px] text-ink-3">Not run yet</span>
                )}
                <FakeButton icon={Play} size="xs">
                  Run now
                </FakeButton>
              </div>
            </li>
          ))}
        </ul>
      </AppScene>
    </AppFrame>
  )
}
