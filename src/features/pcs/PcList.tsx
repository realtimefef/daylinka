import { useMemo } from 'react'
import { Monitor, Plus } from 'lucide-react'
import { Button, EmptyState, Panel } from '@/components/ui'
import type { CloudPc } from '@/store/compute'
import { useNow } from '@/lib/hooks'
import { cn, fmtMoney, fmtNumber, sum } from '@/lib/utils'
import { usageThisMonth } from './pcMeta'
import { PcRow, ROW_GRID, type RowHandlers } from './PcRow'

function Summary({ pcs, now }: { pcs: CloudPc[]; now: Date }) {
  const minute = Math.floor(now.getTime() / 60000)
  const hours = useMemo(
    () => sum(pcs.map((pc) => sum(usageThisMonth(pc, new Date(minute * 60000)).map((d) => d.hours)))),
    [pcs, minute],
  )
  const running = pcs.filter((p) => p.status === 'running').length
  const items = [
    { label: 'Running now', value: `${running} of ${pcs.length}` },
    { label: 'Hours on this month', value: fmtNumber(Math.round(hours)) },
    { label: 'Estimated this month', value: fmtMoney(Math.round(sum(pcs.map((p) => p.monthlyCost)) * 100) / 100) },
  ]
  return (
    <dl className="flex flex-wrap gap-y-2 divide-x divide-line-soft">
      {items.map((i) => (
        <div key={i.label} className="px-4 first:pl-0 last:pr-0">
          <dt className="text-[12px] text-ink-3">{i.label}</dt>
          <dd className="tnum text-[17px] font-semibold leading-tight text-ink stretch-wide">{i.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function PcList({ pcs, handlers, onCreate }: { pcs: CloudPc[]; handlers: RowHandlers; onCreate: () => void }) {
  const now = useNow(1000)

  if (!pcs.length) {
    return (
      <Panel>
        <EmptyState
          icon={<Monitor className="size-5" />}
          title="You don’t have any cloud PCs yet"
          description="Create one to get a Windows or Linux computer that stays on and opens in any browser."
          action={
            <Button icon={<Plus className="size-4" />} onClick={onCreate}>
              Create cloud PC
            </Button>
          }
        />
      </Panel>
    )
  }

  return (
    <Panel>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line-soft px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <h2 className="heading text-[15px] text-ink">Your machines</h2>
          <p className="mt-0.5 text-[13px] text-ink-3">Connect to a running machine to open its desktop here in the browser.</p>
        </div>
        <Summary pcs={pcs} now={now} />
      </div>
      <div className={cn('hidden border-b border-line-soft px-5 py-2 text-[12px] text-ink-3', ROW_GRID)} aria-hidden>
        <span>Machine and owner</span>
        <span>Size and region</span>
        <span>Status</span>
        <span>Power and cost</span>
        <span>Load</span>
        <span />
      </div>
      <ul className="divide-y divide-line-soft">
        {pcs.map((pc) => (
          <PcRow key={pc.id} pc={pc} now={now} handlers={handlers} />
        ))}
      </ul>
    </Panel>
  )
}
