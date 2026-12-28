import { Link } from 'react-router-dom'
import { Clock3, LifeBuoy, Mail, Radio } from 'lucide-react'
import { ButtonLink } from '@/components/ui'
import { Breadcrumbs, CTABand, Container, RelatedLinks, Section, Steps, Tag } from '../blocks'
import { CONTACT } from '../contact'
import { RESOURCES } from '../siteMap'
import { usePageMeta } from '../usePageMeta'
import { ARTICLES, POPULAR_ARTICLES, readingMinutes, recentlyUpdated } from './articles'
import { CATEGORIES, categoryBySlug } from './categories'
import { formatDay } from './format'
import { HelpSearch } from './HelpSearch'
import { CategoryGrid } from './parts'

const SUGGESTIONS = ['time zone', 'invite link', 'camera', 'cron', 'dark mode', 'export']

const QUICK_START = [
  {
    title: 'Create your workspace',
    text: (
      <>
        Sign up with your name and email and pick student, business or personal. Prefer to look first?{' '}
        <Link to="/support/articles/create-an-account" className="font-medium text-night underline underline-offset-2">
          Open the demo workspace
        </Link>
        .
      </>
    ),
  },
  {
    title: 'Set your time zone',
    text: (
      <>
        New accounts show times in GMT+0. Pick your zone in Settings, under Profile and notifications, so meetings and deadlines read right.{' '}
        <Link to="/support/articles/change-your-time-zone" className="font-medium text-night underline underline-offset-2">
          How it works
        </Link>
      </>
    ),
  },
  {
    title: 'Bring in your team',
    text: (
      <>
        Create invite links in Settings, under Server and sync, and choose each person’s role.{' '}
        <Link to="/support/articles/invite-people-and-manage-roles" className="font-medium text-night underline underline-offset-2">
          Invite people
        </Link>
      </>
    ),
  },
  {
    title: 'Plan your first day',
    text: (
      <>
        Press Ctrl+J and ask the assistant to plan a focus block, or block out your day in the planner.{' '}
        <Link to="/support/articles/plan-your-day" className="font-medium text-night underline underline-offset-2">
          Plan your day
        </Link>
      </>
    ),
  },
]

