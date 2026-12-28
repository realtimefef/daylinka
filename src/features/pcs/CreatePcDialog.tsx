import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { MonitorPlay } from 'lucide-react'
import { Button, ButtonLink, Dialog, Field, Input, toast } from '@/components/ui'
import { MemberSelect } from '@/features/bots/people'
import { PC_PLANS, regionsByLatency, useCompute, type PcOs, type PcPlan, type PcPower } from '@/store/compute'
import { useMe, useTeam } from '@/store/team'
import { CostEstimate } from './CostEstimate'
import { OsPicker } from './OsPicker'
import { PlanPicker } from './PlanPicker'
import { PowerEditor, powerError } from './PowerEditor'
import { ProvisioningSteps } from './ProvisioningSteps'
import { RegionPicker } from './RegionPicker'

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="mb-2.5 w-full">
        <span className="heading block text-[14.5px] text-ink">{title}</span>
        {hint && <span className="mt-0.5 block text-[12.5px] text-ink-3">{hint}</span>}
      </legend>
      {children}
    </fieldset>
  )
}

function CreatePcFlow({ onClose }: { onClose: () => void }) {
  const formId = useId()
  const createPc = useCompute((s) => s.createPc)
  const existing = useCompute((s) => s.pcs)
  const [name, setName] = useState('')
  const [os, setOs] = useState<PcOs>('windows11')
  const [planId, setPlanId] = useState<PcPlan['id']>('standard')
  const [region, setRegion] = useState(() => regionsByLatency()[0]?.name ?? 'US East')
  const [power, setPower] = useState<PcPower>({ mode: 'always' })
  const me = useMe()
  const inDirectory = useTeam((s) => s.members.some((m) => m.id === me.id))
  const [ownerId, setOwnerId] = useState<string | undefined>(inDirectory ? me.id : undefined)
  const [nameError, setNameError] = useState<string>()
  const [created, setCreated] = useState<{ id: string; at: number } | null>(null)
  const ready = useCompute((s) => (created ? s.pcs.find((p) => p.id === created.id)?.status === 'running' : false))
  const plan = PC_PLANS.find((p) => p.id === planId)!

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    let error: string | undefined
    if (!trimmed) error = 'Give the PC a name, like “Design laptop”.'
    else if (existing.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) error = 'You already have a PC with this name. Pick another one.'
    setNameError(error)
    if (error || powerError(power)) return
    const id = createPc({ name: trimmed, os, planId, region, power, ownerId })
    setCreated({ id, at: Date.now() })
    toast('Cloud PC created', { tone: 'success', description: `${trimmed} is being set up in ${region}. It takes about ten seconds.` })
  }

  if (created) {
    return (
      <Dialog
        key="provisioning"
        open
        onClose={onClose}
        title={ready ? 'Your cloud PC is ready' : 'Setting up your cloud PC'}
        description={ready ? 'It stays on according to its power settings.' : 'You can close this window. Setup continues in the background.'}
        size="md"
        footer={
          ready ? (
            <>
              <Button variant="secondary" onClick={onClose}>
                Done
              </Button>
              <ButtonLink to={`/desktop/${created.id}`} icon={<MonitorPlay className="size-4" />}>
                Connect
              </ButtonLink>
            </>
          ) : (
            <Button variant="secondary" onClick={onClose}>
              Continue in background
            </Button>
          )
        }
      >
        <ProvisioningSteps pcId={created.id} startedAt={created.at} />
      </Dialog>
    )
  }

  return (
    <Dialog
      key="form"
      open
      onClose={onClose}
      title="Create a cloud PC"
      description="Pick a system, a size and where it runs. You can resize or change power settings later."
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            Create cloud PC
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_250px]">
        <div className="flex min-w-0 flex-col gap-7">
          <Field label="Name" error={nameError} hint="Shown in your machine list and the connection bar.">
            {(id) => (
              <Input
                id={id}
                value={name}
                placeholder="Design laptop"
                onChange={(e) => setName(e.target.value)}
                aria-invalid={!!nameError}
                maxLength={40}
                data-autofocus
              />
            )}
          </Field>
          <Field label="Owner" hint="The owner answers for the machine and its cost. You can share it with others later.">
            {(id) => <MemberSelect id={id} value={ownerId} onChange={setOwnerId} noneLabel="No owner" />}
          </Field>
          <Section title="Operating system">
            <OsPicker value={os} onChange={setOs} />
          </Section>
          <Section title="Size" hint="Prices are for a machine that stays on all month.">
            <PlanPicker name="create-plan" value={planId} onChange={setPlanId} />
          </Section>
          <Section title="Region" hint="Pick the one closest to where you work for the smoothest desktop.">
            <RegionPicker value={region} onChange={setRegion} />
          </Section>
          <Section title="Power" hint="Machines that sleep or keep office hours cost less.">
            <PowerEditor value={power} onChange={setPower} />
          </Section>
        </div>
        <div className="lg:sticky lg:top-0 lg:self-start">
          <CostEstimate price={plan.price} power={power} />
          <p className="mt-3 text-[12.5px] leading-snug text-ink-3">
            {plan.name} with {plan.vcpu} vCPU and {plan.ramGb} GB of memory in {region}.
          </p>
        </div>
      </form>
    </Dialog>
  )
}

/** Mounts the flow only while open, so every open starts from a clean form. */
export function CreatePcDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  return <CreatePcFlow onClose={onClose} />
}
