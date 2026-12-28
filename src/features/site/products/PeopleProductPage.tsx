import { Clock3, FileText, Gauge, GitFork, Link2, MessageSquare, Search, ShieldCheck, UserRound } from 'lucide-react'
import { CTABand, FAQ, FeatureGrid, PageHero, Section, Spotlight, Steps } from '../blocks'
import { usePageMeta } from '../usePageMeta'
import { AvailabilityVisual, OrgVisual, PeopleHeroVisual, ProfileVisual, WorkloadVisual } from './visuals/work/people'
import { Connections, HeroActions, MoreProducts, productCrumbs } from './visuals/work/parts'
import { SpotlightStack } from './visuals/work/primitives'

const features = [
  { icon: Search, title: 'Search by name, title or skill', text: 'Looking for someone who knows PostgreSQL? Type it. Narrow by department or availability, or group the list by department.' },
  { icon: Clock3, title: 'Local time, worked out for you', text: 'Each person’s time zone turns into their current time and how far ahead or behind you they are, half-hour zones included.' },
  { icon: UserRound, title: 'Presence and status', text: 'Online, busy, away or offline, plus a short status like “Client call”. People set their own, and it follows them across Daylinka.' },
  { icon: Gauge, title: 'Workload against capacity', text: 'Estimated hours of open work this week next to the hours each person plans to work, with a warning when someone is over.' },
  { icon: GitFork, title: 'Reporting lines', text: 'A tree of who reports to whom, with how many direct reports each manager has. Change a manager from the profile.' },
  { icon: MessageSquare, title: 'Message, call or assign', text: 'Every profile has buttons to start a direct message, open a call or create a task already assigned to that person.' },
  { icon: FileText, title: 'Recent daily reports', text: 'The last three reports on each profile: what got done, what’s next, hours, mood and anything that was blocked.' },
  { icon: ShieldCheck, title: 'Access levels', text: 'Owner, admin, member or guest. The level decides who can invite people, change roles and manage the workspace.' },
  { icon: Link2, title: 'A link for every profile', text: 'Open profiles keep their own address, so you can paste a link to a teammate’s profile into a message.' },
]

const roles = [
  {
    title: 'Managers and team leads',
    text: 'Check the workload chart before handing out the next task, and see at a glance who’s over their week. Blockers from daily reports become tasks for the person’s manager, so reporting lines matter.',
  },
  {
    title: 'Teams across time zones',
    text: 'See the time where each person is before you call, and read their status so a “quick question” waits until they’re back. The same status shows in Messages and on tasks.',
  },
  {
    title: 'New joiners',
    text: 'Find out who does what by searching skills, follow the reporting lines to see how the team fits together, and open anyone’s profile to see what they’re working on.',
  },
]

const access = [
  { level: 'Owner', text: 'Full control of the workspace. Can invite admins, members and guests, and change anyone’s role.' },
  { level: 'Admin', text: 'Manages members, invites and workspace settings. Can invite members and guests.' },
  { level: 'Member', text: 'Works with everything shared in the workspace: tasks, messages, reports and rooms.' },
  { level: 'Guest', text: 'Sees what’s shared with them and can’t change it. Good for contractors and clients.' },
]

const faqs = [
  {
    q: 'How is workload worked out?',
    a: 'Daylinka adds up the hour estimates on each person’s open team tasks that are out of the backlog and due by Sunday, or have no due date, and compares the total with the weekly capacity on their profile. Anyone above 100% is flagged as over capacity in red.',
  },
  {
    q: 'Where does local time come from?',
    a: 'From the time zone on each person’s profile. Daylinka shows the current time there and how far ahead or behind you they are, and it adds the day when it’s already tomorrow or still yesterday for them.',
  },
  {
    q: 'Can people set their own status?',
    a: 'Yes. Everyone picks online, busy, away or offline and can add a status message of up to 80 characters. It appears next to their name in People, Messages and Team tasks.',
  },
  {
    q: 'How do I invite someone?',
    a: 'Owners and admins create an invite link for an email address with a role. Daylinka doesn’t send the email for you: copy the link and send it yourself. The link works for 7 days.',
  },
  {
    q: 'What’s the difference between an admin and a member?',
    a: 'Admins manage members, invites and workspace settings, and can invite members and guests. Members work with everything shared in the workspace but don’t manage people. Only the owner can make someone an admin.',
  },
  {
    q: 'What happens when someone leaves the team?',
    a: 'Remove them from their profile. They leave the directory and the reporting lines, and any open tasks assigned to them become unassigned so nothing quietly stalls. Their past messages and daily reports stay.',
  },
]

