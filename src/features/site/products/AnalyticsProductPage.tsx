import { Link } from 'react-router-dom'
import { CalendarRange, ChevronsLeftRight, FileSpreadsheet, Gauge, ListChecks, MousePointerClick, Printer, ScrollText, UserRound } from 'lucide-react'
import { CTABand, FAQ, FeatureGrid, PageHero, Section, Spotlight } from '../blocks'
import { productBySlug } from '../siteMap'
import { usePageMeta } from '../usePageMeta'
import { AnalyticsHeroVisual, InsightsVisual, PeopleVisual, SummaryVisual, SystemsVisual, TimeVisual } from './visuals/work/analytics'
import { Connections, HeroActions, MoreProducts, productCrumbs } from './visuals/work/parts'
import { SpotlightStack } from './visuals/work/primitives'

const features = [
  { icon: CalendarRange, title: 'Four ranges', text: 'Today, 7 days, 30 days or 90 days. On Today, the charts still show the last week so a single day has something to stand next to.' },
  { icon: UserRound, title: 'Me or the whole team', text: 'Flip one switch to see only your own tasks, reports, focus and meetings, or everyone’s together.' },
  { icon: ChevronsLeftRight, title: 'Always compared', text: 'Every range is set against the one before it of the same length, so “23 completed” comes with “+28% vs the week before”.' },
  { icon: MousePointerClick, title: 'Numbers that lead somewhere', text: 'Each insight ends in a link to the page where you fix it: the blockers, the overdue tasks, the failed bot or the planner.' },
  { icon: ScrollText, title: 'Any day, summarized', text: 'Step the daily summary back day by day to see what a past Tuesday looked like, then copy it or post it to #general.' },
  { icon: Gauge, title: 'Workload states', text: 'People with room, people nearly full at over 80% of capacity, and people over it, marked in words as well as color.' },
  { icon: FileSpreadsheet, title: 'Export to CSV', text: 'One row per day with tasks opened and completed, focus and meeting minutes, block hours, reports sent and expected, mood and blockers.' },
  { icon: Printer, title: 'Print just the analysis', text: 'The print view drops the app’s navigation and buttons, so the report fits on paper or saves cleanly as a PDF.' },
  { icon: ListChecks, title: 'Rules you can read', text: 'Insights come from fixed rules over your workspace data, not from a model, so the same data always gives the same sentence.' },
]

const audiences = [
  {
    role: 'Team leads and managers',
    questions: ['Who is over capacity this week?', 'Which blockers have been sitting for days?', 'Did fewer people send their report than last week?'],
    answer: 'The People panel and the insights, in Team view.',
  },
  {
    role: 'Anyone looking at their own week',
    questions: ['How much of my week went to meetings?', 'Did my focus time go up or down?', 'What did I actually finish?'],
    answer: 'The Time and Delivery panels, in Me view.',
  },
  {
    role: 'Whoever looks after the machines',
    questions: ['Did anything fail overnight?', 'Which bot keeps crashing since its last deploy?', 'How many hours were the cloud PCs on?'],
    answer: 'The Systems panel, any range.',
  },
]

const sources: { panel: string; from: string[]; counts: string }[] = [
  { panel: 'Delivery', from: ['team-tasks'], counts: 'Tasks opened and completed each day, and the median time from created to done. In Me view, only tasks assigned to you.' },
  { panel: 'Time', from: ['daily-planner', 'meet'], counts: 'Focus timer sessions, planned hours by time block category, and time spent in Meet sessions. Days without a session fall back to meeting blocks on the planner.' },
  { panel: 'People', from: ['daily-reports', 'team-tasks', 'people'], counts: 'Report submission rate, average mood from 1 to 5, blockers raised and still open, and estimated open work against each person’s weekly capacity.' },
  { panel: 'Systems', from: ['bot-runner', 'cloud-pcs'], counts: 'Each bot’s status, estimated uptime and crashes since its last deploy, and each cloud PC’s power setting and hours on.' },
]

