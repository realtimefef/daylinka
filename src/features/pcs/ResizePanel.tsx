import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button, Dialog, toast } from '@/components/ui'
import { PC_PLANS, estimateMonthlyCost, planByName, useCompute, type CloudPc, type PcPlan } from '@/store/compute'
import { fmtMoney } from '@/lib/utils'
import { PlanPicker } from './PlanPicker'

/** Plan picker with the consequences spelled out and a "Resize to …" button. */
export function ResizePanel({ pc, onDone }: { pc: CloudPc; onDone?: () => void }) {
  const resizePc = useCompute((s) => s.resizePc)
  const current = planByName(pc.size.plan)
  const [planId, setPlanId] = useState<PcPlan['id']>(current.id)
  const target = PC_PLANS.find((p) => p.id === planId) ?? current
  const same = target.id === current.id
  const busy = pc.status === 'starting' || pc.status === 'stopping'
  const nextCost = estimateMonthlyCost(target.price, pc.power)
  const shrinks = target.storageGb < pc.size.storageGb

  const apply = () => {
    resizePc(pc.id, target.id)
    toast(`Resized to ${target.name}`, {
      tone: 'success',
      description: pc.status === 'running' ? `${pc.name} is restarting with the new size.` : `${pc.name} uses the new size the next time it starts.`,
    })
    onDone?.()
  }

  return (
    <div className="flex flex-col gap-3">
      <PlanPicker name={`resize-${pc.id}`} value={planId} onChange={setPlanId} currentId={current.id} />
      {!same && (
        <div className="flex flex-col gap-2 text-[13px]">
          <p className="tnum text-ink-2">
            New estimate {fmtMoney(nextCost)} a month, {nextCost >= pc.monthlyCost ? 'up' : 'down'} from {fmtMoney(pc.monthlyCost)}.
          </p>
          {pc.status === 'running' && (
            <p className="text-ink-2">{pc.name} restarts to apply the new size. Save open work first.</p>
          )}
          {shrinks && (
            <p className="flex items-start gap-2 rounded-[var(--radius-control)] bg-warn-soft px-3 py-2 text-warn-text">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                The disk shrinks from {pc.size.storageGb} GB to {target.storageGb} GB. Take a snapshot and make sure you use less than {target.storageGb} GB first.
              </span>
            </p>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2">
        {busy && <p className="mr-auto text-[12.5px] text-ink-3">Wait until it finishes {pc.status === 'starting' ? 'starting' : 'stopping'}.</p>}
        <Button disabled={same || busy} onClick={apply}>
          {same ? 'Pick a different size' : `Resize to ${target.name}`}
        </Button>
      </div>
    </div>
  )
}

export function ResizeDialog({ pc, onClose }: { pc: CloudPc | null; onClose: () => void }) {
  if (!pc) return null
  return (
    <Dialog open onClose={onClose} title={`Resize ${pc.name}`} description={`Currently ${pc.size.plan}. Your files and apps stay as they are.`} size="md">
      <ResizePanel pc={pc} onDone={onClose} />
    </Dialog>
  )
}
