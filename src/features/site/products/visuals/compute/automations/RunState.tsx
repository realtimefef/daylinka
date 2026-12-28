import { CheckCircle2, MinusCircle, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export type RunState = 'success' | 'failed' | 'skipped'

const STATE = {
  success: { icon: CheckCircle2, label: 'Succeeded', className: 'text-good-text' },
  failed: { icon: XCircle, label: 'Failed', className: 'text-critical-text' },
  skipped: { icon: MinusCircle, label: 'Skipped', className: 'text-ink-3' },
}

/** A run's result as icon and label, as the run log shows it. */
export function RunState({ state, className }: { state: RunState; className?: string }) {
  const s = STATE[state]
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[12px] font-medium', s.className, className)}>
      <s.icon className="size-3.5" />
      {s.label}
    </span>
  )
}
