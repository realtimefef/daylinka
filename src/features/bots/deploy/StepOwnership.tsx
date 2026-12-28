import { useMemo } from 'react'
import { Field, Switch } from '@/components/ui'
import { useCompute } from '@/store/compute'
import { MemberChecklist, MemberSelect } from '../people'
import { TagInput } from '../TagInput'
import type { BotDraft, Errors } from './draft'

export function StepOwnership({ draft, set, errors }: { draft: BotDraft; set: (patch: Partial<BotDraft>) => void; errors: Errors }) {
  const bots = useCompute((s) => s.bots)
  const suggestions = useMemo(() => [...new Set(bots.flatMap((b) => b.tags))].sort(), [bots])
  const owner = draft.ownerId

  return (
    <div className="flex flex-col gap-6">
      <Field label="Owner" error={errors.owner} hint="The person who answers for this bot. They always get its alerts.">
        {(id) => (
          <MemberSelect
            id={id}
            value={owner}
            ariaInvalid={!!errors.owner}
            onChange={(ownerId) => set({ ownerId, alertMemberIds: draft.alertMemberIds.filter((m) => m !== ownerId) })}
          />
        )}
      </Field>

      <div className="flex flex-col gap-2">
        <div>
          <p className="text-[13px] font-medium text-ink-2">Who else gets alerted</p>
          <p className="text-[12.5px] text-ink-3">They get a notification when the bot crashes or a run fails.</p>
        </div>
        <MemberChecklist label="Who gets alerted" value={draft.alertMemberIds} onChange={(alertMemberIds) => set({ alertMemberIds })} locked={owner ? [owner] : []} />
      </div>

      <Switch
        checked={draft.alertChannel}
        onChange={(alertChannel) => set({ alertChannel })}
        label="Post failures to #alerts"
        description="Everyone in the channel sees crashes and restarts, with the owner named."
      />

      <TagInput value={draft.tags} onChange={(tags) => set({ tags })} suggestions={suggestions} />
    </div>
  )
}
