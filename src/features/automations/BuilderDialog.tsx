import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button, Dialog, Field, Input, Select, toast } from '@/components/ui'
import { useAutomations, type AutomationAction, type AutomationDraft, type AutomationTrigger } from '@/store/automations'
import { ActionEditor, defaultAction } from './ActionEditor'
import { describeAutomation } from './describe'
import { useDescribeContext } from './RunStatus'
import { TriggerEditor } from './TriggerEditor'
import { hasErrors, validateDraft, type DraftErrors } from './validate'

export interface BuilderInit {
  /** Set when editing an existing automation */
  id?: string
  draft: AutomationDraft
  ownerId: string
  enabled: boolean
}

const MAX_ACTIONS = 5

/** Create or edit an automation: name, trigger, steps and a live preview sentence. */
export function BuilderDialog({ init, onClose }: { init: BuilderInit; onClose: () => void }) {
  const ctx = useDescribeContext()
  const create = useAutomations((s) => s.create)
  const update = useAutomations((s) => s.update)
  const [name, setName] = useState(init.draft.name)
  const [description, setDescription] = useState(init.draft.description ?? '')
  const [ownerId, setOwnerId] = useState(init.ownerId)
  const [botId, setBotId] = useState(init.draft.botId ?? '')
  const [trigger, setTrigger] = useState<AutomationTrigger>(init.draft.trigger)
  const [actions, setActions] = useState<AutomationAction[]>(init.draft.actions.length ? init.draft.actions : [defaultAction('notify', ctx)])
  const [errors, setErrors] = useState<DraftErrors | null>(null)

  const draft: AutomationDraft = { name: name.trim(), description: description.trim() || undefined, trigger, actions, botId: botId || undefined }
  const preview = describeAutomation(draft, ctx)

  const save = () => {
    const e = validateDraft(draft, ctx.channels, ctx.bots)
    setErrors(e)
    if (hasErrors(e)) return
    if (init.id) {
      update(init.id, { ...draft, ownerId })
      toast('Automation saved', { tone: 'success', description: preview })
    } else {
      create({ ...draft, ownerId, enabled: init.enabled })
      toast('Automation created', { tone: 'success', description: preview })
    }
    onClose()
  }

  const setAction = (i: number, a: AutomationAction) => setActions((list) => list.map((x, j) => (j === i ? a : x)))

  return (
    <Dialog
      open
      onClose={onClose}
      title={init.id ? `Edit ${init.draft.name}` : 'Create automation'}
      description="Pick when it runs and what it does. It runs while Daylinka is open in a browser."
      size="lg"
      footer={
        <>
          {errors && hasErrors(errors) && <p className="mr-auto text-[13px] text-critical-text">Fix the highlighted fields to save.</p>}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>{init.id ? 'Save changes' : 'Create automation'}</Button>
        </>
      }
    >
      <div className="flex flex-col gap-7">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name" error={errors?.name} className="sm:col-span-2">
            {(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors?.name} placeholder="Daily report reminder" />}
          </Field>
          <Field label="Description" optional className="sm:col-span-2">
            {(id) => <Input id={id} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What it's for, in a sentence" />}
          </Field>
          <Field label="Owner" hint="Gets asked when something about it needs a decision.">
            {(id) => (
              <Select id={id} value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
                {ctx.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Runs on" optional hint="A bot from the bot runner, shown for context.">
            {(id) => (
              <Select id={id} value={botId} onChange={(e) => setBotId(e.target.value)}>
                <option value="">Daylinka (no bot)</option>
                {ctx.bots.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>

        <TriggerEditor trigger={trigger} onChange={setTrigger} error={errors?.trigger} />

        <fieldset className="flex flex-col gap-3">
          <legend className="heading mb-3 text-[15px] text-ink">Then</legend>
          <ol className="flex flex-col gap-3">
            {actions.map((a, i) => (
              <ActionEditor
                key={i}
                action={a}
                index={i}
                trigger={trigger}
                ctx={ctx}
                error={errors?.actions[i]}
                onChange={(next) => setAction(i, next)}
                onRemove={actions.length > 1 ? () => setActions((list) => list.filter((_, j) => j !== i)) : undefined}
              />
            ))}
          </ol>
          {actions.length < MAX_ACTIONS && (
            <Button variant="ghost" size="sm" className="self-start" icon={<Plus className="size-4" aria-hidden />} onClick={() => setActions((list) => [...list, defaultAction('message', ctx)])}>
              Add a step
            </Button>
          )}
        </fieldset>

        <div className="rounded-[var(--radius-control)] bg-night-soft px-4 py-3" aria-live="polite">
          <p className="text-[12.5px] font-medium text-night">In plain words</p>
          <p className="mt-0.5 text-[14px] text-ink">{preview}</p>
        </div>
      </div>
    </Dialog>
  )
}