export default function HelpCenterPage() {
  usePageMeta('Help center', 'Search guides for every part of Daylinka, from video rooms and team tasks to bots, cloud PCs, time zones and security.')
  const developerLinks = RESOURCES.filter((r) => r.to === '/docs' || r.to === '/changelog' || r.to === '/status')
  const recent = recentlyUpdated(5)

  return (
    <>
      <section className="on-dark bg-night-deep text-white">
        <Container className="pb-16 pt-10 sm:pb-20 lg:pt-14">
          <Breadcrumbs items={[{ to: '/', label: 'Home' }, { label: 'Help center' }]} tone="dark" />
          <div className="mx-auto mt-8 flex max-w-[820px] flex-col items-center text-center sm:mt-10">
            <h1 className="display text-[40px] sm:text-[56px]">How can we help?</h1>
            <p className="mt-5 max-w-[56ch] text-[17px] leading-relaxed text-white/70">
              Search {ARTICLES.length} guides written by the people who build Daylinka, or browse by topic below. Every guide matches the app as it is
              today.
            </p>
            <div className="mt-9 w-full text-left">
              <HelpSearch size="lg" tone="dark" suggestions={SUGGESTIONS} />
            </div>
          </div>
        </Container>
      </section>

      <Section
        id="categories"
        title="Browse by topic"
        intro={`${CATEGORIES.length} areas, from your first sign-in to running a workspace for a whole school or company.`}
        actions={
          <ButtonLink to="/support/contact" variant="secondary">
            Contact support
          </ButtonLink>
        }
      >
        <CategoryGrid />
      </Section>

      <section className="border-y border-line bg-surface">
        <Container className="grid grid-cols-1 gap-14 py-16 sm:py-20 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <h2 className="display text-[30px] text-ink sm:text-[36px]">Popular articles</h2>
            <p className="mt-3 max-w-[56ch] text-[16px] text-ink-2">The questions people ask us most, answered step by step.</p>
            <ol className="mt-8 divide-y divide-line border-y border-line">
              {POPULAR_ARTICLES.slice(0, 8).map((a, i) => (
                <li key={a.slug}>
                  <Link to={`/support/articles/${a.slug}`} className="group flex gap-4 py-4">
                    <span className="tnum w-6 shrink-0 pt-0.5 text-[14px] font-semibold text-ink-3" aria-hidden>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[16px] font-semibold text-ink group-hover:underline group-hover:decoration-night/40 group-hover:underline-offset-4">
                        {a.title}
                      </span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-3">
                        <Tag>{categoryBySlug(a.category)?.name}</Tag>
                        <span className="tnum inline-flex items-center gap-1">
                          <Clock3 className="size-3.5" aria-hidden />
                          {readingMinutes(a)} min read
                        </span>
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="heading text-[22px] text-ink">Recently updated</h2>
            <p className="mt-2 text-[14.5px] text-ink-2">Guides we’ve changed to match the latest release.</p>
            <ul className="mt-6 flex flex-col gap-5">
              {recent.map((a) => (
                <li key={a.slug} className="border-l-2 border-line pl-4">
                  <Link to={`/support/articles/${a.slug}`} className="text-[15px] font-medium text-ink hover:underline">
                    {a.title}
                  </Link>
                  <p className="tnum mt-1 text-[13px] text-ink-3">
                    <time dateTime={a.updated}>{formatDay(a.updated)}</time>
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[14px] text-ink-2">
              Looking for product changes rather than guides? The{' '}
              <Link to="/changelog" className="font-medium text-night underline underline-offset-2">
                changelog
              </Link>{' '}
              lists every release.
            </p>
          </div>
        </Container>
      </section>

      <Section
        id="quick-start"
        title="Getting started in 5 minutes"
        intro="Four steps take you from a new account to a planned day with your team in it."
      >
        <Steps items={QUICK_START} />
      </Section>

      <Section id="contact" tone="surface" title="Talk to a person" intro={`Can’t find the answer? Our support team replies ${CONTACT.supportResponse}, and faster for urgent problems on Business and Enterprise plans.`}>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <li className="flex flex-col rounded-[var(--radius-panel)] border border-line bg-paper p-6">
            <LifeBuoy className="size-6 text-night" aria-hidden />
            <h3 className="heading mt-4 text-[19px] text-ink">Send us a request</h3>
            <p className="mt-2 flex-1 text-[14.5px] leading-relaxed text-ink-2">
              Tell us what happened, attach your browser and app details in one click, and get a ticket number straight away.
            </p>
            <ButtonLink to="/support/contact" className="mt-5 self-start">
              Contact support
            </ButtonLink>
          </li>
          <li className="flex flex-col rounded-[var(--radius-panel)] border border-line bg-paper p-6">
            <Mail className="size-6 text-night" aria-hidden />
            <h3 className="heading mt-4 text-[19px] text-ink">Email us</h3>
            <p className="mt-2 flex-1 text-[14.5px] leading-relaxed text-ink-2">
              Write from the address on your account so we can find your workspace. Include screenshots if they help.
            </p>
            <a
              href={`mailto:${CONTACT.supportEmail}`}
              className="mt-5 inline-flex h-10 items-center self-start break-all rounded-[var(--radius-control)] border border-line bg-surface px-4 text-sm font-medium text-ink hover:border-ink-3/50 hover:bg-paper"
            >
              {CONTACT.supportEmail}
            </a>
          </li>
          <li className="flex flex-col rounded-[var(--radius-panel)] border border-line bg-paper p-6">
            <Radio className="size-6 text-night" aria-hidden />
            <h3 className="heading mt-4 text-[19px] text-ink">Check system status</h3>
            <p className="mt-2 flex-1 text-[14.5px] leading-relaxed text-ink-2">
              See live health of the API, realtime and the assistant, plus 90 days of history and any incident in progress.
            </p>
            <ButtonLink to="/status" variant="secondary" className="mt-5 self-start">
              View status
            </ButtonLink>
          </li>
        </ul>
      </Section>

      <Section
        id="developers"
        title="Building on Daylinka?"
        intro="The developer docs cover the REST API, the realtime protocol and running your own Daylinka server. The changelog and status page keep you current."
      >
        <RelatedLinks items={developerLinks} />
      </Section>

      <CTABand
        title="Still looking for an answer?"
        text="Tell us what you’re trying to do and we’ll point you to the right place, or explore the demo workspace to try it yourself."
        primary={{ to: '/support/contact', label: 'Contact support' }}
        secondary="demo"
      />
    </>
  )
}
