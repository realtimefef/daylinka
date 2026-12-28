import { Braces, CalendarClock, Copy, ListChecks, Play, ScrollText, ShieldCheck, UsersRound, Zap } from 'lucide-react'
import { CTABand, FAQ, FeatureGrid, PageHero, RelatedLinks, Section, Spotlight } from '../blocks'
import { usePageMeta } from '../usePageMeta'
import { HeroActions, productCrumbs, worksWith } from './visuals/compute/links'
import { ListMock } from './visuals/compute/automations/ListMock'
import { BuilderMock } from './visuals/compute/automations/BuilderMock'
import { TriggersMock } from './visuals/compute/automations/TriggersMock'
import { RunLogMock } from './visuals/compute/automations/RunLogMock'
import { SafeguardMock } from './visuals/compute/automations/SafeguardMock'
import { TemplateRoles } from './visuals/compute/automations/TemplateRoles'

const features = [
  { icon: CalendarClock, title: 'Schedules by day and time', text: 'Run at 10:30 on weekdays, 16:00 on Fridays, or any time on the days you pick.' },
  { icon: Zap, title: 'Six events to react to', text: 'A bot failing, missing daily reports, a task going overdue or getting done, a cloud PC stopping, a session about to start.' },
  { icon: ListChecks, title: 'Six things it can do', text: 'Notify people, post in a channel, send direct messages, create a team task, restart a bot or post the team summary.' },
  { icon: UsersRound, title: 'Recipients worked out at run time', text: 'Send to whoever hasn’t reported today, the person the event is about, or that person’s manager, without naming anyone.' },
  { icon: Braces, title: 'Placeholders in messages', text: 'Write {subject}, {people}, {name}, {date} or {time}, and each run fills them in with the real details.' },
  { icon: Play, title: 'Run now', text: 'Fire any automation by hand. Event rules use example details and mark what they send as a test run.' },
  { icon: ScrollText, title: 'A log of every run', text: 'Each run records what it did, what it skipped and why, or what went wrong and how to fix it.' },
  { icon: ShieldCheck, title: 'Checks before you save', text: 'The builder won’t save a rule that posts to no channel, messages nobody, or restarts a bot that doesn’t exist.' },
  { icon: Copy, title: 'Pause, duplicate, edit', text: 'Switch a rule off for the holidays, copy it for another team, or change a step without starting over.' },
]

const faqs = [
  {
    q: 'Do I need to write any code?',
    a: 'No. You pick a trigger, add up to five steps from a list, fill in who and where, and the builder reads the whole thing back as a sentence before you save it.',
  },
  {
    q: 'What can start an automation?',
    a: 'A time on the days you choose, or one of six events: a bot fails, daily reports are missing after the due time, a team task goes past its due date, a team task is marked done, a cloud PC stops, or a session is 10 minutes away.',
  },
  {
    q: 'Who receives the messages?',
    a: 'Anyone you pick from the team, or a placeholder that is worked out when the rule runs: people who haven’t sent today’s report, the person the event is about (a bot’s owner, a task’s assignee, a room’s owner), or that person’s manager.',
  },
  {
    q: 'How do I try a rule without bothering everyone?',
    a: 'Use Run now. Event rules run with example details, and every message and notification they send starts with “Test run”, so nobody mistakes it for the real thing. The run log shows exactly what it did.',
  },
  {
    q: 'Can an automation end up in a loop?',
    a: 'Daylinka guards against it. Each event fires a rule once for that occurrence, so the same failed bot or overdue task never triggers it twice. A rule that runs six times in ten minutes is held back for a few minutes, and the run log says so.',
  },
  {
    q: 'What happens if a channel or bot it uses is deleted?',
    a: 'The run is logged as failed with the reason, such as “the #ops channel no longer exists”, and the rest of its steps still run. Edit the rule, pick another channel or bot, and it carries on.',
  },
  {
    q: 'What if a scheduled time is missed?',
    a: 'If a scheduled run is more than two hours late, it is logged as skipped instead of firing at an odd hour, and the rule runs as normal at its next time.',
  },
]

