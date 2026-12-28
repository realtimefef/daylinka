import { AlertTriangle, CircleCheck, Gauge, Wallet } from 'lucide-react'
import { Button, EmptyState, Panel, PanelHeader, Progress } from '@/components/ui'
import { useTracker } from '@/store/tracker'
import { fmtMoney } from '@/lib/utils'
import { orderedCategories } from '../lib'

/** Spending against each category's monthly limit. Over-budget rows say so in text, not only color. */
export function BudgetList({ spent, onEdit }: { spent: Record<string, number>; onEdit: () => void }) {
  const budgets = useTracker((s) => s.budgets)
  const currency = useTracker((s) => s.currency)
  const money = (n: number) => fmtMoney(n, currency)
  const order = orderedCategories(budgets.map((b) => b.category))
  const rows = [...budgets].sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category))
  const unbudgeted = orderedCategories(Object.keys(spent)).filter((c) => (spent[c] ?? 0) > 0 && !budgets.some((b) => b.category === c))
  const over = rows.filter((b) => (spent[b.category] ?? 0) > b.limit).length

  return (
    <Panel className="flex flex-col">
      <PanelHeader
        title="Budgets"
        description={rows.length ? (over ? `${over} ${over === 1 ? 'category is' : 'categories are'} over budget` : 'Every category is within its limit') : undefined}
        actions={
          <Button variant="secondary" size="sm" onClick={onEdit}>
            Set budgets
          </Button>
        }
      />
      {rows.length === 0 ? (
        <EmptyState
          icon={<Wallet className="size-5" />}
          title="No budgets yet"
          description="Set a monthly limit for the categories you want to keep an eye on."
          action={
            <Button size="sm" onClick={onEdit}>
              Set budgets
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-line-soft">
          {rows.map((b) => {
            const used = spent[b.category] ?? 0
            const pct = b.limit > 0 ? (used / b.limit) * 100 : 0
            const isOver = used > b.limit
            const close = !isOver && pct >= 85
            return (
              <li key={b.category} className="px-5 py-3">
                <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13.5px]">
                  <span className="font-medium text-ink">{b.category}</span>
                  <span className="tnum text-ink-2">
                    {money(used)} <span className="text-ink-3">of {money(b.limit)}</span>
                  </span>
                </div>
                <Progress value={pct} tone={isOver ? 'critical' : 'night'} label={`${b.category}: ${Math.round(pct)}% of budget used`} />
                <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px]">
                  {isOver ? (
                    <span className="flex items-center gap-1.5 font-medium text-critical-text">
                      <AlertTriangle className="size-3.5" aria-hidden />
                      Over budget by {money(used - b.limit)}
                    </span>
                  ) : close ? (
                    <span className="flex items-center gap-1.5 text-warn-text">
                      <Gauge className="size-3.5" aria-hidden />
                      Close to the limit, {money(b.limit - used)} left
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-ink-3">
                      <CircleCheck className="size-3.5" aria-hidden />
                      {money(b.limit - used)} left
                    </span>
                  )}
                </p>
              </li>
            )
          })}
        </ul>
      )}
      {unbudgeted.length > 0 && (
        <div className="mt-auto border-t border-line-soft px-5 py-3">
          <p className="mb-1 text-[12.5px] text-ink-3">Spending without a budget</p>
          <ul className="flex flex-col gap-0.5">
            {unbudgeted.map((c) => (
              <li key={c} className="flex justify-between text-[13.5px]">
                <span className="text-ink-2">{c}</span>
                <span className="tnum text-ink">{money(spent[c] ?? 0)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Panel>
  )
}
