import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Plus, Wallet } from 'lucide-react'
import { Button, EmptyState, Panel, PanelHeader, Segmented, toast } from '@/components/ui'
import { useManager, type Bill } from '@/store/manager'
import { useNow } from '@/lib/hooks'
import { cn, sum } from '@/lib/utils'
import { daysFromToday, fmtDayKey, plural } from '../lib'
import { StatStrip } from '../components/Toolbar'
import { BillCategories } from './BillCategories'
import { BillDialog } from './BillDialog'
import { BillRow } from './BillRow'
import { fmtAmount, monthlyCost } from './personalMeta'

type Filter = 'upcoming' | 'paid'

interface Group {
  key: string
  title: string
  rows: { bill: Bill; days: number }[]
}

export function BillsView() {
  const bills = useManager((s) => s.bills)
  const payBill = useManager((s) => s.payBill)
  const updateBill = useManager((s) => s.updateBill)
  const now = useNow(60_000)
  const [filter, setFilter] = useState<Filter>('upcoming')
  const [dialog, setDialog] = useState<{ bill?: Bill } | null>(null)

  const unpaid = bills
    .filter((b) => !b.paid)
    .map((bill) => ({ bill, days: daysFromToday(bill.due, now) }))
    .sort((a, b) => a.bill.due.localeCompare(b.bill.due) || a.bill.name.localeCompare(b.bill.name))
  const paid = bills.filter((b) => b.paid).sort((a, b) => b.due.localeCompare(a.due))
  const overdue = unpaid.filter((r) => r.days < 0)
  const next30 = unpaid.filter((r) => r.days >= 0 && r.days <= 30)
  const recurring = bills.filter((b) => b.recurring !== 'none')
  const onAutopay = recurring.filter((b) => b.autopay).length

  const groups: Group[] = [
    { key: 'overdue', title: 'Overdue', rows: overdue },
    { key: 'week', title: 'Next 7 days', rows: unpaid.filter((r) => r.days >= 0 && r.days <= 7) },
    { key: 'later', title: 'Later', rows: unpaid.filter((r) => r.days > 7) },
  ].filter((g) => g.rows.length > 0)

  const pay = (bill: Bill) => {
    const next = payBill(bill.id)
    if (!next) return
    toast('Bill marked as paid', {
      tone: 'success',
      description: next.paid
        ? `${bill.name} moved to paid bills.`
        : `Next ${bill.name} payment is due ${fmtDayKey(next.due, { month: 'long', day: 'numeric' })}.`,
    })
  }

  const unpay = (bill: Bill) => {
    updateBill(bill.id, { paid: false })
    toast('Bill marked as unpaid', { description: `${bill.name} is back in your upcoming bills.` })
  }

  const addButton = (
    <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => setDialog({})}>
      Add bill
    </Button>
  )

  const row = ({ bill, days }: { bill: Bill; days: number }) => (
    <BillRow key={bill.id} bill={bill} days={days} onPay={() => pay(bill)} onUnpay={() => unpay(bill)} onEdit={() => setDialog({ bill })} />
  )

  return (
    <div>
      <StatStrip
        items={[
          { label: 'Monthly cost', value: fmtAmount(sum(recurring.map(monthlyCost))), sub: `${plural(recurring.length, 'recurring bill')}, yearly ones averaged` },
          { label: 'Due in the next 30 days', value: fmtAmount(sum(next30.map((r) => r.bill.amount))), sub: plural(next30.length, 'bill') },
          {
            label: 'Overdue',
            value: <span className={overdue.length ? 'text-critical-text' : undefined}>{fmtAmount(sum(overdue.map((r) => r.bill.amount)))}</span>,
            sub: overdue.length ? `${plural(overdue.length, 'bill')} past due` : 'Nothing past due',
          },
          { label: 'On autopay', value: `${onAutopay} of ${recurring.length}`, sub: 'Recurring bills that pay themselves' },
        ]}
      />

      <Panel className="mb-5">
        <PanelHeader
          title={filter === 'upcoming' ? 'Upcoming bills' : 'Paid one-time bills'}
          description={
            filter === 'upcoming'
              ? 'Soonest first. Recurring bills move to their next due date when you mark them paid.'
              : 'Recurring bills don’t show here: they move to their next due date instead.'
          }
          actions={
            <>
              <Segmented<Filter>
                label="Show bills"
                size="sm"
                value={filter}
                onChange={setFilter}
                items={[
                  { value: 'upcoming', label: `Upcoming (${unpaid.length})` },
                  { value: 'paid', label: `Paid (${paid.length})` },
                ]}
              />
              {addButton}
            </>
          }
          className="[&>div:last-child]:flex-wrap"
        />
        {bills.length === 0 ? (
          <EmptyState
            icon={<Wallet className="size-5" />}
            title="No bills yet"
            description="Add rent, utilities and subscriptions to see what’s due next and what you spend each month."
          />
        ) : filter === 'paid' ? (
          paid.length === 0 ? (
            <p className="px-5 py-6 text-[13.5px] text-ink-3">One-time bills you mark paid show up here.</p>
          ) : (
            <ul className="divide-y divide-line-soft">{paid.map((bill) => row({ bill, days: daysFromToday(bill.due, now) }))}</ul>
          )
        ) : groups.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="size-5" />}
            title="Every bill is paid"
            description="New due dates show up here when you add a bill."
          />
        ) : (
          groups.map((g, i) => (
            <section key={g.key} aria-labelledby={`bills-${g.key}`}>
              <h3
                id={`bills-${g.key}`}
                className={cn(
                  'flex items-center justify-between gap-3 border-b border-line-soft bg-paper/60 px-5 py-2 text-[12.5px] font-medium',
                  g.key === 'overdue' ? 'text-critical-text' : 'text-ink-3',
                  i > 0 && 'border-t',
                )}
              >
                <span className="inline-flex items-center gap-1.5">
                  {g.key === 'overdue' && <AlertTriangle className="size-3.5" aria-hidden />}
                  {g.title} <span className="tnum">({g.rows.length})</span>
                </span>
                <span className="tnum">{fmtAmount(sum(g.rows.map((r) => r.bill.amount)))}</span>
              </h3>
              <ul className="divide-y divide-line-soft">{g.rows.map(row)}</ul>
            </section>
          ))
        )}
      </Panel>

      <BillCategories bills={bills} />

      <BillDialog key={dialog?.bill?.id ?? 'new'} open={!!dialog} onClose={() => setDialog(null)} bill={dialog?.bill} />
    </div>
  )
}
