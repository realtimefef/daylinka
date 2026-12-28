import { Link } from 'react-router-dom'
import { BellRing, Cpu, GitBranch, Globe, History, KeyRound, LayoutTemplate, ScrollText, Tags } from 'lucide-react'
import { CTABand, FAQ, FeatureGrid, PageHero, RelatedLinks, Section, Spotlight, Steps } from '../blocks'
import { usePageMeta } from '../usePageMeta'
import { HeroActions, productCrumbs, worksWith } from './visuals/compute/links'
import { FleetMock } from './visuals/compute/bots/FleetMock'
import { DeployMock } from './visuals/compute/bots/DeployMock'
import { ScheduleMock } from './visuals/compute/bots/ScheduleMock'
import { LogsMock } from './visuals/compute/bots/LogsMock'
import { OwnersMock } from './visuals/compute/bots/OwnersMock'
import { UseCases } from './visuals/compute/bots/UseCases'

const features = [
  { icon: LayoutTemplate, title: 'Eight templates', text: 'Discord, Telegram and Slack bots, web scrapers, scheduled jobs, webhooks and APIs, trading bots, or a custom container.' },
  { icon: GitBranch, title: 'Code from where it lives', text: 'Deploy a branch from a Git repository, upload an archive, or keep the starter code and connect a repository later.' },
  { icon: Globe, title: 'Eight regions', text: 'Run close to the service your bot talks to: US East, US West, Frankfurt, London, Tokyo, Singapore, Sydney or São Paulo.' },
  { icon: KeyRound, title: 'Secrets stay masked', text: 'Mark a variable as secret and its value is hidden in the dashboard. Your code reads it like any other environment variable.' },
  { icon: ScrollText, title: 'Live logs', text: 'Logs stream as they happen. Search them, or show only warnings and errors when you are hunting for the one line that matters.' },
  { icon: Cpu, title: 'CPU and memory charts', text: 'See current use and the 30-minute memory peak, so a slow leak shows up before it becomes an out-of-memory crash.' },
  { icon: History, title: 'Deploy history', text: 'Every deploy keeps its version and message. Redeploy the latest commit or roll back to an earlier version from the list.' },
  { icon: BellRing, title: 'Alerts that reach a person', text: 'The owner and everyone on the alert list hear about a failure, and the reason posts to #alerts if you want the team to see it.' },
  { icon: Tags, title: 'Tags and filters', text: 'Tag bots by team or purpose, then filter the fleet by status, owner or tag, or search by name and repository.' },
]

const faqs = [
  {
    q: 'Which languages can my bot be written in?',
    a: 'Node.js 22, Python 3.13 and Go 1.24 are built in. For anything else, deploy a Docker image and set the start command yourself.',
  },
  {
    q: 'What happens when a bot crashes?',
    a: 'Its status turns to failed and the reason is saved, for example “out of memory”. The owner gets a notification, everyone on the alert list is told, and the failure posts to #alerts if that is switched on. With automatic restart on, an always-on bot comes back by itself. A scheduled job can retry the run that failed.',
  },
  {
    q: 'How do I keep tokens and passwords out of my code?',
    a: 'Add them as variables on the bot and tick “Secret” for the sensitive ones. Secret values stay masked in the dashboard until you choose to show them, and your code reads them as ordinary environment variables.',
  },
  {
    q: 'Can I undo a bad deploy?',
    a: 'Yes. Open the bot’s deploy list, pick an earlier version and roll back. Daylinka ships it as a new version, so the history shows exactly what changed and when.',
  },
  {
    q: 'How much memory and CPU does a bot get?',
    a: 'You choose per bot: from 256 MB to 4 GB of memory, and from a quarter of a vCPU up to 2 vCPU. You can change both later in the bot’s settings.',
  },
  {
    q: 'Where do scheduled runs show up?',
    a: 'On the bot itself, with the next run time in plain words, and on the calendar’s week and day views, where each run takes up the time you said it usually needs.',
  },
  {
    q: 'How many bots can I run?',
    a: (
      <>
        The Student plan includes one scheduled bot with 100 runtime hours a month. Personal includes three always-on bots, and Business includes ten per workspace.{' '}
        <Link to="/pricing" className="font-medium text-night underline underline-offset-2">
          Compare plans
        </Link>
        .
      </>
    ),
  },
]

