import { AtSign, Bot, Hash, Link2, Pencil, PhoneCall, Radio, SmilePlus, Users } from 'lucide-react'
import { CTABand, FAQ, FeatureGrid, PageHero, Section, Spotlight } from '../blocks'
import { usePageMeta } from '../usePageMeta'
import { AlertsVisual, HandoffVisual, MentionsVisual, MessagesHeroVisual, PresenceVisual } from './visuals/work/messages'
import { Connections, HeroActions, MoreProducts, productCrumbs } from './visuals/work/parts'
import { SpotlightStack } from './visuals/work/primitives'

const features = [
  { icon: Hash, title: 'Channels by topic', text: 'Open a channel for a project, a team or a release, give it a topic, and everyone in the workspace can read and post.' },
  { icon: Users, title: 'Direct and group messages', text: 'Message one person, or pick several for a group conversation. A conversation with only yourself works as a scratchpad.' },
  { icon: AtSign, title: 'Mentions you won’t miss', text: 'Type @ and pick a name from the list. Mentions are highlighted, and the ones that name you get an outline.' },
  { icon: Link2, title: 'Task keys that link themselves', text: 'Write KAI-104 anywhere in a message and it becomes a link to that task. Web addresses turn into links too.' },
  { icon: SmilePlus, title: 'Reactions', text: 'Answer with a reaction instead of another message. Hover one to see who added it, and click again to take yours back.' },
  { icon: Pencil, title: 'Edit and delete your own messages', text: 'Fix a typo in place and the message is marked as edited, with the time it changed. Deleting asks first.' },
  { icon: PhoneCall, title: 'Calls from the conversation', text: 'Start a call from any channel or direct message. Daylinka opens a room and posts the link for everyone in it.' },
  { icon: Bot, title: 'A system channel for alerts', text: 'Bots and automations post failures and missed reports in #alerts, where the whole team can see and answer them.' },
  { icon: Radio, title: 'Live on every device', text: 'Messages, reactions and typing arrive as they happen in every tab and on every device you’re signed in on.' },
]

const audiences = [
  {
    title: 'Product and engineering teams',
    text: 'Release dates, review requests and incident notes in channels, with task keys that open the work being discussed.',
    channels: [
      ['release-4-2', 'Freeze dates, release notes and who’s testing what'],
      ['engineering', 'Releases, incidents and code review'],
      ['alerts', 'Bot failures and missed reports, posted automatically'],
    ],
  },
  {
    title: 'Support and operations',
    text: 'Escalations get a channel, a tough ticket gets a call, and the bots that keep things running report into the same place.',
    channels: [
      ['support', 'Escalations, macros and queue updates'],
      ['billing-questions', 'Answers worth reusing, with links to the help article'],
      ['general', 'Company news and the daily summary at 18:00'],
    ],
  },
  {
    title: 'Study groups and clubs',
    text: 'A channel per course, a group conversation for lab partners and a call when a problem set needs talking through.',
    channels: [
      ['data-structures', 'Problem sets, office hours and exam prep'],
      ['lab-group-3', 'Who’s bringing what to Thursday’s lab'],
      ['robotics-club', 'Build nights and parts orders'],
    ],
  },
]

const faqs = [
  {
    q: 'Who can read a channel?',
    a: 'Channels are open to everyone in the workspace, so anyone can read, post and react. Direct and group messages are visible only to the people in them.',
  },
  {
    q: 'Can I edit or delete what I sent?',
    a: 'Yes, your own messages. An edited message shows “(edited)” with the time it changed. Deleting asks you to confirm and removes the message for everyone in the conversation; it can’t be undone.',
  },
  {
    q: 'What shows up in #alerts?',
    a: 'Posts from the bot runner and from automations. Bots with channel alerts turned on post every crash there with their owner’s name, including crashes they recovered from on their own. The built-in bot failure rule posts there too, and you can add rules for daily reports still missing after the due time or tasks past their due date. People can reply in it like any other channel.',
  },
  {
    q: 'What happens when I start a call?',
    a: 'Daylinka creates a meeting room named after the channel or the person, opens it for you and posts “Started a call. Join when you can.” with a link to the room. Anyone in the conversation joins from that link.',
  },
  {
    q: 'How do task links work?',
    a: 'Any task key like KAI-104 in a message becomes a link to that task. When you assign a task in Team tasks, you can also send the person a direct message that carries a link card to the task.',
  },
  {
    q: 'What happens to messages when someone leaves the team?',
    a: 'Their messages stay where they are, so conversations keep their history. Their open tasks become unassigned, and they’re no longer in the directory.',
  },
  {
    q: 'Can the assistant send a message for me?',
    a: 'Ask it to message a teammate and it writes the message, then shows it to you with a send button. Nothing goes out until you confirm, and you can undo it afterwards, which deletes the message.',
  },
]

