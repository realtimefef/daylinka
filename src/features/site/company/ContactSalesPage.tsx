import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Clock3, Mail, ShieldCheck } from 'lucide-react'
import { Button, ButtonLink, Checkbox, Field, Input, Select, Textarea } from '@/components/ui'
import { cn } from '@/lib/utils'
import { Checklist, Container, FAQ, PageHero, RelatedLinks, Section, Steps } from '../blocks'
import { CONTACT } from '../contact'
import { COMPANY, LEGAL, PRODUCTS, PRODUCT_GROUPS, TOP_LINKS } from '../siteMap'
import { usePageMeta } from '../usePageMeta'
import { NumberedList, SentPanel, isEmail, makeReference, simulateSend } from './parts'

const TEAM_SIZES = ['1 to 49 people', '50 to 199 people', '200 to 499 people', '500 to 1,999 people', '2,000 people or more']
const REGIONS = ['North America', 'Latin America', 'Europe', 'Middle East and Africa', 'East and Southeast Asia', 'Australia and New Zealand']
const NOT_SURE = 'not-sure'
const MESSAGE_MAX = 2000

interface Enquiry {
  name: string
  email: string
  company: string
  size: string
  region: string
  interests: string[]
  message: string
}

type EnquiryField = 'name' | 'email' | 'company' | 'size' | 'region' | 'interests' | 'message'
const FIELD_ORDER: EnquiryField[] = ['name', 'email', 'company', 'size', 'region', 'interests', 'message']

