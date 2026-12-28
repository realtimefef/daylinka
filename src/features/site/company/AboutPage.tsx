import { Link } from 'react-router-dom'
import { CalendarOff, Clock3, Coffee, LifeBuoy, MapPin, Presentation, Wallet } from 'lucide-react'
import { ButtonLink } from '@/components/ui'
import { cn } from '@/lib/utils'
import { CTABand, Container, FeatureGrid, PageHero, RelatedLinks, Section, Spotlight, Stats } from '../blocks'
import { CONTACT } from '../contact'
import { COMPANY, PRODUCTS } from '../siteMap'
import { usePageMeta } from '../usePageMeta'
import { InitialsAvatar, type Swatch } from './parts'
import { ClockRings, DailyReportMock, ToolsToOneLine } from './visuals'

const PRINCIPLES = [
  {
    title: 'One clock, every time zone',
    text: 'Every time in Daylinka shows in your own zone and is stored as the same moment for everyone. A meeting at 14:00 for you is 23:00 for a teammate in Tokyo, and both of you see it correctly.',
  },
  {
    title: 'Saved on your device first',
    text: 'Changes save to your device the moment you make them and sync when a server is there. A bad connection should slow you down, never lose your work.',
  },
  {
    title: 'Shared when it should be, private when it should be',
    text: 'Team data is shared with your workspace. Your planner, tracker, manager and assistant conversations stay yours, and are never mixed into the shared space.',
  },
  {
    title: 'Plain words',
    text: 'We write the way we would talk to a colleague: short sentences, sentence case and no jargon. If a screen needs a manual, the screen is wrong.',
  },
  {
    title: 'Calm by default',
    text: 'Notifications are for things that need a person. Bots restart themselves before they page anyone, and reminders arrive once, at a sensible hour.',
  },
  {
    title: 'Accessible from the start',
    text: 'Features ship with keyboard paths, labels, visible focus, reduced motion and both themes. That is part of being done, not a project for later.',
  },
]

const TIMELINE: { date: string; label: string; title: string; text: string; now?: boolean }[] = [
  { date: '2022-03', label: 'March 2022', title: 'A clock on a whiteboard', text: 'The first sketch of the day dial: meetings, machines and personal plans on one 24-hour ring, drawn to answer one question about one very full Tuesday.' },
  { date: '2022-11', label: 'November 2022', title: 'The first room', text: 'A video room with a shared code editor, built to run interviews for friends’ startups. It is still the heart of Meet.' },
  { date: '2023-06', label: 'June 2023', title: 'Daylinka becomes a company', text: 'Four founders in four countries, remote from the first day, with one rule: every decision gets written down.' },
  { date: '2024-02', label: 'February 2024', title: 'Machines join the clock', text: 'The Bot runner and cloud PCs arrive, so jobs that run overnight sit on the same dial as the meetings they support.' },
  { date: '2024-09', label: 'September 2024', title: 'Free for students', text: 'The Student plan launches, with the manager, tracker and planner free for anyone studying.' },
  { date: '2025-04', label: 'April 2025', title: 'We stop holding stand-ups', text: 'Daily reports and analytics ship. We cancel our own daily call the same week and never bring it back.' },
  { date: '2025-10', label: 'October 2025', title: 'Workspaces that sync', text: 'Accounts, shared workspaces and live sync across devices, with team data shared and personal data kept private.' },
  { date: '2026-05', label: 'May 2026', title: 'An assistant that acts', text: 'An assistant that answers questions about your work and does something about it: planning time, creating tasks and drafting your daily report.' },
  { date: '2026-10', label: 'Today', title: 'Thirty-eight people, fourteen countries', text: 'Still remote-first, still writing things down, and still without a standing daily meeting.', now: true },
]

