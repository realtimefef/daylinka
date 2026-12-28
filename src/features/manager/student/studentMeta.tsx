import { CheckCircle2, CircleDashed, CircleDot, Send, type LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui'
import type { AssignmentStatus, Course } from '@/store/manager'
import { seriesColor } from '../lib'

type Tone = 'neutral' | 'night' | 'good'

export const ASSIGNMENT_STATUS: Record<AssignmentStatus, { label: string; tone: Tone; Icon: LucideIcon }> = {
  'not-started': { label: 'Not started', tone: 'neutral', Icon: CircleDashed },
  'in-progress': { label: 'In progress', tone: 'night', Icon: CircleDot },
  submitted: { label: 'Submitted', tone: 'good', Icon: Send },
  graded: { label: 'Graded', tone: 'good', Icon: CheckCircle2 },
}

export function AssignmentStatusBadge({ status }: { status: AssignmentStatus }) {
  const s = ASSIGNMENT_STATUS[status]
  return (
    <Badge tone={s.tone}>
      <s.Icon className="size-3.5" aria-hidden />
      {s.label}
    </Badge>
  )
}

export function CourseTag({ course, full }: { course?: Course; full?: boolean }) {
  if (!course) return <span className="text-[12.5px] text-ink-3">Course removed</span>
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 text-[13px] text-ink-2">
      <span className="size-2 shrink-0 rounded-full" style={{ background: seriesColor(course.color) }} aria-hidden />
      <span className="truncate">{full ? `${course.code} ${course.name}` : course.code}</span>
    </span>
  )
}
