import { AlertTriangle, Plus } from 'lucide-react'
import { Button, Panel, PanelHeader, Progress } from '@/components/ui'
import { monthKey, useTracker } from '@/store/tracker'
import { fmtMoney, sum } from '@/lib/utils'
import { daysInMonth, monthLabel, spendingByCategory, totals, txnsInMonth } from '../lib'

/** This month's spending against the total budget, with the categories closest to their limits. */
export function MonthSpending({ onOpen, onLogTxn }: { onOpen: () => void; onLogTxn: () => void }) {
  const txns = useTracker((s) => s.txns)
  const budgets = useTracker((s) => s.budgets)
  const currency = useTracker((s) => s.currency)
  const money = (n: number) => fmtMoney(n, currency)
  const month = monthKey()
  const monthTxns = txnsInMonth(txns, month)
  const { spending } = totals(monthTxns)
  const byCategory = spendingByCategory(monthTxns)
  const limit = sum(budgets.map((b) => b.limit))
  const day = new Date().getDate()
  const length = daysInMonth(month)
  const usedPct = limit > 0 ? (spending / limit) * 100 : 0
  const timePct = (day / length) * 100

  const watch = budgets
    .map((b) => ({ ...b, spent: byCategory[b.category] ?? 0, pct: b.limit > 0 ? ((byCategory[b.category] ?? 0) / b.limit) * 100 : 0 }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3)

  return (
    <Panel>
      <PanelHeader
        title={`Spending in ${monthLabel(month)}`}
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={onOpen}>
              See money
            </Button>
            <Button variant="secondary" size="sm" icon={<Plus className="size-4" />} onClick={onLogTxn}>
              Log expense
            </Button>
          </>
        }
      />
      <div className="px-5 py-4">
        <p className="tnum text-[28px] font-semibold leading-none text-ink stretch-wide">
          {money(spending)}
          {limit > 0 && <span className="ml-2 text-[14px] font-medium text-ink-3">of {money(limit)}</span>}
        </p>
        {limit > 0 ? (
          <>
            <Progress className="mt-3" value={usedPct} tone={spending > limit ? 'critical' : 'night'} label="Spending against the monthly budget" />
            <p className="tnum mt-2 text-[12.5px] text-ink-3">
              Day {day} of {length}. {Math.round(usedPct)}% of the budget used with {Math.round(100 - timePct)}% of the month left.
            </p>
          </>
        ) : (
          <p className="mt-2 text-[12.5px] text-ink-3">Set budgets on the Money tab to see how the month is tracking.</p>
        )}
      </div>
      {watch.length > 0 && (
        <ul className="divide-y divide-line-soft border-t border-line-soft">
          {watch.map((b) => {
            const over = b.spent > b.limit
            return (
              <li key={b.category} className="flex items-center justify-between gap-3 px-5 py-2.5 text-[13.5px]">
                <span className="text-ink">{b.category}</span>
                <span className={over ? 'flex items-center gap-1.5 font-medium text-critical-text' : 'tnum text-ink-2'}>
                  {over && <AlertTriangle className="size-3.5" aria-hidden />}
                  <span className="tnum">
                    {over ? `Over by ${money(b.spent - b.limit)}` : `${money(b.spent)} of ${money(b.limit)}`}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </Panel>
  )
}