export default function AutomationsProductPage() {
  usePageMeta(
    'Automations',
    'Write rules as plain sentences: remind people who haven’t reported, alert a bot’s owner when it fails, open tasks for overdue work and post a daily summary.',
  )
  return (
    <>
      <PageHero
        crumbs={productCrumbs('automations')}
        title="Rules that remind people and react when things break"
        lead="Write a rule the way you’d say it: when a bot fails, post in #alerts and tell its owner. At 10:30 on weekdays, message whoever hasn’t sent a report. Daylinka runs it, logs every run and holds back anything that fires too often."
        actions={<HeroActions slug="automations" />}
        visual={<ListMock />}
      />

      <Section id="how-it-works" title="Write it once, then let it run" intro="An automation is a trigger and a few steps. Everything else, from who gets the message to what happens when something goes wrong, is visible before you save and after it runs.">
        <div className="flex flex-col gap-24 lg:gap-32">
          <Spotlight
            title="Build a rule as a sentence"
            text="Pick when it runs, add the steps, and watch the sentence under the builder change as you go. If it doesn’t read the way you meant, the rule isn’t what you meant either."
            points={['Up to five steps in one rule, run in order', 'Placeholders like {subject} and {time} fill in on each run', 'Mistakes are flagged on the step, before you save']}
            visual={<BuilderMock />}
          />
          <Spotlight
            reverse
            title="Triggers and actions from across the workspace"
            text="Rules can start at a set time or when something happens in the bot runner, daily reports, team tasks, cloud PCs or Meet. Then they notify, post, message, open tasks, restart bots or write the team summary."
            points={['Reports missing after the due time, checked once a day', 'Overdue tasks fire once, the day after the due date', 'A heads-up to the room owner 10 minutes before a session']}
            visual={<TriggersMock />}
          />
          <Spotlight
            title="Every run, written down"
            text="The run log shows each automation’s runs, newest first: what it posted, who it messaged, which task it opened, and in plain words why a run was skipped or failed. Run now fires a rule on demand so you can see it work before you rely on it."
            points={['Filter the log to one automation', 'Failed runs say what broke and what to change', 'Test runs are labelled wherever they post']}
            visual={<RunLogMock />}
          />
          <Spotlight
            reverse
            title="Built so it can’t run away from you"
            text="A rule that restarts a bot can see that bot fail again. Daylinka makes sure that never becomes a storm: each event fires a rule once, a rule that has run six times in ten minutes waits, and two open tabs never fire the same thing twice."
            points={['Duplicate events are ignored, not queued', 'Held-back runs show up in the log', 'Late schedules are skipped rather than fired hours afterwards']}
            visual={<SafeguardMock />}
          />
        </div>
      </Section>

      <Section id="templates" tone="surface" title="Start from a template" intro="Six ready-made rules cover what most teams set up in their first week. Each opens in the builder, so you can change the time, the channel or the wording before you save.">
        <TemplateRoles />
      </Section>

      <Section id="features" tone="dark" title="What you can put in a rule">
        <FeatureGrid items={features} tone="dark" />
      </Section>

      <Section id="works-with" title="Works with the rest of Daylinka" intro="Automations are how the products talk to each other. These are the ones they listen to and act on.">
        <RelatedLinks
          items={worksWith('automations', {
            'bot-runner': 'React when a bot fails, and restart it or any other bot as a step.',
            'cloud-pcs': 'Hear about it when a cloud PC finishes shutting down.',
            meet: 'Give the room owner a heads-up 10 minutes before a session starts.',
            messages: 'Post in any channel or send direct messages, with placeholders filled in.',
            'team-tasks': 'Open a task with a priority and assignee, or react when one goes overdue or gets done.',
            'daily-reports': 'Nudge whoever hasn’t reported by the due time, and post the daily summary.',
          })}
        />
      </Section>

      <Section id="faq" tone="surface" title="Questions about automations" width="narrow">
        <FAQ items={faqs} />
      </Section>

      <CTABand title="Hand the reminders to Daylinka" text="Start with the daily report reminder or bot failure alerts, then add the rules your team keeps doing by hand." />
    </>
  )
}
