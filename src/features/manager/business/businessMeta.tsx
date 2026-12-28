import { AlertTriangle, CheckCircle2, CircleDashed, CircleDot, FilePen, FileText, PauseCircle, Send, Sparkles, type LucideIcon } from 'lucide-react'
import { Avatar, Badge } from '@/components/ui'
import type { ClientStage, InvoiceState, ProjectStatus } from '@/store/manager'

type Tone = 'neutral' | 'night' | 'good' | 'warn' | 'critical'
interface Meta {
  label: string
  tone: Tone
  Icon: LucideIcon
}

export const CLIENT_STAGE: Record<ClientStage, Meta> = {
  lead: { label: 'Lead', tone: 'neutral', Icon: Sparkles },
  proposal: { label: 'Proposal', tone: 'night', Icon: FileText },
  active: { label: 'Active', tone: 'good', Icon: CheckCircle2 },
  paused: { label: 'Paused', tone: 'neutral', Icon: PauseCircle },
}

export const STAGE_ORDER: ClientStage[] = ['lead', 'proposal', 'active', 'paused']

export const PROJECT_STATUS: Record<ProjectStatus, Meta> = {
  planning: { label: 'Planning', tone: 'neutral', Icon: CircleDashed },
  active: { label: 'Active', tone: 'night', Icon: CircleDot },
  'on-hold': { label: 'On hold', tone: 'warn', Icon: PauseCircle },
  done: { label: 'Done', tone: 'good', Icon: CheckCircle2 },
}

export const INVOICE_STATE: Record<InvoiceState, Meta> = {
  draft: { label: 'Draft', tone: 'neutral', Icon: FilePen },
  sent: { label: 'Sent', tone: 'night', Icon: Send },
  overdue: { label: 'Overdue', tone: 'critical', Icon: AlertTriangle },
  paid: { label: 'Paid', tone: 'good', Icon: CheckCircle2 },
}

export function MetaBadge({ meta, label }: { meta: Meta; label?: string }) {
  return (
    <Badge tone={meta.tone}>
      <meta.Icon className="size-3.5" aria-hidden />
      {label ?? meta.label}
    </Badge>
  )
}

/** Overlapping avatars with the full names available to screen readers and on hover. */
export function AvatarStack({ members, max = 3 }: { members: Array<{ id: string; name: string }>; max?: number }) {
  if (members.length === 0) return <span className="text-[12.5px] text-ink-3">No one yet</span>
  const shown = members.slice(0, max)
  const extra = members.length - shown.length
  const names = members.map((m) => m.name).join(', ')
  return (
    <span className="flex items-center" title={names}>
      <span className="sr-only">{names}</span>
      {shown.map((m, i) => (
        <Avatar key={m.id} name={m.name} size={26} className={i > 0 ? '-ml-1.5 ring-2 ring-surface' : 'ring-2 ring-surface'} color={i % 2 ? 'var(--color-chrome)' : 'var(--color-night-fill)'} />
      ))}
      {extra > 0 && (
        <span className="tnum -ml-1.5 inline-grid size-[26px] place-items-center rounded-full bg-line-soft text-[11px] font-semibold text-ink-2 ring-2 ring-surface" aria-hidden>
          +{extra}
        </span>
      )}
    </span>
  )
}
