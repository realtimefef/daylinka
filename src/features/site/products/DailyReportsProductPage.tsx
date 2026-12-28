import { AlertTriangle, BellRing, CalendarDays, Clock, Download, Link2, MessageSquare, SmilePlus, Wand2 } from 'lucide-react'
import { Checklist, CTABand, FAQ, FeatureGrid, PageHero, Section, Spotlight, Steps } from '../blocks'
import { usePageMeta } from '../usePageMeta'
import { Connections, HeroActions, MoreProducts, productCrumbs } from './visuals/work/parts'
import { SpotlightStack } from './visuals/work/primitives'
import { BlockerVisual, DigestVisual, HistoryVisual, MyReportVisual, ReportsHeroVisual, SettingsVisual } from './visuals/work/reports'

const features = [
  { icon: Wand2, title: 'Drafted from what you did', text: 'One click fills the report from finished tasks, focus sessions, completed time blocks and the meetings you joined.' },
  { icon: SmilePlus, title: 'Mood in one tap', text: 'Rough, low, okay, good or great. The team’s average shows on the day, and Analytics follows it over weeks.' },
  { icon: Clock, title: 'Hours alongside the work', text: 'Log hours in half-hour steps. A drafted report rounds your tracked time to the nearest half hour for you.' },
  { icon: Link2, title: 'Tasks linked by key', text: 'Attach team tasks by key or title, like KAI-104. The keys show on the report so a reader can follow them.' },
  { icon: MessageSquare, title: 'Comments on reports', text: 'Reply under anyone’s report to ask, thank or offer help, without starting a separate thread.' },
  { icon: AlertTriangle, title: 'Late and missing, marked', text: 'After the due time, missing reports show as late, and a report that arrives afterwards is marked sent late.' },
  { icon: BellRing, title: 'One-click reminders', text: 'Remind sends a polite direct message asking for today’s report. No copying names into a chat.' },
  { icon: Download, title: 'Markdown and CSV', text: 'Download any day’s reports as Markdown for a doc or as CSV for a spreadsheet, with every field included.' },
  { icon: CalendarDays, title: 'Any day, any time', text: 'Step back through earlier days in the team view, or see twelve weeks at once on the history calendar.' },
]

const faqs = [
  {
    q: 'What goes into a draft from my activity?',
    a: 'Team tasks you finished today or yesterday, focus sessions you ran on the timer today, time blocks you marked done, and Meet sessions you joined. The next section lists your open tasks with the nearest due date first, plus the work blocks still ahead of you today. Nothing is sent until you press submit, so you can reword anything first.',
  },
  {
    q: 'When does a report count as late?',
    a: 'Reports are due by 10:30 on weekdays unless you change it in report settings. After the due time, anyone who hasn’t sent one shows as late in the team view, and a report that comes in after it is marked sent late.',
  },
  {
    q: 'Can I change my report after sending it?',
    a: 'Yes. Each person has one report per day, and saving again updates it. The team always sees the latest version.',
  },
  {
    q: 'Who is expected to send a report?',
    a: 'Everyone in the workspace except the people you clear in report settings, such as guests, contractors or someone on leave. People who are cleared aren’t marked late, aren’t reminded and don’t count toward submission rates.',
  },
  {
    q: 'How are streaks and submission rates counted?',
    a: 'A streak is the number of report days in a row with a report, counting back from the latest. Days that aren’t report days, like weekends by default, don’t break it. Submission rates cover the last 30 days.',
  },
  {
    q: 'What happens when someone reports a blocker?',
    a: 'It’s listed first in the team view and in the blockers panel. From the report, a lead can message the person or create a task from the blocker. That task is titled after the blocker, set to high priority, due the next day, labelled blocker and assigned to the reporter’s manager.',
  },
  {
    q: 'Can I export reports?',
    a: 'Any day’s reports download as Markdown or as CSV, with the date, person, time sent, mood, hours, done, next, blockers, linked task keys and comment count. You can also post a short summary of the day to #general.',
  },
]

