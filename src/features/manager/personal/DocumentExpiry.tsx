import { AlertTriangle, Clock } from 'lucide-react'
import { Badge } from '@/components/ui'
import { plural } from '../lib'
import { EXPIRY_WARNING_DAYS } from './personalMeta'

export type ExpiryState = 'expired' | 'soon' | 'valid' | 'none'

export function expiryState(days: number | null): ExpiryState {
  if (days === null) return 'none'
  if (days < 0) return 'expired'
  if (days <= EXPIRY_WARNING_DAYS) return 'soon'
  return 'valid'
}

function farOff(days: number) {
  if (days < 365 * 2) return `in ${plural(Math.round(days / 30.4), 'month')}`
  return `in ${plural(Math.round(days / 365), 'year')}`
}

/** Expiry status as icon + text. Expired and within-60-days stand out; the rest stays quiet. */
export function ExpiryFlag({ days }: { days: number | null }) {
  const state = expiryState(days)
  if (state === 'none' || days === null) return <span className="text-[12.5px] text-ink-3">Doesn’t expire</span>
  if (state === 'expired') {
    return (
      <Badge tone="critical">
        <AlertTriangle className="size-3.5" aria-hidden />
        {days === -1 ? 'Expired yesterday' : `Expired ${plural(-days, 'day')} ago`}
      </Badge>
    )
  }
  if (state === 'soon') {
    return (
      <Badge tone="warn">
        <Clock className="size-3.5" aria-hidden />
        {days === 0 ? 'Expires today' : days === 1 ? 'Expires tomorrow' : `Expires in ${plural(days, 'day')}`}
      </Badge>
    )
  }
  return <span className="tnum text-[12.5px] text-ink-3">Expires {farOff(days)}</span>
}