export default function BotRunnerProductPage() {
  usePageMeta(
    'Bot runner',
    'Host Discord, Telegram and Slack bots, scrapers, webhooks and scheduled jobs. Daylinka restarts them after a crash and tells the person who owns them.',
  )
  return (
    <>
      <PageHero
        crumbs={productCrumbs('bot-runner')}
        title="Bots and scheduled jobs that restart themselves"
        lead="Deploy a Discord bot, a scraper or a nightly backup from a template, a Git branch or a file. Daylinka keeps it running, restarts it when it crashes and tells the person who owns it what went wrong."
        actions={<HeroActions slug="bot-runner" />}
        visual={<FleetMock />}
      />

      <Section id="how-it-works" title="From a repository to a bot someone answers for" intro="The bot runner covers the whole life of a small service: getting it deployed, deciding when it runs, finding out why it stopped and making sure the right person hears about it.">
        <div className="flex flex-col gap-24 lg:gap-32">
          <Spotlight
            title="Start from a template or your own repository"
            text="Pick a template and Daylinka fills in a sensible runtime, schedule and the variables it expects. Then point it at a Git branch, upload an archive, or keep the starter code, which already logs and answers a health check."
            points={['Node.js 22, Python 3.13, Go 1.24 or any Docker image', 'Your own start command, run from the project folder', 'From 256 MB to 4 GB of memory and up to 2 vCPU']}
            visual={<DeployMock />}
          />
          <Spotlight
            reverse
            title="Schedules you can read back"
            text="Keep a bot on around the clock, or run it at set times. Pick daily times, every few hours, or type a cron line, and Daylinka reads it back in plain words with the next run, so a typo doesn’t quietly turn a nightly job into an hourly one."
            points={['Mistakes in a cron line are explained, field by field', 'Tell it how long a run takes and it appears on the calendar', 'Retry a failed run, or restart an always-on bot after a crash']}
            visual={<ScheduleMock />}
          />
          <Spotlight
            title="See why it stopped, then roll back"
            text="Logs stream live beside CPU and memory charts, so an out-of-memory exit sits next to the climb that caused it. If the last deploy is to blame, roll back to an earlier version from the same panel."
            points={['Filter logs to warnings and errors, or search them', 'Current CPU, memory and the 30-minute memory peak', 'Each deploy keeps its version number and message']}
            visual={<LogsMock />}
          />
          <Spotlight
            reverse
            title="Every bot has someone who answers for it"
            text="Give each bot an owner and an alert list from your team. When it fails, they hear about it with the reason, and #alerts gets a post naming who was told. The by-owner view shows who looks after what, and bulk actions hand a set of bots to someone new in one go."
            points={['A new owner goes to the top of the alert list', 'Restart or stop several bots at once', 'Bots without an owner are easy to spot and assign']}
            visual={<OwnersMock />}
          />
        </div>
      </Section>

      <Section id="features" tone="surface" title="What comes with every bot">
        <FeatureGrid items={features} />
      </Section>

      <Section id="who-uses-it" title="Who runs what" intro="Most teams start with one bot that used to live on somebody’s laptop. These are the kinds of jobs people move over first.">
        <UseCases />
      </Section>

      <Section id="deploy" tone="dark" title="Deploy a bot in four steps" intro="The deploy wizard checks each step before it moves on, so a missing token or a broken cron line is caught before the first build.">
        <Steps
          tone="dark"
          items={[
            { title: 'Pick a template', text: 'Choose from eight starting points. Each one fills in a runtime, a schedule and the variables its code reads.' },
            { title: 'Connect the code', text: 'Point at a Git branch, upload an archive or keep the starter. Set the start command and the runtime.' },
            { title: 'Choose when it runs', text: 'Always on, daily times, every few hours or a cron line. Add variables, secrets, memory and CPU.' },
            { title: 'Name an owner and deploy', text: 'Pick who answers for it and who gets alerted, check the summary and deploy. Logs stream while it builds.' },
          ]}
        />
      </Section>

      <Section id="works-with" title="Works with the rest of Daylinka">
        <RelatedLinks
          items={worksWith('bot-runner', {
            automations: 'Restart the bot that failed, post in a channel or open a task for its owner, all from one rule.',
            'cloud-pcs': 'When a job needs a full desktop instead of a process, run it on a machine that stays on.',
            messages: 'Failures post to #alerts with the reason, the owner and the people who were told.',
            people: 'Owners and alert lists come straight from your team directory.',
            calendar: 'Scheduled runs show up in the week and day views, sized to how long each run takes.',
            assistant: 'Ask which bots need attention, or ask it to restart one and confirm in the app.',
          })}
        />
      </Section>

      <Section id="faq" tone="surface" title="Questions about the bot runner" width="narrow">
        <FAQ items={faqs} />
      </Section>

      <CTABand title="Move the bot off your laptop" text="Start free with one scheduled bot, or open the demo workspace and look through six bots that are already running." />
    </>
  )
}
