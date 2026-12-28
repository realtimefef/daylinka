import { ArrowRightLeft, CalendarClock, Columns3, Hash, ListFilter, MessageSquare, Siren, Tag, Timer } from 'lucide-react'
import { CTABand, FAQ, FeatureGrid, PageHero, Section, Spotlight, Steps } from '../blocks'
import { usePageMeta } from '../usePageMeta'
import { Connections, HeroActions, MoreProducts, productCrumbs } from './visuals/work/parts'
import { SpotlightStack } from './visuals/work/primitives'
import { AssignVisual, StatusLadder, TaskDrawerVisual, TaskLanesVisual, TaskListVisual, TasksHeroVisual } from './visuals/work/tasks'

const features = [
  { icon: Hash, title: 'Keys you can say out loud', text: 'Every task gets a key like KAI-104 the moment it’s created. Search for it, type it in a message, or link it from a daily report.' },
  { icon: Siren, title: 'Four priorities', text: 'Urgent, high, medium and low, each with its own mark. Columns sort by priority first, then by the nearest due date.' },
  { icon: CalendarClock, title: 'Due dates that speak up', text: 'Tasks due today stand out on the card. Once a date passes, the task turns red and joins the overdue count at the top.' },
  { icon: Timer, title: 'Estimates that add up', text: 'Put hours on a task and each column header shows its total. The same numbers drive the workload bars.' },
  { icon: Tag, title: 'Projects and labels', text: 'File work under a project like Mobile checkout and tag it with labels like qa or bug. Filter by either in one click.' },
  { icon: ListFilter, title: 'Quick filters with counts', text: 'All, Mine, Unassigned and Overdue each show how many tasks they’d leave, with your other filters already applied.' },
  { icon: ArrowRightLeft, title: 'Drag, or use the move menu', text: 'Drag cards between columns, or use the move menu on every card and row. It works from the keyboard and with screen readers.' },
  { icon: MessageSquare, title: 'Comments on every task', text: 'Ask a question or share progress where the work lives. Ctrl + Enter posts, and the comment count shows on the card.' },
  { icon: Columns3, title: 'Your view stays put', text: 'Board, list or by person: Daylinka remembers the one you picked on this device and opens it next time.' },
]

const faqs = [
  {
    q: 'Who gets told when I assign a task?',
    a: 'The person you assign. A notification goes to their bell on every device they’re signed in on, and a record of it goes to yours. With the direct message box ticked, which it is by default, they also get a message with a link that opens the task. Assigning a task to yourself sends nothing.',
  },
  {
    q: 'How is the workload bar worked out?',
    a: 'Daylinka adds up the estimates on a person’s open tasks that are due by Sunday or have no due date, leaving out the backlog and anything done. That total is compared with the weekly hours set on their profile. Over 100%, the bar turns red and says they’re over capacity.',
  },
  {
    q: 'Can I move tasks without dragging?',
    a: 'Yes. Every card and list row has a move menu with the five columns: Backlog, To do, In progress, In review and Done. It works with a keyboard and a screen reader, and on touch screens where dragging is awkward.',
  },
  {
    q: 'Where do task keys come from?',
    a: 'Each new task takes the next number in the workspace, so KAI-201 is followed by KAI-202. The key never changes, which makes it safe to paste into a message, a report or a pull request.',
  },
  {
    q: 'What happens to someone’s tasks when they leave the team?',
    a: 'Removing a person from People keeps all their tasks. The open ones become unassigned and show up under the Unassigned quick filter, ready for someone else to pick up.',
  },
  {
    q: 'Does Daylinka chase overdue work?',
    a: 'Overdue tasks are counted at the top of the page and marked in red on their cards. With the overdue follow-up automation on, Daylinka also creates a high-priority task for the assignee’s manager once a task is a day late.',
  },
]

