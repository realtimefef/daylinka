import { Cake, Calculator, Columns3, Gauge, Hourglass, Lock, Printer, Repeat, UserRoundSearch } from 'lucide-react'
import { ComparisonTable, CTABand, FAQ, FeatureGrid, PageHero, RelatedLinks, Section, Spotlight } from '../blocks'
import { usePageMeta } from '../usePageMeta'
import { HeroActions, productCrumbs, worksWith } from './visuals/compute/links'
import { BoardMock } from './visuals/compute/manager/BoardMock'
import { StudentMock } from './visuals/compute/manager/StudentMock'
import { BusinessMock } from './visuals/compute/manager/BusinessMock'
import { InvoiceMock } from './visuals/compute/manager/InvoiceMock'
import { PersonalMock } from './visuals/compute/manager/PersonalMock'

const features = [
  { icon: Columns3, title: 'One task board in every mode', text: 'To do, in progress and done, with priorities, tags, subtasks and due dates. Switch to a list when the board gets long.' },
  { icon: Hourglass, title: 'Exam countdowns', text: 'Each exam shows the days left, the room and the topics, so revision starts on time rather than the night before.' },
  { icon: Calculator, title: 'GPA what-if', text: 'Drag a course grade and watch your GPA change, weighted by credits on a 4.0 scale. Nothing is saved until you change a real grade.' },
  { icon: UserRoundSearch, title: 'A pipeline that notices silence', text: 'Clients are grouped by stage, and anyone you haven’t contacted in 14 days is flagged.' },
  { icon: Gauge, title: 'Budget burn per project', text: 'Spend against budget next to progress, with projects at 90% of budget or more counted at the top.' },
  { icon: Printer, title: 'Invoices you can print', text: 'Line items, tax and totals, with draft, sent, overdue and paid states. Print one or save it as a PDF from the print dialog.' },
  { icon: Repeat, title: 'Bills that roll forward', text: 'Mark a monthly or yearly bill as paid and it moves to its next due date. Autopay bills say when they will pay themselves.' },
  { icon: Lock, title: 'Document numbers stay hidden', text: 'Passport and policy numbers show as the last four digits. Shown numbers hide again after 30 seconds.' },
  { icon: Cake, title: 'Important dates', text: 'Birthdays, anniversaries and renewals, with a year-at-a-glance view of the next twelve months.' },
]

const faqs = [
  {
    q: 'Do I need three separate accounts for school, work and home?',
    a: 'No. One account has all three modes. Switch from the manager or the sidebar, and the manager and calendar change to match. Your tracker, daily planner and machines stay the same whichever mode you are in.',
  },
  {
    q: 'Are my tasks shared between modes?',
    a: 'Each task belongs to the mode you created it in, so school work doesn’t crowd your client list. The board works the same way everywhere, with priorities, tags, subtasks and due dates.',
  },
  {
    q: 'How does the GPA calculator work?',
    a: 'It uses your course grades and credits on a 4.0 scale, from an A at 93% and above down to a D- at 60%. Move a slider to try a different grade and it shows your new GPA next to the current one. It doesn’t change any of your real grades.',
  },
  {
    q: 'Can I send invoices to clients?',
    a: 'Create the invoice in Daylinka, then print it or save it as a PDF from the print dialog and send it however you normally do. Mark it as sent and paid as things happen; an unpaid invoice past its due date shows as overdue on its own.',
  },
  {
    q: 'How safe are the documents I keep there?',
    a: 'The manager stores the details of a document, like its number, expiry date and notes, not a scan of it. Numbers are masked to the last four characters and hide again 30 seconds after you show them.',
  },
  {
    q: 'Will it remind me before something expires?',
    a: 'Documents within 60 days of expiring move into a Renew soon list, and you can turn each one into a task with one click. Bills show when they are due in a few days or overdue.',
  },
]

