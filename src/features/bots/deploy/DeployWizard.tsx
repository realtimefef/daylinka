import { useState } from 'react'
import { Rocket } from 'lucide-react'
import { Button, Dialog, toast } from '@/components/ui'
import { useCompute, type BotTemplate } from '@/store/compute'
import { useMe, useTeam } from '@/store/team'
import { DeployProgress } from './DeployProgress'
import { STEPS, emptyDraft, hasErrors, toInput, validateStep, withTemplate, type BotDraft, type StepId } from './draft'
import { StepCode } from './StepCode'
import { StepOwnership } from './StepOwnership'
import { StepResources } from './StepResources'
import { StepReview } from './StepReview'
import { StepSchedule } from './StepSchedule'
import { StepTemplate } from './StepTemplate'
import { WizardSteps } from './WizardSteps'

function focusFirstInvalid() {
  requestAnimationFrame(() => document.querySelector<HTMLElement>('[role="dialog"] [aria-invalid="true"]')?.focus())
}

function DeployFlow({ onClose, onOpenBot }: { onClose: () => void; onOpenBot: (id: string) => void }) {
  const me = useMe()
  const inDirectory = useTeam((s) => s.members.some((m) => m.id === me.id))
  const bots = useCompute((s) => s.bots)
  const deployBot = useCompute((s) => s.deployBot)
  const [draft, setDraft] = useState<BotDraft>(() => emptyDraft(inDirectory ? me.id : undefined))
  const [step, setStep] = useState(0)
  const [reached, setReached] = useState(0)
  const [tried, setTried] = useState<Set<StepId>>(() => new Set())
  const [deployedId, setDeployedId] = useState<string | null>(null)

  const current = STEPS[step]!.id
  // Errors show once someone tries to continue, then update as they type
  const errors = tried.has(current) ? validateStep(current, draft, bots) : {}
  const set = (patch: Partial<BotDraft>) => setDraft((d) => ({ ...d, ...patch }))
  const pickTemplate = (t: BotTemplate) => setDraft((d) => withTemplate(d, t))

  const goTo = (i: number) => {
    if (i <= reached) setStep(i)
  }

  const next = () => {
    if (hasErrors(validateStep(current, draft, bots))) {
      setTried((prev) => new Set(prev).add(current))
      focusFirstInvalid()
      return
    }
    const to = Math.min(STEPS.length - 1, step + 1)
    setStep(to)
    setReached((r) => Math.max(r, to))
  }

  const deploy = () => {
    const failing = STEPS.findIndex((s) => hasErrors(validateStep(s.id, draft, bots)))
    if (failing !== -1) {
      setTried((prev) => new Set(prev).add(STEPS[failing]!.id))
      setStep(failing)
      focusFirstInvalid()
      return
    }
    const id = deployBot(toInput(draft))
    setDeployedId(id)
    toast('Bot deployed', { tone: 'success', description: `${draft.name.trim()} is building. It starts in about ten seconds.` })
  }

  if (deployedId) {
    return <DeployProgress botId={deployedId} onClose={onClose} onOpen={() => onOpenBot(deployedId)} />
  }

  const last = step === STEPS.length - 1

  return (
    <Dialog
      open
      onClose={onClose}
      size="xl"
      title="Deploy a bot"
      description={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]!.label}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} className="mr-auto">
            Cancel
          </Button>
          {step > 0 && (
            <Button variant="secondary" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          )}
          {last ? (
            <Button icon={<Rocket className="size-4" />} onClick={deploy}>
              Deploy bot
            </Button>
          ) : (
            <Button onClick={next}>Continue</Button>
          )}
        </>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
        <WizardSteps current={step} reached={reached} onGo={goTo} />
        <div className="min-w-0">
          {current === 'template' && <StepTemplate draft={draft} onPick={pickTemplate} errors={errors} />}
          {current === 'code' && <StepCode draft={draft} set={set} errors={errors} />}
          {current === 'schedule' && <StepSchedule draft={draft} set={set} errors={errors} />}
          {current === 'resources' && <StepResources draft={draft} set={set} errors={errors} />}
          {current === 'ownership' && <StepOwnership draft={draft} set={set} errors={errors} />}
          {current === 'review' && <StepReview draft={draft} meId={me.id} onEdit={(s) => goTo(STEPS.findIndex((x) => x.id === s))} />}
        </div>
      </div>
    </Dialog>
  )
}

/** Mounts the flow only while open, so every open starts from a clean draft. */
export function DeployWizard({ open, onClose, onOpenBot }: { open: boolean; onClose: () => void; onOpenBot: (id: string) => void }) {
  if (!open) return null
  return <DeployFlow onClose={onClose} onOpenBot={onOpenBot} />
}