const roles = [
  {
    title: 'The person writing it',
    text: 'Two minutes in the morning, most of it drafted for you. Your streak and 30-day rate sit beside the form, and your last few reports are a scroll away when you need to remember what Thursday was.',
    uses: ['Draft from my activity', 'Mood and hours', 'Linked tasks'],
  },
  {
    title: 'The lead reading them',
    text: 'One view of who’s in, who’s late and who’s stuck. Comment on a report, message the person, or turn their blocker into a task for their manager without leaving the page.',
    uses: ['Team view and blockers panel', 'Remind and message', 'Create task from blocker'],
  },
  {
    title: 'A team across time zones',
    text: 'Reports stand in for the daily call when nobody shares a morning. Set the due time and report days once, and let the reminder and the evening summary run on their own.',
    uses: ['Report settings', 'A reminder by direct message', 'Summary in #general'],
  },
]

export default function DailyReportsProductPage() {
  usePageMeta(
    'Daily reports',
    'Two-minute daily check-ins on what got done, what’s next and what’s blocked, with mood and hours. Drafted from your activity, with late reports, reminders, blockers that become tasks, streaks and exports.',
  )

  return (
    <>
      <PageHero
        crumbs={productCrumbs('Daily reports')}
        title="A daily check-in that mostly writes itself"
        lead="Each person says what got done, what’s next and what’s in the way, with how the day felt and the hours they worked. Daylinka drafts it from the tasks they finished, the focus time they logged and the meetings they joined. Leads see who’s blocked and who hasn’t sent theirs in one view."
        actions={<HeroActions slug="daily-reports" />}
        visual={<ReportsHeroVisual />}
      />

      <Section id="report" title="Short to write, quick to read, hard to forget" intro="A report has three questions, a mood and a number of hours. Everything around it exists so people actually send one, and so the blockers in it get handled the same day.">
        <SpotlightStack>
          <Spotlight
            title="Start from a draft, not a blank box"
            text="Press draft and Daylinka writes the first version from your day: the tasks you closed, the focus time you logged, the blocks you finished and the meetings you sat in. It tells you what it used, so you can check it reads the way you’d say it."
            points={['Finished tasks come with their keys', 'Hours rounded from your tracked time', 'Your open tasks become the plan for next']}
            visual={<MyReportVisual />}
          />
          <Spotlight
            reverse
            title="Turn a blocker into someone’s task"
            text="A blocker that only lives in a report tends to stay there. From the report, one click creates a high-priority task for the reporter’s manager, due tomorrow, with the blocker as its title. The report then links to it, so nobody makes a second one."
            points={['Assigned to the person’s manager', 'Labelled blocker and due the next day', 'Message the reporter from the same place']}
            visual={<BlockerVisual />}
          />
          <Spotlight
            title="See the habit, not just the day"
            text="History lays twelve weeks of reports on a calendar, darker where more of the team reported. Below it, everyone’s current streak, 30-day submission rate and usual mood, so you can spot the person who quietly stopped writing."
            points={['Streaks skip days that aren’t report days', 'Rates cover the last 30 days', 'Change who reports from the same page']}
            visual={<HistoryVisual />}
          />
          <Spotlight
            reverse
            title="Set the rules once for the whole workspace"
            text="Pick the due time, the days reports are expected and who sends them. Guests, contractors and people on leave can be left out, so they aren’t chased or counted. At 10:30 on weekdays, the reminder rule messages anyone who hasn’t sent theirs."
            points={['A due time and report days for everyone', 'Leave out guests and people on leave', 'A reminder by direct message at 10:30']}
            visual={<SettingsVisual />}
          />
        </SpotlightStack>
      </Section>

      <Section id="summary" tone="dark">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            <h2 className="display max-w-[18ch] text-[32px] sm:text-[42px]">The whole day in one message</h2>
            <p className="mt-4 max-w-[52ch] text-[16.5px] leading-relaxed text-white/70">
              Post a summary to #general whenever you like: how many reports are in, who hasn’t sent one, every blocker and the average mood. At 18:00 the daily summary rule posts the
              team’s day, including what got finished.
            </p>
            <Checklist
              tone="dark"
              className="mt-7"
              items={['One click from the team view', 'Blockers listed with who raised them', 'The evening summary runs on weekdays by itself', 'Download the same day as Markdown or CSV']}
            />
          </div>
          <DigestVisual />
        </div>
      </Section>

      <Section id="features" title="Small parts that keep reports coming in" intro="None of these is clever. Together they’re why the reports keep arriving after the first month.">
        <FeatureGrid items={features} />
      </Section>

      <Section id="who" tone="surface" title="Who it’s for" intro="Daily reports serve two readers: the person writing and the people who need to know. It works when it’s fast for one and useful for the other.">
        <ul className="divide-y divide-line border-y border-line">
          {roles.map((r) => (
            <li key={r.title} className="grid grid-cols-1 gap-4 py-7 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)_minmax(0,0.9fr)] md:gap-10">
              <h3 className="heading text-[19px] text-ink">{r.title}</h3>
              <p className="text-[15px] leading-relaxed text-ink-2">{r.text}</p>
              <ul className="flex flex-wrap gap-1.5 md:flex-col md:gap-1">
                {r.uses.map((u) => (
                  <li key={u} className="rounded-md bg-ink/[0.05] px-2 py-0.5 text-[13px] text-ink-2 md:bg-transparent md:px-0 md:py-0">
                    {u}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="rhythm" title="A weekday with daily reports" intro="The default rhythm. The due time is a report setting, and the reminder and summary are automation rules you can retime or pause.">
        <Steps
          items={[
            { title: 'Before 10:30, write it', text: 'Open your report, draft it from your activity, fix the wording and submit. About two minutes on most days.' },
            { title: 'At 10:30, the nudge', text: 'Anyone who hasn’t sent theirs is marked late, and the reminder rule sends them a direct message.' },
            { title: 'During the day, unblock', text: 'Leads read the team view, comment, message people and turn blockers into tasks for the right manager.' },
            { title: 'At 18:00, the summary', text: 'The daily summary posts to #general: who reported, what got finished, open blockers and the average mood.' },
          ]}
        />
      </Section>

      <Section id="works-with" tone="surface" title="Works with the rest of Daylinka" intro="A report reads from the rest of the workspace and hands work back to it.">
        <Connections
          items={[
            { slug: 'team-tasks', text: 'Link tasks to a report by key. A reported blocker becomes a high-priority task for the reporter’s manager, due the next day.' },
            { slug: 'daily-planner', text: 'Focus sessions from the timer and finished time blocks feed the draft, along with the hours they add up to.' },
            { slug: 'meet', text: 'Sessions you joined today or yesterday appear in the draft as “Joined …” and count toward your hours.' },
            { slug: 'messages', text: 'Reminders arrive as direct messages, and summaries land in #general where the whole company already reads.' },
            { slug: 'automations', text: 'The 10:30 reminder and the 18:00 summary are rules you can retime, pause or point at another channel.' },
            { slug: 'analytics', text: 'Submission rate, average mood and open blockers sit in the people panel, and insights call out a mood drop or a blocker older than two days.' },
            { slug: 'people', text: 'Each person’s recent reports show on their profile in the directory, next to their open tasks.' },
            { slug: 'assistant', text: 'Ask it to draft your daily report. It builds it from the same activity and asks before it submits anything.' },
          ]}
        />
        <MoreProducts slug="daily-reports" />
      </Section>

      <Section id="faq" title="Questions about daily reports" width="narrow">
        <FAQ items={faqs} />
      </Section>

      <CTABand title="Try a week of daily reports." text="Start a workspace and send your first report in two minutes, or open the demo where a month of reports is already in." />
    </>
  )
}
