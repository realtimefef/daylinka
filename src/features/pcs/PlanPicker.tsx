import { Badge } from '@/components/ui'
import { PC_PLANS, type PcPlan } from '@/store/compute'
import { cn, fmtMoney } from '@/lib/utils'

export function planSpecs(plan: PcPlan) {
  return `${plan.vcpu} vCPU, ${plan.ramGb} GB RAM, ${plan.storageGb} GB disk${plan.gpu ? `, ${plan.gpu}` : ''}`
}

/** Plans as a radio list with dividers; price on the right. */
export function PlanPicker({
  name,
  value,
  onChange,
  currentId,
}: {
  name: string
  value: PcPlan['id']
  onChange: (id: PcPlan['id']) => void
  currentId?: PcPlan['id']
}) {
  return (
    <div className="divide-y divide-line-soft overflow-hidden rounded-[var(--radius-control)] border border-line">
      {PC_PLANS.map((plan) => {
        const selected = plan.id === value
        return (
          <label
            key={plan.id}
            className={cn(
              'flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors',
              selected ? 'bg-night-soft/60' : 'hover:bg-paper',
            )}
          >
            <input
              type="radio"
              name={name}
              value={plan.id}
              checked={selected}
              onChange={() => onChange(plan.id)}
              className="size-4 shrink-0 accent-[var(--color-night)]"
            />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-ink">
                {plan.name}
                {plan.id === currentId && <Badge>Current</Badge>}
              </span>
              <span className="tnum block text-[12.5px] text-ink-3">{planSpecs(plan)}</span>
            </span>
            <span className="tnum shrink-0 text-sm font-semibold text-ink">
              {fmtMoney(plan.price)}
              <span className="font-normal text-ink-3">/mo</span>
            </span>
          </label>
        )
      })}
    </div>
  )
}
