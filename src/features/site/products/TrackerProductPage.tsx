import { Archive, CalendarCheck2, ChartLine, Droplets, FileSpreadsheet, Flag, Flame, PiggyBank, Wallet } from 'lucide-react'
import { CTABand, FAQ, FeatureGrid, PageHero, RelatedLinks, Section, Spotlight } from '../blocks'
import { usePageMeta } from '../usePageMeta'
import { HeroActions, productCrumbs, worksWith } from './visuals/compute/links'
import { OverviewMock } from './visuals/compute/tracker/OverviewMock'
import { HabitsMock } from './visuals/compute/tracker/HabitsMock'
import { MoneyMock } from './visuals/compute/tracker/MoneyMock'
import { HealthMock } from './visuals/compute/tracker/HealthMock'
import { GoalsMock } from './visuals/compute/tracker/GoalsMock'
import { Angles } from './visuals/compute/tracker/Angles'

const features = [
  { icon: CalendarCheck2, title: 'Weekly targets', text: 'Set how many times a week a habit should happen, so a four-runs-a-week plan isn’t judged as a daily one.' },
  { icon: Flame, title: 'Streaks and bests', text: 'See the current run of days in a row and the best one you’ve had. Today only counts against you once it’s over.' },
  { icon: Wallet, title: 'Budgets per category', text: 'A monthly limit for groceries, dining, transport and the rest, with what’s left shown under each one.' },
  { icon: PiggyBank, title: 'Income and net', text: 'Log salary, freelance work and refunds next to spending, and see what the month actually left you with.' },
  { icon: FileSpreadsheet, title: 'CSV export', text: 'Download a month of transactions with date, type, category, note and amount, ready for a spreadsheet or your accountant.' },
  { icon: Droplets, title: 'Daily targets', text: 'Water against 2,500 ml, steps against 8,000 and sleep against 8 hours, filled in as you log.' },
  { icon: ChartLine, title: '30-day charts', text: 'Sleep, steps and weight over the last month, with hover details for any day.' },
  { icon: Flag, title: 'Goals in any unit', text: 'Kilometres, books, lessons, dollars or percent, with a deadline and milestones to tick off on the way.' },
  { icon: Archive, title: 'Archive, don’t delete', text: 'Retire a habit you’ve finished with and keep its history, instead of losing months of check-ins.' },
]

const faqs = [
  {
    q: 'How are streaks counted?',
    a: 'A streak is the number of days in a row you’ve checked a habit off. If you haven’t done it yet today, the streak still counts from yesterday, so it only breaks once a day has passed without it. Each habit also shows the longest streak you’ve had.',
  },
  {
    q: 'What if a habit isn’t meant to be daily?',
    a: 'Give it a weekly target, like four runs a week. The habit list shows progress toward that target for the current week, so rest days don’t look like failures.',
  },
  {
    q: 'Can I connect my bank account?',
    a: 'No. You log transactions yourself, which takes a few seconds and means no bank login is ever shared. Export any month to CSV when you need the numbers elsewhere.',
  },
  {
    q: 'What health data can I log?',
    a: 'Water, hours of sleep, steps, weight and a mood from rough to great, once a day. Water, sleep and steps have daily targets; the health tab charts sleep, steps and weight over the last 30 days.',
  },
  {
    q: 'How do goals work?',
    a: 'A goal has a target, a unit and an optional deadline: 21.1 km, 24 books, $12,000. Update the current value as you go and add milestones for the steps in between. The overview always shows the goal closest to its deadline.',
  },
  {
    q: 'Is the tracker private?',
    a: 'Your tracker is for you. Daylinka has no team view of it, so teammates in a shared workspace don’t see your habits, spending or health logs.',
  },
]

export default function TrackerProductPage() {
  usePageMeta(
    'Tracker',
    'Track habits with streaks and a heatmap, spending against monthly budgets with CSV export, sleep, steps and mood with 30-day charts, and goals with milestones.',
  )
  return (
    <>
      <PageHero
        crumbs={productCrumbs('tracker')}
        title="Habits, money, health and goals, a minute a day"
        lead="Tick off a habit and keep the streak going. Log what you spend against a budget for each category. Record sleep, steps, water and mood, and move each goal one milestone closer. The overview puts today on one screen."
        actions={<HeroActions slug="tracker" />}
        visual={<OverviewMock />}
      />

      <Section id="how-it-works" title="Four trackers that don’t need four apps" intro="Each tab is small on purpose. Logging takes seconds, and the charts do the remembering for you.">
        <div className="flex flex-col gap-24 lg:gap-32">
          <Spotlight
            title="Habits with streaks and a long memory"
            text="Check off the last seven days right from the list, against a weekly target for each habit. Open one to see its streak, its best run and a heatmap of every check-in for months back, so a slow week reads as a dip and not a collapse."
            points={['Weekly targets from once to seven times', 'A color for each habit, used everywhere it appears', 'Insights for one habit or all of them together']}
            visual={<HabitsMock />}
          />
          <Spotlight
            reverse
            title="Budgets that warn before the month runs out"
            text="Log income and spending in a few taps with a category and a note. The money tab shows the month as income, spending and net, and every budget fills toward its limit, warns you when it gets close and turns red once you’re over."
            points={['Eleven spending and five income categories', 'Daily spending and spending by category charts', 'Export the month as a CSV file']}
            visual={<MoneyMock />}
          />
          <Spotlight
            title="Sleep, steps, water and mood in one log"
            text="One short entry a day covers water, sleep, steps, weight and mood. Daily targets show how close today is, and 30-day charts show whether the late nights are a habit or a one-off."
            points={['Targets of 2,500 ml water, 8,000 steps and 8 hours of sleep', 'Weight charted on a scale that fits your range', 'Mood from rough to great']}
            visual={<HealthMock />}
          />
          <Spotlight
            reverse
            title="Goals broken into milestones"
            text="Set a target in whatever unit makes sense, a deadline if there is one, and the milestones in between. Rings show how far each goal has come, and deadlines turn amber in the last two weeks."
            points={['Career, learning, health, finance and personal goals', 'Milestones you tick off as you reach them', 'The closest goal on the overview every day']}
            visual={<GoalsMock />}
          />
        </div>
      </Section>

      <Section id="who-uses-it" tone="surface" title="How people set it up" intro="The tracker has no templates to pick from. These are three common starting points.">
        <Angles />
      </Section>

      <Section id="features" tone="dark" title="Small details that keep you logging">
        <FeatureGrid items={features} tone="dark" />
      </Section>

      <Section id="works-with" title="Works with the rest of Daylinka">
        <RelatedLinks
          items={worksWith('tracker', {
            'daily-planner': 'Plan the run or the reading time as a block, then tick off the habit once it’s done.',
            manager: 'Bills and subscriptions in the personal manager, day-to-day spending here.',
            assistant: 'Tell it “spent 14 on lunch” or “done with meditation today” and it logs it for you.',
          })}
        />
      </Section>

      <Section id="faq" tone="surface" title="Questions about the tracker" width="narrow">
        <FAQ items={faqs} />
      </Section>

      <CTABand title="Start with one habit and one budget" text="The tracker is included on every plan, including the free Student plan." />
    </>
  )
}
