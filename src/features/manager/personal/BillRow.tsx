import { AlertTriangle, CalendarClock, Check, Clock, Pencil, Undo2, Zap } from 'lucide-react'
import { Badge, Button, IconButton } from '@/components/ui'
import type { Bill } from '@/store/manager'
import { cn } from '@/lib/utils'
import { fmtDayKey, plural } from '../lib'
import { RECURRENCE, fmtAmount } from './personalMeta'

/** How soon a bill is due, always as icon + text. Due soon means within three days. */
function BillDue({ days, autopay }: { days: number; autopay: boolean }) {
  if (days < 0) {
    return (
      <Badge tone="critical">
        <AlertTriangle className="size-3.5" aria-hidden />
        Overdue by {plural(-days, 'day')}
      </Badge>
    )
  }
  const when = days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${plural(days, 'day')}`
  if (autopay && days <= 3) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12.5px] text-ink-2">
        <Zap className="size-3.5" aria-hidden />
        Pays automatically {when}
      </span>
    )
  }
  if (days <= 3) {
    return (
      <Badge tone="warn">
        <Clock className="size-3.5" aria-hidden />
        Due {when}
      </Badge>
    )
  }
  return (
    <span className="tnum inline-flex items-center gap-1.5 text-[12.5px] text-ink-3">
      <CalendarClock className="size-3.5" aria-hidden />
      Due {when}
    </span>
  )
}

function DateChip({ due, muted }: { due: string; muted?: boolean }) {
  return (
    <div className={cn('flex w-12 shrink-0 flex-col items-center rounded-md border border-line-soft py-1', muted && 'opacity-70')} aria-hidden>
      <span className="text-[11.5px] leading-tight text-ink-3">{fmtDayKey(due, { month: 'short' })}</span>
      <span className="tnum stretch-cond text-[20px] font-semibold leading-tight text-ink">{fmtDayKey(due, { day: 'numeric' })}</span>
    </div>
  )
}

interface BillRowProps {
  bill: Bill
  days: number
  onPay: () => void
  onUnpay: () => void
  onEdit: () => void
}

export function BillRow({ bill, days, onPay, onUnpay, onEdit }: BillRowProps) {
  const dueLabel = fmtDayKey(bill.due, { weekday: 'short', month: 'short', day: 'numeric' })
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
      <DateChip due={bill.due} muted={bill.paid} />
      <div className="min-w-[11rem] flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-medium text-ink">{bill.name}</span>
          {bill.autopay && (
            <Badge tone="night">
              <Zap className="size-3.5" aria-hidden />
              Autopay
            </Badge>
          )}
        </p>
        <p className="mt-0.5 text-[12.5px] text-ink-3">
          {bill.category}, {RECURRENCE[bill.recurring].label.toLowerCase()}
          <span className="sr-only">, due {dueLabel}</span>
        </p>
      </div>
      <div className="flex w-full items-center gap-3 pl-16 sm:w-auto sm:pl-0">
        <div className="min-w-0 flex-1 sm:w-48 sm:flex-none">
          {bill.paid ? (
            <span className="inline-flex items-center gap-1.5 text-[12.5px] text-good-text">
              <Check className="size-3.5" aria-hidden />
              Paid
            </span>
          ) : (
            <BillDue days={days} autopay={bill.autopay} />
          )}
        </div>
        <span className="tnum shrink-0 text-right font-medium text-ink sm:w-24">{fmtAmount(bill.amount)}</span>
        <div className="flex shrink-0 items-center gap-1">
          {bill.paid ? (
            <Button variant="ghost" size="sm" icon={<Undo2 className="size-3.5" aria-hidden />} onClick={onUnpay} aria-label={`Mark unpaid: ${bill.name}`}>
              <span className="hidden sm:inline">Mark unpaid</span>
            </Button>
          ) : (
            <Button variant="secondary" size="sm" icon={<Check className="size-3.5" aria-hidden />} onClick={onPay} aria-label={`Mark paid: ${bill.name}`}>
              <span className="hidden sm:inline">Mark paid</span>
            </Button>
          )}
          <IconButton label={`Edit ${bill.name}`} size="icon-sm" onClick={onEdit}>
            <Pencil className="size-4" />
          </IconButton>
        </div>
      </div>
    </li>
  )
}
