import {
  BookUser,
  Cake,
  Car,
  FileText,
  HeartHandshake,
  IdCard,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import type { Bill, BillRecurrence, DocumentType, ImportantDateKind } from '@/store/manager'

export const RECURRENCE: Record<BillRecurrence, { label: string; short: string }> = {
  monthly: { label: 'Every month', short: 'Monthly' },
  yearly: { label: 'Every year', short: 'Yearly' },
  none: { label: 'Doesn’t repeat', short: 'One time' },
}

export const BILL_CATEGORIES = ['Housing', 'Utilities', 'Insurance', 'Subscriptions', 'Loans', 'Health', 'Transport', 'Education', 'Fun', 'Other']

/** Money with cents, so amounts line up in a column: $1,850.00, $96.40. */
export function fmtAmount(n: number) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)
}

/** What a bill costs per month on average: yearly bills are spread over 12 months, one-time bills count as 0. */
export function monthlyCost(bill: Pick<Bill, 'amount' | 'recurring'>) {
  if (bill.recurring === 'monthly') return bill.amount
  if (bill.recurring === 'yearly') return bill.amount / 12
  return 0
}

export const DOCUMENT_TYPE: Record<DocumentType, { label: string; Icon: LucideIcon }> = {
  passport: { label: 'Passport', Icon: BookUser },
  'id-card': { label: 'ID card', Icon: IdCard },
  license: { label: 'Driver’s license', Icon: Car },
  insurance: { label: 'Insurance', Icon: ShieldCheck },
  warranty: { label: 'Warranty', Icon: Wrench },
  other: { label: 'Other', Icon: FileText },
}

export const DOCUMENT_TYPES = Object.keys(DOCUMENT_TYPE) as DocumentType[]

/** Days before expiry when a document starts asking for attention. */
export const EXPIRY_WARNING_DAYS = 60

/** Last four letters or digits, or empty when the number is too short to show any of it. */
export function lastFour(value: string) {
  const plain = value.replace(/[^0-9a-z]/gi, '')
  return plain.length > 4 ? plain.slice(-4) : ''
}

/** "•••• 7593": only the last four letters or digits stay visible. */
export function maskNumber(value: string) {
  const tail = lastFour(value)
  return tail ? `•••• ${tail}` : '••••'
}

export const DATE_KIND: Record<ImportantDateKind, { label: string; plural: string; Icon: LucideIcon }> = {
  birthday: { label: 'Birthday', plural: 'Birthdays', Icon: Cake },
  anniversary: { label: 'Anniversary', plural: 'Anniversaries', Icon: HeartHandshake },
  renewal: { label: 'Renewal', plural: 'Renewals', Icon: RefreshCw },
  other: { label: 'Other', plural: 'Other', Icon: Sparkles },
}

export const DATE_KINDS = Object.keys(DATE_KIND) as ImportantDateKind[]
