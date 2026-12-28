import { AlertTriangle, CalendarClock, CircleCheck, Clock } from 'lucide-react'
import { cn, fmtDate, parseDateKey } from '@/lib/utils'
import type { Goal } from '@/store/tracker'
import { countdownText, daysUntil, isGoalDone } from '../lib'

/** Deadline countdown with icon and text; reached and overdue goals say so in words. */
export function GoalStatus({ goal, showDate, className }: { goal: Goal; showDate?: boolean; className?: string }) {
  if (isGoalDone(goal)) {
    return (
      <span className={cn('inline-flex items-center gap-1.5 text-[12.5px] font-medium text-good-text', className)}>
        <CircleCheck className="size-3.5" aria-hidden />
        Goal reached
      </span>
    )
  }
  if (!goal.deadline) {
    return <span className={cn('text-[12.5px] text-ink-3', className)}>No deadline</span>
  }
  const days = daysUntil(goal.deadline)
  const date = showDate ? `, ${fmtDate(parseDateKey(goal.deadline), { month: 'short', day: 'numeric', year: 'numeric' })}` : ''
  if (days < 0) {
    return (
      <span className={cn('inline-flex items-center gap-1.5 text-[12.5px] font-medium text-critical-text', className)}>
        <AlertTriangle className="size-3.5" aria-hidden />
        {countdownText(days)}
        {date}
      </span>
    )
  }
  if (days <= 14) {
    return (
      <span className={cn('inline-flex items-center gap-1.5 text-[12.5px] font-medium text-warn-text', className)}>
        <Clock className="size-3.5" aria-hidden />
        {countdownText(days)}
        {date}
      </span>
    )
  }
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[12.5px] text-ink-3', className)}>
      <CalendarClock className="size-3.5" aria-hidden />
      {countdownText(days)}
      {date}
    </span>
  )
}