const faqs = [
  {
    q: 'Does anyone have to log extra data for this?',
    a: 'No. Analytics only reads what already happens in Daylinka: tasks moving to done, daily reports, the focus timer and time blocks in the planner, Meet sessions, and the status of bots and cloud PCs. If a part of Daylinka isn’t used yet, its panel says there’s nothing to show instead of guessing.',
  },
  {
    q: 'How are the insights chosen?',
    a: 'By fixed rules. Daylinka checks things like the share of tracked time spent in meetings, blockers open for more than two days, overdue tasks, failed bots, people over their weekly capacity, report rates and drops in average mood. Warnings come first and you see at most six at a time, each with a link to where you can act.',
  },
  {
    q: 'What changes when I switch from Team to Me?',
    a: 'Delivery counts only team tasks assigned to you, Time uses your focus sessions and the Meet sessions you joined, and the People panel turns into a view of your own reports, mood, open blocker and workload. The insights and the daily summary switch to your own work too.',
  },
  {
    q: 'How is bot uptime worked out?',
    a: 'It’s an estimate from each bot’s status and restarts in the range, and cloud PC hours are estimated from their power settings and status. A bot you stopped on purpose is shown as stopped and left out of the average, so pausing a bot doesn’t look like an outage.',
  },
  {
    q: 'What does “compared with the week before” mean on other ranges?',
    a: 'Each range is compared with the window of the same length right before it: today with yesterday, 7 days with the week before, and 30 or 90 days with the 30 or 90 days before that.',
  },
  {
    q: 'Can I get the numbers out of Daylinka?',
    a: 'Yes. Export CSV downloads one row per day in the range, for Me or Team, in ten columns from the date to blockers raised. Print opens a clean view of the analysis that you can save as a PDF, and the daily summary can be copied as text.',
  },
]

function SourceRow({ panel, from, counts }: { panel: string; from: string[]; counts: string }) {
  return (
    <li className="grid grid-cols-1 gap-4 border-t border-line py-7 md:grid-cols-[160px_minmax(0,1fr)_minmax(0,1.1fr)] md:gap-8">
      <h3 className="heading text-[20px] text-ink">{panel}</h3>
      <ul className="flex flex-wrap content-start gap-2" aria-label={`${panel} reads from`}>
        {from.map((slug) => {
          const p = productBySlug(slug)
          if (!p) return null
          return (
            <li key={slug}>
              <Link to={p.to} className="inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-line bg-surface px-3 py-1.5 text-[14px] font-medium text-ink transition-colors hover:border-night/40 hover:bg-night-soft">
                <p.icon className="size-4 text-night" aria-hidden />
                {p.name}
              </Link>
            </li>
          )
        })}
      </ul>
      <p className="text-[14.5px] leading-relaxed text-ink-2">{counts}</p>
    </li>
  )
}

