import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Clock3, MessageSquareText, PenLine, Repeat, Rocket, Wrench } from 'lucide-react'
import { Button, Field, Select, buttonClass } from '@/components/ui'
import { CTABand, Callout, Checklist, Container, FAQ, FeatureGrid, PageHero, Section, Spotlight, Stats, Steps, Tag } from '../blocks'
import { CONTACT } from '../contact'
import { usePageMeta } from '../usePageMeta'
import { HIRING_STEPS, JOBS, REGIONS, TEAMS, formatPay, regionLabel, type Region, type Team } from './jobs'
import { FilterChips, useFilterParams } from './parts'
import { TeamClock, WeekRhythm } from './visuals'

type TeamFilter = Team | 'all'
type RegionFilter = Region | 'all'

const VALUES = [
  { icon: PenLine, title: 'Write it down', text: 'Decisions, plans and progress live in writing, so people in any time zone can catch up without a meeting and nobody depends on memory.' },
  { icon: Clock3, title: 'Respect the clock', text: 'Your working hours are yours to set. Meetings that need everyone stay inside the shared overlap, and evenings stay evenings.' },
  { icon: Rocket, title: 'Ship the small version', text: 'We would rather put a smaller, finished thing in front of customers this week than a perfect plan in front of ourselves next quarter.' },
  { icon: Wrench, title: 'Own it end to end', text: 'The people who build a feature also watch it in production, answer questions about it and decide when it is done.' },
  { icon: MessageSquareText, title: 'Say it plainly', text: 'In the product, in code review and in hard conversations: short sentences, clear reasons, no hedging and no jargon.' },
  { icon: Repeat, title: 'Use what we build', text: 'We run the company on Daylinka, from interviews to on-call. If something annoys us, it is probably annoying our customers too.' },
]

const BENEFITS: { title: string; items: string[] }[] = [
  {
    title: 'Health and rest',
    items: [
      'Health cover for you and your dependants, or a monthly allowance where a good local plan isn’t available',
      '30 days of paid leave, plus the public holidays where you live',
      'Two company-wide rest weeks a year',
      '20 weeks of fully paid parental leave for every parent',
    ],
  },
  {
    title: 'Pay and ownership',
    items: ['A pay range published on every role', 'Equity for every permanent role', 'Retirement contributions where a local scheme exists', 'A pay review every year, with the reasons in writing'],
  },
  {
    title: 'Your setup',
    items: ['A laptop of your choice, replaced every three years', 'A $1,500 budget for your desk, chair and screen', 'A $100 monthly allowance for internet or a coworking space'],
  },
  {
    title: 'Learning',
    items: [
      'A $1,500 yearly budget for courses, books and conferences',
      'Four build days a year to work on anything that helps customers',
      'Monthly one-to-ones with written goals you set together',
    ],
  },
  {
    title: 'Together',
    items: ['A team gathering twice a year, with travel paid', 'Two paid volunteering days a year', 'Coworking days whenever two or more teammates live nearby'],
  },
]