const PRACTICES = [
  { icon: Clock3, title: 'Two hours of overlap', text: 'Most of the team shares 13:00 to 15:00 GMT+0. Meetings that need everyone happen in that window and nowhere else.' },
  { icon: CalendarOff, title: 'Wednesdays without meetings', text: 'One day a week with nothing on the calendar, for the kind of work that needs a long, quiet stretch.' },
  { icon: Coffee, title: 'Two rest weeks a year', text: 'The whole company stops twice a year. Only the on-call rotation keeps watch, and it is paid extra for it.' },
  { icon: LifeBuoy, title: 'Everyone answers support', text: 'Each of us, founders included, spends a few hours a quarter answering customer questions.' },
  { icon: Presentation, title: 'Demos on Fridays', text: 'Thirty minutes to show what shipped, recorded for anyone whose Friday afternoon is already over.' },
  { icon: Wallet, title: 'Open numbers', text: 'Revenue, costs and runway are shared with the whole company every month, with a written explanation.' },
]

const LEADERS: { name: string; role: string; city: string; bio: string; swatch: Swatch }[] = [
  {
    name: 'Maren Holloway',
    role: 'Co-founder and chief executive',
    city: 'Toronto',
    swatch: 'night',
    bio: 'Maren ran product for a scheduling tool used by hospitals before starting Daylinka. She drew the first day dial and still reads every piece of feedback that mentions it.',
  },
  {
    name: 'Tobias Lindqvist',
    role: 'Co-founder and chief technology officer',
    city: 'Oslo',
    swatch: 'deep',
    bio: 'Tobias spent a decade building realtime systems for trading desks and multiplayer games. He wrote the first sync server and still reviews every change to it.',
  },
  {
    name: 'Lauren Ferreira',
    role: 'Head of product and design',
    city: 'Lisbon',
    swatch: 'dawn',
    bio: 'Lauren designed classroom tools for ten years, from tablets in primary schools to lecture capture for universities. She leads product and design, and owns our writing style.',
  },
  {
    name: 'Andrew Sutton',
    role: 'Head of engineering',
    city: 'Toronto',
    swatch: 'ink',
    bio: 'Andrew led infrastructure teams at a hosting company before joining as employee number nine. He looks after the platform behind bots and cloud PCs, and the rotation that keeps it running.',
  },
  {
    name: 'Grace Adams',
    role: 'Head of customer success',
    city: 'Lagos',
    swatch: 'night',
    bio: 'Grace has helped universities and agencies roll software out to thousands of people. Her team runs onboarding, training and security reviews for larger customers.',
  },
  {
    name: 'Wendy Kaminski',
    role: 'Head of people and operations',
    city: 'Nairobi',
    swatch: 'dawn',
    bio: 'Wendy built the hiring and payroll setup that lets us employ people fairly in fourteen countries. She also plans the team gathering we hold twice a year.',
  },
]

const CONTACTS: { title: string; text: string; href?: string; to?: string; label: string }[] = [
  { title: 'Press and brand', text: 'Interviews, logos and product screenshots.', href: `mailto:${CONTACT.pressEmail}`, label: CONTACT.pressEmail },
  { title: 'Sales', text: 'Plans for larger teams, security reviews and pilots.', to: '/company/contact', label: 'Contact sales' },
  { title: 'Support', text: `Help with your account or workspace, answered ${CONTACT.supportResponse}.`, to: '/support/contact', label: 'Contact support' },
  { title: 'Careers', text: 'Questions about a role or our hiring process.', href: `mailto:${CONTACT.careersEmail}`, label: CONTACT.careersEmail },
]

