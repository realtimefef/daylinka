import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, CircleAlert, Cpu, Loader2, Minus, WifiOff, Wrench, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { DayStatus } from './data'

export type LiveState = DayStatus | 'unreachable' | 'checking' | 'builtin'

const MAP: Record<LiveState, { label: string; icon: ReactNode; className: string }> = {
  operational: { label: 'Operational', icon: <CheckCircle2 className="size-3.5" aria-hidden />, className: 'bg-good-soft text-good-text' },
  degraded: { label: 'Degraded performance', icon: <AlertTriangle className="size-3.5" aria-hidden />, className: 'bg-warn-soft text-warn-text' },
  partial: { label: 'Partial outage', icon: <CircleAlert className="size-3.5" aria-hidden />, className: 'bg-critical-soft text-critical-text' },
  major: { label: 'Major outage', icon: <XCircle className="size-3.5" aria-hidden />, className: 'bg-critical-soft text-critical-text' },
  maintenance: { label: 'Maintenance', icon: <Wrench className="size-3.5" aria-hidden />, className: 'bg-night-soft text-night' },
  nodata: { label: 'No data', icon: <Minus className="size-3.5" aria-hidden />, className: 'bg-ink/[0.06] text-ink-2' },
  unreachable: { label: 'Not reachable from this browser', icon: <WifiOff className="size-3.5" aria-hidden />, className: 'bg-ink/[0.06] text-ink-2' },
  checking: { label: 'Checking', icon: <Loader2 className="size-3.5 animate-spin" aria-hidden />, className: 'bg-night-soft text-night' },
  builtin: { label: 'Built-in engine', icon: <Cpu className="size-3.5" aria-hidden />, className: 'bg-ink/[0.06] text-ink-2' },
}

export function stateLabel(state: LiveState) {
  return MAP[state].label
}

/** State label: always an icon and text, never color alone. */
export function StatusBadge({ state, label, className }: { state: LiveState; label?: string; className?: string }) {
  const s = MAP[state]
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[12.5px] font-medium', s.className, className)}>
      {s.icon}
      {label ?? s.label}
    </span>
  )
}

/** Bar fill for the uptime history. Problem days also get a marker under the bar. */
export const BAR_CLASS: Record<DayStatus, string> = {
  operational: 'bg-good',
  degraded: 'bg-warn',
  partial: 'bg-serious',
  major: 'bg-critical',
  maintenance: 'bg-night-fill',
  nodata: 'bg-line',
}