export default function TeamTasksProductPage() {
  usePageMeta(
    'Team tasks',
    'Assign team work with keys, priorities, due dates and estimates. Board, list and by-person views, comments, quick filters and workload against each person’s capacity.',
  )

  return (
    <>
      <PageHero
        tone="surface"
        crumbs={productCrumbs('Team tasks')}
        title="Know who owns every task and when it’s due"
        lead="Team tasks keeps the team’s work on one board. Each task has a key like KAI-104, a priority, an owner and a due date. Switch to a sortable list, or go person by person and weigh this week’s estimates against what each of them can carry."
        actions={<HeroActions slug="team-tasks" />}
        visual={<TasksHeroVisual />}
      />

      <Section id="views" title="One set of tasks, three ways to read it" intro="The board shows flow, the list shows detail and the by-person view shows load. Filters and the open task follow you between them.">
        <SpotlightStack>
          <Spotlight
            title="Sort it, filter it, find it by key"
            text="The list lays every task out in one table: key, title, owner, status, priority, due date, estimate and project. Narrow it by person, project, priority, label or due date, or type a key and go straight to the task."
            points={['Sort any column in either direction', 'Filter by assignee, project, priority, label and due date', 'Search covers titles, keys, descriptions and labels']}
            visual={<TaskListVisual />}
          />
          <Spotlight
            reverse
            title="See who’s carrying too much before Friday"
            text="The by-person view gives everyone a lane with their work spread across the columns. Under each name, a bar adds up this week’s estimates against the hours they work and turns red when it runs over. Drag a task into another lane to hand it over."
            points={['Counts open work due by Sunday or with no date', 'Weekly hours come from each person’s profile', 'Dropping a task in a lane reassigns it and notifies them']}
            visual={<TaskLanesVisual />}
          />
          <Spotlight
            title="Everything about a task in one panel"
            text="Open a task to change any field, read the conversation so far and add to it. The panel keeps the key, status and creation date in view, and every task has its own link you can paste anywhere."
            points={['Owner, reporter, status, priority, due date, estimate, project and labels', 'Comments, with Ctrl + Enter to post', 'Reassign here and the new owner hears about it']}
            visual={<TaskDrawerVisual />}
          />
          <Spotlight
            reverse
            title="Assign it, and they know right away"
            text="When you give someone a task, a notification lands in their bell wherever they’re signed in. Leave the box ticked and they also get a direct message with a link to the task, so the context is one click away instead of buried in a thread."
            points={['The new task shows its key before you save', 'A notification for them, a record for you', 'An optional direct message with the task link']}
            visual={<AssignVisual />}
          />
        </SpotlightStack>
      </Section>

      <Section id="flow" tone="dark" title="How a task moves through the board" intro="Five columns. Each move is a drag, or a pick from the card’s move menu.">
        <StatusLadder />
        <div className="mt-12">
          <Steps
            tone="dark"
            items={[
              { title: 'Capture it', text: 'Drop it in the backlog with whatever you know. It doesn’t need an owner or a date yet, and it stays out of anyone’s workload.' },
              { title: 'Give it an owner', text: 'Pick an assignee, a priority and a due date and move it to To do. They get the notification and, if you like, a direct message.' },
              { title: 'Work it through review', text: 'In progress while it’s being built, In review while someone checks it. Questions and answers go in the task’s comments.' },
              { title: 'Close it out', text: 'Moving it to Done stamps the date. Analytics counts it in what the team shipped and in the median time from created to done.' },
            ]}
          />
        </div>
      </Section>

      <Section id="features" title="The details that keep a board honest" intro="Small things, each of which saves a status meeting.">
        <FeatureGrid items={features} />
      </Section>

      <Section id="who" tone="surface" title="Who runs their week on it" intro="The same board works for a product team, a client roster or a group assignment. What changes is how you use projects, labels and views.">
        <div className="grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-3">
          {[
            {
              title: 'Product and engineering teams',
              text: 'A project per release, labels for each area, and In review for code review. Managers check the by-person view before the week fills up, not after.',
              setup: ['Projects: Mobile checkout, Data warehouse', 'Labels: frontend, backend, qa, bug', 'Most-used view: by person'],
            },
            {
              title: 'Agencies and client work',
              text: 'One project per client, estimates on every task and due dates that match what you promised. The list sorted by due date is the week’s plan.',
              setup: ['Projects: one per client', 'Estimates on everything billable', 'Most-used view: list, sorted by due'],
            },
            {
              title: 'Student project groups',
              text: 'Split a group assignment into tasks with one owner each, so nobody ends up writing the whole report the night before it’s due.',
              setup: ['Project: the course or assignment', 'Labels: research, writing, slides', 'Most-used view: board'],
            },
          ].map((g) => (
            <div key={g.title} className="border-t-2 border-night pt-5">
              <h3 className="heading text-[19px] text-ink">{g.title}</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-ink-2">{g.text}</p>
              <ul className="mt-4 flex flex-col gap-1.5 text-[13.5px] text-ink-3">
                {g.setup.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="works-with" title="Works with the rest of Daylinka" intro="Tasks are where commitments get written down. The rest of the workspace reads from them and writes to them.">
        <Connections
          items={[
            { slug: 'people', text: 'Assign a task from anyone’s profile and see their open tasks there. The weekly hours on a profile set the capacity the workload bars measure against.' },
            { slug: 'messages', text: 'Assignment messages arrive as a direct conversation with a link that opens the task, so a quick question can go straight back.' },
            { slug: 'daily-reports', text: 'Link tasks to your report by key. When someone reports a blocker, one click turns it into a high-priority task for their manager.' },
            { slug: 'automations', text: 'The overdue follow-up rule creates a task for the assignee’s manager once a task is a day past its due date.' },
            { slug: 'analytics', text: 'Tasks opened and completed per day, median cycle time from created to done, and who finished the most this week.' },
            { slug: 'assistant', text: 'Say “assign the release notes to Paige” and the assistant creates the task with a key and an owner. One click undoes it.' },
          ]}
        />
        <MoreProducts slug="team-tasks" />
      </Section>

      <Section id="faq" tone="surface" title="Questions about team tasks" width="narrow">
        <FAQ items={faqs} />
      </Section>

      <CTABand title="Put this week’s work on one board." text="Create a few tasks, assign them and watch the by-person view fill in. Or open the demo workspace, where the board is already busy." />
    </>
  )
}
