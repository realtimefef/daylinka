import { CircleDot, Clock3, MessageSquareText, Network } from 'lucide-react'
import { ButtonLink } from '@/components/ui'
import { CTABand, Checklist, FeatureGrid, OpenInAppButton, PageHero, Section, Steps } from '../blocks'
import { productBySlug } from '../siteMap'
import { usePageMeta } from '../usePageMeta'
import { FaqSplit, MoreSolutions } from './parts/FaqSplit'
import { HeadlineSplit } from './parts/HeadlineSplit'
import { PlanPointer } from './parts/PlanPointer'
import { ProductMap } from './parts/ProductMap'
import { AsyncReportsMock, DisplayZoneMock, fmtHour, HANDOFFS, HandoffLanesMock, OverlapMock, RemoteRulesMock, TEAM, TeamClockMock } from './parts/remote'
import { Timeline } from './parts/Timeline'

const overlapHabits = [
  { title: 'Spend overlaps on conversation', text: 'Reviews, decisions and anything that needs a back-and-forth. Schedule them as sessions so the time shows on every calendar.' },
  { title: 'Write the rest down', text: 'Status goes in the daily report, questions go in a channel, and work changes hands with a note attached.' },
  { title: 'Rotate the awkward slot', text: 'If one meeting has to land late for someone, move it each month so the same person isn’t always the one staying up.' },
]

const presence = [
  { icon: CircleDot, title: 'Four plain states', text: 'Online, away, busy and offline, set by you, with a short status like “In a session until 11:00”.' },
  { icon: Clock3, title: 'Local time on every profile', text: 'People shows each teammate’s local time and how far ahead or behind you they are.' },
  { icon: MessageSquareText, title: 'Presence where you write', text: 'The same dot appears next to names in channels and direct messages, before you ask a question.' },
  { icon: Network, title: 'Managers on the org chart', text: 'People shows who reports to whom, so a rule about an overdue task can reach the right manager.' },
]

const faqs = [
  {
    q: 'What is the display zone, and why does it start at GMT+0?',
    a: 'Every time in Daylinka, from session start times to report due times, is shown in one display zone. New accounts start on GMT+0 so a distributed team agrees on what “09:00” means from day one. Each person can change their own display zone in Settings.',
  },
  {
    q: 'Can I see times in my own local zone instead?',
    a: 'Yes. Pick your zone in Settings and every time in the app is shown in it from the next page load. Your teammates keep their own choice, and a session is still the same moment for everyone.',
  },
  {
    q: 'How do teammates know when I’m working?',
    a: 'Your presence and status text show next to your name everywhere, and your profile shows your local time. Set yourself to away or offline when you sign off.',
  },
  {
    q: 'How do daily reports work across time zones?',
    a: 'You set one due time and the weekdays reports are expected. Pick a time that falls inside, or just after, everyone’s working day; many teams choose midday at GMT+0. You can exclude people who don’t report, like guests.',
  },
  {
    q: 'Do contractors in other countries need a paid seat?',
    a: 'Only if they need channels, tasks or reports. People who just join the rooms and machines they’re invited to are free guests.',
  },
  {
    q: 'Where is our data stored if the team is everywhere?',
    a: 'In the one region you pick for the workspace, from eight around the world. Enterprise plans can pin each product to a region of its own.',
  },
]

