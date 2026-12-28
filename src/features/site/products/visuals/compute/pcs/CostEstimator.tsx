import { useId, useState } from 'react'
import { Segmented } from '@/components/ui'
import { PC_PLANS, type PcPlan } from '@/store/computeCatalog'
import { fmtNumber } from '@/lib/utils'
import { POWER_MODES, breakdown, planById, planSpec, powerById, usd, type PowerId } from './pricing'

type PlanId = PcPlan['id']

/** Interactive monthly estimate: pick a size and a power mode, see the split. */
export function CostEstimator() {
  const [plan, setPlan] = useState<PlanId>('standard')
  const [power, setPower] = useState<PowerId>('weekdays')
  const headingId = useId()
  const p = planById(plan)
  const c = breakdown(p, power)
  const saving = Math.round((p.price - c.total) * 100) / 100
  return (
    <section aria-labelledby={headingId} className="rounded-[var(--radius-showcase)] border border-line bg-surface p-5 sm:p-7">
      <h3 id={headingId} className="heading text-[20px] text-ink">
        Work out a monthly cost
      </h3>
      <div className="mt-5 flex flex-col gap-5">
        <div>
          <p className="mb-2 text-[13px] font-medium text-ink-2">Size</p>
          <div className="-mx-1 overflow-x-auto px-1 pb-1">
            <Segmented<PlanId> label="Size" value={plan} onChange={setPlan} items={PC_PLANS.map((x) => ({ value: x.id, label: x.name }))} />
          </div>
          <p className="mt-2 text-[13.5px] text-ink-3">{planSpec(p)}</p>
        </div>
        <div>
          <p className="mb-2 text-[13px] font-medium text-ink-2">Power</p>
          <div className="-mx-1 overflow-x-auto px-1 pb-1">
            <Segmented<PowerId> label="Power" value={power} onChange={setPower} items={POWER_MODES.map((m) => ({ value: m.id, label: m.label }))} />
          </div>
          <p className="mt-2 text-[13.5px] text-ink-3">{powerById(power).detail}</p>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-5 border-t border-line pt-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <dl className="grid grid-cols-[auto_auto] justify-start gap-x-8 gap-y-1 text-[14px]">
          <dt className="text-ink-3">On for about</dt>
          <dd className="tnum text-ink">{fmtNumber(c.hours)} hours a month</dd>
          <dt className="text-ink-3">Compute</dt>
          <dd className="tnum text-ink">{usd(c.compute)}</dd>
          <dt className="text-ink-3">Disk, billed all month</dt>
          <dd className="tnum text-ink">{usd(c.storage)}</dd>
        </dl>
        <div aria-live="polite" className="sm:text-right">
          <p className="tnum text-[40px] font-bold leading-none text-ink stretch-cond">
            {usd(c.total)}
            <span className="text-[15px] font-normal text-ink-3 [font-stretch:100%]"> a month</span>
          </p>
          <p className="mt-1.5 text-[13px] text-ink-2">{saving > 0.5 ? `${usd(saving)} less than keeping it on 24×7` : 'The full plan price, for a machine that never sleeps'}</p>
        </div>
      </div>
    </section>
  )
}
