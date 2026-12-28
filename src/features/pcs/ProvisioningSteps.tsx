import { useEffect, useState } from 'react'
import { CheckCircle2, Circle, Loader2 } from 'lucide-react'
import { Progress } from '@/components/ui'
import { PC_PROVISION_MS, planByName, useCompute } from '@/store/compute'
import { cn } from '@/lib/utils'
import { OS_INFO } from './pcMeta'

/** Step list that ticks over the provisioning window, then reports ready. */
export function ProvisioningSteps({ pcId, startedAt }: { pcId: string; startedAt: number }) {
  const pc = useCompute((s) => s.pcs.find((p) => p.id === pcId))
  const [elapsed, setElapsed] = useState(() => Date.now() - startedAt)

  useEffect(() => {
    const id = setInterval(() => setElapsed(Date.now() - startedAt), 200)
    return () => clearInterval(id)
  }, [startedAt])

  if (!pc) return <p className="text-sm text-ink-3">This PC was deleted before it finished setting up.</p>

  const plan = planByName(pc.size.plan)
  const steps = [
    `Reserving ${plan.vcpu} vCPU and ${plan.ramGb} GB of memory in ${pc.region}`,
    `Writing ${OS_INFO[pc.os].label} to a ${plan.storageGb} GB disk`,
    ...(plan.gpu ? [`Attaching the ${plan.gpu}`] : []),
    'Configuring network and firewall',
    'Booting and signing in',
  ]
  const ready = pc.status === 'running'
  const fraction = ready ? 1 : Math.min(0.97, elapsed / PC_PROVISION_MS)
  const active = ready ? steps.length : Math.min(steps.length - 1, Math.floor(fraction * steps.length))

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <p className="text-sm font-medium text-ink">{ready ? `${pc.name} is ready` : `Setting up ${pc.name}`}</p>
        <p className="tnum text-[13px] text-ink-3">{Math.round(fraction * 100)}%</p>
      </div>
      <Progress value={fraction * 100} tone={ready ? 'good' : 'night'} label="Provisioning progress" />
      <ol className="mt-5 flex flex-col gap-3" aria-live="polite">
        {steps.map((step, i) => {
          const done = i < active
          const current = i === active && !ready
          return (
            <li key={step} className={cn('flex items-start gap-3 text-sm', done ? 'text-ink' : current ? 'font-medium text-ink' : 'text-ink-3')}>
              {done ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-good-text" aria-label="Done" />
              ) : current ? (
                <Loader2 className="mt-0.5 size-4 shrink-0 animate-spin text-night" aria-label="In progress" />
              ) : (
                <Circle className="mt-0.5 size-4 shrink-0 text-line" aria-label="Waiting" />
              )}
              {step}
            </li>
          )
        })}
      </ol>
      {ready && (
        <p className="mt-5 rounded-[var(--radius-control)] bg-good-soft px-3 py-2.5 text-[13.5px] text-good-text">
          Running at {pc.ip}. Connect to open its desktop in this browser.
        </p>
      )}
    </div>
  )
}
