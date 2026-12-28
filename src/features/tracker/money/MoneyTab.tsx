import { useCallback, useMemo, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { BarChart, LineChart, SERIES } from '@/components/charts/Charts'
import { Metric, Panel, PanelHeader } from '@/components/ui'
import { monthKey, useTracker, type Txn } from '@/store/tracker'
import { dateKey, fmtDate, fmtMoney, sum } from '@/lib/utils'
import { daysInMonth, monthLabel, monthStart, orderedCategories, shortCategory, spendingByCategory, totals, txnsInMonth } from '../lib'
import { BudgetDialog } from './BudgetDialog'
import { BudgetList } from './BudgetList'
import { MonthPicker } from './MonthPicker'
import { TxnTable } from './TxnTable'

export function MoneyTab({ onAdd, onEdit }: { onAdd: () => void; onEdit: (t: Txn) => void }) {
  const txns = useTracker((s) => s.txns)
  const budgets = useTracker((s) => s.budgets)
  const currency = useTracker((s) => s.currency)
  const [month, setMonth] = useState(() => monthKey())
  const [budgetsOpen, setBudgetsOpen] = useState(false)
  const closeBudgets = useCallback(() => setBudgetsOpen(false), [])
  const money = (n: number, compact = false) => fmtMoney(n, currency, compact)

  const monthTxns = useMemo(() => txnsInMonth(txns, month), [txns, month])
  const { income, spending, net } = totals(monthTxns)
  const byCategory = useMemo(() => spendingByCategory(monthTxns), [monthTxns])
  const budgetTotal = sum(budgets.map((b) => b.limit))

  const current = month === monthKey()
  const future = month > monthKey()
  const today = new Date()
  const lastDay = current ? today.getDate() : future ? 0 : daysInMonth(month)

  const daily = useMemo(() => {
    const start = monthStart(month)
    const labels: string[] = []
    const values: number[] = []
    for (let d = 1; d <= lastDay; d++) {
      const date = new Date(start.getFullYear(), start.getMonth(), d)
      const key = dateKey(date)
      labels.push(fmtDate(date, { month: 'short', day: 'numeric' }))
      values.push(Math.round(sum(monthTxns.filter((t) => t.kind === 'expense' && t.date === key).map((t) => t.amount)) * 100) / 100)
    }
    return { labels, values }
  }, [month, monthTxns, lastDay])
  const biggestDay = daily.values.reduce((best, v, i) => (v > (daily.values[best] ?? 0) ? i : best), 0)

  const categoryBars = orderedCategories(Object.keys(byCategory))
    .filter((c) => (byCategory[c] ?? 0) > 0)
    .map((c) => ({ label: shortCategory(c), detail: c, value: byCategory[c] ?? 0 }))

  const avgPerDay = lastDay ? spending / lastDay : 0

  return (
    <div className="flex flex-col gap-6">
      <MonthPicker month={month} onChange={setMonth} />

      <Panel className="grid grid-cols-1 divide-y divide-line-soft sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <Metric className="px-5 py-4" label="Income" value={money(income)} sub={`${monthTxns.filter((t) => t.kind === 'income').length} payments in`} />
        <Metric
          className="px-5 py-4"
          label="Spending"
          value={money(spending)}
          sub={budgetTotal > 0 ? `${Math.round((spending / budgetTotal) * 100)}% of the ${money(budgetTotal)} monthly budget` : `${monthTxns.filter((t) => t.kind === 'expense').length} expenses`}
        />
        <Metric
          className="px-5 py-4"
          label="Net"
          value={`${net < 0 ? '−' : net > 0 ? '+' : ''}${money(Math.abs(net))}`}
          sub={
            net < 0 ? (
              <span className="flex items-center gap-1.5 text-warn-text">
                <AlertTriangle className="size-3.5" aria-hidden />
                You spent more than you earned
              </span>
            ) : (
              'Left over after spending'
            )
          }
        />
      </Panel>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <Panel>
          <PanelHeader
            title="Daily spending"
            description={
              lastDay
                ? `${money(avgPerDay)} a day on average${current ? ' so far' : ''}. Biggest day: ${daily.labels[biggestDay]}, ${money(daily.values[biggestDay] ?? 0)}.`
                : `${monthLabel(month)} hasn't started yet`
            }
          />
          <div className="px-5 pb-2 pt-4">
            {lastDay ? (
              <LineChart
                ariaLabel={`Spending per day in ${monthLabel(month)}`}
                labels={daily.labels}
                series={[{ name: 'Spent', values: daily.values, color: SERIES[0] }]}
                area
                height={200}
                formatValue={(n) => money(n, true)}
              />
            ) : (
              <p className="py-10 text-center text-[13.5px] text-ink-3">Daily spending appears here once the month starts.</p>
            )}
          </div>
          <div className="border-t border-line-soft px-5 pb-4 pt-4">
            <h3 className="heading mb-3 text-[14px] text-ink">Spending by category</h3>
            {categoryBars.length ? (
              <BarChart ariaLabel={`Spending by category in ${monthLabel(month)}`} data={categoryBars} height={190} formatValue={(n) => money(n, true)} />
            ) : (
              <p className="py-6 text-center text-[13.5px] text-ink-3">No spending logged for this month yet.</p>
            )}
          </div>
        </Panel>
        <BudgetList spent={byCategory} onEdit={() => setBudgetsOpen(true)} />
      </div>

      <TxnTable month={month} txns={monthTxns} onAdd={onAdd} onEdit={onEdit} />
      <BudgetDialog open={budgetsOpen} onClose={closeBudgets} />
    </div>
  )
}