export default function ManagerProductPage() {
  usePageMeta(
    'Manager',
    'One manager with three modes: classes, exams and GPA for students; clients, projects and invoices for business; bills, documents and important dates for personal life.',
  )
  return (
    <>
      <PageHero
        crumbs={productCrumbs('manager')}
        title="One manager for school, work and home"
        lead="Switch to student mode for your timetable, assignments and exams. Business mode for clients, projects and invoices. Personal mode for bills, documents and the dates you can’t miss. The task board comes with you in all three."
        actions={<HeroActions slug="manager" />}
        visual={<BoardMock />}
      />

      <Section id="modes" title="Three modes, built for what each one is for" intro="Each mode adds its own views to the manager. They aren’t templates on a blank database: a timetable knows about class times, an invoice knows when it is overdue and a passport knows when it expires.">
        <div className="flex flex-col gap-24 lg:gap-32">
          <Spotlight
            title="Student: the week, the deadlines and the grade you need"
            text="Add your courses with their meeting times and the timetable draws itself. Assignments carry their weight in the final grade, exams count down, and the what-if calculator answers the question every student asks before a final."
            points={['Courses with credits, instructor and room', 'Assignments tracked from not started to graded', 'Exam topics and locations with a countdown']}
            visual={<StudentMock />}
          />
          <Spotlight
            reverse
            title="Business: clients and projects, with money attached"
            text="Clients move from lead to proposal to active. The pipeline adds up what is open and what is signed, and flags anyone you’ve gone quiet on. Projects show progress beside how much of the budget is gone."
            points={['Open pipeline and active contract totals', 'Projects linked to clients and team members', 'Budget warnings before a project runs over']}
            visual={<BusinessMock />}
          />
          <Spotlight
            title="Invoices that know when they’re late"
            text="Add line items and a tax rate and Daylinka works out the totals. Mark an invoice as sent or paid as it happens, and one that passes its due date unpaid shows as overdue without you checking. Print it for the client in one click."
            points={['Invoice numbers continue on their own', 'Draft, sent, overdue and paid states', 'A clean printable layout with your details']}
            visual={<InvoiceMock />}
          />
          <Spotlight
            reverse
            title="Personal: bills, documents and dates that come round again"
            text="Bills and subscriptions sorted by when they are due, with autopay marked. Documents with their expiry dates, and the ones running out soon pulled into their own list. Birthdays and renewals in a year at a glance."
            points={['Monthly cost by category', 'Renew soon list for anything expiring within 60 days', 'One click turns a renewal into a task']}
            visual={<PersonalMock />}
          />
        </div>
      </Section>

      <Section id="who-uses-it" tone="surface" title="What you get in each mode" intro="Students, freelancers, small agencies and households use the same manager. This is what each mode adds to it.">
        <ComparisonTable
          caption="Manager views available in student, business and personal mode"
          columns={['Student', 'Business', 'Personal']}
          rows={[
            { group: 'In every mode' },
            { label: 'Task board and list, with subtasks and tags', values: [true, true, true] },
            { group: 'Study' },
            { label: 'Weekly timetable from your courses', values: [true, false, false] },
            { label: 'Assignments with weights and scores', values: [true, false, false] },
            { label: 'Exams with countdowns and topics', values: [true, false, false] },
            { label: 'Courses, grades and GPA what-if', values: [true, false, false] },
            { group: 'Work' },
            { label: 'Client pipeline by stage', values: [false, true, false] },
            { label: 'Projects with budget burn', values: [false, true, false] },
            { label: 'Invoices with tax and print', values: [false, true, false] },
            { label: 'Team with roles, availability and projects', values: [false, true, false] },
            { group: 'Home' },
            { label: 'Bills and subscriptions', values: [false, false, true] },
            { label: 'Documents with expiry warnings', values: [false, false, true] },
            { label: 'Birthdays, anniversaries and renewals', values: [false, false, true] },
          ]}
        />
      </Section>

      <Section id="features" tone="dark" title="The details that save you a spreadsheet">
        <FeatureGrid items={features} tone="dark" />
      </Section>

      <Section id="works-with" title="Works with the rest of Daylinka">
        <RelatedLinks
          items={worksWith('manager', {
            calendar: 'Classes, assignment deadlines, exams, invoices, bills and important dates appear on the calendar.',
            'daily-planner': 'Plan study blocks or client work into your day around what the manager says is due.',
            tracker: 'Track day-to-day spending against budgets and savings goals, alongside the bills you pay here.',
            assistant: 'Ask what’s due this week, or have it add a task for you.',
            people: 'Business mode’s team view and project members come from your team directory.',
            meet: 'Hold the client review or the study group in a room, and keep the follow-ups here.',
          })}
        />
      </Section>

      <Section id="faq" tone="surface" title="Questions about the manager" width="narrow">
        <FAQ items={faqs} />
      </Section>

      <CTABand title="Put the spreadsheets away" text="Start free in the mode you need today, and switch whenever the day changes." />
    </>
  )
}
