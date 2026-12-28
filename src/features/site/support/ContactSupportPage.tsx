import { useEffect, useMemo, useRef, useState, type FormEvent, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Clock3, Mail, Radio, Ticket } from 'lucide-react'
import { Button, ButtonLink, Field, Input, Select, Textarea } from '@/components/ui'
import { cn } from '@/lib/utils'
import { Container, PageHero } from '../blocks'
import { CONTACT } from '../contact'
import { PRODUCTS } from '../siteMap'
import { usePageMeta } from '../usePageMeta'
import { articleBySlug, readingMinutes, type HelpArticle } from './articles'
import { PRIORITIES, RESPONSE_TIMES, TOPICS, type Priority, type TopicId } from './contactTopics'
import { useDiagnostics, type DiagnosticRow } from './diagnostics'
import { searchArticles } from './search'

const REQUESTS_KEY = 'kairo-support-requests'
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DESCRIPTION_MIN = 20
const DESCRIPTION_MAX = 5000

const PRODUCT_OPTIONS = ['Not sure, or more than one', ...PRODUCTS.map((p) => p.name), 'Settings', 'Today page', 'Daylinka server (self-hosted)']

interface FormState {
  name: string
  email: string
  topic: TopicId | ''
  product: string
  priority: Priority
  subject: string
  description: string
  diagnostics: boolean
}

type FieldKey = 'name' | 'email' | 'topic' | 'subject' | 'description'
type Errors = Partial<Record<FieldKey, string>>

const EMPTY: FormState = {
  name: '',
  email: '',
  topic: '',
  product: PRODUCT_OPTIONS[0]!,
  priority: 'normal',
  subject: '',
  description: '',
  diagnostics: true,
}

function validate(f: FormState): Errors {
  const e: Errors = {}
  const name = f.name.trim()
  if (!name) e.name = 'Enter your name so we know who to reply to.'
  else if (name.length < 2 || name.length > 80) e.name = 'Use 2 to 80 characters for your name.'
  if (!f.email.trim()) e.email = 'Enter the email address we should reply to.'
  else if (!EMAIL.test(f.email.trim())) e.email = 'Enter a valid email address, like name@company.com.'
  if (!f.topic) e.topic = 'Choose the topic that fits best. Pick “Something else” if none do.'
  if (f.subject.trim().length < 4) e.subject = 'Add a short subject, at least 4 characters.'
  const d = f.description.trim().length
  if (d === 0) e.description = 'Describe what happened.'
  else if (d < DESCRIPTION_MIN) e.description = `Add a little more detail: at least ${DESCRIPTION_MIN} characters.`
  return e
}

const FIELD_ORDER: FieldKey[] = ['name', 'email', 'topic', 'subject', 'description']

interface Submitted {
  ticket: string
  form: FormState
  diagnostics: DiagnosticRow[]
}

function newTicketNumber() {
  return String(Date.now() % 1_000_000).padStart(6, '0')
}

function storeRequest(entry: Submitted) {
  try {
    const raw = localStorage.getItem(REQUESTS_KEY)
    const list = raw ? (JSON.parse(raw) as unknown[]) : []
    const { form, ticket, diagnostics } = entry
    localStorage.setItem(
      REQUESTS_KEY,
      JSON.stringify([{ ticket, at: new Date().toISOString(), topic: form.topic, priority: form.priority, subject: form.subject, diagnostics: form.diagnostics ? diagnostics : null }, ...list].slice(0, 20)),
    )
  } catch {
    // Storage blocked: the confirmation still shows
  }
}

