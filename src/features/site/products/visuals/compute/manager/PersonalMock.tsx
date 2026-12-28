import { AlertTriangle, Check, Clock, Eye, FileBadge, Plus, ShieldCheck, Zap, type LucideIcon } from 'lucide-react'
import { cn, fmtMoney } from '@/lib/utils'
import { AppFrame } from '../../../../blocks'
import { FakeButton, Mock, MockTabs } from '../kit'

const bills: { name: string; meta: string; amount: number; due: { text: string; icon: LucideIcon; tone: string } }[] = [
  { name: 'Water and sewer', meta: 'Utilities, monthly', amount: 48.2, due: { text: 'Overdue by 2 days', icon: AlertTriangle, tone: 'bg-critical-soft text-critical-text' } },
  { name: 'Streaming bundle', meta: 'Subscriptions, monthly', amount: 17.99, due: { text: 'Pays automatically tomorrow', icon: Zap, tone: 'text-ink-2' } },
  { name: 'Electricity', meta: 'Utilities, monthly', amount: 96.4, due: { text: 'Due in 3 days', icon: Clock, tone: 'bg-warn-soft text-warn-text' } },
  { name: 'Rent', meta: 'Housing, monthly', amount: 1850, due: { text: 'Due in 6 days', icon: Clock, tone: 'text-ink-3' } },
]

const docs: { name: string; number: string; text: string; tone: string; icon: LucideIcon }[] = [
  { name: 'Car insurance policy', number: '•••• 0974', text: 'Expires in 19 days', tone: 'text-warn-text', icon: ShieldCheck },
  { name: 'Passport', number: '•••• 7593', text: 'Expires in 48 days', tone: 'text-warn-text', icon: FileBadge },
  { name: 'Laptop warranty', number: '•••• LVDQ', text: 'Expired 12 days ago', tone: 'text-critical-text', icon: ShieldCheck },
]

/** Personal mode: bills coming due and documents about to expire. */
export function PersonalMock() {
  return (
    <AppFrame path="/app/manager?view=bills">
      <Mock className="p-3.5 sm:p-5">
        <MockTabs items={['Tasks', 'Bills and subscriptions', 'Documents', 'Important dates']} active="Bills and subscriptions" />
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line">
            <div className="flex items-baseline justify-between border-b border-line-soft px-3.5 py-2.5">
              <p className="text-[12.5px] font-semibold text-ink">Due soon</p>
              <p className="tnum text-[11px] text-ink-3">{fmtMoney(3249.83)} a month in total</p>
            </div>
            <ul className="divide-y divide-line-soft">
              {bills.map((b) => (
                <li key={b.name} className="flex items-center gap-3 px-3.5 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[12.5px] font-medium text-ink">{b.name}</span>
                      <span className="tnum text-[12.5px] font-semibold text-ink">{fmtMoney(b.amount)}</span>
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10.5px] text-ink-3">{b.meta}</span>
                      <span className={cn('inline-flex items-center gap-1 rounded-md text-[10.5px] font-medium', b.due.tone.includes('bg-') && 'px-1.5 py-px', b.due.tone)}>
                        <b.due.icon className="size-3" />
                        {b.due.text}
                      </span>
                    </span>
                  </span>
                  <span className="hidden sm:inline-flex">
                    <FakeButton icon={Check} size="xs">
                      Mark paid
                    </FakeButton>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line">
            <div className="border-b border-line-soft px-3.5 py-2.5">
              <p className="text-[12.5px] font-semibold text-ink">Renew soon</p>
              <p className="text-[10.5px] text-ink-3">Documents expiring in the next 60 days</p>
            </div>
            <ul className="divide-y divide-line-soft">
              {docs.map((d) => (
                <li key={d.name} className="px-3.5 py-2.5">
                  <p className="flex items-center gap-2 text-[12px] font-medium text-ink">
                    <d.icon className="size-3.5 shrink-0 text-ink-3" />
                    <span className="truncate">{d.name}</span>
                  </p>
                  <p className="mt-0.5 flex items-center justify-between gap-2 pl-5.5 text-[10.5px]">
                    <span className="tnum flex items-center gap-1 text-ink-3">
                      {d.number}
                      <Eye className="size-3" />
                    </span>
                    <span className={cn('font-medium', d.tone)}>{d.text}</span>
                  </p>
                </li>
              ))}
            </ul>
            <div className="border-t border-line-soft px-3.5 py-2">
              <FakeButton variant="ghost" icon={Plus} size="xs">
                Add renewal task
              </FakeButton>
            </div>
          </div>
        </div>
      </Mock>
    </AppFrame>
  )
}