export default function AnalyticsProductPage() {
  usePageMeta(
    'Analytics',
    'Delivery, focus and meeting time, reports, mood, workload and bot uptime in one place, with rule-based insights and a daily summary written in plain sentences.',
  )

  return (
    <>
      <PageHero
        crumbs={productCrumbs('Analytics')}
        title="Know how the week went without building a dashboard"
        lead="Analytics reads your team’s tasks, daily reports, focus time, meetings and machines, then lays it out as numbers, charts and plain sentences. Look at your own work or the whole team, for today or the last 90 days."
        actions={<HeroActions slug="analytics" />}
        visual={<AnalyticsHeroVisual />}
      />

      <Section id="read" title="Read it in sentences, then check the charts" intro="Most weeks you need three facts, not thirty charts. Analytics starts with what stands out and keeps the detail one scroll away.">
        <SpotlightStack>
          <Spotlight
            title="Insights that say what changed"
            text="Daylinka runs a set of rules over the range you picked and writes up what it finds: meetings eating focus time, blockers that have sat for days, people with more work than hours. Each one links to the place you can do something about it."
            points={['Warnings first, at most six at a time', 'Every insight ends in a link to act on', 'Works for your own work or the whole team']}
            visual={<InsightsVisual />}
          />
          <Spotlight
            reverse
            title="A day in a few sentences, ready to share"
            text="The daily summary turns reports, finished tasks, blockers, mood, meeting and focus time and bot health into one paragraph. Copy it, post it to #general yourself, or let an automation post it every evening."
            points={['Step back to any earlier day', 'Copy as text or post to #general', 'The same summary feeds the 18:00 automation']}
            visual={<SummaryVisual />}
          />
          <Spotlight
            title="See where your time actually went"
            text="Focus sessions from the planner’s timer and time in Meet sit on one chart, so you can tell a heads-down week from a week of calls. In Me view, Daylinka also shows meetings as a share of meetings plus focus."
            points={['Focus and meeting hours per day', 'Planned hours by time block category', 'Meet sessions held in the range']}
            visual={<TimeVisual />}
          />
          <Spotlight
            reverse
            title="Spot who’s stretched before it shows"
            text="The People panel puts report rates, average mood and open blockers next to each person’s open work against their weekly capacity. The person carrying 118% of a week shows up in red and in words."
            points={['Submission rate and mood from daily reports', 'Open work as a share of weekly capacity', 'Has room, nearly full or over capacity']}
            visual={<PeopleVisual />}
          />
        </SpotlightStack>
      </Section>

      <Section
        id="systems"
        tone="dark"
        title="Your bots and cloud PCs, in the same report"
        intro="If a scraper failed on Friday night, that belongs in Monday’s review next to the missed deadline it caused. Systems lists every bot and cloud PC in the workspace for the range you picked."
      >
        <SystemsVisual />
        <div className="mt-12">
          <FeatureGrid
            tone="dark"
            items={[
              { title: 'Average uptime', text: 'Estimated from each bot’s status and restarts in the range. Bots you stopped on purpose are left out.' },
              { title: 'Crashes', text: 'Counted since each bot’s last deploy, so a fix you shipped on Wednesday starts a clean slate.' },
              { title: 'Hours on', text: 'How long each cloud PC ran, estimated from its power setting: always on, on a schedule, or asleep when idle.' },
            ]}
          />
        </div>
      </Section>

      <Section id="features" tone="surface" title="Built for a ten-minute review" intro="Pick a range, pick whose work, read, then go fix things.">
        <FeatureGrid items={features} />
      </Section>

      <Section id="who" title="Questions it answers, by who’s asking">
        <ul className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {audiences.map((a) => (
            <li key={a.role} className="border-t-2 border-night pt-5">
              <h3 className="heading text-[19px] text-ink">{a.role}</h3>
              <ul className="mt-4 flex flex-col gap-3">
                {a.questions.map((q) => (
                  <li key={q} className="text-[15.5px] leading-snug text-ink">
                    “{q}”
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[14px] text-ink-3">{a.answer}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="sources" tone="surface" title="Where every number comes from" intro="Nobody fills in anything extra for analytics. Each panel reads what people already do in another part of Daylinka.">
        <ul className="border-b border-line">
          {sources.map((s) => (
            <SourceRow key={s.panel} {...s} />
          ))}
        </ul>
      </Section>

      <Section id="works-with" title="Works with the rest of Daylinka" intro="The results don’t stay on the analytics page.">
        <Connections
          items={[
            { slug: 'automations', text: 'The daily summary template posts the day to #general at 18:00 on weekdays, and the weekly digest template sums up the week every Friday at 16:00.' },
            { slug: 'messages', text: 'Post today’s summary to #general from the summary card in one click, or copy it into any conversation.' },
            { slug: 'people', text: 'The rebalance link on a capacity warning opens the workload view in People, where you can see who has room and assign from their profile.' },
            { slug: 'daily-reports', text: 'Blocker and mood insights link straight to the day’s reports, where a blocker can be turned into a task for the right manager.' },
          ]}
        />
        <MoreProducts slug="analytics" />
      </Section>

      <Section id="faq" tone="surface" title="Questions about Analytics" width="narrow">
        <FAQ items={faqs} />
      </Section>

      <CTABand title="See last week in plain words." text="Open the demo workspace, where a month of tasks and daily reports is already in the charts." />
    </>
  )
}
