import { useState } from 'react'
import { Link } from 'react-router-dom'
import { GraduationCap, HeartHandshake } from 'lucide-react'
import { ButtonLink } from '@/components/ui'
import { CTABand, Container, PageHero, Section } from '../blocks'
import { CONTACT } from '../contact'
import { usePageMeta } from '../usePageMeta'
import { FaqSplit } from '../solutions/parts/FaqSplit'
import { CloudPcPrices, OtherAddOns } from './parts/AddOns'
import { CostEstimator } from './parts/CostEstimator'
import { BillingToggle, PlanCards } from './parts/PlanCards'
import { PlanComparison } from './parts/PlanComparison'
import type { Billing } from './parts/plans'

const everyPlan = [
  'Rooms that open in the browser',
  'Tracker, daily planner and calendar',
  'The assistant',
  'Two-step verification',
  'Light and dark themes',
  'Export your data at any time',
]

const faqs = [
  {
    q: 'Is there a free trial?',
    a: 'Personal and Business start with a 14-day trial that includes every feature of the plan. You don’t need payment details to start. If you don’t pick a plan when the trial ends, the workspace becomes read-only for 30 days so you can export what you added. Students don’t need a trial: the Student plan is free.',
  },
  {
    q: 'Can I change plans later?',
    a: 'Yes, at any time from billing settings. Upgrades and downgrades take effect straight away, and you can switch between monthly and yearly billing at your next renewal.',
  },
  {
    q: 'How does proration work?',
    a: 'When you upgrade or add members partway through a billing period, you pay the difference for the days that are left, on your next invoice. When you downgrade or remove members, the unused part becomes credit on your next invoice.',
  },
  {
    q: 'How does yearly billing work?',
    a: 'You pay for 10 months and get 12. Seats are paid up front for the year; members added during the year are prorated to your renewal date. Cloud PCs and extra bots are still billed monthly for what they used.',
  },
  {
    q: 'How are cloud PCs and bots billed?',
    a: 'Monthly, after the fact. A cloud PC’s disk is billed for the whole month; its compute only for the hours it was on. Extra always-on bots are a flat monthly price each. On Business and Enterprise, spend limits keep compute inside the budget you set.',
  },
  {
    q: 'Can I get an invoice?',
    a: 'Every charge comes with an invoice you can download from billing settings, with your company name, address and tax ID on it. Yearly Business plans and Enterprise agreements can pay by bank transfer against an invoice.',
  },
  {
    q: 'Do prices include tax?',
    a: 'No. Prices are in US dollars and exclude sales tax, VAT and GST, which are added based on your billing address. Add your tax ID in billing settings to apply a reverse charge where it’s allowed.',
  },
  {
    q: 'How do I cancel?',
    a: 'From billing settings, at any time, with no cancellation fee. You keep your plan until the end of the period you’ve paid for. Monthly plans stop at the end of the month; yearly plans run to the end of the year.',
  },
  {
    q: 'What happens to my data after I cancel?',
    a: 'Your workspace becomes read-only for 30 days, so you can still sign in and export everything. After that, it’s deleted. Cloud PCs stop at the end of your billing period, so copy off anything you need from them before then.',
  },
]

