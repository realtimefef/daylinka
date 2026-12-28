import type { ReactNode } from 'react'
import { Badge, Button } from '@/components/ui'
import { fmtMoney } from '@/lib/utils'
import { RUNTIMES, TEMPLATES, fmtCpu, fmtMemory, monthlyBotCost, scheduleText } from '../botMeta'
import { MemberChip, useMemberMap } from '../people'
import { TemplateIcon } from '../TemplateIcon'
import { draftSchedule, type BotDraft, type StepId } from './draft'

function Row({ label, step, onEdit, children }: { label: string; step: StepId; onEdit: (s: StepId) => void; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[150px_minmax(0,1fr)_auto] sm:items-start sm:gap-4">
      <dt className="text-[13px] text-ink-3">{label}</dt>
      <dd className="min-w-0 text-[13.5px] text-ink">{children}</dd>
      <dd className="sm:text-right">
        <Button variant="ghost" size="sm" onClick={() => onEdit(step)} aria-label={`Edit ${label.toLowerCase()}`}>
          Edit
        </Button>
      </dd>
    </div>
  )
}

export function StepReview({ draft, onEdit, meId }: { draft: BotDraft; onEdit: (s: StepId) => void; meId?: string }) {
  const members = useMemberMap()
  const template = draft.template ?? 'custom'
  const schedule = draftSchedule(draft)
  const secrets = draft.envVars.filter((v) => v.secret).length
  const alerted = draft.alertMemberIds.filter((id) => id !== draft.ownerId).map((id) => members.get(id)?.name).filter(Boolean)

  return (
    <div>
      <p className="mb-2 text-[13.5px] text-ink-3">Check the details, then deploy. Everything here can be changed later from the bot’s settings.</p>
      <dl className="divide-y divide-line-soft">
        <Row label="Template" step="template" onEdit={onEdit}>
          <span className="flex items-center gap-2">
            <TemplateIcon template={template} size={24} />
            {TEMPLATES[template].label}
          </span>
        </Row>
        <Row label="Name and code" step="code" onEdit={onEdit}>
          <p className="font-medium">{draft.name.trim()}</p>
          <p className="break-all text-[12.5px] text-ink-3">
            {draft.sourceKind === 'git'
              ? `${draft.repo.trim()} on ${draft.branch.trim()}`
              : draft.sourceKind === 'upload'
                ? `Uploaded file ${draft.fileName}`
                : `${TEMPLATES[template].label} starter`}
          </p>
          <p className="mt-1 text-[12.5px] text-ink-3">
            {RUNTIMES[draft.runtime]}, starts with <code className="font-mono text-ink-2">{draft.startCommand.trim()}</code>
          </p>
        </Row>
        <Row label="Schedule" step="schedule" onEdit={onEdit}>
          {scheduleText(schedule)}
          <p className="text-[12.5px] text-ink-3">
            {schedule.kind === 'always'
              ? draft.autoRestart
                ? 'Restarts automatically after a crash'
                : 'Stays stopped after a crash'
              : `About ${schedule.durationMins} minutes a run${draft.autoRestart ? ', failed runs retry once' : ''}`}
          </p>
        </Row>
        <Row label="Variables and resources" step="resources" onEdit={onEdit}>
          <p>
            {draft.envVars.length === 0
              ? 'No environment variables'
              : `${draft.envVars.length} ${draft.envVars.length === 1 ? 'variable' : 'variables'}${secrets ? `, ${secrets} secret` : ''}`}
          </p>
          {draft.envVars.length > 0 && (
            <p className="mt-0.5 break-all font-mono text-[12px] text-ink-3">{draft.envVars.map((v) => v.key.trim()).join('  ')}</p>
          )}
          <p className="tnum mt-1 text-[12.5px] text-ink-3">
            {fmtMemory(draft.memoryMb)} memory, {fmtCpu(draft.cpuShare)} in {draft.region}
          </p>
        </Row>
        <Row label="Owner and alerts" step="ownership" onEdit={onEdit}>
          <MemberChip member={draft.ownerId ? members.get(draft.ownerId) : undefined} meId={meId} />
          <p className="mt-1 text-[12.5px] text-ink-3">
            {alerted.length ? `Also alerts ${alerted.join(', ')}` : 'Only the owner is alerted'}
            {draft.alertChannel ? ', and posts failures to #alerts' : ''}
          </p>
          {draft.tags.length > 0 && (
            <p className="mt-1.5 flex flex-wrap gap-1">
              {draft.tags.map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
            </p>
          )}
        </Row>
      </dl>
      <p className="tnum mt-3 border-t border-line-soft pt-3 text-[13.5px] text-ink-2">
        Estimated cost: <span className="font-semibold text-ink">{fmtMoney(monthlyBotCost(draft.memoryMb, draft.cpuShare, schedule))} a month</span>
      </p>
    </div>
  )
}
