import { CheckCircle2, ChevronDown } from 'lucide-react'
import { Card, Floating, Mock } from '../kit'
import { RunState } from './RunState'

const runs: { state: RunState; when: string; name: string; detail: string }[] = [
  { state: 'success', when: 'Just now', name: 'Bot failure alerts', detail: 'Test run with example details. Posted to #alerts. Notified Ryan Mitchell' },
  { state: 'success', when: '18 min ago', name: 'Bot failure alerts', detail: 'price-watcher failed. Posted to #alerts. Notified Ryan Mitchell' },
  { state: 'success', when: '4 h ago', name: 'Daily report reminder', detail: 'Scheduled for 10:30. Sent 2 direct messages to Jordan Ellis and Tomás Rivera' },
  { state: 'skipped', when: 'Yesterday', name: 'Daily report reminder', detail: 'Scheduled for 10:30. Everyone had reported, so nothing was sent' },
  { state: 'success', when: '3 days ago', name: 'Overdue follow-ups', detail: 'Created KAI-186 for Dana Whitfield: Follow up on overdue task: KAI-142 Fix currency rounding' },
  { state: 'failed', when: '12 days ago', name: 'Bot failure alerts', detail: 'Couldn’t post: the #ops channel no longer exists. Pick another channel' },
]

/** The run log across automations, with the toast a test run leaves behind. */
export function RunLogMock() {
  return (
    <Mock className="relative pt-10 sm:pt-12">
      <Card className="overflow-hidden">
        <div className="border-b border-line-soft px-4 py-3">
          <p className="heading text-[14px] text-ink">Run log</p>
          <p className="text-[11.5px] text-ink-3">No failed runs in the last 7 days</p>
        </div>
        <div className="border-b border-line-soft px-4 py-2.5">
          <span className="flex items-center justify-between rounded-[var(--radius-control)] border border-line px-2.5 py-1.5 text-[12px] text-ink">
            All automations
            <ChevronDown className="size-3.5 text-ink-3" />
          </span>
        </div>
        <ol className="divide-y divide-line-soft">
          {runs.map((r, i) => (
            <li key={i} className="px-4 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <RunState state={r.state} />
                <span className="tnum text-[11px] text-ink-3">{r.when}</span>
              </div>
              <p className="mt-0.5 text-[12.5px] font-medium text-ink">{r.name}</p>
              <p className="truncate text-[12px] text-ink-2 sm:whitespace-normal">{r.detail}</p>
            </li>
          ))}
        </ol>
      </Card>
      <Floating className="absolute right-2 top-0 flex w-[min(300px,calc(100%-1rem))] gap-2.5 p-3 sm:-right-3">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-good-text" />
        <div className="min-w-0 text-[12px] leading-snug">
          <p className="font-semibold text-ink">Bot failure alerts ran</p>
          <p className="mt-0.5 text-ink-2">Test run with example details. Posted to #alerts. Notified Ryan Mitchell</p>
        </div>
      </Floating>
    </Mock>
  )
}
