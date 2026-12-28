import { useState } from 'react'
import { Check } from 'lucide-react'
import { ButtonLink, Segmented } from '@/components/ui'
import { cn } from '@/lib/utils'
import { MoreLinks } from './MoreLinks'

type Billing = 'monthly' | 'yearly'

const tiers = [
  {
    name: 'Student',
    monthly: 0,
    unit: 'with a school email',
    pitch: 'For classes, group projects and self-study.',
    cta: 'Start free',
    to: '/register',
    features: ['Rooms for up to 100 people', 'Student manager, tracker and planner', '1 scheduled bot, 100 runtime hours', '20 cloud PC hours each month'],
  },
  {
    name: 'Personal',
    monthly: 8,
    unit: 'per month',
    pitch: 'For freelancers and anyone running their own life admin.',
    cta: 'Start 14-day trial',
    to: '/register',
    features: ['Everything in Student', '3 always-on bots', 'Documents vault and bill reminders', 'Personal workspace with private rooms'],
  },
  {
    name: 'Business',
    monthly: 18,
    unit: 'per member, per month',
    pitch: 'For teams that hire, teach, sell and ship.',
    cta: 'Start 14-day trial',
    to: '/register',
    featured: true,
    features: ['Everything in Personal', 'Rooms for up to 300 people', 'Interview kits and question bank', '10 always-on bots per workspace', 'Clients, projects and invoices', 'Admin roles and usage reports'],
  },
  {
    name: 'Enterprise',
    monthly: null,
    unit: 'annual agreement',
    pitch: 'For organizations with security and compliance needs.',
    cta: 'Talk to sales',
    to: '/company/contact',
    features: ['Everything in Business', 'SSO, SCIM and audit log', 'Data residency and customer-managed keys', 'Private regions for cloud PCs', '99.95% SLA and a named support lead'],
  },
]

export function PricingSection() {
  const [billing, setBilling] = useState<Billing>('yearly')
  return (
    <section id="pricing" className="scroll-mt-20">
      <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 lg:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="display text-[36px] text-ink sm:text-[46px]">Pricing that starts at zero.</h2>
            <p className="mt-4 max-w-[56ch] text-[16.5px] text-ink-2">
              Plans cover people and features. Cloud PCs are billed per machine from $19 a month, and you only pay for the hours a scheduled machine is on.
            </p>
            <MoreLinks className="mt-5" links={[{ to: '/pricing', label: 'Compare every feature' }]} />
          </div>
          <Segmented<Billing>
            label="Billing period"
            value={billing}
            onChange={setBilling}
            items={[
              { value: 'monthly', label: 'Monthly' },
              { value: 'yearly', label: 'Yearly, 2 months free' },
            ]}
          />
        </div>

        <div className="mt-10 grid grid-cols-1 overflow-hidden rounded-[var(--radius-showcase)] border border-line bg-surface md:grid-cols-2 xl:grid-cols-4">
          {tiers.map((t) => {
            const price = t.monthly === null ? null : billing === 'yearly' ? Math.round((t.monthly * 10) / 12) : t.monthly
            return (
              <div
                key={t.name}
                className={cn(
                  'relative flex flex-col border-line p-7 [&:not(:last-child)]:border-b md:[&:nth-child(odd)]:border-r xl:border-b-0 xl:[&:not(:last-child)]:border-r',
                  t.featured && 'bg-night-soft/50',
                )}
              >
                {t.featured && <span className="absolute inset-x-0 top-0 h-1 bg-night-fill" aria-hidden />}
                <div className="flex items-center justify-between">
                  <h3 className="heading text-[19px] text-ink">{t.name}</h3>
                  {t.featured && <span className="rounded-md bg-night-fill px-2 py-0.5 text-[12px] font-medium text-white">Most teams pick this</span>}
                </div>
                <p className="mt-2 min-h-[44px] text-[14px] text-ink-3">{t.pitch}</p>
                <p className="mt-5 flex items-baseline gap-1.5">
                  <span className="tnum text-[44px] font-bold leading-none text-ink stretch-cond">{price === null ? 'Custom' : `$${price}`}</span>
                </p>
                <p className="mt-1 text-[13px] text-ink-3">
                  {t.unit}
                  {price ? (billing === 'yearly' ? ', billed yearly' : ', billed monthly') : ''}
                </p>
                <ButtonLink to={t.to} variant={t.featured ? 'primary' : 'secondary'} className="mt-6">
                  {t.cta}
                </ButtonLink>
                <ul className="mt-7 flex flex-col gap-2.5 text-[14px] text-ink-2">
                  {t.features.map((f) => (
                    <li key={f} className="flex gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-night" aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
