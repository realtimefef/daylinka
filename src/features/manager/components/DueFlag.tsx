import { AlertTriangle, CalendarClock, CalendarDays, Clock, type LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { DueTone } from '../lib'

const TEXT: Record<DueTone, { cls: string; Icon: LucideIcon }> = {
  overdue: { cls: 'text-critical-text font-medium', Icon: AlertTriangle },
  today: { cls: 'text-warn-text font-medium', Icon: Clock },
  soon: { cls: 'text-ink-2', Icon: CalendarClock },
  later: { cls: 'text-ink-3', Icon: CalendarDays },
}

/** Due countdown, always icon + text. Overdue and due-today stand out; later dates stay quiet. */
export function DueFlag({ tone, text, className, badge }: { tone: DueTone; text: string; className?: string; badge?: boolean }) {
  const { cls, Icon } = TEXT[tone]
  if (badge && (tone === 'overdue' || tone === 'today')) {
    return (
      <Badge tone={tone === 'overdue' ? 'critical' : 'warn'} className={className}>
        <Icon className="size-3.5" aria-hidden />
        {text}
      </Badge>
    )
  }
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[12.5px] tnum', cls, className)}>
      <Icon className="size-3.5 shrink-0" aria-hidden />
      {text}
    </span>
  )
}