export default function AboutPage() {
  usePageMeta(
    'About',
    'Why Daylinka exists, the principles behind it, how our remote-first team works with written daily reports, and the people who lead the company.',
  )

  return (
    <>
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Company' }, { label: 'About' }]}
        title="One clock for meetings, machines and your day"
        lead={`${CONTACT.companyName} is a small, remote-first company building one workspace for the things that fill a day: the calls, the computers that never switch off, and the plans, habits and money in between. Here is why we started, how we work and who we are.`}
        actions={
          <>
            <ButtonLink to="/company/careers" size="lg">
              See open roles
            </ButtonLink>
            <ButtonLink to="/company/customers" variant="secondary" size="lg">
              Read customer stories
            </ButtonLink>
          </>
        }
        visual={<ClockRings />}
      />

      <Section tone="surface" id="story">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <h2 className="display max-w-[16ch] text-[32px] text-ink sm:text-[42px]">Why we built one clock</h2>
            <div className="mt-8">
              <ToolsToOneLine />
            </div>
          </div>
          <div className="max-w-[62ch] text-[16.5px] leading-[1.75] text-ink-2 lg:pt-2">
            <p>
              Daylinka began as a list on a whiteboard in a shared flat. One of us wrote down everything she had to keep an eye on in a single day: a job interview to run, two client
              calls, a price scraper that kept dying overnight, a remote Windows machine for a test only it could run, a rent payment and a running habit that was going badly.
              Seven tools, three calendars, and not one of them knew what time it was for the people on the other end.
            </p>
            <p className="mt-5">
              Each tool was good on its own. The trouble was the gaps between them. The interview link lived in an email, the scraper’s failure sat in a log nobody read, and the
              rent reminder came from a banking app that only spoke up after the due date. Nothing could answer the simplest question of all: what does today actually look like?
            </p>
            <p className="mt-5">
              So we drew a clock. One ring for meetings, one for machines and one for everything else, all on the same twenty-four hours and shown in your own time zone. That
              drawing became the day dial at the centre of Daylinka, and every product we have built since has had to earn its place on it.
            </p>
            <p className="mt-5">
              The name comes from <em>kairos</em>, an old Greek word for the right moment, as opposed to the steady ticking of clock time. We liked the idea of a tool that helps
              you notice the right moment instead of only counting hours.
            </p>
            <figure className="mt-10 border-l-2 border-dawn pl-6">
              <blockquote className="heading text-[22px] leading-snug text-ink sm:text-[24px]">
                “We weren’t short of tools. We were short of one place that knew what time it was for everybody.”
              </blockquote>
              <figcaption className="mt-4 text-[14px] text-ink-3">
                <span className="font-semibold text-ink">Maren Holloway</span>, co-founder and chief executive
              </figcaption>
            </figure>
          </div>
        </div>
      </Section>

      <Section
        id="principles"
        title="What we hold ourselves to"
        intro="Six principles decide most arguments about the product. When a feature can’t keep all of them, we change the feature."
      >
        <ol className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {PRINCIPLES.map((p, i) => (
            <li key={p.title} className="border-t border-line pt-6">
              <div className="flex items-baseline gap-3">
                <span aria-hidden className="tnum text-[15px] font-bold text-night stretch-cond">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="heading text-[19px] text-ink">{p.title}</h3>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{p.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="surface" id="timeline">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="display max-w-[14ch] text-[32px] text-ink sm:text-[42px]">How we got here</h2>
            <p className="mt-4 max-w-[46ch] text-[16.5px] leading-relaxed text-ink-2">
              From a whiteboard sketch to a company of thirty-eight. Each step added one more kind of time to the same clock.
            </p>
            <p className="mt-6 text-[14.5px] text-ink-3">
              Want the week-by-week detail? The{' '}
              <Link to="/changelog" className="font-medium text-night underline decoration-night/30 underline-offset-2 hover:decoration-night">
                changelog
              </Link>{' '}
              lists everything we ship.
            </p>
          </div>
          <ol className="relative border-l border-line pl-8">
            {TIMELINE.map((t) => (
              <li key={t.date} className="relative pb-10 last:pb-0">
                <span
                  aria-hidden
                  className={cn('absolute -left-[39px] top-1 size-[13px] rounded-full border-2 border-surface', t.now ? 'bg-dawn ring-4 ring-dawn-soft' : 'bg-night-fill')}
                />
                <p className="text-[13.5px] font-semibold text-night">
                  <time dateTime={t.date} className="tnum">
                    {t.label}
                  </time>
                </p>
                <h3 className="heading mt-1.5 text-[20px] text-ink">{t.title}</h3>
                <p className="mt-2 max-w-[58ch] text-[15px] leading-relaxed text-ink-2">{t.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section
        id="how-we-work"
        title="Remote-first, and written down"
        intro="There is no head office. We work from fourteen countries, write more than we talk, and protect each other’s evenings."
      >
        <Spotlight
          title="We run the company on Daylinka"
          text={
            <>
              <p>
                Every morning each of us posts a daily report: what got done, what is next and what is in the way. It takes about two minutes because Daylinka drafts it from the
                tasks we moved and the sessions we joined. It replaced the stand-up we stopped holding in 2025.
              </p>
              <p className="mt-3">
                Our own bots, cloud PCs, interview loops and calendars live in the same workspace our customers use, so we find the rough edges first.
              </p>
            </>
          }
          points={['Written reports instead of a daily call', 'Decisions recorded as short notes anyone can find later', 'Interviews for every role run in our own video rooms']}
          visual={<DailyReportMock />}
          link={{ to: '/product/daily-reports', label: 'How daily reports work' }}
        />
        <div className="mt-20 border-t border-line pt-12">
          <FeatureGrid items={PRACTICES} />
        </div>
      </Section>

      <Section tone="surface" id="leadership" title="Leadership" intro="The people responsible for where Daylinka goes next. Like everyone here, they post a daily report.">
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {LEADERS.map((p) => (
            <li key={p.name} className="flex flex-col rounded-[var(--radius-panel)] border border-line bg-paper p-6">
              <div className="flex items-center gap-4">
                <InitialsAvatar name={p.name} size={60} swatch={p.swatch} />
                <div className="min-w-0">
                  <h3 className="heading text-[18px] text-ink">{p.name}</h3>
                  <p className="mt-0.5 text-[14px] text-ink-2">{p.role}</p>
                </div>
              </div>
              <p className="mt-5 text-[14.5px] leading-relaxed text-ink-2">{p.bio}</p>
              <p className="mt-auto flex items-center gap-1.5 pt-5 text-[13px] text-ink-3">
                <MapPin className="size-3.5" aria-hidden />
                Works from {p.city}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="dark" id="numbers" title="Daylinka in numbers" intro="A small team on purpose. These are the figures as of October 2026.">
        <Stats
          tone="dark"
          items={[
            { value: '38', label: 'people on the team' },
            { value: '14', label: 'countries we work from' },
            { value: '11', label: 'time zones across the team' },
            { value: '0', label: 'standing daily meetings' },
          ]}
        />
        <div className="mt-14 border-t border-white/10 pt-10">
          <Stats
            tone="dark"
            items={[
              { value: '6', label: 'leaders, each in a different city' },
              { value: '2 h', label: 'of shared overlap most days' },
              { value: '2', label: 'company-wide rest weeks a year' },
              { value: String(PRODUCTS.length), label: 'products on one clock' },
            ]}
          />
        </div>
      </Section>

      <section id="contact" className="scroll-mt-20 bg-paper">
        <Container className="py-16 sm:py-20">
          <h2 className="display max-w-[22ch] text-[30px] text-ink sm:text-[38px]">Get in touch</h2>
          <p className="mt-4 max-w-[60ch] text-[16px] leading-relaxed text-ink-2">
            We are remote-first, so there is no front desk to visit. Each of these reaches a person who reads it.
          </p>
          <dl className="mt-10 grid grid-cols-1 gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
            {CONTACTS.map((c) => (
              <div key={c.title} className="border-t border-line py-6">
                <dt className="heading text-[16.5px] text-ink">{c.title}</dt>
                <dd className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{c.text}</dd>
                <dd className="mt-3 break-words text-[14.5px] font-semibold">
                  {c.href ? (
                    <a href={c.href} className="text-night underline decoration-night/30 underline-offset-2 hover:decoration-night">
                      {c.label}
                    </a>
                  ) : (
                    <Link to={c.to ?? '/'} className="text-night underline decoration-night/30 underline-offset-2 hover:decoration-night">
                      {c.label}
                    </Link>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <Section tone="surface" title="More about the company">
        <RelatedLinks items={COMPANY.filter((c) => c.to !== '/company/about')} />
      </Section>

      <CTABand title="See the clock for yourself" text="Open the demo workspace to see a full day of meetings, machines and plans, or start your own for free." />
    </>
  )
}
