import { BarChart3, BookOpen, CalendarRange, Clock, ListOrdered, Move, NotebookPen, Palette, Timer } from 'lucide-react'
import { DayDial, DIAL_RINGS } from '@/components/DayDial'
import { DEMO_DIAL } from '@/features/landing/demoDial'
import { Checklist, CTABand, FAQ, FeatureGrid, PageHero, RelatedLinks, Section, Spotlight } from '../blocks'
import { usePageMeta } from '../usePageMeta'
import { HeroActions, productCrumbs, worksWith } from './visuals/compute/links'
import { DayMock } from './visuals/compute/planner/DayMock'
import { DragMock } from './visuals/compute/planner/DragMock'
import { StatsMock } from './visuals/compute/planner/StatsMock'
import { FocusMock } from './visuals/compute/planner/FocusMock'
import { JournalMock } from './visuals/compute/planner/JournalMock'
import { WeekMock } from './visuals/compute/planner/WeekMock'
import { SampleDays } from './visuals/compute/planner/SampleDays'

const features = [
  { icon: Clock, title: 'A full 24-hour timeline', text: 'Plan anything from an early run to a late study block. Today opens near the current time, other days near their first block.' },
  { icon: Move, title: 'Drag, resize, or use the keyboard', text: 'Move and stretch blocks with the mouse, or with Alt and the arrow keys. Everything lands on 15-minute steps.' },
  { icon: Palette, title: 'Six categories', text: 'Focus, meeting, study, personal, health and break, each with its own color on the timeline and in the stats.' },
  { icon: ListOrdered, title: 'Three priorities a day', text: 'Name what would make the day a success, in order, and tick each one off when it is done.' },
  { icon: Timer, title: 'A focus timer you can tune', text: '25 minutes on and 5 off by default, a long break every four rounds, and lengths you can change.' },
  { icon: BarChart3, title: 'Day at a glance', text: 'Focus time, full rounds, blocks done and planned hours by category for any day.' },
  { icon: NotebookPen, title: 'End-of-day review', text: 'Mood, energy, what went well, what you are grateful for and a note for tomorrow, in about two minutes.' },
  { icon: BookOpen, title: 'Past reviews', text: 'Read back earlier days to see what made a good one, or open any day to edit what you wrote.' },
  { icon: CalendarRange, title: 'Week view', text: 'Seven days of blocks side by side with each day’s planned total. Pick a day to open it.' },
]

const faqs = [
  {
    q: 'How do I move or resize a block?',
    a: 'Drag a block to move it and drag its bottom edge to change its length; both snap to 15 minutes. From the keyboard, focus a block and press Alt with the up or down arrow to move it, or add Shift to change its length. On a touch screen, tap a block to edit its times.',
  },
  {
    q: 'Why only three priorities?',
    a: 'Three is enough to decide what a day is for and few enough to finish. If something more important turns up, remove one and add the new one in its place.',
  },
  {
    q: 'Can I change the focus timer lengths?',
    a: 'Yes. Focus rounds can run up to 180 minutes, short breaks up to 60 and long breaks up to 90, and you choose how many rounds come before a long break. A sound plays when a phase ends, and you can turn it off.',
  },
  {
    q: 'Does the timer keep going if I leave the page?',
    a: 'It keeps time from the moment it started, so the countdown is still right when you come back or reload. Finished focus rounds are logged to the day and add to its focus time.',
  },
  {
    q: 'Where else do my blocks show up?',
    a: 'On the calendar as time blocks, next to sessions and deadlines, and on the Today page’s 24-hour dial alongside meetings, bot runs and machines.',
  },
  {
    q: 'Who can read my journal?',
    a: 'Your reviews are for you. Daylinka has no team view of the daily planner or the journal.',
  },
]

