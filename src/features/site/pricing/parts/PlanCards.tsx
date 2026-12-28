import { Check } from 'lucide-react'
import { ButtonLink, Segmented } from '@/components/ui'
import { cn } from '@/lib/utils'
import { monthlyEquivalent, PLANS, usd, YEARLY_MONTHS_CHARGED, type Billing, type PlanInfo } from './plans'

export function BillingToggle({ value, onChange, className }: { value: Billing; onChange: (b: Billing) => void; className?: string }) {
  return (
    <Segmented<Billing>
      className={className}
      label="Billing period"
      value={value}
      onChange={onChange}
      items={[
        { value: 'monthly', label: 'Monthly' },
        { value: 'yearly', label: 'Yearly, 2 months free' },
      ]}
    />
  )
}

function billingNote(p: PlanInfo, billing: Billing) {
  if (p.monthly === null) return 'Annual agreement, invoiced yearly'
  if (p.monthly === 0) return 'No card needed'
  const perMember = p.id === 'business' ? ' per member' : ''
  return billing === 'yearly'
    ? `${usd(p.monthly * YEARLY_MONTHS_CHARGED)}${perMember} billed once a year`
    : `Billed monthly${p.id === 'business' ? ' for each member' : ''}`
}

function unitLine(p: PlanInfo) {
  if (p.monthly === null) return 'Priced for your organization'
  if (p.monthly === 0) return 'With a school email'
  return p.id === 'business' ? 'Per member, per month' : 'Per month'
}

/** The four plans side by side. Prices follow the billing toggle. */
export function PlanCards({ billing }: { billing: Billing }) {
  return (
    <ul className="grid grid-cols-1 overflow-hidden rounded-[var(--radius-showcase)] border border-line bg-surface md:grid-cols-2 xl:grid-cols-4">
      {PLANS.map((p) => {
        const featured = p.id === 'business'
        const price = p.monthly === null ? null : monthlyEquivalent(p.monthly, billing)
        return (
          <li
            key={p.id}
            className={cn(
              'relative flex flex-col border-line p-6 sm:p-7 [&:not(:last-child)]:border-b md:[&:nth-child(odd)]:border-r xl:border-b-0 xl:[&:not(:last-child)]:border-r',
              featured && 'bg-night-soft/50',
            )}
          >
            {featured && <span className="absolute inset-x-0 top-0 h-1 bg-night-fill" aria-hidden />}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="heading text-[20px] text-ink">{p.name}</h3>
              {featured && <span className="rounded-md bg-night-fill px-2 py-0.5 text-[12px] font-medium text-white">Most teams pick this</span>}
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-3 xl:min-h-[44px]">{p.pitch}</p>

            <p className="mt-6 flex items-baseline gap-2">
              <span className="tnum text-[46px] font-bold leading-none text-ink stretch-cond">{price === null ? 'Custom' : usd(price)}</span>
              {billing === 'yearly' && p.monthly !== null && p.monthly > 0 && (
                <span className="tnum text-[15px] text-ink-3 line-through decoration-ink-3/60">
                  <span className="sr-only">Was </span>
                  {usd(p.monthly)}
                </span>
              )}
            </p>
            <p className="mt-1.5 text-[13.5px] text-ink-2">{unitLine(p)}</p>
            <p className="tnum mt-0.5 text-[13px] text-ink-3">{billingNote(p, billing)}</p>

            <ButtonLink to={p.cta.to} variant={featured ? 'primary' : 'secondary'} className="mt-6">
              {p.cta.label}
            </ButtonLink>

            <p className="mt-6 border-t border-line pt-5 text-[13px] text-ink-3">
              <span className="font-medium text-ink-2">Best for:</span> {p.bestFor.charAt(0).toLowerCase() + p.bestFor.slice(1)}
            </p>
            <ul className="mt-4 flex flex-col gap-2.5 text-[14px] text-ink-2">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-night" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
          </li>
        )
      })}
    </ul>
  )
}