export default function RemoteTeamsPage() {
  usePageMeta(
    'Daylinka for remote teams',
    'Work across time zones with one shared display clock, async daily reports, presence with local times and automations that cover the hours you’re offline.',
  )

  return (
    <>
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Solutions' }, { label: 'Remote teams' }]}
        title="Work across time zones on one shared clock."
        lead="Daylinka shows every time in one display zone, GMT+0 unless you change it, so “09:00” means the same moment to everyone. Daily reports, presence and automations carry the work through the hours someone is asleep."
        actions={
          <>
            <ButtonLink to="/register" size="lg">
              Start a 14-day trial
            </ButtonLink>
            <OpenInAppButton appPath="/app/team" label="Try the demo" variant="secondary" />
          </>
        }
        visual={<TeamClockMock />}
      />

      <Section id="clock" tone="surface">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <h2 className="display max-w-[18ch] text-[32px] text-ink sm:text-[42px]">One clock, set to GMT+0 until you choose otherwise.</h2>
            <p className="mt-5 max-w-[52ch] text-[16px] leading-relaxed text-ink-2">
              Daylinka shows every time in your display zone, and every new account starts on GMT+0. A team that never touches the setting already agrees on what a time
              means. Anyone who would rather see their local time can switch their own zone in Settings.
            </p>
            <Checklist
              className="mt-6"
              items={[
                'A session is one moment, shown in each person’s chosen zone',
                'Teammates’ local times stay visible in People',
                'Every zone on the picker shows its GMT offset',
              ]}
            />
          </div>
          <DisplayZoneMock />
        </div>
      </Section>

      <Section
        id="overlap"
        title="Find the overlap, then spend it well"
        intro="Saltmarsh Labs has five people in five cities. No single hour fits all of them, but two windows fit most. Here are their working days on one GMT+0 axis."
      >
        <OverlapMock />
        <dl className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {overlapHabits.map((h) => (
            <div key={h.title} className="border-t-2 border-night pt-4">
              <dt className="heading text-[16.5px] text-ink">{h.title}</dt>
              <dd className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{h.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="reports" tone="surface">
        <HeadlineSplit
          title="Status that arrives with the sunrise"
          text="Each person posts a daily report at the start of their own day: what got done, what’s next and what’s in the way. By the time the last person logs on, the whole team’s status is already written, in the order the work moved."
          points={[
            'Drafted from the tasks and sessions of each person’s day',
            'Blockers flagged in red and turned into tasks with an owner',
            'A due time and weekdays you set, with people excluded where it makes sense',
          ]}
          visual={<AsyncReportsMock />}
          link={{ to: '/product/daily-reports', label: 'More about daily reports' }}
        />
      </Section>

      <Section id="handoffs" tone="dark">
        <div className="max-w-[760px]">
          <h2 className="display text-[32px] sm:text-[42px]">The work keeps moving while people sleep.</h2>
          <p className="mt-5 max-w-[60ch] text-[16px] leading-relaxed text-white/70">
            On a good day, each person hands something on at the end of theirs and picks something up at the start. Here is one Wednesday at Saltmarsh, in GMT+0, from
            Singapore round to São Paulo.
          </p>
        </div>
        <div className="mt-12">
          <HandoffLanesMock />
        </div>
        <div className="mt-12 max-w-[820px]">
          <Timeline
            tone="dark"
            entries={HANDOFFS.map((x, i) => ({
              time: fmtHour(x.at),
              title: `${TEAM[x.from]!.city} to ${TEAM[x.to]!.city}`,
              text: `${TEAM[x.from]!.name.split(' ')[0]} to ${TEAM[x.to]!.name.split(' ')[0]}: ${x.what}`,
              highlight: i === 0,
            }))}
          />
        </div>
      </Section>

      <Section id="presence">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div>
            <h2 className="display max-w-[18ch] text-[32px] text-ink sm:text-[42px]">Presence, and rules for the hours you’re not there.</h2>
            <p className="mt-5 max-w-[54ch] text-[16px] leading-relaxed text-ink-2">
              A remote team runs on small signals: who’s around, who’s heads-down and who already signed off. Automations handle the nudges that would otherwise land at the
              wrong hour.
            </p>
            <div className="mt-10">
              <FeatureGrid items={presence} columns={2} />
            </div>
          </div>
          <div className="lg:pt-4">
            <RemoteRulesMock />
          </div>
        </div>
      </Section>

      <Section id="products" tone="surface" title="What a remote team opens, and what for" intro="All of these come with Business. Start with People and daily reports; the rest follows quickly.">
        <ProductMap
          items={[
            { slug: 'people', use: 'A directory with each person’s local time, presence, role and workload, plus an org chart for who reports to whom.' },
            { slug: 'daily-reports', use: 'Async status at the start of each person’s day, with blockers that turn into tasks and reminders for anyone who hasn’t posted.' },
            { slug: 'messages', use: 'Channels for topics, direct messages for quick questions, and presence next to every name.' },
            { slug: 'meet', use: 'Rooms for the overlap windows, with a whiteboard and code editor so a review doesn’t need a screen share.' },
            { slug: 'automations', use: 'Rules for missing reports, sessions about to start, overdue tasks and the daily summary.' },
            { slug: 'analytics', use: 'A plain-words read on meetings, focus time and delivery, so you can tell whether the overlap windows are being used well.' },
          ]}
        />
      </Section>

      <Section id="setup" title="Set up in an afternoon" intro="One person can do this for the whole team. Everyone else just needs to set their status on day one.">
        <Steps
          items={[
            { title: 'Invite the team and add time zones', text: 'Add each person’s home time zone in People so their local time shows on their profile. Leave display zones on GMT+0 unless the team agrees otherwise.' },
            { title: 'Pick the report due time', text: 'Choose a time inside or just after everyone’s day and the weekdays reports are expected. Exclude guests.' },
            { title: 'Book the overlap windows', text: 'Schedule the week’s reviews in a room during the windows most of the team shares, and rotate the late slot.' },
            { title: 'Turn on the night-shift rules', text: 'Start from the templates: missing reports, sessions starting soon, overdue tasks and the daily summary.' },
          ]}
        />
      </Section>

      <PlanPointer
        plan="business"
        title="Built into Business"
        text={
          <p>
            People, daily reports, messages and automations all come with the Business plan at $18 per member a month. Guests who only join rooms and machines are free,
            wherever they are.
          </p>
        }
        note={
          <p>
            <span className="font-semibold text-ink">Example:</span> a team of eight across four countries pays <span className="tnum">$144</span> a month, or{' '}
            <span className="tnum">$120</span> a month on yearly billing.
          </p>
        }
        alternatives={[{ plan: 'enterprise', text: 'For organizations that need single sign-on, directory sync, an audit log and data kept in specific regions.' }]}
      />

      <FaqSplit
        title="Questions from distributed teams"
        intro="Support answers within one business day, wherever your day happens to be."
        items={faqs}
        links={[
          { to: '/product/people', label: 'More about People' },
          { to: '/support/contact', label: 'Contact support' },
        ]}
      />

      <MoreSolutions current="/solutions/remote-teams" title="Daylinka for other kinds of work" extra={productBySlug('daily-reports')} />

      <CTABand
        title="Give the team one clock and an async rhythm."
        text="Fourteen days free with every Business feature. Invite the team, set the report due time, and read tomorrow’s status before you start."
        primary={{ to: '/register', label: 'Start a 14-day trial' }}
      />
    </>
  )
}
