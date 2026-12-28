import { Check, GitBranch, Upload, LayoutTemplate } from 'lucide-react'
import { BOT_TEMPLATES, RUNTIMES, RUNTIME_ORDER } from '../catalog'
import { TemplateGlyph } from '../glyphs'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../../../blocks'
import { FakeButton, Mock, MockSegmented } from '../kit'

const steps = ['Template', 'Name and code', 'Schedule', 'Variables and resources', 'Owner and alerts', 'Review']

function Field({ label, value, mono, className }: { label: string; value: string; mono?: boolean; className?: string }) {
  return (
    <div className={cn('min-w-0', className)}>
      <p className="text-[11.5px] font-medium text-ink-2">{label}</p>
      <p className={cn('mt-1 truncate rounded-[var(--radius-control)] border border-line bg-surface px-2.5 py-1.5 text-[12.5px] text-ink', mono && 'font-mono text-[12px]')}>{value}</p>
    </div>
  )
}

/** Step 2 of the deploy wizard: where the code comes from and what runs it. */
export function DeployMock() {
  return (
    <AppFrame path="/app/bots?new=1">
      <Mock className="bg-paper p-4 sm:p-5">
        <div className="rounded-[var(--radius-panel)] border border-line bg-surface">
          <div className="border-b border-line-soft px-4 py-3">
            <p className="heading text-[15px] text-ink">Deploy a bot</p>
            <p className="text-[12px] text-ink-3">Step 2 of 6: Name and code</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-[150px_minmax(0,1fr)]">
            <ol className="hidden flex-col gap-0.5 border-r border-line-soft p-3 text-[12px] md:flex">
              {steps.map((s, i) => (
                <li key={s} className={cn('flex items-center gap-2 rounded-md px-2 py-1.5', i === 1 ? 'bg-night-soft font-semibold text-night' : i < 1 ? 'text-ink-2' : 'text-ink-3')}>
                  <span className={cn('grid size-4 shrink-0 place-items-center rounded-full text-[10px]', i < 1 ? 'bg-night-fill text-white' : i === 1 ? 'border-2 border-night' : 'border border-line')}>
                    {i < 1 && <Check className="size-2.5" strokeWidth={3} />}
                  </span>
                  <span className="truncate">{s}</span>
                </li>
              ))}
            </ol>
            <div className="flex flex-col gap-3.5 p-4">
              <div className="flex items-center gap-2.5 rounded-[var(--radius-control)] bg-paper px-3 py-2">
                <TemplateGlyph template="slack" size={26} />
                <p className="min-w-0 flex-1 truncate text-[12.5px] text-ink-2">
                  <span className="font-medium text-ink">{BOT_TEMPLATES.slack.label}</span>, from the template you picked
                </p>
                <span className="text-[12px] font-medium text-night">Change</span>
              </div>
              <Field label="Bot name" value="standup-helper" />
              <div>
                <p className="text-[11.5px] font-medium text-ink-2">Where the code comes from</p>
                <MockSegmented
                  className="mt-1"
                  active={0}
                  items={[
                    <><GitBranch className="size-3.5" />Git repository</>,
                    <><Upload className="size-3.5" />Upload a file</>,
                    <><LayoutTemplate className="size-3.5" />Starter template</>,
                  ]}
                />
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_88px] gap-2.5">
                <Field label="Repository URL" value="git.northwind.example/eng/standup-helper" />
                <Field label="Branch" value="main" />
              </div>
              <div>
                <p className="text-[11.5px] font-medium text-ink-2">Runtime</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {RUNTIME_ORDER.map((r) => (
                    <span
                      key={r}
                      className={cn('rounded-[var(--radius-control)] border px-2.5 py-1 text-[12px]', r === 'node22' ? 'border-night bg-night-soft font-medium text-night' : 'border-line text-ink-2')}
                    >
                      {RUNTIMES[r]}
                    </span>
                  ))}
                </div>
              </div>
              <Field label="Start command" value="node src/app.js" mono />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-line-soft px-4 py-3">
            <FakeButton>Back</FakeButton>
            <FakeButton variant="primary">Continue to schedule</FakeButton>
          </div>
        </div>
      </Mock>
    </AppFrame>
  )
}
