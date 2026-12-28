import { useMemo } from 'react'
import { CheckCircle2, CircleDashed, MinusCircle, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCompute } from '@/store/compute'
import { useMessages } from '@/store/messages'
import { useTeam } from '@/store/team'
import type { AutomationRun } from '@/store/automations'
import type { DescribeContext } from './describe'

const STATUS = {
  success: { icon: CheckCircle2, label: 'Succeeded', className: 'text-good-text' },
  failed: { icon: XCircle, label: 'Failed', className: 'text-critical-text' },
  skipped: { icon: MinusCircle, label: 'Skipped', className: 'text-ink-3' },
} as const

/** Run state as icon plus label, never color alone. */
export function RunStatus({ status, className }: { status: AutomationRun['status'] | 'never'; className?: string }) {
  if (status === 'never')
    return (
      <span className={cn('inline-flex items-center gap-1.5 text-[13px] text-ink-3', className)}>
        <CircleDashed className="size-4" aria-hidden />
        Never run
      </span>
    )
  const s = STATUS[status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[13px] font-medium', s.className, className)}>
      <s.icon className="size-4" aria-hidden />
      {s.label}
    </span>
  )
}

/** Members, channels and bots for describing automations in words. */
export function useDescribeContext(): DescribeContext {
  const members = useTeam((s) => s.members)
  const channels = useMessages((s) => s.channels)
  const bots = useCompute((s) => s.bots)
  return useMemo(() => ({ members, channels, bots }), [members, channels, bots])
}
