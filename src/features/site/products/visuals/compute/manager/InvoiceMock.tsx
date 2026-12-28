import { AlertTriangle, CheckCircle2, Printer, Send, type LucideIcon } from 'lucide-react'
import { cn, fmtMoney } from '@/lib/utils'
import { Card, FakeButton, Mock } from '../kit'

const items = [
  { description: 'Brand guidelines', qty: 1, rate: 7500 },
  { description: 'Stationery design', qty: 1, rate: 1800 },
]
const TAX = 8.5
const subtotal = items.reduce((acc, i) => acc + i.qty * i.rate, 0)
const tax = Math.round(subtotal * TAX) / 100
const total = subtotal + tax

const list: { number: string; client: string; amount: number; state: string; icon: LucideIcon; tone: string; on?: boolean }[] = [
  { number: 'INV-1038', client: 'Willowmere Credit Union', amount: 5642, state: 'Overdue by 10 days', icon: AlertTriangle, tone: 'text-critical-text' },
  { number: 'INV-1037', client: 'Fernhill Studio', amount: total, state: 'Sent, due in 10 days', icon: Send, tone: 'text-night', on: true },
  { number: 'INV-1036', client: 'Lumenwell Clinics', amount: 11457.6, state: 'Paid 3 days ago', icon: CheckCircle2, tone: 'text-good-text' },
]

const money = (n: number) => fmtMoney(n)

/** The invoice list beside the printable invoice it opens. */
export function InvoiceMock() {
  return (
    <Mock className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <Card className="hidden overflow-hidden sm:block">
        <p className="border-b border-line-soft px-3.5 py-2.5 text-[12.5px] font-semibold text-ink">Invoices</p>
        <ul className="divide-y divide-line-soft">
          {list.map((inv) => (
            <li key={inv.number} className={cn('px-3.5 py-2.5', inv.on && 'bg-night-soft/50')}>
              <p className="flex justify-between gap-2 text-[11.5px]">
                <span className="font-semibold text-ink">{inv.number}</span>
                <span className="tnum font-medium text-ink">{money(inv.amount)}</span>
              </p>
              <p className="truncate text-[11px] text-ink-2">{inv.client}</p>
              <p className={cn('mt-0.5 flex items-center gap-1 text-[10.5px] font-medium', inv.tone)}>
                <inv.icon className="size-3" />
                {inv.state}
              </p>
            </li>
          ))}
        </ul>
      </Card>
      <Card className="p-4 shadow-[0_24px_48px_-28px_rgba(14,26,43,0.4)] sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="heading text-[15px] text-ink">Northwind Studio</p>
            <p className="truncate text-[10.5px] text-ink-3">Alex Morgan, alex@northwind.example</p>
          </div>
          <div className="text-right">
            <p className="heading text-[15px] text-ink">Invoice</p>
            <p className="text-[10.5px] text-ink-3">INV-1037</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 text-[11px]">
          <div>
            <p className="text-[10px] text-ink-3">Billed to</p>
            <p className="font-semibold text-ink">Fernhill Studio</p>
            <p className="text-ink-2">Tomas Reyes</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-ink-3">Issued</p>
            <p className="text-ink">October 6, 2026</p>
            <p className="mt-1 text-[10px] text-ink-3">Due</p>
            <p className="text-ink">November 5, 2026</p>
          </div>
        </div>
        <table className="mt-4 w-full text-[11px]">
          <thead>
            <tr className="border-b border-line text-left text-[10px] text-ink-3">
              <th className="pb-1.5 font-medium">Description</th>
              <th className="pb-1.5 text-right font-medium">Qty</th>
              <th className="pb-1.5 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.description} className="border-b border-line-soft">
                <td className="py-1.5 text-ink">{i.description}</td>
                <td className="tnum py-1.5 text-right text-ink-2">{i.qty}</td>
                <td className="tnum py-1.5 text-right text-ink">{money(i.qty * i.rate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="tnum ml-auto mt-3 grid w-48 max-w-full grid-cols-[1fr_auto] gap-y-1 text-[11px]">
          <dt className="text-ink-3">Subtotal</dt>
          <dd className="text-right text-ink">{money(subtotal)}</dd>
          <dt className="text-ink-3">Tax ({TAX}%)</dt>
          <dd className="text-right text-ink">{money(tax)}</dd>
          <dt className="border-t border-line pt-1 font-semibold text-ink">Total</dt>
          <dd className="border-t border-line pt-1 text-right font-semibold text-ink">{money(total)}</dd>
        </dl>
        <div className="mt-4 flex justify-end gap-1.5 border-t border-line-soft pt-3">
          <FakeButton>Mark paid</FakeButton>
          <FakeButton variant="primary" icon={Printer}>
            Print invoice
          </FakeButton>
        </div>
      </Card>
    </Mock>
  )
}
