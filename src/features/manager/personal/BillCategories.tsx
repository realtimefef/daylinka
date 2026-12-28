import { useMemo } from 'react'
import { Panel, PanelHeader } from '@/components/ui'
import { BarChart } from '@/components/charts/Charts'
import type { Bill } from '@/store/manager'
import { fmtMoney, sum } from '@/lib/utils'
import { plural } from '../lib'
import { fmtAmount, monthlyCost } from './personalMeta'

/** Average monthly cost per category for recurring bills, as a bar chart with the numbers beside it. */
export function BillCategories({ bills }: { bills: Bill[] }) {
  const rows = useMemo(() => {
    const byCategory = new Map<string, { value: number; count: number }>()
    for (const bill of bills) {
      const cost = monthlyCost(bill)
      if (!cost) continue
      const entry = byCategory.get(bill.category) ?? { value: 0, count: 0 }
      byCategory.set(bill.category, { value: entry.value + cost, count: entry.count + 1 })
    }
    return [...byCategory.entries()].map(([category, v]) => ({ category, ...v })).sort((a, b) => b.value - a.value)
  }, [bills])

  const total = sum(rows.map((r) => r.value))

  return (
    <Panel>
      <PanelHeader
        title="Monthly cost by category"
        description={rows.length ? `${fmtAmount(total)} a month on average. Yearly bills are spread over 12 months.` : undefined}
      />
      {rows.length === 0 ? (
        <p className="px-5 py-4 text-[13.5px] text-ink-3">Add a monthly or yearly bill to see where your money goes each month.</p>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-2 p-5 md:grid-cols-[minmax(0,1fr)_280px]">
          <BarChart
            data={rows.map((r) => ({ label: r.category, value: r.value, detail: `${r.category}, ${plural(r.count, 'bill')}` }))}
            ariaLabel="Average monthly cost per bill category"
            formatValue={(n) => fmtMoney(n, 'USD', true)}
            height={220}
          />
          <table className="w-full self-start text-sm">
            <caption className="sr-only">Average monthly cost per category</caption>
            <thead>
              <tr className="text-left text-[12.5px] text-ink-3">
                <th scope="col" className="pb-2 font-medium">
                  Category
                </th>
                <th scope="col" className="pb-2 text-right font-medium">
                  Per month
                </th>
                <th scope="col" className="pb-2 text-right font-medium">
                  Share
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.category} className="border-t border-line-soft">
                  <th scope="row" className="py-2 pr-2 text-left font-normal text-ink">
                    {r.category}
                  </th>
                  <td className="tnum py-2 text-right text-ink">{fmtAmount(r.value)}</td>
                  <td className="tnum w-14 py-2 text-right text-ink-3">{Math.round((r.value / total) * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  )
}
