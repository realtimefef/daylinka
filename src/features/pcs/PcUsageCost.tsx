import { useMemo } from 'react'
import { BarChart } from '@/components/charts/Charts'
import { planByName, type CloudPc } from '@/store/compute'
import { fmtDate, fmtMoney, fmtNumber, sum } from '@/lib/utils'
import { costBreakdown, describePower, usageThisMonth } from './pcMeta'

const money = (n: number) => fmtMoney(Math.round(n * 100) / 100)

function Line({ label, detail, value, strong }: { label: string; detail?: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <div className="min-w-0">
        <dt className={strong ? 'text-[13.5px] font-medium text-ink' : 'text-[13.5px] text-ink-2'}>{label}</dt>
        {detail && <p className="tnum text-[12.5px] text-ink-3">{detail}</p>}
      </div>
      <dd className={strong ? 'tnum text-[15px] font-semibold text-ink' : 'tnum text-[13.5px] text-ink'}>{value}</dd>
    </div>
  )
}

export function PcUsageCost({ pc }: { pc: CloudPc }) {
  const hourKey = Math.floor(Date.now() / 3600000)
  const usage = useMemo(() => usageThisMonth(pc, new Date()), [pc, hourKey]) // eslint-disable-line react-hooks/exhaustive-deps
  const hours = sum(usage.map((d) => d.hours))
  const plan = planByName(pc.size.plan)
  const c = costBreakdown(plan.price, pc.power)
  const now = new Date()
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const storageSoFar = c.storage * (now.getDate() / daysInMonth)
  const computeSoFar = hours * c.computeRate
  const data = usage.map((d) => ({
    label: String(d.date.getDate()),
    value: d.hours,
    detail: fmtDate(d.date, { weekday: 'short', month: 'short', day: 'numeric' }),
  }))

  return (
    <div className="flex flex-col gap-7">
      <section aria-labelledby="pc-usage">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 id="pc-usage" className="heading text-[14.5px] text-ink">
              Hours on this month
            </h3>
            <p className="text-[12.5px] text-ink-3">{describePower(pc.power)}</p>
          </div>
          <p className="tnum text-[22px] font-semibold leading-none text-ink stretch-wide">
            {fmtNumber(Math.round(hours))}
            <span className="ml-1 text-[13px] font-normal text-ink-3">hours</span>
          </p>
        </div>
        <BarChart
          data={data}
          height={190}
          yMax={24}
          formatValue={(n) => `${fmtNumber(n, 1)} h`}
          ariaLabel={`Hours ${pc.name} was on for each day this month`}
        />
      </section>

      <section aria-labelledby="pc-cost">
        <h3 id="pc-cost" className="heading mb-1 text-[14.5px] text-ink">
          Cost
        </h3>
        <dl className="divide-y divide-line-soft">
          <Line label="Compute so far" detail={`${fmtNumber(hours, 1)} h at ${fmtMoney(Math.round(c.computeRate * 1000) / 1000)} an hour`} value={money(computeSoFar)} />
          <Line label="Disk so far" detail={`${pc.size.storageGb} GB, billed every day of the month`} value={money(storageSoFar)} />
          <Line label="Month to date" value={money(computeSoFar + storageSoFar)} strong />
          <Line
            label="Projected for the month"
            detail={pc.power.mode === 'always' ? 'Full plan price while it stays on 24×7' : `About ${fmtNumber(Math.round(c.hours))} hours on, versus ${fmtMoney(plan.price)} always on`}
            value={money(pc.monthlyCost)}
          />
        </dl>
      </section>
    </div>
  )
}
