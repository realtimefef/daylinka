import { Link } from 'react-router-dom'
import { BarChart3, Download, Globe2, KeyRound, ShieldCheck, UserCog, UserPlus, Wallet } from 'lucide-react'
import { ButtonLink } from '@/components/ui'
import { CTABand, FeatureGrid, OpenInAppButton, PageHero, Quote, Section, Spotlight, Stats, Steps } from '../blocks'
import { productBySlug, TOP_LINKS } from '../siteMap'
import { usePageMeta } from '../usePageMeta'
import { ClientsMock, MachinesMock, RulesMock, TeamTodayMock, WorkloadMock } from './parts/business'
import { FaqSplit, MoreSolutions } from './parts/FaqSplit'
import { PlanPointer } from './parts/PlanPointer'
import { Timeline } from './parts/Timeline'

const jobs = [
  { job: 'Finding out where things stand', slug: 'daily-reports', change: 'Everyone posts a two-minute report, drafted from the tasks they touched. You read one page instead of chasing six people.' },
  { job: 'Knowing who is doing what', slug: 'team-tasks', change: 'Boards per project with owners and due dates, and a workload view that shows who is over capacity before they burn out.' },
  { job: 'Meetings, interviews and client calls', slug: 'meet', change: 'Your own rooms with a code editor and whiteboard. Clients and candidates join from a link, and invites track who accepted.' },
  { job: 'Talking between meetings', slug: 'messages', change: 'Channels and direct messages with presence, so you can see who is around before you ask. Bot failures land in #alerts.' },
  { job: 'Clients, projects and invoices', slug: 'manager', change: 'Clients by stage, projects with a budget and a due date, and numbered invoices that know when they’re overdue.' },
  { job: 'Scripts and machines', slug: 'bot-runner', change: 'Bots and cloud PCs with a named owner each. When one fails, it restarts and the owner hears about it, not the whole team.' },
  { job: 'The weekly numbers', slug: 'analytics', change: 'Delivery, focus time and meeting load, written as sentences you can act on rather than a wall of charts.' },
  { job: 'Reminders nobody wants to send', slug: 'automations', change: 'Rules for missing reports, overdue tasks and failed bots. They send the nudge so a manager doesn’t have to.' },
]

const admin = [
  { icon: UserCog, title: 'Four clear roles', text: 'Owner, admin, member and guest. Each comes with one line that says exactly what it can do.' },
  { icon: UserPlus, title: 'Guests are free', text: 'Clients, candidates and contractors join only the rooms and machines you invite them to.' },
  { icon: Wallet, title: 'Spend limits', text: 'Members create bots and cloud PCs within a monthly limit you set for the workspace.' },
  { icon: BarChart3, title: 'Usage on one page', text: 'Seats, meeting minutes, bot runtime, cloud PC hours and storage, with six months of spend.' },
  { icon: Globe2, title: 'Pick the data region', text: 'Files, bot logs and cloud PCs stay in the region you choose, from eight worldwide.' },
  { icon: ShieldCheck, title: 'Two-step sign-in', text: 'Every account can add an authenticator app, and you can see where each session is signed in.' },
  { icon: KeyRound, title: 'API keys', text: 'Create a key for a script or an internal tool, see when it was last used and revoke it in one click.' },
  { icon: Download, title: 'One invoice', text: 'Seats and compute on the same monthly invoice, downloadable from billing settings.' },
]

const faqs = [
  {
    q: 'Who counts as a paid member?',
    a: 'Anyone with the owner, admin or member role. Guests are free: people who only join the rooms and machines they’re invited to, like clients, candidates and short-term contractors.',
  },
  {
    q: 'Can we try it with the whole team first?',
    a: 'Yes. The 14-day trial includes every Business feature and as many people as you want to invite. You choose a billing period only when the trial ends.',
  },
  {
    q: 'Do we have to move everything over at once?',
    a: 'No. Most teams start with daily reports and rooms in the first week, then move tasks and bots once those stick. Daylinka works fine next to the tools you already have while you decide.',
  },
  {
    q: 'How are bots and cloud PCs billed?',
    a: 'Business includes 10 always-on bots per workspace. Each extra bot is $5 a month. Cloud PCs are billed per machine from $19 a month, less when a machine runs on a schedule. Everything appears on the same invoice as your seats.',
  },
  {
    q: 'Can clients see our internal channels?',
    a: 'No. A guest sees only the rooms and machines they’re invited to. Internal channels, tasks, reports and analytics stay with your members.',
  },
  {
    q: 'We’re close to 50 people. Should we be on Enterprise?',
    a: 'Business works at any size. Teams usually move to Enterprise when they need single sign-on, directory sync, an audit log or data pinned to a region. Sales can tell you which applies to you.',
  },
  {
    q: 'Can we pay by invoice?',
    a: 'Business plans pay by card by default. Yearly Business plans can pay by invoice instead; ask for it when you switch to yearly billing.',
  },
]