export default function CareersPage() {
  usePageMeta(
    'Careers',
    'Open roles at Daylinka, a remote-first team in fourteen countries. Our values, benefits, published pay ranges and how our hiring process works.',
  )
  const [params, updateParams] = useFilterParams()
  const team: TeamFilter = TEAMS.find((t) => t === params.get('team')) ?? 'all'
  const region: RegionFilter = REGIONS.find((r) => r === params.get('location')) ?? 'all'

  const update = (key: 'team' | 'location', value: string) => updateParams({ [key]: value === 'all' ? null : value })
  const countRef = useRef<HTMLParagraphElement>(null)
  // The button that called this disappears once filters are clear, so keep focus nearby
  const clearFilters = () => {
    updateParams({ team: null, location: null })
    countRef.current?.focus()
  }

  // Roles open anywhere match every location
  const inRegion = (r: Region) => region === 'all' || r === region || r === 'Anywhere'
  const shown = JOBS.filter((j) => (team === 'all' || j.team === team) && inRegion(j.region))
  const filtered = team !== 'all' || region !== 'all'

  return (
    <>
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Company' }, { label: 'Careers' }]}
        title="Help build the clock other teams run on"
        lead="We are a remote-first team of thirty-eight in fourteen countries. We write things down, protect each other’s evenings and use what we build every day. If that sounds like the way you want to work, we would like to hear from you."
        actions={
          <>
            <a href="#roles" className={buttonClass('primary', 'lg')}>
              See <span className="tnum">{JOBS.length}</span> open roles
            </a>
            <a href="#hiring" className={buttonClass('secondary', 'lg')}>
              How we hire
            </a>
          </>
        }
        visual={<TeamClock />}
      />

      <section aria-label="The team in numbers" className="border-y border-line bg-surface">
        <Container className="py-12 sm:py-14">
          <Stats
            items={[
              { value: '38', label: 'people on the team' },
              { value: '14', label: 'countries we work from' },
              { value: String(JOBS.length), label: 'roles open right now' },
              { value: '10', label: 'working days at most to hear back on an application' },
            ]}
          />
        </Container>
      </section>

      <Section id="values" title="What we value" intro="Six habits we hire for and hold each other to. They show up in code review, in customer calls and in how we plan a week.">
        <FeatureGrid items={VALUES} />
      </Section>

      <Section tone="surface" id="how-we-work" title="How the work actually works">
        <Spotlight
          title="Async by default, together on purpose"
          text={
            <>
              <p>
                Each day starts with a short written report instead of a call. Most of the team shares two hours, 13:00 to 15:00 GMT+0, for the conversations that need
                everyone; the rest of the day is yours to arrange around your life.
              </p>
              <p className="mt-3">
                Wednesdays have no meetings at all. Fridays end with thirty minutes of demos, recorded for anyone whose day is already over.
              </p>
            </>
          }
          points={['You set your own working hours', 'On-call is shared fairly and paid extra', 'Managers write goals with you, not for you']}
          visual={<WeekRhythm />}
          link={{ to: '/company/about#how-we-work', label: 'More about how we work' }}
        />
      </Section>

      <Section
        id="benefits"
        title="Benefits"
        intro="The same benefits for every permanent role, wherever you live. Where a local law or custom gives you more, you get the more generous version."
      >
        <div className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => (
            <div key={b.title} className="border-t border-line pt-6">
              <h3 className="heading text-[19px] text-ink">{b.title}</h3>
              <Checklist items={b.items} className="mt-4" />
            </div>
          ))}
          <div className="rounded-[var(--radius-panel)] bg-night-soft p-6 sm:col-span-2 lg:col-span-1">
            <h3 className="heading text-[19px] text-ink">Pay you can see</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              Every role lists its full pay range. Everyone hired into a role in the same region is paid from the same range, and your offer explains where you landed in it and
              why.
            </p>
          </div>
        </div>
      </Section>

      <Section tone="surface" id="hiring" title="How hiring works" intro="Four steps, usually three to four weeks from application to offer. We tell you what is coming at every stage.">
        <Steps items={HIRING_STEPS} />
        <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Callout title="Adjustments are welcome">
            Tell us what would help, such as more time, captions or a different format, by writing to{' '}
            <a href={`mailto:${CONTACT.careersEmail}`} className="font-medium text-night underline underline-offset-2">
              {CONTACT.careersEmail}
            </a>
            . You don’t need to explain why.
          </Callout>
          <Callout title="Work samples are paid">
            Every work sample is paid at a flat rate agreed before you start, whether or not you get the job. Nobody does free work for us.
          </Callout>
          <Callout title="Feedback if you ask">
            If we don’t move forward after a work sample or interviews, we will share the main reasons when you ask for them.
          </Callout>
        </div>
      </Section>

      <Section id="roles" title="Open roles" intro="Every role is remote and lists its pay range. Roles open anywhere show up whichever location you pick.">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-medium text-ink-2">
              Team
            </span>
            <FilterChips<TeamFilter>
              label="Filter roles by team"
              value={team}
              onChange={(v) => update('team', v)}
              countLabel="roles"
              options={[
                { value: 'all', label: 'All teams', count: JOBS.filter((j) => inRegion(j.region)).length },
                ...TEAMS.map((t) => ({ value: t, label: t, count: JOBS.filter((j) => j.team === t && inRegion(j.region)).length })),
              ]}
            />
          </div>
          <Field label="Where you live" className="w-full sm:w-72 lg:shrink-0">
            {(id) => (
              <Select id={id} value={region} onChange={(e) => update('location', e.target.value)}>
                <option value="all">All locations</option>
                {REGIONS.filter((r) => r !== 'Anywhere').map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <p ref={countRef} tabIndex={-1} aria-live="polite" className="tnum rounded-sm text-[14px] text-ink-3">
            {filtered ? `${shown.length} of ${JOBS.length} roles match` : `${JOBS.length} open roles`}
          </p>
          {filtered && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>

        {shown.length > 0 ? (
          <ul className="divide-y divide-line border-b border-line">
            {shown.map((j) => (
              <li
                key={j.slug}
                className="group relative grid grid-cols-1 gap-3 py-6 transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-night md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-8"
              >
                <div className="min-w-0">
                  <h3 className="heading text-[19px] text-ink group-hover:text-night">
                    <Link to={`/company/careers/${j.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                      {j.title}
                    </Link>
                  </h3>
                  <p className="mt-1.5 max-w-[70ch] text-[14.5px] leading-relaxed text-ink-2">{j.summary}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 md:max-w-[340px] md:justify-end">
                  <Tag tone="night">{j.team}</Tag>
                  <Tag>{regionLabel(j.region)}</Tag>
                  <span className="tnum w-full text-[13.5px] text-ink-3 md:text-right">{formatPay(j)}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-start gap-4 border-b border-line py-12">
            <p className="heading text-[19px] text-ink">No open roles match those filters right now</p>
            <p className="max-w-[60ch] text-[15px] text-ink-2">
              Try another team or location, or write to us about the work you’d like to do. New roles open every few weeks.
            </p>
            <Button variant="secondary" onClick={clearFilters}>
              Show all roles
            </Button>
          </div>
        )}

        <div className="mt-10 rounded-[var(--radius-panel)] border border-line bg-surface p-6 sm:flex sm:items-center sm:justify-between sm:gap-8">
          <div>
            <h3 className="heading text-[18px] text-ink">Don’t see your role?</h3>
            <p className="mt-1.5 max-w-[62ch] text-[15px] text-ink-2">
              Write to us about the work you would like to do and why Daylinka. We keep every note and get in touch when something fits.
            </p>
          </div>
          <a href={`mailto:${CONTACT.careersEmail}`} className={buttonClass('secondary', 'md', 'mt-4 shrink-0 sm:mt-0')}>
            Email {CONTACT.careersEmail}
          </a>
        </div>
      </Section>

      <Section tone="surface" id="questions" title="Questions people ask us">
        <FAQ
          items={[
            {
              q: 'Where can I live and work from?',
              a: 'Anywhere in the region listed on the role, or anywhere at all for roles marked “Remote, anywhere”. We employ people directly in a few countries and through a local employer of record everywhere else, so you get a proper contract, local benefits and pay in your own currency.',
            },
            {
              q: 'Do you help with visas or relocation?',
              a: 'You don’t need to move. Because every role is remote, we hire you where you already live and have the right to work. We don’t sponsor relocation.',
            },
            {
              q: 'Is the work sample really paid?',
              a: 'Yes. Every work sample is paid at a flat rate agreed before you start, whether or not you get the job. You choose between a take-home version and a live session.',
            },
            {
              q: 'How long does the whole process take?',
              a: 'Usually three to four weeks from application to offer. We reply to every application within ten working days, and decide within five working days of your last interview.',
            },
            {
              q: 'Can I ask for adjustments during interviews?',
              a: (
                <>
                  Of course. Tell us what would help, such as more time, captions, a written version of a question or a different format, by writing to{' '}
                  <a href={`mailto:${CONTACT.careersEmail}`} className="font-medium text-night underline underline-offset-2">
                    {CONTACT.careersEmail}
                  </a>
                  . You don’t need to explain why, and it won’t affect how we assess you.
                </>
              ),
            },
            {
              q: 'What happens to my application?',
              a: (
                <>
                  We use it to consider you for the role you applied to, and for other roles only if you ask us to. You can ask us to delete it at any time by writing to{' '}
                  <a href={`mailto:${CONTACT.careersEmail}`} className="font-medium text-night underline underline-offset-2">
                    {CONTACT.careersEmail}
                  </a>
                  . Our{' '}
                  <Link to="/legal/privacy" className="font-medium text-night underline underline-offset-2">
                    privacy policy
                  </Link>{' '}
                  explains your rights in full.
                </>
              ),
            },
            {
              q: 'I applied before. Can I apply again?',
              a: 'Yes. Apply for a different role whenever you like, or for the same role again after six months.',
            },
          ]}
        />
      </Section>

      <CTABand
        title="Not sure yet? Get to know us first"
        text="Read why Daylinka exists and how the company works, or try the product you would be building."
        primary={{ to: '/company/about', label: 'Read about Daylinka' }}
      />
    </>
  )
}
