import { CalendarRange, Download, Globe, Layers, ListFilter, ListTodo, MousePointerClick, UsersRound, Video } from 'lucide-react'
import { CTABand, FAQ, FeatureGrid, PageHero, RelatedLinks, Section, Spotlight } from '../blocks'
import { usePageMeta } from '../usePageMeta'
import { HeroActions, productCrumbs, worksWith } from './visuals/compute/links'
import { WeekMock } from './visuals/compute/calendar/WeekMock'
import { MonthMock } from './visuals/compute/calendar/MonthMock'
import { DayMock } from './visuals/compute/calendar/DayMock'
import { PlanMock } from './visuals/compute/calendar/PlanMock'
import { ExportMock } from './visuals/compute/calendar/ExportMock'
import { Modes } from './visuals/compute/calendar/Modes'

const features = [
  { icon: CalendarRange, title: 'Month, week and day', text: 'The month for deadlines, the week for planning, the day for what happens hour by hour. Daylinka remembers the view you used last.' },
  { icon: Layers, title: 'Ten sources, no imports', text: 'Sessions, time blocks, tasks, classes, coursework, invoices, bills, important dates and bot runs arrive on their own.' },
  { icon: ListFilter, title: 'A legend that filters', text: 'Each source shows how many events it has in view. Untick one to hide it from the grid and from exports.' },
  { icon: UsersRound, title: 'Your tasks or the team’s', text: 'In business mode, show team tasks assigned to you or the whole team’s due dates.' },
  { icon: MousePointerClick, title: 'Click to plan', text: 'Click an empty slot to plan a time block or schedule a session at exactly that time.' },
  { icon: Video, title: 'Sessions from the calendar', text: 'Schedule a Meet session without leaving the week you are looking at, and open it from the event when it starts.' },
  { icon: ListTodo, title: 'Agenda for the day you pick', text: 'Next to the grid, an agenda lists everything on the selected day in time order.' },
  { icon: Download, title: '.ics export', text: 'Download the range in view as an iCalendar file that any calendar app can open.' },
  { icon: Globe, title: 'One time zone for everyone', text: 'Times follow the zone in your settings, so a team spread across countries agrees on what 09:00 means.' },
]

const faqs = [
  {
    q: 'Where do the events come from?',
    a: 'From the rest of Daylinka. Sessions come from Meet, time blocks from the daily planner, tasks from your own list and the team board, classes and coursework from the student manager, invoices and bills from the business and personal managers, and runs from the bot runner. There is nothing to import or keep in sync.',
  },
  {
    q: 'Why does my calendar show different sources from a teammate’s?',
    a: 'The calendar follows your workspace mode. Student mode shows classes, assignments and exams. Business mode shows team tasks, invoices and bills. Personal mode shows bills and important dates. Sessions, time blocks, your tasks and bot runs appear in every mode.',
  },
  {
    q: 'Can I add events straight onto the calendar?',
    a: 'You can plan a time block or schedule a session from any slot. Everything else, like a deadline or a bill, belongs to the product it comes from, so you change it there and the calendar updates.',
  },
  {
    q: 'Can I see it in another calendar app?',
    a: 'Yes. Export .ics downloads every event in the current range, with the sources you have turned on, as an iCalendar file. It is a one-off export, so export again after things change.',
  },
  {
    q: 'Which time zone are times shown in?',
    a: 'The zone set in your profile, which defaults to UTC. Every schedule, bot run and report in Daylinka uses it. Exported files store times in UTC, so other calendar apps convert them to their own zone correctly.',
  },
  {
    q: 'Why don’t bot runs appear in the month view?',
    a: 'A bot that runs every few hours would fill every day of the month. Runs appear in the week and day views, where you can see them against your meetings and blocks.',
  },
]

export default function CalendarProductPage() {
  usePageMeta(
    'Calendar',
    'One calendar for Meet sessions, time blocks, tasks, classes and exams, invoices and bills, important dates and bot runs. Month, week and day views with .ics export.',
  )
  return (
    <>
      <PageHero
        crumbs={productCrumbs('calendar')}
        title="Classes, clients, bills and bot runs on one calendar"
        lead="Sessions, planned blocks, deadlines, invoices, bills and scheduled bot runs arrive on their own, colored by where they came from. See the month, plan the week and click any empty slot to fill it."
        actions={<HeroActions slug="calendar" />}
        visual={<WeekMock />}
      />

      <Section id="how-it-works" title="Everything with a date, already in place" intro="The calendar doesn’t ask you to copy anything into it. Each product puts its dates here, and the legend lets you decide what you want to see.">
        <div className="flex flex-col gap-24 lg:gap-32">
          <Spotlight
            title="See the month, then zoom into the day"
            text="The month view shows deadlines and exams at a glance, with busy days folding into a count. Switch to the week to plan around them, or to a single day to see it hour by hour with an agenda beside it."
            points={['Weeks run Monday to Sunday', 'Today is marked in every view, with a line at the current time in week and day', 'Your last view is remembered']}
            visual={<MonthMock />}
          />
          <Spotlight
            reverse
            title="Machines on the same timeline as people"
            text="Scheduled bot runs show up in week and day views, each as long as you said a run takes. A nightly backup or a scraper every four hours sits next to the meetings and focus blocks of the same day, so you can tell what was running when something felt slow."
            points={['Only scheduled runs appear, so always-on bots don’t fill the view', 'Team tasks due today in the same agenda', 'Every event colored by its source']}
            visual={<DayMock />}
          />
          <Spotlight
            title="Click an empty slot to plan it"
            text="Click anywhere in the week or day grid and choose what goes there: a time block for your daily planner, or a Meet session with invites. The block appears in both places at once."
            points={['Starts at the exact time you clicked', 'Plan a time block or schedule a session from the toolbar too', 'Open any event to see its details or edit it']}
            visual={<PlanMock />}
          />
          <Spotlight
            reverse
            title="Take it with you, in your time zone"
            text="Export the range you are looking at as an .ics file for any other calendar app. Times follow the zone in your profile, the same one your schedules, bot runs and reports use."
            points={['Only the sources you have turned on are exported', 'Each event keeps its source as a category', 'Exported times are stored in UTC and convert cleanly']}
            visual={<ExportMock />}
          />
        </div>
      </Section>

      <Section id="modes" tone="surface" title="It changes with your workspace mode" intro="Switch between student, business and personal mode and the calendar swaps its sources to match. Sessions, time blocks, your tasks and bot runs stay in every mode.">
        <Modes />
      </Section>

      <Section id="features" tone="dark" title="What the calendar does">
        <FeatureGrid items={features} tone="dark" />
      </Section>

      <Section id="works-with" title="Where the dates come from">
        <RelatedLinks
          items={worksWith('calendar', {
            'daily-planner': 'Time blocks you plan here appear in the planner, and blocks from the planner appear here.',
            manager: 'Classes, assignments, exams, invoices, bills and important dates come from the manager.',
            meet: 'Schedule sessions from any slot, and join them from the event.',
            'team-tasks': 'Due dates from the team board, for you or for the whole team.',
            'bot-runner': 'Scheduled runs show in week and day views at their real times.',
            assistant: 'Ask what’s on tomorrow, or have it plan a block for you.',
          })}
        />
      </Section>

      <Section id="faq" tone="surface" title="Questions about the calendar" width="narrow">
        <FAQ items={faqs} />
      </Section>

      <CTABand title="Stop keeping three calendars in your head" text="Open the demo to see a week with sessions, deadlines, invoices and bot runs already on it." />
    </>
  )
}
