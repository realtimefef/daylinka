import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, CircleDashed, Loader2, PauseCircle, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

type Tone = 'neutral' | 'night' | 'dawn' | 'good' | 'warn' | 'critical'

const tones: Record<Tone, string> = {
  neutral: 'bg-ink/[0.06] text-ink-2',
  night: 'bg-night-soft text-night',
  dawn: 'bg-dawn-soft text-dawn-text',
  good: 'bg-good-soft text-good-text',
  warn: 'bg-warn-soft text-warn-text',
  critical: 'bg-critical-soft text-critical-text',
}

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[12px] font-medium', tones[tone], className)}>
      {children}
    </span>
  )
}

export type Status = 'running' | 'healthy' | 'starting' | 'stopped' | 'paused' | 'warning' | 'failed' | 'idle'

const statusMap: Record<Status, { tone: Tone; label: string; icon: ReactNode }> = {
  running: { tone: 'good', label: 'Running', icon: <CheckCircle2 className="size-3.5" aria-hidden /> },
  healthy: { tone: 'good', label: 'Healthy', icon: <CheckCircle2 className="size-3.5" aria-hidden /> },
  starting: { tone: 'night', label: 'Starting', icon: <Loader2 className="size-3.5 animate-spin" aria-hidden /> },
  stopped: { tone: 'neutral', label: 'Stopped', icon: <CircleDashed className="size-3.5" aria-hidden /> },
  idle: { tone: 'neutral', label: 'Idle', icon: <CircleDashed className="size-3.5" aria-hidden /> },
  paused: { tone: 'neutral', label: 'Paused', icon: <PauseCircle className="size-3.5" aria-hidden /> },
  warning: { tone: 'warn', label: 'Needs attention', icon: <AlertTriangle className="size-3.5" aria-hidden /> },
  failed: { tone: 'critical', label: 'Failed', icon: <XCircle className="size-3.5" aria-hidden /> },
}

/** State indicator: always icon + label, never color alone. */
export function StatusPill({ status, label, className }: { status: Status; label?: string; className?: string }) {
  const s = statusMap[status]
  return (
    <Badge tone={s.tone} className={className}>
      {s.icon}
      {label ?? s.label}
    </Badge>
  )
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-line bg-surface px-1 font-sans text-[11px] font-medium text-ink-3">
      {children}
    </kbd>
  )
}