export default function PeopleProductPage() {
  usePageMeta('People', 'A team directory with presence, status, local time, workload against capacity, reporting lines and profiles you can message, call or assign from.')

  return (
    <>
      <PageHero
        crumbs={productCrumbs('People')}
        title="Know who’s free before you ask"
        lead="People is your team directory with the context you need before you message, call or assign: whether someone is around, the time where they are, their role and access, and how much of this week their open tasks already take."
        actions={<HeroActions slug="people" />}
        visual={<PeopleHeroVisual />}
      />

      <Section id="directory" title="A directory that answers the next question" intro="Most directories stop at a name and a title. People adds the things you check before you interrupt someone.">
        <SpotlightStack>
          <Spotlight
            title="Around, busy or asleep"
            text="Filter the directory to who’s online and see the time where each of them is. Your own availability and status message live at the top of the page, and change everywhere your name appears."
            points={['Filter by availability or department', 'Their local time and the gap to yours', 'A status message of up to 80 characters']}
            visual={<AvailabilityVisual />}
          />
          <Spotlight
            reverse
            title="See who has room this week"
            text="The workload chart adds up the estimates on everyone’s open tasks for the week and sets them against the hours each person plans to work. Anyone over turns red and gets named under the chart, with their open tasks one click away."
            points={['Capacity set per person, like 32 or 40 hours', 'Backlog and later work don’t count against this week', 'Over-capacity names link to the profile']}
            visual={<WorkloadVisual />}
          />
          <Spotlight
            title="Everything about a person, and what to do next"
            text="A profile shows presence, status and local time, their manager, skills and capacity, their open tasks and their last three daily reports. Message them, call them, or assign a task that arrives with a notification and a direct message."
            points={['Message, call and assign from the profile', 'Open tasks sorted by priority, then due date', 'Recent reports, with blockers called out']}
            visual={<ProfileVisual />}
          />
          <Spotlight
            reverse
            title="Reporting lines, drawn from the profiles"
            text="Set each person’s manager and Daylinka draws the tree. It shows how the team fits together, how many people report to each manager, and who’s around right now. Daily report blockers go to the person’s manager as a task."
            points={['Change a manager from the profile', 'Direct report counts on every manager', 'Click anyone in the tree to open their profile']}
            visual={<OrgVisual />}
          />
        </SpotlightStack>
      </Section>

      <Section id="features" tone="surface" title="All of it, in one directory" intro="The parts of People you’ll use every week.">
        <FeatureGrid items={features} />
      </Section>

      <Section id="who" title="Who opens People, and what they can change">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
          <div className="flex flex-col">
            {roles.map((r) => (
              <div key={r.title} className="border-t border-line py-6 first:border-t-0 first:pt-0">
                <h3 className="heading text-[19px] text-ink">{r.title}</h3>
                <p className="mt-2 max-w-[56ch] text-[15px] leading-relaxed text-ink-2">{r.text}</p>
              </div>
            ))}
          </div>
          <div className="rounded-[var(--radius-showcase)] border border-line bg-surface p-6 sm:p-8">
            <h3 className="heading text-[19px] text-ink">Access levels</h3>
            <p className="mt-1.5 text-[14.5px] text-ink-2">Every person has one. You choose it when you invite them and can change it later.</p>
            <dl className="mt-6 divide-y divide-line-soft">
              {access.map((a) => (
                <div key={a.level} className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[96px_minmax(0,1fr)] sm:gap-4">
                  <dt className="text-[15px] font-semibold text-ink">{a.level}</dt>
                  <dd className="text-[14.5px] leading-relaxed text-ink-2">{a.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      <Section id="add-someone" tone="surface" title="Add someone to the team" intro="From invite to first task, in the order it usually happens.">
        <Steps
          items={[
            { title: 'Send an invite link', text: 'An owner or admin creates a link for their email address with a role. Send it yourself; it works for 7 days.' },
            { title: 'Fill in the profile', text: 'Add their title, department, manager, time zone, weekly capacity and a few skills so people know what to ask them.' },
            { title: 'They set their status', text: 'Once they’re in, they pick their availability and a status message. It shows wherever their name does.' },
            { title: 'Assign the first task', text: 'Open their profile and choose Assign task. They get a notification and, if you like, a direct message with the link.' },
          ]}
        />
      </Section>

      <Section id="works-with" title="Works with the rest of Daylinka" intro="People is where everyone else in Daylinka looks up who someone is.">
        <Connections
          items={[
            { slug: 'messages', text: 'Message anyone from their profile. Their status shows in your conversation list, and a direct message’s header shows their local time.' },
            { slug: 'meet', text: 'Call opens a Meet room named after the person and takes you straight into it.' },
            { slug: 'team-tasks', text: 'Assign task opens a new task with the person already filled in. Their estimates are what the workload chart adds up.' },
            { slug: 'daily-reports', text: 'Each profile shows the person’s last three reports, and a blocker in a report can become a task for their manager.' },
            { slug: 'analytics', text: 'The people panel charts open work against weekly capacity for the whole team, next to mood and report rates.' },
            { slug: 'assistant', text: 'Ask “who’s online on my team?” and get the list with each person’s status, without opening the directory.' },
          ]}
        />
        <MoreProducts slug="people" />
      </Section>

      <Section id="faq" tone="surface" title="Questions about People" width="narrow">
        <FAQ items={faqs} />
      </Section>

      <CTABand title="Stop guessing who has time." text="Open the demo to browse a ten-person team across seven time zones, or start your own workspace and invite people." />
    </>
  )
}
