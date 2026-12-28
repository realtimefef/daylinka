import { AlertTriangle, ChevronLeft, ChevronRight, Download, Gauge } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../../../blocks'
import { FakeButton, Meter, Mock } from '../kit'

const budgets = [
  { category: 'Groceries', spent: 412, limit: 520 },
  { category: 'Dining', spent: 286, limit: 300 },
  { category: 'Transport', spent: 96, limit: 170 },
  { category: 'Entertainment', spent: 131, limit: 110 },
  { category: 'Subscriptions', spent: 38, limit: 40 },
]

const txns = [
  { date: 'Oct 26', note: 'Corner market', category: 'Groceries', amount: -38.4 },
  { date: 'Oct 25', note: 'Cinema, two tickets', category: 'Entertainment', amount: -27 },
  { date: 'Oct 24', note: 'Logo project, Fernhill', category: 'Freelance', amount: 650 },
  { date: 'Oct 24', note: 'Train pass top-up', category: 'Transport', amount: -40 },
]

const usd = (n: number) => `${n < 0 ? '-' : n > 0 ? '+' : ''}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`

/** The money tab: the month in three numbers, budgets by category and the transaction list. */
export function MoneyMock() {
  return (
    <AppFrame path="/app/tracker?tab=money">
      <Mock className="p-3.5 sm:p-5">
        <div className="flex items-center gap-2">
          <ChevronLeft className="size-4 text-ink-3" />
          <p className="text-[13px] font-semibold text-ink">October 2026</p>
          <ChevronRight className="size-4 text-ink-3" />
        </div>
        <div className="mt-3 grid grid-cols-3 divide-x divide-line-soft rounded-[var(--radius-panel)] border border-line">
          {[
            ['Income', '$5,420', '3 payments in'],
            ['Spending', '$2,846', '86% of budget'],
            ['Net', '+$2,574', 'Saved this month'],
          ].map(([k, v, sub]) => (
            <div key={k} className="min-w-0 px-3 py-2.5">
              <p className="text-[10.5px] text-ink-3">{k}</p>
              <p className="tnum text-[16px] font-semibold text-ink stretch-wide">{v}</p>
              <p className="truncate text-[10px] text-ink-3">{sub}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-[var(--radius-panel)] border border-line p-3.5">
            <p className="text-[12px] font-semibold text-ink">Budgets</p>
            <ul className="mt-2.5 flex flex-col gap-2.5">
              {budgets.map((b) => {
                const pct = (b.spent / b.limit) * 100
                const over = b.spent > b.limit
                const close = !over && pct >= 85
                return (
                  <li key={b.category}>
                    <p className="flex justify-between text-[11px]">
                      <span className="text-ink">{b.category}</span>
                      <span className="tnum text-ink-3">
                        <span className="font-medium text-ink">${b.spent}</span> of ${b.limit}
                      </span>
                    </p>
                    <Meter value={Math.min(pct, 100)} className="mt-1" color={over ? 'var(--color-critical)' : 'var(--color-night)'} />
                    {over ? (
                      <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-critical-text">
                        <AlertTriangle className="size-3" />
                        Over budget by ${b.spent - b.limit}
                      </p>
                    ) : close ? (
                      <p className="mt-0.5 flex items-center gap-1 text-[10px] text-warn-text">
                        <Gauge className="size-3" />
                        Close to the limit, ${b.limit - b.spent} left
                      </p>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          </div>
          <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line">
            <div className="flex items-center justify-between border-b border-line-soft px-3.5 py-2">
              <p className="text-[12px] font-semibold text-ink">Transactions</p>
              <FakeButton icon={Download} size="xs">
                Export CSV
              </FakeButton>
            </div>
            <ul className="divide-y divide-line-soft">
              {txns.map((t) => (
                <li key={t.note} className="flex items-center gap-2.5 px-3.5 py-2">
                  <span className="tnum w-10 shrink-0 text-[10.5px] text-ink-3">{t.date}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11.5px] text-ink">{t.note}</span>
                    <span className="block text-[10px] text-ink-3">{t.category}</span>
                  </span>
                  <span className={cn('tnum text-[11.5px] font-medium', t.amount > 0 ? 'text-good-text' : 'text-ink')}>{usd(t.amount)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Mock>
    </AppFrame>
  )
}
