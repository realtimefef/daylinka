import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ButtonLink } from '@/components/ui'
import { cn } from '@/lib/utils'
import { Checklist, Section, Tag, type Tone } from '../../blocks'
import { monthlyEquivalent, planById, usd, type PlanId, type PlanInfo } from '../../pricing/parts/plans'

/** "$8 a month", "$18 per member a month", "Free with a school email", "Custom" */
export function priceLabel(p: PlanInfo) {
  if (p.monthly === null) return 'Custom pricing'
  if (p.monthly === 0) return 'Free with a school email'
  return p.id === 'business' ? `${usd(p.monthly)} per member a month` : `${usd(p.monthly)} a month`
}

function yearlyLine(p: PlanInfo) {
  if (p.monthly === null) return 'Billed once a year on an agreement sized to your organization.'
  if (p.monthly === 0) return 'Free for as long as you’re enrolled.'
  const eq = usd(monthlyEquivalent(p.monthly, 'yearly'))
  return p.id === 'business'
    ? `Or ${eq} per member a month when billed yearly (${usd(p.monthly * 10)} a year).`
    : `Or ${eq} a month when billed yearly (${usd(p.monthly * 10)} a year).`
}

/**
 * Where a solution page points at pricing: the plan this audience needs, what it includes,
 * and the other plans worth knowing about.
 */
export function PlanPointer({
  plan,
  title,
  text,
  note,
  alternatives,
  id = 'plan',
  tone = 'surface',
}: {
  plan: PlanId
  title: string
  text: ReactNode
  /** Short worked example or caveat shown on the plan card */
  note?: ReactNode
  alternatives?: { plan: PlanId; text: string }[]
  id?: string
  tone?: Tone
}) {
  const p = planById(plan)
  return (
    <Section id={id} tone={tone}>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-16">
        <div>
          <h2 className="display max-w-[20ch] text-[32px] text-ink sm:text-[42px]">{title}</h2>
          <div className="mt-5 max-w-[56ch] text-[16px] leading-relaxed text-ink-2">{text}</div>
          {alternatives && alternatives.length > 0 && (
            <ul className="mt-9 divide-y divide-line border-y border-line">
              {alternatives.map((a) => {
                const ap = planById(a.plan)
                return (
                  <li key={a.plan} className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-6">
                    <span className="font-semibold text-ink">{ap.name}</span>
                    <span className="text-[14.5px] leading-relaxed text-ink-2">
                      <span className="tnum font-medium text-ink">{priceLabel(ap)}.</span> {a.text}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
          <Link to="/pricing#compare" className="mt-6 inline-block text-[14.5px] font-semibold text-night hover:underline">
            Compare every plan, feature by feature
          </Link>
        </div>

        <div className={cn('rounded-[var(--radius-showcase)] border border-line p-6 sm:p-8', tone === 'surface' ? 'bg-paper' : 'bg-surface')}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="heading text-[21px] text-ink">{p.name}</p>
            {p.trial && <Tag tone="night">14-day trial</Tag>}
          </div>
          <p className="mt-1 text-[14px] text-ink-3">{p.pitch}</p>
          <p className="tnum mt-6 text-[52px] font-bold leading-none text-ink stretch-cond">{p.monthly === null ? 'Custom' : usd(p.monthly)}</p>
          <p className="mt-2 text-[13.5px] text-ink-3">{p.unit}</p>
          <p className="tnum mt-1 text-[13.5px] text-ink-2">{yearlyLine(p)}</p>
          <Checklist items={p.features} className="mt-6" />
          {note && <div className="mt-6 border-t border-line pt-5 text-[14px] leading-relaxed text-ink-2">{note}</div>}
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink to={p.cta.to}>{p.cta.label}</ButtonLink>
            <ButtonLink to="/pricing" variant="secondary">
              See pricing
            </ButtonLink>
          </div>
        </div>
      </div>
    </Section>
  )
}
