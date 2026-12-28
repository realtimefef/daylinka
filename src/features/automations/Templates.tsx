import { CalendarClock, Plus, Zap } from 'lucide-react'
import { Button, Dialog } from '@/components/ui'
import { AUTOMATION_TEMPLATES, type AutomationTemplate } from '@/store/automations'
import { describeAutomation } from './describe'
import { useDescribeContext } from './RunStatus'

/** Ready-made automations, as a list with a sentence each. */
export function TemplateList({ onUse, compact }: { onUse: (t: AutomationTemplate) => void; compact?: boolean }) {
  const ctx = useDescribeContext()
  return (
    <ul className="divide-y divide-line-soft">
      {AUTOMATION_TEMPLATES.map((t) => {
        const Icon = t.trigger.kind === 'schedule' ? CalendarClock : Zap
        return (
          <li key={t.id} className={compact ? 'flex items-start gap-3 px-5 py-3' : 'flex items-start gap-3 py-3 first:pt-0 last:pb-0'}>
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-night-soft text-night">
              <Icon className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium text-ink">{t.name}</p>
              <p className="text-[13px] text-ink-3">{describeAutomation(t, ctx)}</p>
            </div>
            <Button size="sm" variant="secondary" onClick={() => onUse(t)} aria-label={`Use the ${t.name} template`}>
              Use
            </Button>
          </li>
        )
      })}
    </ul>
  )
}

/** First step of "Create automation": start from a template or from scratch. */
export function TemplateChooser({ open, onClose, onUse, onScratch }: { open: boolean; onClose: () => void; onUse: (t: AutomationTemplate) => void; onScratch: () => void }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Create automation"
      description="Start from a template and adjust it, or build one from scratch."
      size="lg"
      footer={
        <Button variant="secondary" icon={<Plus className="size-4" aria-hidden />} onClick={onScratch}>
          Start from scratch
        </Button>
      }
    >
      <TemplateList onUse={onUse} />
    </Dialog>
  )
}
