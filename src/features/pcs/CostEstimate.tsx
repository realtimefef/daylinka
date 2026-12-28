import type { PcPower } from '@/store/compute'
import { cn, fmtMoney, fmtNumber } from '@/lib/utils'
import { costBreakdown } from './pcMeta'

/** Live monthly estimate for a plan price and power mode. */
export function CostEstimate({ price, power, className }: { price: number; power: PcPower; className?: string }) {
  const c = costBreakdown(price, power)
  const saving = c.alwaysOn - c.total
  return (
    <div className={cn('rounded-[var(--radius-panel)] border border-line bg-paper/60 p-4', className)} aria-live="polite">
      <p className="text-[13px] text-ink-3">Estimated cost</p>
      <p className="tnum mt-1 text-[28px] font-semibold leading-none text-ink stretch-wide">
        {fmtMoney(c.total)}
        <span className="ml-1 text-[14px] font-normal text-ink-3 stretch-wide">/mo</span>
      </p>
      <dl className="mt-4 divide-y divide-line-soft text-[13px]">
        <div className="flex justify-between gap-3 py-2">
          <dt className="text-ink-3">On for about</dt>
          <dd className="tnum font-medium text-ink">{fmtNumber(Math.round(c.hours))} h a month</dd>
        </div>
        <div className="flex justify-between gap-3 py-2">
          <dt className="text-ink-3">Compute</dt>
          <dd className="tnum font-medium text-ink">{fmtMoney(Math.round(c.compute * 100) / 100)}</dd>
        </div>
        <div className="flex justify-between gap-3 py-2">
          <dt className="text-ink-3">Disk, billed all month</dt>
          <dd className="tnum font-medium text-ink">{fmtMoney(Math.round(c.storage * 100) / 100)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-[12.5px] leading-snug text-ink-3">
        {saving > 0.5
          ? `Saves ${fmtMoney(Math.round(saving * 100) / 100)} a month compared with keeping it on 24×7.`
          : 'Always on costs the full plan price. Scheduled hours or auto-sleep cost less.'}
      </p>
    </div>
  )
}
