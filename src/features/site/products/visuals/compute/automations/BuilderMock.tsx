import { Fragment, type ReactNode } from 'react'
import { ChevronDown, Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../../../blocks'
import { FakeButton, Mock, MockSegmented } from '../kit'

function Select({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-line bg-surface px-2.5 py-1.5 text-[12.5px] text-ink', className)}>
      <span className="truncate">{children}</span>
      <ChevronDown className="size-3.5 shrink-0 text-ink-3" />
    </span>
  )
}

function Label({ children }: { children: ReactNode }) {
  return <p className="mb-1 text-[11.5px] font-medium text-ink-2">{children}</p>
}

/** Message text with its placeholders picked out, the way the editor hints at them. */
function Template({ text }: { text: string }) {
  const parts = text.split(/(\{[a-z]+\})/g)
  return (
    <span className="block rounded-[var(--radius-control)] border border-line bg-surface px-2.5 py-1.5 text-[12.5px] leading-relaxed text-ink">
      {parts.map((p, i) =>
        /^\{[a-z]+\}$/.test(p) ? (
          <span key={i} className="rounded bg-night-soft px-1 font-mono text-[11.5px] text-night">
            {p}
          </span>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </span>
  )
}

function Step({ n, kind, children }: { n: number; kind: string; children?: ReactNode }) {
  return (
    <li className="rounded-[var(--radius-control)] border border-line-soft bg-paper/70 p-3">
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <Label>Step {n}</Label>
          <Select>{kind}</Select>
        </div>
        <span className="grid size-7 place-items-center text-ink-3">
          <X className="size-3.5" />
        </span>
      </div>
      {children && <div className="mt-2.5 flex flex-col gap-2.5">{children}</div>}
    </li>
  )
}

/** The builder: a trigger, three steps and the sentence it all reads as. */
export function BuilderMock() {
  return (
    <AppFrame path="/app/automations?new=1">
      <Mock className="bg-paper p-3 sm:p-5">
        <div className="rounded-[var(--radius-panel)] border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line-soft px-4 py-3">
            <p className="heading text-[15px] text-ink">New automation</p>
            <X className="size-4 text-ink-3" />
          </div>
          <div className="flex flex-col gap-4 p-4">
            <div>
              <Label>Name</Label>
              <span className="block rounded-[var(--radius-control)] border border-line px-2.5 py-1.5 text-[12.5px] text-ink">Bot failure alerts</span>
            </div>
            <div>
              <p className="heading mb-2 text-[13.5px] text-ink">When</p>
              <MockSegmented items={['At a set time', 'When something happens']} active={1} />
              <div className="mt-2.5">
                <Label>Event</Label>
                <Select>A bot fails</Select>
                <p className="mt-1 text-[11px] text-ink-3">Fires once each time a bot in the bot runner moves to failed.</p>
              </div>
            </div>
            <div>
              <p className="heading mb-2 text-[13.5px] text-ink">Then</p>
              <ol className="flex flex-col gap-2">
                <Step n={1} kind="Post in a channel">
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[120px_minmax(0,1fr)]">
                    <div>
                      <Label>Channel</Label>
                      <Select>#alerts</Select>
                    </div>
                    <div className="min-w-0">
                      <Label>Message</Label>
                      <Template text="{subject} failed at {time}. {people} owns it and has been notified." />
                    </div>
                  </div>
                </Step>
                <Step n={2} kind="Send a notification">
                  <div>
                    <Label>Who gets notified</Label>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-night-soft px-2.5 py-0.5 text-[12px] font-medium text-night">The bot’s owner</span>
                  </div>
                </Step>
                <Step n={3} kind="Restart a bot">
                  <div>
                    <Label>Bot</Label>
                    <Select>The bot that failed</Select>
                  </div>
                </Step>
              </ol>
              <FakeButton variant="ghost" icon={Plus} className="mt-1.5">
                Add a step
              </FakeButton>
            </div>
            <div className="rounded-[var(--radius-control)] bg-night-soft px-3.5 py-2.5">
              <p className="text-[11.5px] font-medium text-night">In plain words</p>
              <p className="mt-0.5 text-[13px] text-ink">When a bot fails, post in #alerts, notify the bot’s owner and restart the bot that failed.</p>
            </div>
          </div>
        </div>
      </Mock>
    </AppFrame>
  )
}