export default function ContactSupportPage() {
  usePageMeta('Contact support', `Send a request to the Daylinka support team. We reply ${CONTACT.supportResponse}, with faster replies for urgent problems on Business and Enterprise plans.`)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [attempted, setAttempted] = useState(false)
  const [sending, setSending] = useState(false)
  const [submitted, setSubmitted] = useState<Submitted | null>(null)
  const diagnostics = useDiagnostics()

  const errors = useMemo(() => (attempted ? validate(form) : {}), [attempted, form])
  const errorKeys = FIELD_ORDER.filter((k) => errors[k])

  const refs = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    topic: useRef<HTMLSelectElement>(null),
    subject: useRef<HTMLInputElement>(null),
    description: useRef<HTMLTextAreaElement>(null),
  }
  const summaryRef = useRef<HTMLDivElement>(null)
  const doneRef = useRef<HTMLHeadingElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  useEffect(() => {
    if (submitted) doneRef.current?.focus()
  }, [submitted])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }))

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (sending) return
    setAttempted(true)
    const found = validate(form)
    if (Object.keys(found).length) {
      requestAnimationFrame(() => summaryRef.current?.focus())
      return
    }
    setSending(true)
    const snapshot = diagnostics
    timer.current = setTimeout(() => {
      const entry: Submitted = { ticket: newTicketNumber(), form: { ...form, name: form.name.trim(), email: form.email.trim() }, diagnostics: snapshot }
      storeRequest(entry)
      setSending(false)
      setSubmitted(entry)
      window.scrollTo({ top: 0 })
    }, 900)
  }

  function reset() {
    setForm({ ...EMPTY, name: submitted?.form.name ?? '', email: submitted?.form.email ?? '' })
    setAttempted(false)
    setSubmitted(null)
  }

  const topic = TOPICS.find((t) => t.id === form.topic)
  const suggested = useMemo(() => {
    const fromTopic = (topic?.articles ?? ['find-your-way-around', 'sync-across-devices', 'change-your-time-zone']).map((s) => articleBySlug(s)).filter((a): a is HelpArticle => !!a)
    const fromSubject = form.subject.trim().length >= 3 ? searchArticles(form.subject).slice(0, 2).map((h) => h.article) : []
    const seen = new Set<string>()
    return [...fromSubject, ...fromTopic].filter((a) => (seen.has(a.slug) ? false : (seen.add(a.slug), true))).slice(0, 4)
  }, [topic, form.subject])

  return (
    <>
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { to: '/support', label: 'Help center' }, { label: 'Contact support' }]}
        title="Contact support"
        lead={
          <>
            Tell us what’s going on and a member of our support team will reply {CONTACT.supportResponse}. You can also write to{' '}
            <a href={`mailto:${CONTACT.supportEmail}`} className="font-medium text-night underline underline-offset-2">
              {CONTACT.supportEmail}
            </a>
            .
          </>
        }
      />

      <Container className="grid grid-cols-1 gap-12 pb-20 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
        <div className="min-w-0">
          {submitted ? (
            <Confirmation submitted={submitted} headingRef={doneRef} onReset={reset} />
          ) : (
            <form noValidate onSubmit={onSubmit} className="rounded-[var(--radius-showcase)] border border-line bg-surface p-5 sm:p-8" aria-labelledby="request-title">
              <h2 id="request-title" className="heading text-[24px] text-ink">
                Your request
              </h2>
              <p className="mt-2 text-[14.5px] text-ink-2">All fields are required unless they say optional.</p>

              {errorKeys.length > 0 && (
                <div ref={summaryRef} tabIndex={-1} role="alert" className="mt-6 rounded-[var(--radius-panel)] border border-critical/40 bg-critical-soft p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-critical">
                  <p className="flex items-center gap-2 text-[15px] font-semibold text-critical-text">
                    <AlertTriangle className="size-4" aria-hidden />
                    {errorKeys.length === 1 ? 'Fix 1 thing to send your request' : `Fix ${errorKeys.length} things to send your request`}
                  </p>
                  <ul className="mt-2 flex flex-col gap-1 pl-6 text-[14px]">
                    {errorKeys.map((k) => (
                      <li key={k} className="list-disc text-ink-2">
                        <button type="button" onClick={() => refs[k].current?.focus()} className="text-left underline underline-offset-2 hover:text-ink">
                          {errors[k]}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="Your name" error={errors.name}>
                  {(id) => (
                    <Input id={id} ref={refs.name} autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} maxLength={80} />
                  )}
                </Field>
                <Field label="Email" error={errors.email} hint="We’ll reply to this address.">
                  {(id) => (
                    <Input
                      id={id}
                      ref={refs.email}
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={form.email}
                      onChange={(e) => set('email', e.target.value)}
                      aria-invalid={!!errors.email}
                      maxLength={254}
                    />
                  )}
                </Field>
                <Field label="Topic" error={errors.topic}>
                  {(id) => (
                    <Select id={id} ref={refs.topic} value={form.topic} onChange={(e) => set('topic', e.target.value as TopicId | '')} aria-invalid={!!errors.topic}>
                      <option value="">Choose a topic</option>
                      {TOPICS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label="Affected product" optional>
                  {(id) => (
                    <Select id={id} value={form.product} onChange={(e) => set('product', e.target.value)}>
                      {PRODUCT_OPTIONS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
              </div>

              <fieldset className="mt-6">
                <legend className="text-[13px] font-medium text-ink-2">How urgent is it?</legend>
                <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {PRIORITIES.map((p) => (
                    <label
                      key={p.id}
                      className={cn(
                        'flex cursor-pointer gap-3 rounded-[var(--radius-control)] border p-3.5 transition-colors',
                        form.priority === p.id ? 'border-night bg-night-soft/60' : 'border-line hover:border-ink-3/50',
                      )}
                    >
                      <input
                        type="radio"
                        name="priority"
                        value={p.id}
                        checked={form.priority === p.id}
                        onChange={() => set('priority', p.id)}
                        className="mt-1 size-4 shrink-0 accent-[var(--color-night)]"
                      />
                      <span>
                        <span className="block text-[14.5px] font-semibold text-ink">{p.label}</span>
                        <span className="mt-0.5 block text-[13.5px] leading-snug text-ink-2">{p.text}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {form.priority === 'urgent' && (
                  <p className="mt-3 flex gap-2 text-[13.5px] text-ink-2">
                    <Radio className="mt-0.5 size-4 shrink-0 text-night" aria-hidden />
                    <span>
                      If Daylinka is down for you, check the{' '}
                      <Link to="/status" className="font-medium text-night underline underline-offset-2">
                        status page
                      </Link>{' '}
                      too. We post updates there during an incident.
                    </span>
                  </p>
                )}
              </fieldset>

              <div className="mt-6 flex flex-col gap-5">
                <Field label="Subject" error={errors.subject} hint="A short summary, like “Camera not detected in the lobby”.">
                  {(id) => <Input id={id} ref={refs.subject} value={form.subject} onChange={(e) => set('subject', e.target.value)} aria-invalid={!!errors.subject} maxLength={120} />}
                </Field>
                <Field
                  label="What happened?"
                  error={errors.description}
                  hint={
                    <span className="flex flex-wrap justify-between gap-2">
                      <span>Say what you expected, what happened instead and the steps to see it. Never include passwords.</span>
                      <span className="tnum">
                        {form.description.length.toLocaleString('en-US')} / {DESCRIPTION_MAX.toLocaleString('en-US')}
                      </span>
                    </span>
                  }
                >
                  {(id) => (
                    <Textarea
                      id={id}
                      ref={refs.description}
                      rows={7}
                      value={form.description}
                      onChange={(e) => set('description', e.target.value)}
                      aria-invalid={!!errors.description}
                      maxLength={DESCRIPTION_MAX}
                    />
                  )}
                </Field>
              </div>

              <div className="mt-6 rounded-[var(--radius-panel)] border border-line bg-paper p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={form.diagnostics}
                    onChange={(e) => set('diagnostics', e.target.checked)}
                    className="mt-1 size-4 shrink-0 accent-[var(--color-night)]"
                    aria-describedby="diagnostics-help"
                  />
                  <span>
                    <span className="block text-[14.5px] font-semibold text-ink">Include diagnostics</span>
                    <span id="diagnostics-help" className="mt-0.5 block text-[13.5px] text-ink-2">
                      Technical details that help us reproduce the problem. Nothing from your workspace, like messages or tasks, is included.
                    </span>
                  </span>
                </label>
                {form.diagnostics && <DiagnosticsList rows={diagnostics} />}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button type="submit" size="lg" loading={sending}>
                  {sending ? 'Sending request' : 'Send request'}
                </Button>
                <p className="text-[13.5px] text-ink-3">We reply {CONTACT.supportResponse}.</p>
              </div>
              <p className="sr-only" aria-live="polite">
                {sending ? 'Sending your request' : ''}
              </p>
            </form>
          )}
        </div>

        <aside className="flex flex-col gap-6" aria-label="Before you send">
          <section aria-labelledby="suggested-title" className="rounded-[var(--radius-panel)] border border-line bg-surface p-5">
            <h2 id="suggested-title" className="text-[16px] font-semibold text-ink">
              {topic ? `Guides about ${topic.label.charAt(0).toLowerCase()}${topic.label.slice(1)}` : 'Guides that might help'}
            </h2>
            <p className="mt-1 text-[13.5px] text-ink-3">{topic ? 'These often answer it faster than a reply.' : 'Choose a topic to see the most relevant ones.'}</p>
            <ul className="mt-4 flex flex-col gap-3.5">
              {suggested.map((a) => (
                <li key={a.slug}>
                  <Link to={`/support/articles/${a.slug}`} className="text-[14.5px] font-medium text-night hover:underline">
                    {a.title}
                  </Link>
                  <p className="tnum mt-0.5 flex items-center gap-1 text-[12.5px] text-ink-3">
                    <Clock3 className="size-3" aria-hidden />
                    {readingMinutes(a)} min read
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="response-title" className="rounded-[var(--radius-panel)] border border-line bg-surface p-5">
            <h2 id="response-title" className="text-[16px] font-semibold text-ink">
              Response times
            </h2>
            <p className="mt-1 text-[13.5px] text-ink-3">Our targets for the first reply, by plan.</p>
            <dl className="mt-4 divide-y divide-line-soft">
              {RESPONSE_TIMES.map((r) => (
                <div key={r.plan} className="py-3 first:pt-0 last:pb-0">
                  <dt className="text-[14px] font-semibold text-ink">{r.plan}</dt>
                  <dd className="mt-1 text-[13.5px] text-ink-2">
                    <span className="block">First reply {r.firstReply}</span>
                    <span className="block">Urgent issues {r.urgent}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[13px] text-ink-3">
              See{' '}
              <Link to="/pricing" className="font-medium text-night underline underline-offset-2">
                pricing
              </Link>{' '}
              for what each plan includes.
            </p>
          </section>

          <section aria-labelledby="status-title" className="rounded-[var(--radius-panel)] border border-line bg-surface p-5">
            <h2 id="status-title" className="flex items-center gap-2 text-[16px] font-semibold text-ink">
              <Radio className="size-4 text-night" aria-hidden />
              Is something down?
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-2">
              The status page checks the API, realtime and the assistant from your browser and lists any incident in progress.
            </p>
            <ButtonLink to="/status" variant="secondary" size="sm" className="mt-4">
              View system status
            </ButtonLink>
          </section>

          <p className="flex items-start gap-2 text-[13.5px] text-ink-3">
            <Mail className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              Security issue? Write to{' '}
              <a href={`mailto:${CONTACT.securityEmail}`} className="break-all font-medium text-night underline underline-offset-2">
                {CONTACT.securityEmail}
              </a>{' '}
              instead so it reaches the right team.
            </span>
          </p>
        </aside>
      </Container>
    </>
  )
}

function DiagnosticsList({ rows }: { rows: DiagnosticRow[] }) {
  return (
    <div className="mt-4 border-t border-line pt-4">
      <p className="text-[13px] font-medium text-ink-2">What we’d attach</p>
      <dl className="mt-2 grid grid-cols-1 gap-x-6 gap-y-2 text-[13.5px] sm:grid-cols-[auto_minmax(0,1fr)]">
        {rows.map((r) => (
          <div key={r.label} className="contents">
            <dt className="text-ink-3">{r.label}</dt>
            <dd className="tnum break-words text-ink">{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Confirmation({ submitted, headingRef, onReset }: { submitted: Submitted; headingRef: RefObject<HTMLHeadingElement | null>; onReset: () => void }) {
  const { form, ticket, diagnostics } = submitted
  const topic = TOPICS.find((t) => t.id === form.topic)
  const priority = PRIORITIES.find((p) => p.id === form.priority)
  return (
    <section className="rounded-[var(--radius-showcase)] border border-line bg-surface p-5 sm:p-8" aria-labelledby="sent-title">
      <span className="grid size-12 place-items-center rounded-full bg-good-soft text-good-text">
        <CheckCircle2 className="size-6" aria-hidden />
      </span>
      <h2 id="sent-title" ref={headingRef} tabIndex={-1} className="heading mt-5 text-[28px] text-ink focus:outline-none">
        Request received
      </h2>
      <p className="mt-3 max-w-[60ch] text-[16px] leading-relaxed text-ink-2">
        Thanks, {form.name.split(' ')[0]}. Your ticket number is{' '}
        <strong className="tnum inline-flex items-center gap-1 text-ink">
          <Ticket className="size-4" aria-hidden />#{ticket}
        </strong>
        . We’ll email you at <strong className="break-all text-ink">{form.email}</strong> {CONTACT.supportResponse}.
      </p>

      <h3 className="heading mt-8 text-[18px] text-ink">What happens next</h3>
      <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-[15px] leading-relaxed text-ink-2">
        <li>A support specialist reads your request and checks whether it’s linked to a known issue.</li>
        <li>
          We reply by email. Answer that email to add details or screenshots, and mention <span className="tnum">#{ticket}</span> if you write to us
          separately.
        </li>
        <li>
          If it turns out to be a wider problem, we post updates on the{' '}
          <Link to="/status" className="font-medium text-night underline underline-offset-2">
            status page
          </Link>{' '}
          until it’s fixed.
        </li>
      </ol>

      <h3 className="heading mt-8 text-[18px] text-ink">Your request</h3>
      <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-[14.5px] sm:grid-cols-[auto_minmax(0,1fr)]">
        <dt className="text-ink-3">Subject</dt>
        <dd className="break-words text-ink">{form.subject}</dd>
        <dt className="text-ink-3">Topic</dt>
        <dd className="text-ink">{topic?.label}</dd>
        <dt className="text-ink-3">Product</dt>
        <dd className="text-ink">{form.product}</dd>
        <dt className="text-ink-3">Priority</dt>
        <dd className="text-ink">{priority?.label}</dd>
        <dt className="text-ink-3">Diagnostics</dt>
        <dd className="text-ink">{form.diagnostics ? `Included (${diagnostics.map((d) => d.label.toLowerCase()).join(', ')})` : 'Not included'}</dd>
      </dl>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button variant="secondary" onClick={onReset}>
          Send another request
        </Button>
        <ButtonLink to="/support" variant="ghost">
          Back to the help center
        </ButtonLink>
      </div>
    </section>
  )
}