const groupId = (title: string) => `interest-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

function validate(v: Enquiry) {
  const errors: Partial<Record<EnquiryField, string>> = {}
  if (v.name.trim().length < 2) errors.name = 'Enter your full name.'
  if (!v.email.trim()) errors.email = 'Enter your work email so we can reply.'
  else if (!isEmail(v.email)) errors.email = 'Enter an email address like name@company.com.'
  if (!v.company.trim()) errors.company = 'Enter the name of your company or organization.'
  if (!v.size) errors.size = 'Choose roughly how many people would use Daylinka.'
  if (!v.region) errors.region = 'Choose where most of your team is, so the right person replies.'
  if (v.interests.length === 0) errors.interests = 'Choose at least one product, or “Not sure yet”.'
  if (v.message.length > MESSAGE_MAX) errors.message = `Keep your message under ${MESSAGE_MAX.toLocaleString('en-US')} characters. It is ${v.message.length.toLocaleString('en-US')} now.`
  return errors
}

export default function ContactSalesPage() {
  usePageMeta(
    'Contact sales',
    'Talk to Daylinka about plans for teams of 50 or more, security reviews and pilots. A product specialist replies within one business day.',
  )

  return (
    <>
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Company' }, { label: 'Contact sales' }]}
        title="Plan Daylinka for your whole organization"
        lead={`For teams of 50 or more, security reviews and pilots. Tell us a little about your team and a product specialist will reply ${CONTACT.supportResponse}.`}
      >
        <ul className="flex flex-wrap gap-x-7 gap-y-3 text-[14px] text-ink-2">
          <li className="flex items-center gap-2">
            <Clock3 className="size-4 text-night" aria-hidden />
            Replies {CONTACT.supportResponse}
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-night" aria-hidden />
            Security questionnaires welcome
          </li>
          <li className="flex items-center gap-2">
            <Mail className="size-4 text-night" aria-hidden />
            <a href={`mailto:${CONTACT.salesEmail}`} className="font-medium text-night underline decoration-night/30 underline-offset-2 hover:decoration-night">
              {CONTACT.salesEmail}
            </a>
          </li>
        </ul>
      </PageHero>

      <section className="border-y border-line bg-surface">
        <Container className="grid grid-cols-1 gap-12 py-14 sm:py-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:gap-14 lg:py-20">
          <SalesForm />
          <aside className="flex flex-col gap-10">
            <div>
              <h2 className="heading text-[20px] text-ink">What a first call covers</h2>
              <Checklist
                className="mt-4"
                items={[
                  'How your teams work today, and which tools you hope to replace',
                  'A live walk-through of the products you picked, in a real workspace',
                  'Plans and pricing for your size, and how billing works',
                  'Security, data handling and where your data is hosted',
                  'What a pilot would look like, and how you would measure it',
                ]}
              />
              <p className="mt-4 text-[14px] text-ink-3">Thirty minutes, on a video call in your time zone. No slide deck unless you ask for one.</p>
            </div>
            <div className="border-t border-line pt-8">
              <h2 className="heading text-[20px] text-ink">Security reviews and pilots</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
                We answer security questionnaires and share our documentation before you sign anything. Pilots run on the same service as every other workspace, so what you
                review is what you get.
              </p>
              <ul className="mt-4 flex flex-col gap-2 text-[15px]">
                {[
                  { to: '/legal/security', label: 'Security overview' },
                  { to: '/legal/dpa', label: 'Data processing addendum' },
                  { to: '/legal/privacy', label: 'Privacy policy' },
                ].map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="font-medium text-night underline decoration-night/30 underline-offset-2 hover:decoration-night">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[var(--radius-panel)] bg-night-soft p-6">
              <h2 className="heading text-[20px] text-ink">Already using Daylinka?</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
                For help with your account, a workspace or a bill, our support team is the fastest route. They also reply {CONTACT.supportResponse}.
              </p>
              <ButtonLink to="/support/contact" variant="secondary" className="mt-4">
                Contact support
              </ButtonLink>
            </div>
          </aside>
        </Container>
      </section>

      <Section id="pilot" title="How a pilot works" intro="Most larger teams start with a thirty-day pilot for one group of people, with success measures agreed before it begins.">
        <Steps
          items={[
            { title: 'Agree the goal', text: 'Pick one problem, such as stand-ups across time zones or interview feedback that arrives late, and decide how you will measure it.' },
            { title: 'Set up one team', text: 'We help you invite the pilot team, bring in what you need and set up the first rooms, bots or reports together.' },
            { title: 'Run it for thirty days', text: 'Your team uses Daylinka for real work. We check in every week and fix whatever gets in the way.' },
            { title: 'Decide with the numbers', text: 'We review the measures you chose at the start. If it didn’t work, you leave with your data exported and no hard feelings.' },
          ]}
        />
      </Section>

      <Section tone="surface" id="questions" title="Questions before you write">
        <FAQ
          items={[
            {
              q: 'Do I need to talk to sales to use Daylinka?',
              a: (
                <>
                  No. Most teams start on their own with the free Student plan or a 14-day trial of Personal or Business. This form is for teams of about 50 or more, or anyone who
                  needs a security review, a signed agreement or invoicing. See{' '}
                  <Link to="/pricing" className="font-medium text-night underline underline-offset-2">
                    pricing
                  </Link>{' '}
                  for the self-serve plans.
                </>
              ),
            },
            {
              q: 'Where is our data hosted?',
              a: (
                <>
                  Daylinka runs on Render, a cloud hosting provider. Each deployment runs in a single hosting region, and Enterprise agreements name that region in writing. The{' '}
                  <Link to="/legal/security" className="font-medium text-night underline underline-offset-2">
                    security overview
                  </Link>{' '}
                  explains how data is stored, encrypted and backed up.
                </>
              ),
            },
            {
              q: 'Will you sign our data processing agreement?',
              a: (
                <>
                  Our{' '}
                  <Link to="/legal/dpa" className="font-medium text-night underline underline-offset-2">
                    data processing addendum
                  </Link>{' '}
                  covers every paid workspace. Enterprise customers can review it with us, and we will look at your own agreement during the security review.
                </>
              ),
            },
            {
              q: 'Can we pay by invoice?',
              a: 'Yes, on annual Business and Enterprise agreements. Monthly plans are paid by card.',
            },
            {
              q: 'We are a school, university or nonprofit. Is there anything different?',
              a: 'Students use Daylinka for free on the Student plan. If you are buying for a school, university or nonprofit, say so in your message and we will talk through the options on the call.',
            },
            {
              q: 'Can we try Daylinka before a call?',
              a: 'Of course. Open the demo workspace from any page, or start a free workspace and invite a few colleagues. Everything you set up carries over if you upgrade later.',
            },
          ]}
        />
      </Section>

      <Section title="Read before your call">
        <RelatedLinks
          items={[
            ...TOP_LINKS.filter((l) => l.to === '/pricing' || l.to === '/enterprise'),
            ...LEGAL.filter((l) => l.to === '/legal/security'),
            ...COMPANY.filter((l) => l.to === '/company/customers'),
          ]}
          columns={2}
        />
      </Section>
    </>
  )
}

function SalesForm() {
  const [values, setValues] = useState<Enquiry>({ name: '', email: '', company: '', size: '', region: '', interests: [], message: '' })
  const [attempted, setAttempted] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [reference, setReference] = useState('')
  const refs = useRef<Partial<Record<EnquiryField, HTMLElement | null>>>({})
  const interestsRef = useRef<HTMLFieldSetElement>(null)

  const errors = attempted ? validate(values) : {}
  const errorCount = Object.keys(errors).length
  const set = <K extends keyof Enquiry>(key: K, value: Enquiry[K]) => setValues((v) => ({ ...v, [key]: value }))
  const bind = (key: EnquiryField) => (el: HTMLElement | null) => {
    refs.current[key] = el
  }

  const toggleInterest = (slug: string, on: boolean) => {
    setValues((v) => {
      let next = on ? [...v.interests, slug] : v.interests.filter((i) => i !== slug)
      // "Not sure yet" and specific products are mutually exclusive
      if (on && slug === NOT_SURE) next = [NOT_SURE]
      else if (on) next = next.filter((i) => i !== NOT_SURE)
      return { ...v, interests: next }
    })
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    setAttempted(true)
    const found = validate(values)
    const first = FIELD_ORDER.find((f) => found[f])
    if (first === 'interests') {
      interestsRef.current?.querySelector('input')?.focus()
      return
    }
    if (first) {
      refs.current[first]?.focus()
      return
    }
    setStatus('sending')
    await simulateSend()
    setReference(makeReference('SAL'))
    setStatus('sent')
  }

  if (status === 'sent') {
    const picked = values.interests.includes(NOT_SURE)
      ? 'Not sure yet'
      : PRODUCTS.filter((p) => values.interests.includes(p.slug))
          .map((p) => p.name)
          .join(', ')
    return (
      <div>
        <SentPanel title={`Thanks, ${values.name.trim().split(/\s+/)[0]}. We’ve got it.`} reference={reference}>
          <p>Here is what happens next.</p>
          <NumberedList
            className="mt-5"
            items={[
              {
                title: 'A reply from a person',
                text: `A product specialist who looks after ${values.region} reads your note and replies to ${values.email.trim()} ${CONTACT.supportResponse}.`,
              },
              {
                title: 'A thirty-minute call',
                text: 'We learn how your teams work today and show the parts of Daylinka you picked, in a real workspace.',
              },
              {
                title: 'A security review, if you need one',
                text: 'We send our security overview and data processing addendum, and answer your questionnaire.',
              },
              {
                title: 'A pilot with clear goals',
                text: 'If it looks like a fit, a thirty-day pilot for one team, with measures agreed in writing before it starts.',
              },
            ]}
          />
          <dl className="mt-8 grid grid-cols-1 gap-3 rounded-[var(--radius-control)] bg-surface p-4 text-[14px] sm:grid-cols-2">
            <div>
              <dt className="text-ink-3">Company</dt>
              <dd className="mt-0.5 text-ink">{values.company.trim()}</dd>
            </div>
            <div>
              <dt className="text-ink-3">Team size</dt>
              <dd className="tnum mt-0.5 text-ink">{values.size}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-ink-3">Interested in</dt>
              <dd className="mt-0.5 text-ink">{picked}</dd>
            </div>
          </dl>
          <p className="mt-6 text-[14px] text-ink-3">
            Need to add something? Write to{' '}
            <a href={`mailto:${CONTACT.salesEmail}?subject=${encodeURIComponent(reference)}`} className="font-medium text-night underline underline-offset-2">
              {CONTACT.salesEmail}
            </a>{' '}
            with your reference in the subject.
          </p>
        </SentPanel>
      </div>
    )
  }

  const messageCount = values.message.length

  return (
    <div>
      <h2 id="sales-form-title" className="display text-[28px] text-ink sm:text-[34px]">
        Tell us about your team
      </h2>
      <p className="mt-3 max-w-[60ch] text-[15.5px] leading-relaxed text-ink-2">
        The more we know, the more useful the first call will be. All fields are required unless marked optional.
      </p>
      <form noValidate onSubmit={onSubmit} aria-labelledby="sales-form-title" className="mt-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Full name" error={errors.name}>
            {(id) => <Input id={id} ref={bind('name')} autoComplete="name" value={values.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} />}
          </Field>
          <Field label="Work email" error={errors.email}>
            {(id) => (
              <Input
                id={id}
                ref={bind('email')}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="name@company.com"
                value={values.email}
                onChange={(e) => set('email', e.target.value)}
                aria-invalid={!!errors.email}
              />
            )}
          </Field>
          <Field label="Company or organization" error={errors.company} className="sm:col-span-2">
            {(id) => (
              <Input
                id={id}
                ref={bind('company')}
                autoComplete="organization"
                value={values.company}
                onChange={(e) => set('company', e.target.value)}
                aria-invalid={!!errors.company}
              />
            )}
          </Field>
          <Field label="Team size" hint="Roughly how many people would use Daylinka." error={errors.size}>
            {(id) => (
              <Select id={id} ref={bind('size')} value={values.size} onChange={(e) => set('size', e.target.value)} aria-invalid={!!errors.size}>
                <option value="">Choose a size</option>
                {TEAM_SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Region" hint="Where most of your team works." error={errors.region}>
            {(id) => (
              <Select id={id} ref={bind('region')} value={values.region} onChange={(e) => set('region', e.target.value)} aria-invalid={!!errors.region}>
                <option value="">Choose a region</option>
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>

        <fieldset
          ref={interestsRef}
          aria-describedby={errors.interests ? 'interests-error' : undefined}
          className={cn('mt-7 rounded-[var(--radius-panel)] border bg-paper p-5', errors.interests ? 'border-critical' : 'border-line')}
        >
          <legend className="px-1 text-[13px] font-medium text-ink-2">What are you interested in?</legend>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {PRODUCT_GROUPS.map((g) => (
              <div key={g.title} role="group" aria-labelledby={groupId(g.title)}>
                <p id={groupId(g.title)} className="text-[12.5px] font-semibold text-ink-3">
                  {g.title}
                </p>
                <div className="mt-2.5 flex flex-col gap-2">
                  {PRODUCTS.filter((p) => p.group === g.title).map((p) => (
                    <Checkbox key={p.slug} checked={values.interests.includes(p.slug)} onChange={(on) => toggleInterest(p.slug, on)} label={p.name} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 border-t border-line pt-4">
            <Checkbox checked={values.interests.includes(NOT_SURE)} onChange={(on) => toggleInterest(NOT_SURE, on)} label="Not sure yet, I’d like advice" />
          </div>
          {errors.interests && (
            <p id="interests-error" className="mt-3 text-[12.5px] text-critical-text" role="alert">
              {errors.interests}
            </p>
          )}
        </fieldset>

        <Field
          label="Anything else we should know"
          optional
          className="mt-7"
          error={errors.message}
          hint={
            <span className="flex justify-between gap-4">
              <span>Your goals, timeline, or questions from your security team.</span>
              <span className={cn('tnum shrink-0', messageCount > MESSAGE_MAX && 'text-critical-text')}>
                {messageCount.toLocaleString('en-US')} / {MESSAGE_MAX.toLocaleString('en-US')}
              </span>
            </span>
          }
        >
          {(id) => <Textarea id={id} ref={bind('message')} rows={5} value={values.message} onChange={(e) => set('message', e.target.value)} aria-invalid={!!errors.message} />}
        </Field>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
          <Button type="submit" size="lg" loading={status === 'sending'}>
            {status === 'sending' ? 'Sending' : 'Send to sales'}
          </Button>
          <p className="text-[13px] text-ink-3" aria-live="polite">
            {status === 'sending'
              ? 'Sending your message…'
              : errorCount > 0
                ? `${errorCount} ${errorCount === 1 ? 'field needs' : 'fields need'} attention.`
                : `We reply ${CONTACT.supportResponse}.`}
          </p>
        </div>
        <p className="mt-6 text-[13px] leading-relaxed text-ink-3">
          We use these details only to reply and to prepare for the call. See the{' '}
          <Link to="/legal/privacy" className="font-medium text-night underline underline-offset-2">
            privacy policy
          </Link>{' '}
          for how we handle them.
        </p>
      </form>
    </div>
  )
}
