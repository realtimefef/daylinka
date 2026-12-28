import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowUpRight, SearchX } from 'lucide-react'
import { Button, ButtonLink, Checkbox, Field, Input, Textarea, buttonClass } from '@/components/ui'
import { cn } from '@/lib/utils'
import { Checklist, Container, PageHero, Section, Tag, type Crumb } from '../blocks'
import { CONTACT } from '../contact'
import { usePageMeta } from '../usePageMeta'
import { formatDay } from './customers'
import { JOBS, formatPay, jobBySlug, regionLabel, type Job } from './jobs'
import { NumberedList, SentPanel, isEmail, isUrl, makeReference, simulateSend } from './parts'

const BASE_CRUMBS: Crumb[] = [{ to: '/', label: 'Home' }, { label: 'Company' }, { to: '/company/careers', label: 'Careers' }]

export default function JobPage() {
  const { slug } = useParams()
  const job = jobBySlug(slug)
  usePageMeta(job ? `${job.title}, careers` : 'Role not found', job ? job.summary : 'We couldn’t find that role. See every open role at Daylinka.')
  if (!job) return <JobNotFound slug={slug} />
  return <JobDetail key={job.slug} job={job} />
}

function JobDetail({ job }: { job: Job }) {
  const others = [...JOBS.filter((j) => j.slug !== job.slug && j.team === job.team), ...JOBS.filter((j) => j.team !== job.team)].slice(0, 3)
  const facts = [
    { term: 'Team', value: job.team },
    { term: 'Location', value: regionLabel(job.region) },
    { term: 'Type', value: job.type },
    { term: 'Pay range', value: formatPay(job) },
  ]

  return (
    <>
      <PageHero
        crumbs={[...BASE_CRUMBS, { label: job.title }]}
        title={job.title}
        lead={job.summary}
        actions={
          <>
            <a href="#apply" className={buttonClass('primary', 'lg')}>
              Apply for this role
            </a>
            <ButtonLink to="/company/careers#roles" variant="secondary" size="lg">
              See all open roles
            </ButtonLink>
          </>
        }
      >
        <dl className="grid max-w-[880px] grid-cols-2 gap-x-8 gap-y-5 border-t border-line pt-6 sm:grid-cols-4">
          {facts.map((f) => (
            <div key={f.term}>
              <dt className="text-[13px] text-ink-3">{f.term}</dt>
              <dd className="tnum mt-1 text-[15px] font-medium text-ink">{f.value}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      <Container className="grid grid-cols-1 gap-12 border-t border-line py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
        <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:order-last lg:self-start">
          <div className="rounded-[var(--radius-panel)] border border-line bg-surface p-6">
            <h2 className="heading text-[17px] text-ink">Role summary</h2>
            <dl className="mt-4 flex flex-col gap-3.5 text-[14px]">
              {[
                ...facts,
                { term: 'Overlap with the team', value: job.overlap },
                { term: 'Posted', value: formatDay(job.posted) },
              ].map((row) => (
                <div key={row.term}>
                  <dt className="text-ink-3">{row.term}</dt>
                  <dd className="tnum mt-0.5 text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
            <a href="#apply" className={buttonClass('primary', 'md', 'mt-6 w-full')}>
              Apply for this role
            </a>
          </div>
          <p className="px-1 text-[13.5px] leading-relaxed text-ink-3">
            Questions about the role? Write to{' '}
            <a href={`mailto:${CONTACT.careersEmail}`} className="break-all font-medium text-night underline underline-offset-2">
              {CONTACT.careersEmail}
            </a>{' '}
            and a person on the hiring team will answer.
          </p>
        </aside>

        <article className="min-w-0 max-w-[70ch]">
          <h2 className="heading text-[26px] text-ink">About the role</h2>
          {job.about.map((p) => (
            <p key={p.slice(0, 24)} className="mt-4 text-[16.5px] leading-[1.75] text-ink-2">
              {p}
            </p>
          ))}

          <h2 className="heading mt-14 text-[26px] text-ink">What you’ll do</h2>
          <Checklist items={job.responsibilities} className="mt-5 [&_li]:text-[16px] [&_li]:leading-relaxed" />

          <h2 className="heading mt-14 text-[26px] text-ink">What you’ll bring</h2>
          <Checklist items={job.requirements} className="mt-5 [&_li]:text-[16px] [&_li]:leading-relaxed" />

          <h2 className="heading mt-14 text-[26px] text-ink">Nice to have</h2>
          <ul className="mt-5 flex flex-col gap-2.5">
            {job.niceToHave.map((n) => (
              <li key={n} className="flex gap-2.5 text-[16px] leading-relaxed text-ink-2">
                <span aria-hidden className="mt-[11px] size-1.5 shrink-0 rounded-full bg-ink-3" />
                {n}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[15px] leading-relaxed text-ink-3">
            Nobody ticks every box, and these are not requirements. If most of this page sounds like you, please apply.
          </p>

          <h2 className="heading mt-14 text-[26px] text-ink">Pay and benefits</h2>
          <div className="mt-5 rounded-[var(--radius-panel)] border border-line bg-surface p-6">
            <p className="text-[13.5px] text-ink-3">Yearly pay range, in US dollars</p>
            <p className="tnum mt-1 text-[30px] font-bold leading-tight text-ink stretch-cond sm:text-[36px]">{formatPay(job)}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{job.pay.note}</p>
          </div>
          <p className="mt-5 text-[16px] leading-[1.75] text-ink-2">
            The role comes with the same benefits as every permanent role: health cover, 30 days of paid leave plus public holidays, two company rest weeks, 20 weeks of paid
            parental leave, a setup and learning budget, and a team gathering twice a year.{' '}
            <Link to="/company/careers#benefits" className="font-medium text-night underline decoration-night/30 underline-offset-2 hover:decoration-night">
              See all benefits
            </Link>
            .
          </p>

          <h2 className="heading mt-14 text-[26px] text-ink">How the process works</h2>
          <p className="mt-4 text-[16px] leading-[1.75] text-ink-2">
            Usually three to four weeks from start to finish. Every conversation happens in Daylinka’s own video rooms, in your time zone, and you can ask for adjustments at any
            stage.
          </p>
          <NumberedList items={job.process} className="mt-7" />
        </article>
      </Container>

      <section id="apply" aria-labelledby="apply-title" className="scroll-mt-20 border-y border-line bg-surface">
        <Container className="grid grid-cols-1 gap-12 py-16 sm:py-20 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 lg:py-24">
          <div>
            <h2 id="apply-title" className="display max-w-[16ch] text-[32px] text-ink sm:text-[40px]">
              Apply for this role
            </h2>
            <p className="mt-4 max-w-[48ch] text-[16px] leading-relaxed text-ink-2">
              It takes about five minutes. We don’t ask for a cover letter, only a short note if there is something you want us to know.
            </p>
            <ul className="mt-8 flex flex-col gap-4 text-[15px] text-ink-2">
              <li className="flex gap-3">
                <span className="tnum font-semibold text-night">10</span>
                <span>working days at most until you hear from a person, whatever the answer.</span>
              </li>
              <li className="flex gap-3">
                <span className="tnum font-semibold text-night">0</span>
                <span>unpaid work samples. Every exercise is paid at a flat rate.</span>
              </li>
            </ul>
            <p className="mt-8 max-w-[48ch] text-[14px] leading-relaxed text-ink-3">
              We use your application only to consider you for roles at Daylinka. Read the{' '}
              <Link to="/legal/privacy" className="font-medium text-night underline underline-offset-2">
                privacy policy
              </Link>{' '}
              for your rights, or write to {CONTACT.careersEmail} to have it deleted.
            </p>
          </div>
          <ApplyForm job={job} />
        </Container>
      </section>

      <Section id="other-roles" title="Other open roles" intro="Same values, same benefits, different problems to solve.">
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {others.map((j) => (
            <li
              key={j.slug}
              className="relative flex flex-col rounded-[var(--radius-panel)] border border-line bg-surface p-6 transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-night hover:border-ink-3/40"
            >
              <div className="flex flex-wrap gap-2">
                <Tag tone="night">{j.team}</Tag>
                <Tag>{regionLabel(j.region)}</Tag>
              </div>
              <h3 className="heading mt-4 text-[18px] text-ink">
                <Link to={`/company/careers/${j.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                  {j.title}
                </Link>
              </h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{j.summary}</p>
              <p className="tnum mt-auto flex items-center justify-between gap-2 pt-5 text-[13.5px] text-ink-3">
                {formatPay(j)}
                <ArrowUpRight className="size-4 text-night" aria-hidden />
              </p>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}

// ---------------------------------------------------------------------------
// Application form

const RESUME_TYPES = ['pdf', 'doc', 'docx', 'odt', 'rtf', 'txt']
const RESUME_MAX_BYTES = 10 * 1024 * 1024
const NOTE_MAX = 3000

interface Application {
  name: string
  email: string
  profile: string
  otherLink: string
  note: string
  keepOnFile: boolean
}

type ApplyField = 'name' | 'email' | 'profile' | 'otherLink' | 'resume' | 'note'
const FIELD_ORDER: ApplyField[] = ['name', 'email', 'profile', 'otherLink', 'resume', 'note']

function checkResume(file: File) {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!RESUME_TYPES.includes(ext)) return 'Use a PDF, Word (.doc or .docx), OpenDocument, RTF or plain text file.'
  if (file.size > RESUME_MAX_BYTES) return 'Choose a file under 10 MB.'
  return null
}

function validate(v: Application, resume: { name: string; problem: string | null } | null) {
  const errors: Partial<Record<ApplyField, string>> = {}
  if (v.name.trim().length < 2) errors.name = 'Enter your full name.'
  if (!v.email.trim()) errors.email = 'Enter your email address so we can reply.'
  else if (!isEmail(v.email)) errors.email = 'Enter an email address like name@example.com.'
  if (!v.profile.trim()) errors.profile = 'Add a link to your portfolio, GitHub or LinkedIn profile.'
  else if (!isUrl(v.profile)) errors.profile = 'Enter a full web address, like github.com/yourname.'
  if (v.otherLink.trim() && !isUrl(v.otherLink)) errors.otherLink = 'Enter a full web address, or leave this empty.'
  if (!resume) errors.resume = 'Attach your resume or CV.'
  else if (resume.problem) errors.resume = resume.problem
  if (v.note.length > NOTE_MAX) errors.note = `Keep your note under ${NOTE_MAX.toLocaleString('en-US')} characters. It is ${v.note.length.toLocaleString('en-US')} now.`
  return errors
}

function ApplyForm({ job }: { job: Job }) {
  const [values, setValues] = useState<Application>({ name: '', email: '', profile: '', otherLink: '', note: '', keepOnFile: false })
  const [resume, setResume] = useState<{ name: string; problem: string | null } | null>(null)
  const [attempted, setAttempted] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [reference, setReference] = useState('')
  const refs = useRef<Partial<Record<ApplyField, HTMLInputElement | HTMLTextAreaElement | null>>>({})

  const errors = attempted ? validate(values, resume) : {}
  const set = <K extends keyof Application>(key: K, value: Application[K]) => setValues((v) => ({ ...v, [key]: value }))
  const bind = (key: ApplyField) => (el: HTMLInputElement | HTMLTextAreaElement | null) => {
    refs.current[key] = el
  }

  const onResume = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // Only the file name is kept; the file itself never leaves the browser
    setResume(file ? { name: file.name, problem: checkResume(file) } : null)
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    setAttempted(true)
    const found = validate(values, resume)
    const first = FIELD_ORDER.find((f) => found[f])
    if (first) {
      refs.current[first]?.focus()
      return
    }
    setStatus('sending')
    await simulateSend()
    setReference(makeReference('APP'))
    setStatus('sent')
  }

  if (status === 'sent') {
    const firstName = values.name.trim().split(/\s+/)[0]
    return (
      <SentPanel title="Application sent" reference={reference} headingLevel="h3">
        <p>
          Thanks, {firstName}. Your application for <strong className="font-semibold text-ink">{job.title}</strong> is with the hiring team. Here is what happens next.
        </p>
        <NumberedList
          className="mt-6"
          items={[
            { title: 'A confirmation by email', text: `We send a copy of your application and this reference to ${values.email.trim()}.` },
            { title: 'A person reads it', text: 'Someone on the hiring team for this role reads every application and replies within ten working days, whatever the answer.' },
            { title: 'An intro call if it fits', text: `We suggest times for a thirty-minute call in your time zone. After that: ${job.process.slice(1).map((p) => p.title.toLowerCase()).join(', then ')}.` },
          ]}
        />
        <dl className="mt-8 grid grid-cols-1 gap-3 rounded-[var(--radius-control)] bg-surface p-4 text-[14px] sm:grid-cols-2">
          <div>
            <dt className="text-ink-3">Resume</dt>
            <dd className="mt-0.5 break-all text-ink">{resume?.name}</dd>
          </div>
          <div>
            <dt className="text-ink-3">Profile link</dt>
            <dd className="mt-0.5 break-all text-ink">{values.profile.trim()}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-ink-3">Other roles</dt>
            <dd className="mt-0.5 text-ink">{values.keepOnFile ? 'We may contact you about other roles that fit.' : 'Only considered for this role.'}</dd>
          </div>
        </dl>
        <ButtonLink to="/company/careers#roles" variant="secondary" className="mt-6">
          Back to open roles
        </ButtonLink>
      </SentPanel>
    )
  }

  const noteCount = values.note.length

  return (
    <form noValidate onSubmit={onSubmit} aria-labelledby="apply-title" className="rounded-[var(--radius-panel)] border border-line bg-paper p-5 sm:p-8">
      <p className="text-[13.5px] text-ink-3">All fields are required unless marked optional.</p>
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Full name" error={errors.name}>
          {(id) => <Input id={id} ref={bind('name')} autoComplete="name" value={values.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} />}
        </Field>
        <Field label="Email" error={errors.email}>
          {(id) => (
            <Input
              id={id}
              ref={bind('email')}
              type="email"
              autoComplete="email"
              inputMode="email"
              value={values.email}
              onChange={(e) => set('email', e.target.value)}
              aria-invalid={!!errors.email}
            />
          )}
        </Field>
        <Field label="Portfolio, GitHub or LinkedIn" hint="The link that best shows your work." error={errors.profile}>
          {(id) => (
            <Input
              id={id}
              ref={bind('profile')}
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="github.com/yourname"
              value={values.profile}
              onChange={(e) => set('profile', e.target.value)}
              aria-invalid={!!errors.profile}
            />
          )}
        </Field>
        <Field label="Another link" optional hint="A personal site, a talk or a project." error={errors.otherLink}>
          {(id) => (
            <Input
              id={id}
              ref={bind('otherLink')}
              type="url"
              inputMode="url"
              value={values.otherLink}
              onChange={(e) => set('otherLink', e.target.value)}
              aria-invalid={!!errors.otherLink}
            />
          )}
        </Field>
        <Field
          label="Resume or CV"
          className="sm:col-span-2"
          error={errors.resume}
          hint={resume && !resume.problem ? `Selected: ${resume.name}` : 'PDF, Word, OpenDocument, RTF or plain text, up to 10 MB.'}
        >
          {(id) => (
            <Input
              id={id}
              ref={bind('resume')}
              type="file"
              accept={RESUME_TYPES.map((t) => `.${t}`).join(',')}
              onChange={onResume}
              aria-invalid={!!errors.resume}
              className="h-auto cursor-pointer py-2 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-night-soft file:px-3 file:py-1.5 file:text-[13px] file:font-medium file:text-night"
            />
          )}
        </Field>
        <Field
          label="Anything you want us to know"
          optional
          className="sm:col-span-2"
          error={errors.note}
          hint={
            <span className="flex justify-between gap-4">
              <span>Why this role, a gap you want to explain, or an adjustment you need.</span>
              <span className={cn('tnum shrink-0', noteCount > NOTE_MAX && 'text-critical-text')}>
                {noteCount.toLocaleString('en-US')} / {NOTE_MAX.toLocaleString('en-US')}
              </span>
            </span>
          }
        >
          {(id) => <Textarea id={id} ref={bind('note')} rows={6} value={values.note} onChange={(e) => set('note', e.target.value)} aria-invalid={!!errors.note} />}
        </Field>
      </div>
      <Checkbox
        className="mt-6"
        checked={values.keepOnFile}
        onChange={(v) => set('keepOnFile', v)}
        label="You may contact me about other roles that fit my experience."
      />
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" size="lg" loading={status === 'sending'}>
          {status === 'sending' ? 'Sending application' : 'Send application'}
        </Button>
        <p className="text-[13px] text-ink-3" aria-live="polite">
          {status === 'sending' ? 'Sending your application…' : attempted && Object.keys(errors).length > 0 ? `${Object.keys(errors).length} ${Object.keys(errors).length === 1 ? 'field needs' : 'fields need'} attention.` : ''}
        </p>
      </div>
    </form>
  )
}

// ---------------------------------------------------------------------------

function JobNotFound({ slug }: { slug?: string }) {
  return (
    <>
      <PageHero
        crumbs={[...BASE_CRUMBS, { label: 'Role not found' }]}
        title="That role isn’t open"
        lead={
          <>
            There is no open role at{' '}
            <code className="break-all rounded bg-ink/[0.06] px-1.5 py-0.5 font-mono text-[0.88em] text-ink">/company/careers/{slug ?? ''}</code>. It may have been filled
            or closed, or the link may be mistyped. Every role we are hiring for right now is listed below.
          </>
        }
        actions={
          <>
            <ButtonLink to="/company/careers#roles" size="lg">
              See all open roles
            </ButtonLink>
            <a href={`mailto:${CONTACT.careersEmail}`} className={buttonClass('secondary', 'lg')}>
              Email the hiring team
            </a>
          </>
        }
        visual={
          <div aria-hidden className="grid place-items-center rounded-[var(--radius-showcase)] border border-dashed border-line bg-surface py-16">
            <SearchX className="size-14 text-ink-3" />
            <p className="tnum mt-4 text-[14px] text-ink-3">{JOBS.length} roles are open</p>
          </div>
        }
      />
      <Section tone="surface" title="Open roles">
        <ul className="divide-y divide-line border-y border-line">
          {JOBS.map((j) => (
            <li key={j.slug} className="flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <Link to={`/company/careers/${j.slug}`} className="heading text-[18px] text-ink hover:text-night hover:underline">
                {j.title}
              </Link>
              <span className="flex flex-wrap gap-2">
                <Tag tone="night">{j.team}</Tag>
                <Tag>{regionLabel(j.region)}</Tag>
              </span>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