export default function BusinessPage() {
  usePageMeta(
    'Daylinka for business teams',
    'Daily reports, team tasks, meetings, clients and invoices, and the bots and cloud PCs your business runs on, in one workspace with one bill. $18 per member a month.',
  )

  return (
    <>
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Solutions' }, { label: 'Business teams' }]}
        title="One account for the team, the clients and the machines."
        lead="Daylinka puts daily reports, tasks, meetings, client work and the bots your business depends on in one workspace, with one bill and one set of permissions."
        actions={
          <>
            <ButtonLink to="/register" size="lg">
              Start a 14-day trial
            </ButtonLink>
            <OpenInAppButton appPath="/app" label="Try the demo" variant="secondary" />
          </>
        }
        visual={<TeamTodayMock />}
      />

      <Section id="jobs" tone="surface" title="Eight jobs, one workspace" intro="Most teams cover these with a separate tool each. Here’s where each one lives in Daylinka, and what changes when they share a home.">
        <ul className="border-t border-line">
          {jobs.map((j) => {
            const p = productBySlug(j.slug)!
            return (
              <li key={j.job} className="grid grid-cols-1 gap-2 border-b border-line py-6 md:grid-cols-[minmax(0,1fr)_11rem_minmax(0,1.5fr)] md:items-baseline md:gap-8">
                <h3 className="heading text-[17px] text-ink">{j.job}</h3>
                <Link to={p.to} className="inline-flex items-center gap-2 self-start text-[14px] font-semibold text-night hover:underline">
                  <p.icon className="size-4" aria-hidden />
                  {p.name}
                </Link>
                <p className="text-[14.5px] leading-relaxed text-ink-2">{j.change}</p>
              </li>
            )
          })}
        </ul>
      </Section>

      <Section id="team" title="The team and the clients, side by side" intro="Two views most owners open every day: who is carrying what this week, and which clients owe what.">
        <div className="flex flex-col gap-20 lg:gap-24">
          <Spotlight
            title="See the team on one page"
            text="Daily reports, tasks and hours sit in the same place, so the overloaded person and the blocked task show up before the deadline does. Reassign from the workload view without opening a board."
            points={['Reports drafted from the tasks each person touched', 'Planned hours against each person’s capacity', 'Blockers turned into tasks with an owner']}
            visual={<WorkloadMock />}
            link={{ to: '/product/people', label: 'More about People' }}
          />
          <Spotlight
            reverse
            title="Clients and invoices next to the work"
            text="Switch the manager to business mode and your clients move through lead, proposal, active and paused. Projects carry a budget and a due date, and invoices know when they’re overdue."
            points={['A pipeline by stage with deal values', 'Project budgets with spend to date', 'Numbered invoices you can print or save as PDF']}
            visual={<ClientsMock />}
            link={{ to: '/product/manager', label: 'More about the manager' }}
          />
        </div>
      </Section>

      <Section id="machines" tone="dark">
        <div className="max-w-[760px]">
          <h2 className="display text-[32px] sm:text-[42px]">Machines with owners, and rules that watch them.</h2>
          <p className="mt-5 max-w-[60ch] text-[16px] leading-relaxed text-white/70">
            The backup script, the client status bot and the render machine all live in the same workspace as the team. Each has an owner. When something fails at night, it
            restarts itself and tells that one person why.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
          <MachinesMock />
          <RulesMock />
        </div>
        <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-6 text-[14.5px]">
          {['bot-runner', 'automations', 'cloud-pcs'].map((slug) => {
            const p = productBySlug(slug)!
            return (
              <li key={slug}>
                <Link to={p.to} className="inline-flex items-center gap-2 font-semibold text-dawn hover:underline">
                  <p.icon className="size-4" aria-hidden />
                  {p.name}
                </Link>
              </li>
            )
          })}
        </ul>
      </Section>

      <Section id="day">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="display max-w-[16ch] text-[32px] text-ink sm:text-[42px]">A day for the person who keeps it running</h2>
            <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-ink-2">
              Odalys Brandt is operations lead at Larkspur Digital, a 22-person product studio. Half of her day used to be asking for updates. Here’s a Monday now.
            </p>
            <div className="mt-10 border-t border-line pt-8">
              <Quote
                quote="Monday mornings were me asking for updates in six places. Now it’s one page of reports and the two blockers that actually need me."
                name="Odalys Brandt"
                role="Operations lead, Larkspur Digital"
              />
            </div>
          </div>
          <Timeline
            entries={[
              { time: '08:30', title: 'The summary posts itself', text: 'An automation posts the team summary in #general: what finished yesterday, what’s blocked and which sessions are on today.', product: 'automations' },
              { time: '09:30', title: 'Fifteen minutes of standup', text: 'The agenda is the two blockers from this morning’s reports. Everything else was already read.', product: 'meet' },
              { time: '10:35', title: 'Four reports missing, four nudges sent', text: 'Reports were due at 10:30. A rule messaged the four people who hadn’t posted. She didn’t have to.', product: 'daily-reports', highlight: true },
              { time: '13:15', title: 'Marco is six hours over', text: 'The workload view flags it. She moves two tasks without due dates to Hannah, who has room this week.', product: 'people' },
              { time: '14:30', title: 'Client review with Halvorsen Outdoor', text: 'The client joins the room as a guest. The project is 68% through its budget with two milestones left.', product: 'manager' },
              { time: '16:10', title: 'An invoice out before the day ends', text: 'INV-0142 goes out for $4,200, due in seven days. Two older invoices are flagged overdue on the same screen.', product: 'manager' },
              { time: '17:40', title: 'The week in plain sentences', text: 'Meetings took 27% of tracked time, down from 33%. Two people haven’t had a focus block longer than an hour since Wednesday.', product: 'analytics' },
              { time: '02:00', title: 'The backup runs, with an owner', text: 'The nightly backup runs on its schedule. If it fails, it restarts and Kyle gets the message, not the whole team.', product: 'bot-runner' },
            ]}
          />
        </div>
      </Section>

      <Section id="admin" tone="surface" title="Control without a separate admin tool" intro="Everything an owner or admin needs is in settings, in plain language, and applies to every product at once.">
        <FeatureGrid items={admin} columns={4} />
        <div className="mt-16 border-t border-line pt-12">
          <Stats
            items={[
              { value: '300', label: 'People in one room' },
              { value: '10', label: 'Always-on bots included' },
              { value: '4', label: 'Access roles, owner to guest' },
              { value: '8', label: 'Regions for your data' },
            ]}
          />
        </div>
      </Section>

      <Section id="setup" title="Set up in an afternoon" intro="An owner can do this between lunch and the end of the day. The team notices the next morning, when the first reports come in.">
        <Steps
          items={[
            { title: 'Create the workspace and invite people', text: 'Pick the data region, then invite by email as admins, members or guests. Each role says what it can do.' },
            { title: 'Switch on daily reports', text: 'Choose the days and the due time. Each person gets a draft built from the tasks they touched that day.' },
            { title: 'Add projects, tasks and clients', text: 'A board per project, clients at their stage and the first invoices. Owners and due dates on everything.' },
            { title: 'Bring the bots and turn on rules', text: 'Deploy bots from Git or an upload, give each an owner, and start from the automation templates.' },
          ]}
        />
      </Section>

      <PlanPointer
        plan="business"
        title="Priced per member, with guests free"
        text={
          <p>
            Business is $18 per member a month, or $15 on yearly billing. It includes everything in Personal, rooms for up to 300 people, interview kits, clients and
            invoices, admin roles and 10 always-on bots for the workspace.
          </p>
        }
        note={
          <p>
            <span className="font-semibold text-ink">Example:</span> a 12-person team pays <span className="tnum">$216</span> a month, or{' '}
            <span className="tnum">$2,160</span> a year on yearly billing. Cloud PCs and extra bots are billed by use on the same invoice.
          </p>
        }
        alternatives={[
          { plan: 'personal', text: 'Working alone with no clients to invoice? Personal covers your planning, bots and paperwork.' },
          { plan: 'enterprise', text: 'Need single sign-on, directory sync, an audit log or data residency? Enterprise adds them on an annual agreement.' },
        ]}
      />

      <FaqSplit
        title="Questions teams ask before switching"
        intro="Sales can walk you through a rollout plan, and support helps move your bots and machines across."
        items={faqs}
        links={[
          { to: '/pricing#estimate', label: 'Estimate your monthly cost' },
          { to: '/company/contact', label: 'Talk to sales' },
        ]}
      />

      <MoreSolutions current="/solutions/business" title="Daylinka for other kinds of work" extra={TOP_LINKS[1]} />

      <CTABand
        title="Bring the team, the clients and the machines together."
        text="Fourteen days free with every Business feature. Invite the whole team and see Monday morning change."
        primary={{ to: '/register', label: 'Start a 14-day trial' }}
      />
    </>
  )
}