export default function MessagesProductPage() {
  usePageMeta('Messages', 'Channels and direct messages with presence, mentions, reactions, task links and calls, plus an #alerts channel where bots and automations report.')

  return (
    <>
      <PageHero
        crumbs={productCrumbs('Messages')}
        title="Team chat that links straight to the work"
        lead="Talk in channels by topic or one to one. See who’s around before you write, @mention the right person, type a task key and it links itself, and start a call when typing gets slow. Bots and automations report into #alerts, so failures don’t sit in someone’s inbox."
        actions={<HeroActions slug="messages" />}
        visual={<MessagesHeroVisual />}
      />

      <Section id="conversations" title="Fewer messages that just say “see the task”" intro="Messages sits next to your tasks, rooms and people, so a conversation can point at the real thing instead of describing it.">
        <SpotlightStack>
          <Spotlight
            title="Pull in the right person while you type"
            text="Type @ and a list of teammates appears with their titles; keep typing to narrow it, then press Enter to insert the name. The typing line under the conversation shows who’s answering, so you don’t send the same question twice."
            points={['Mentions of you are outlined so they stand out', 'Task keys like KAI-111 become links', 'Enter sends, Shift and Enter adds a line']}
            visual={<MentionsVisual />}
          />
          <Spotlight
            reverse
            title="Hand off work and jump on a call"
            text="Assign a task and the person gets a notification plus, if you leave the box ticked, a direct message with a link card to the task. When a thread needs a voice, start a call: the room link lands in the conversation for everyone in it."
            points={['Assignment messages carry a link to the task', 'Calls open a Meet room named after the conversation', 'Their status and local time sit in the header']}
            visual={<HandoffVisual />}
          />
        </SpotlightStack>
      </Section>

      <Section id="alerts" tone="dark">
        <Spotlight
          tone="dark"
          title="#alerts, where machines report to people"
          text="When a bot crashes, the bot runner posts it in #alerts with the owner’s name, and the bot failure rule notifies that owner. Add rules for missing daily reports or overdue tasks and they land here too. The team sees it where they already talk, and the reply that says “fixed” sits right under the alert."
          points={['Every post names the owner, who also gets a notification', 'Crashes that recovered on their own are posted too', 'Missing daily reports can be listed by name after the due time']}
          visual={<AlertsVisual />}
        />
      </Section>

      <Section id="presence">
        <Spotlight
          title="Know who’s around before you write"
          text="Every direct message shows the person’s availability and status, like “In interviews until 12:00”, right in the list. Unread conversations are bold with a count, and the total shows on Messages in the sidebar. Find any conversation by name, or start a group with a few people at once."
          points={['Online, busy, away and offline, with a status message', 'Unread counts per conversation and in total', 'A “New messages” line where you left off']}
          visual={<PresenceVisual />}
        />
      </Section>

      <Section id="features" tone="surface" title="The everyday parts, done carefully" intro="What you use fifty times a day, built to stay out of the way.">
        <FeatureGrid items={features} />
      </Section>

      <Section id="who" title="Channels that fit how your group works" intro="A few starting points from teams that run their day in Messages.">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-8">
          {audiences.map((a) => (
            <div key={a.title} className="border-t-2 border-night pt-5">
              <h3 className="heading text-[19px] text-ink">{a.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{a.text}</p>
              <ul className="mt-5 divide-y divide-line-soft rounded-[var(--radius-panel)] border border-line bg-surface">
                {a.channels.map(([name, topic]) => (
                  <li key={name} className="flex gap-2.5 px-4 py-3">
                    <Hash className="mt-0.5 size-4 shrink-0 text-ink-3" aria-hidden />
                    <span className="min-w-0">
                      <span className="block text-[14px] font-medium text-ink">{name}</span>
                      <span className="block text-[13px] text-ink-3">{topic}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="works-with" tone="surface" title="Works with the rest of Daylinka" intro="Other parts of Daylinka post here, link here and start conversations here.">
        <Connections
          items={[
            { slug: 'automations', text: 'Rules post in channels and send direct messages: report reminders at 10:30, bot failures in #alerts, the day’s summary in #general.' },
            { slug: 'bot-runner', text: 'Bots with channel alerts on post every crash in #alerts with the owner’s name, whether the bot restarted itself or stopped.' },
            { slug: 'team-tasks', text: 'Assigning a task can send the assignee a direct message with a link card, and every task key in a message links to its task.' },
            { slug: 'meet', text: 'Start a call from a conversation and the room link is posted for everyone in it. Join straight from the card.' },
            { slug: 'daily-reports', text: 'Post the day’s report summary to #general in one click, or remind someone who hasn’t sent theirs with a direct message.' },
            { slug: 'people', text: 'Message anyone from their profile. A direct message’s header shows their status and local time, with a link back to the profile.' },
            { slug: 'assistant', text: 'Ask the assistant to message a teammate. It shows you the text first and sends it only after you confirm.' },
          ]}
        />
        <MoreProducts slug="messages" />
      </Section>

      <Section id="faq" title="Questions about Messages" width="narrow">
        <FAQ items={faqs} />
      </Section>

      <CTABand title="Move the team’s talk next to the team’s work." text="Open the demo to read #engineering and #alerts as they look in a working team, or start your own workspace." />
    </>
  )
}