export default function PricingPage() {
  usePageMeta(
    'Pricing',
    'Student is free with a school email. Personal is $8 a month and Business is $18 per member, with two months free on yearly billing. Cloud PCs and extra bots are billed by use.',
  )
  const [billing, setBilling] = useState<Billing>('yearly')

  return (
    <>
      <PageHero
        align="center"
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Pricing' }]}
        title="Pay for people, and for machines only while they run."
        lead="Students pay nothing. Personal is $8 a month and Business is $18 per member. Cloud PCs and extra bots are add-ons, billed for the hours they actually run."
      />

      <section id="plans" className="scroll-mt-20 bg-paper" aria-labelledby="plans-title">
        <Container className="pb-16 sm:pb-20">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="plans-title" className="heading text-[22px] text-ink">
              Choose a plan
            </h2>
            <div className="overflow-x-auto">
              <BillingToggle value={billing} onChange={setBilling} />
            </div>
          </div>
          <PlanCards billing={billing} />
          <div className="mt-6 flex flex-col gap-3 rounded-[var(--radius-panel)] border border-line bg-surface px-5 py-4 md:flex-row md:items-center md:gap-6">
            <p className="shrink-0 text-[14px] font-semibold text-ink">Every plan includes</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[14px] text-ink-2">
              {everyPlan.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-night-fill" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <Section
        id="compare"
        tone="surface"
        title="Compare every feature"
        intro="Grouped the way Daylinka is: rooms, the team, compute, your own planning, security and support. Business is highlighted because it’s where most teams land."
      >
        <PlanComparison />
      </Section>

      <Section
        id="add-ons"
        title="Add-ons, billed by use"
        intro="Cloud PCs are priced per machine. Keep one on around the clock, run it on working hours, or let it sleep when nobody is connected and pay for a fraction of the time."
      >
        <h3 className="heading mb-5 text-[20px] text-ink">Cloud PCs</h3>
        <CloudPcPrices />
        <h3 className="heading mb-5 mt-14 text-[20px] text-ink">Bots and storage</h3>
        <OtherAddOns />
      </Section>

      <Section
        id="estimate"
        tone="surface"
        title="Estimate your monthly bill"
        intro="Put in your team, the machines you’d run and any extra bots. The totals update as you type."
      >
        <CostEstimator />
      </Section>

      <Section id="discounts">
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[var(--radius-showcase)] border border-line bg-line md:grid-cols-2">
          <div className="flex flex-col bg-surface p-7 sm:p-9">
            <GraduationCap className="size-6 text-night" aria-hidden />
            <h2 className="heading mt-4 text-[24px] text-ink">Students use Daylinka free</h2>
            <p className="mt-3 max-w-[48ch] text-[15px] leading-relaxed text-ink-2">
              Sign up with a school email and the Student plan switches on: the student manager, tracker and planner, rooms for up to 100 people, one scheduled bot and 20
              cloud PC hours a month. We confirm the email once a year.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to="/register">Start free</ButtonLink>
              <ButtonLink to="/solutions/students" variant="secondary">
                Daylinka for students
              </ButtonLink>
            </div>
          </div>
          <div className="flex flex-col bg-surface p-7 sm:p-9">
            <HeartHandshake className="size-6 text-night" aria-hidden />
            <h2 className="heading mt-4 text-[24px] text-ink">Nonprofits and schools</h2>
            <p className="mt-3 max-w-[48ch] text-[15px] leading-relaxed text-ink-2">
              Registered nonprofits, schools and universities can ask for discounted Business pricing. Write to{' '}
              <a href={`mailto:${CONTACT.salesEmail}`} className="font-medium text-night underline decoration-night/30 underline-offset-2 hover:decoration-night">
                {CONTACT.salesEmail}
              </a>{' '}
              with your registration details and roughly how many people would use Daylinka. We reply {CONTACT.supportResponse}.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to="/company/contact" variant="secondary">
                Contact sales
              </ButtonLink>
              <ButtonLink to="/solutions/education" variant="secondary">
                Daylinka for teachers
              </ButtonLink>
            </div>
          </div>
        </div>
      </Section>

      <FaqSplit
        title="Billing questions"
        intro={
          <>
            Something we haven’t covered? Billing questions go to the same support team, who reply {CONTACT.supportResponse}.
          </>
        }
        items={faqs}
        links={[
          { to: '/support/contact', label: 'Contact support' },
          { to: '/legal/terms', label: 'Terms of service' },
        ]}
      />

      <section className="border-t border-line bg-paper">
        <Container width="narrow" className="py-14 text-center">
          <p className="text-[15.5px] leading-relaxed text-ink-2">
            Need single sign-on, directory sync, an audit log or data kept in a specific region?{' '}
            <Link to="/enterprise" className="font-semibold text-night hover:underline">
              See what Enterprise adds
            </Link>
          </p>
        </Container>
      </section>

      <CTABand
        title="Start free, and add seats when the team grows."
        text="Students are free for good. Personal and Business come with 14 days to try everything first."
        primary={{ to: '/register', label: 'Start free' }}
        secondary={{ to: '/company/contact', label: 'Talk to sales' }}
      />
    </>
  )
}