export default function DailyPlannerProductPage() {
  usePageMeta(
    'Daily planner',
    'Plan your day in time blocks on a 24-hour timeline, pick three priorities, run focus rounds with a Pomodoro timer and close the day with a two-minute review.',
  )
  return (
    <>
      <PageHero
        crumbs={productCrumbs('daily-planner')}
        title="Give every hour a job, then see how the day went"
        lead="Drag your day into time blocks, pick the three things that matter most and work through them in focus rounds. At the end, a two-minute review records your mood, your energy and what to start with tomorrow."
        actions={<HeroActions slug="daily-planner" />}
        visual={<DayMock />}
      />

      <Section id="how-it-works" title="Plan it, work it, review it" intro="The planner follows the shape of a day: decide what it is for in the morning, protect the time to do it, and write down what happened before you close the laptop.">
        <div className="flex flex-col gap-24 lg:gap-32">
          <Spotlight
            title="A timeline you can push around"
            text="Click any free time to plan a block there. Drag a block to move it, pull its edge to make it longer, and it settles on the nearest 15 minutes. Each block has a category, so a day of meetings looks like one before you live it."
            points={['Blocks can be marked done as you go', 'Notes on any block for the details', 'Keyboard moves and resizes, not only the mouse']}
            visual={<DragMock />}
          />
          <Spotlight
            reverse
            title="Three priorities and an honest scorecard"
            text="Write down the three things that would make today a success. Day at a glance counts focus time, finished rounds and blocks done, and breaks the planned hours down by category so you can see where the day really went."
            points={['Priorities stay with the day they belong to', 'Planned hours by category as a chart', 'Step back to any earlier day to see how it went']}
            visual={<StatsMock />}
          />
          <Spotlight
            title="Focus rounds with a timer built in"
            text="Name what you are working on and start a round. Breaks follow on their own, with a longer one after every fourth round. The ring turns amber while a round is running so a glance tells you whether you are in one."
            points={['25, 5 and 15 minutes to start, all adjustable', 'Pause, reset or skip to the next phase', 'Every finished round is logged to the day']}
            visual={<FocusMock />}
          />
          <Spotlight
            reverse
            title="Close the day in two minutes"
            text="Rate your mood and energy, write what went well, what you are grateful for and one note for tomorrow. Past reviews sit beside today’s, so patterns like “too many meetings on Thursdays” show up on their own."
            points={['Mood from rough to great, energy from drained to charged', 'Edit or delete a review later', 'Reviews kept by date']}
            visual={<JournalMock />}
          />
          <Spotlight
            title="The week at a glance"
            text="Switch to the week view to see seven days of blocks side by side, each with its planned total. It is the quickest way to spot the day with no focus time left, before it arrives."
            points={['Monday to Sunday, today highlighted', 'Blocks colored by category', 'Open any day from the week']}
            visual={<WeekMock />}
          />
        </div>
      </Section>

      <Section id="who-uses-it" tone="surface" title="Three days people actually plan" intro="Students, engineers and freelancers use the same timeline differently. Here is what a typical day looks like for each.">
        <SampleDays />
      </Section>

      <Section id="today" tone="dark" title="Your plan on the Today dial" intro="The Today page draws the whole day on a 24-hour dial: your planned blocks on the inner ring, with meetings and classes, bot runs and cloud PCs around them.">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <Checklist
            tone="dark"
            items={[
              'Midnight at the bottom, noon at the top, the current hour marked',
              'Hover or focus an arc to see what it is and when',
              'Time blocks and habits share the innermost ring',
              'The next thing coming up is shown in the middle',
            ]}
          />
          <DayDial items={DEMO_DIAL} rings={DIAL_RINGS} dark caption={<p className="text-[12.5px] text-white/60">An example day. Hover or tab through the arcs to read them.</p>} />
        </div>
      </Section>

      <Section id="features" tone="surface" title="Everything in the planner">
        <FeatureGrid items={features} />
      </Section>

      <Section id="works-with" title="Works with the rest of Daylinka">
        <RelatedLinks
          items={worksWith('daily-planner', {
            calendar: 'Blocks appear on the calendar, and blocks planned from the calendar land here.',
            tracker: 'Plan the run or the reading time, then tick off the habit in the tracker.',
            manager: 'See what is due in the manager and give it a block before the deadline.',
            assistant: 'Ask it to plan a block or start a focus round for you.',
            'daily-reports': 'Finished work blocks and focus rounds help draft your daily report for you.',
            meet: 'Sessions you schedule show up beside your blocks on the calendar.',
          })}
        />
      </Section>

      <Section id="faq" tone="surface" title="Questions about the daily planner" width="narrow">
        <FAQ items={faqs} />
      </Section>

      <CTABand title="Plan tomorrow tonight" text="Start free and plan your first day in a few minutes, or open the demo and drag a few blocks around." />
    </>
  )
}
