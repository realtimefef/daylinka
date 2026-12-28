import { BadgeCheck, Globe2, Users } from 'lucide-react'
import { ButtonLink } from '@/components/ui'
import { CTABand, OpenInAppButton, PageHero, Section, Spotlight, Steps } from '../blocks'
import { RESOURCES } from '../siteMap'
import { usePageMeta } from '../usePageMeta'
import { DialDay } from './parts/DialDay'
import { FaqSplit, MoreSolutions } from './parts/FaqSplit'
import { PlanPointer } from './parts/PlanPointer'
import { ProductMap } from './parts/ProductMap'
import { ExamMock, FocusMock, SemesterLoadMock, STUDENT_DAY, STUDENT_RINGS, StudentComputeMock, StudentWeekMock, StudyRoomMock } from './parts/students'

const proof = [
  { icon: BadgeCheck, text: 'Free while you’re enrolled' },
  { icon: Users, text: 'Study rooms for up to 100 people' },
  { icon: Globe2, text: 'Runs in any browser' },
]

const problems = [
  {
    q: 'Deadlines live in four different places.',
    a: 'Add each due date once, straight from the syllabus. It shows up on your calendar, in your Today view and as a countdown, so there’s one list to trust.',
  },
  {
    q: 'Exams arrive in a pile.',
    a: 'Every exam gets a date, a room, a countdown and a study list. Week 8 stops being a surprise you discover in week 7.',
  },
  {
    q: 'Study time loses to everything else.',
    a: 'Block it on the daily planner and run the focus timer inside the block. You can see at the end of the week whether it actually happened.',
  },
]

const faqs = [
  {
    q: 'Which email addresses count as a school email?',
    a: 'Addresses issued by accredited schools, colleges and universities, such as ones ending in .edu or .ac.uk. If yours isn’t recognized, write to support with proof of enrollment and we’ll switch the Student plan on by hand.',
  },
  {
    q: 'Do my classmates need an account to join a study room?',
    a: 'No. Send them the room link and they join as guests from their browser. If you set a room password, they type it once on the way in.',
  },
  {
    q: 'Can I see my timetable on my phone?',
    a: 'Daylinka runs in the browser, so it opens on a laptop, a library computer or a phone. You can also export your calendar as an ICS file and add it to the calendar app you already use.',
  },
  {
    q: 'Can my school see what I put in Daylinka?',
    a: 'No. A Student workspace belongs to you. We use your school email only to confirm that you’re a student.',
  },
  {
    q: 'What happens to cloud PC hours I don’t use?',
    a: 'The 20 hours reset at the start of each month and don’t roll over. When you reach 20, the machine stops until the next month. Your files on it stay put.',
  },
  {
    q: 'How does the what-if grade calculator work?',
    a: 'Slide the grade for any course and watch your GPA change. Nothing is saved until you change the real grade, so you can try as many outcomes as you want before an exam.',
  },
  {
    q: 'What happens when I graduate?',
    a: 'Your workspace stays. Move to the Personal plan to keep using the bots, documents vault and bill reminders, or export everything and leave. Your courses and grades stay as a record either way.',
  },
]

export default function StudentsPage() {
  usePageMeta(
    'Daylinka for students',
    'Timetable, assignments, exams and study time in one place. Free with a school email, with study rooms, a focus timer and 20 cloud PC hours a month.',
  )

  return (
    <>
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Solutions' }, { label: 'Students' }]}
        title="Your whole semester on one page."
        lead="Daylinka keeps your timetable, assignments, exam dates and study time together, and it’s free with a school email. Open it in the morning and you know where to be, what’s due and when you’ll get it done."
        actions={
          <>
            <ButtonLink to="/register" size="lg">
              Start free with your school email
            </ButtonLink>
            <OpenInAppButton appPath="/app/manager" label="Try the demo" variant="secondary" />
          </>
        }
        visual={<StudentWeekMock />}
      >
        <ul className="flex flex-wrap gap-x-6 gap-y-3 text-[13.5px] text-ink-3">
          {proof.map((p) => (
            <li key={p.text} className="flex items-center gap-2">
              <p.icon className="size-4 text-night" aria-hidden />
              {p.text}
            </li>
          ))}
        </ul>
      </PageHero>

      <Section id="semester" tone="surface">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div className="order-2 lg:order-1">
            <SemesterLoadMock />
          </div>
          <div className="order-1 lg:order-2">
            <h2 className="display max-w-[18ch] text-[32px] text-ink sm:text-[42px]">A semester has a shape. See it early.</h2>
            <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-ink-2">
              Put in the dates from every syllabus once, in the first week, and Daylinka shows you where the crunch is. Most students find it around week 8.
            </p>
            <dl className="mt-8 flex flex-col gap-6">
              {problems.map((p) => (
                <div key={p.q} className="border-l-2 border-night pl-4">
                  <dt className="heading text-[16.5px] text-ink">{p.q}</dt>
                  <dd className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{p.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      <Section
        id="day"
        title="A Tuesday, start to finish"
        intro="Lena Olsen is in her second year of computer science. This is her day as Daylinka draws it: classes on the outer ring, group work and study inside it, sleep and habits closest to the middle."
      >
        <DialDay
          items={STUDENT_DAY}
          rings={STUDENT_RINGS}
          caption="Hover or tab through the arcs to see each part of the day."
          moments={[
            {
              time: '07:50',
              title: 'One look before leaving',
              text: 'Today shows two classes, the lab report due Thursday and a reminder that the linear algebra midterm is nine days out.',
              product: 'manager',
            },
            {
              time: '11:00',
              title: 'The timetable knows the room',
              text: 'Each class carries its room and instructor, so the timetable doubles as a map of the week. Changes to one class time update every week after it.',
              product: 'calendar',
            },
            {
              time: '13:00',
              title: 'Three focus rounds on the problem set',
              text: 'The block was planned last night. The focus timer runs inside it, with a short chime between rounds and a longer break after the third.',
              product: 'daily-planner',
            },
            {
              time: '17:00',
              title: 'Group project, on the whiteboard',
              text: 'Four people sketch the hash table design across three whiteboard pages, then export the board as a PDF for the report appendix.',
              product: 'meet',
            },
            {
              time: '19:30',
              title: 'Midterm review against the study list',
              text: 'Two topics left on the list. She ticks off eigenvalues and moves diagonalization to Thursday’s block.',
              product: 'manager',
            },
            {
              time: '22:45',
              title: 'Close the day in three lines',
              text: 'A short journal entry, tomorrow’s first block, and the run logged for a 12-day streak. Then sleep, which the tracker counts too.',
              product: 'tracker',
            },
          ]}
        />
      </Section>

      <Section id="how" tone="surface" title="Built for the parts of studying that slip" intro="Three places where students lose the most time, and what Daylinka does about each.">
        <div className="flex flex-col gap-20 lg:gap-24">
          <Spotlight
            title="Every exam gets a countdown and a plan"
            text="Add an exam with its date, room and topics, and Daylinka turns the topics into a study list you can tick off. The what-if calculator shows what each grade would do to your GPA before you sit the paper."
            points={['Countdowns on Today and the calendar', 'Topics become a checklist with progress', 'What-if grades that never touch your real record']}
            visual={<ExamMock />}
            link={{ to: '/product/manager', label: 'More about the student manager' }}
          />
          <Spotlight
            reverse
            title="Group projects that don’t live in a chat thread"
            text="Open a room, send the link, and the group works on the same whiteboard and code editor. Pages keep each part of the project separate, and the whole board exports as a PDF when you’re done."
            points={['Guests join from a link, no account needed', 'Whiteboard pages with pens, shapes and text', 'A shared code editor in seven languages']}
            visual={<StudyRoomMock />}
            link={{ to: '/product/meet', label: 'More about rooms' }}
          />
          <Spotlight
            title="Study time you actually protect"
            text="Plan tomorrow in time blocks the night before. When a block starts, run the focus timer in it. Habits and sleep sit beside the plan, so you can see the trade-offs in one place."
            points={['Drag a block to move it when plans change', 'Focus rounds and breaks you can set yourself', 'An end-of-day journal with notes for tomorrow']}
            visual={<FocusMock />}
            link={{ to: '/product/daily-planner', label: 'More about the daily planner' }}
          />
        </div>
      </Section>

      <Section id="products" title="What you’ll open, and what for" intro="The Student plan includes all of these. Most students settle into the first three within a week.">
        <ProductMap
          items={[
            {
              slug: 'manager',
              use: 'Set the manager to student mode for courses with credits and grades, a timetable built from your class times, assignments by status and exams with countdowns.',
            },
            { slug: 'calendar', use: 'Classes, due dates and study blocks on one calendar. Export it as an ICS file if you also want it in your phone’s calendar.' },
            { slug: 'daily-planner', use: 'Plan the day in time blocks, run the focus timer during them and write a few lines in the journal before bed.' },
            { slug: 'meet', use: 'Study rooms for up to 100 people with a whiteboard, a shared code editor, chat and screen sharing. Classmates join from a link.' },
            { slug: 'tracker', use: 'Habits like sleep and exercise, a monthly budget for food and transport, and goals you can measure, like 24 books this year.' },
            { slug: 'assistant', use: 'Ask “what’s due this week?” or “find two hours for the essay tomorrow” and it answers from your own timetable and assignments.' },
          ]}
        />
      </Section>

      <Section id="compute" tone="dark">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <h2 className="display max-w-[18ch] text-[32px] sm:text-[42px]">When your laptop isn’t enough.</h2>
            <p className="mt-5 max-w-[52ch] text-[16px] leading-relaxed text-white/70">
              Some courses need software your laptop can’t run. The Student plan includes 20 hours a month on a cloud PC that opens in the browser: Windows 11 or Linux, with your files kept between sessions.
            </p>
            <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-white/70">
              You also get one scheduled bot with 100 runtime hours. Students use it to check course pages each morning, back up a project, or run a weekly script for a data class.
            </p>
          </div>
          <StudentComputeMock />
        </div>
      </Section>

      <Section id="setup" title="Set up in an afternoon" intro="About two hours with your syllabi open. After that, the semester mostly keeps itself in order.">
        <Steps
          items={[
            { title: 'Sign up with your school email', text: 'Use the address your school gave you. The Student plan switches on by itself, and there’s no card to enter.' },
            { title: 'Add courses and class times', text: 'Name, code, credits, instructor and the weekly times. Your timetable fills in as you go.' },
            { title: 'Copy in every due date', text: 'Go through each syllabus once: assignments, labs, essays and exams. Each one gets a course, a date and a countdown.' },
            { title: 'Plan your first week', text: 'Block study time in the daily planner, pick two habits to keep and set a food budget in the tracker.' },
          ]}
        />
      </Section>

      <PlanPointer
        plan="student"
        title="Free for as long as you’re studying"
        text={
          <p>
            The Student plan costs nothing with a school email. It includes the full student manager, the tracker and daily planner, rooms for up to 100 people, 20 cloud
            PC hours a month and one scheduled bot.
          </p>
        }
        note="We confirm your school email once a year. If it stops working, you get 30 days to pick another plan or export your data. Nothing is deleted without warning."
        alternatives={[
          { plan: 'personal', text: 'When you graduate, switch and keep everything you’ve built, plus three always-on bots and the documents vault.' },
          { plan: 'business', text: 'For student societies and clubs that want a shared workspace with roles, tasks and daily reports.' },
        ]}
      />

      <FaqSplit
        title="Questions students ask"
        intro="Something else on your mind? Support answers within one business day, exam season included."
        items={faqs}
        links={[
          { to: '/solutions/education', label: 'Daylinka for teachers' },
          { to: '/support/contact', label: 'Contact support' },
        ]}
      />

      <MoreSolutions current="/solutions/students" title="Daylinka for other kinds of work" extra={RESOURCES[0]} />

      <CTABand
        title="Start the semester with everything in one place."
        text="Free with your school email. It takes an afternoon to set up and saves you every Sunday night after."
        primary={{ to: '/register', label: 'Start free' }}
      />
    </>
  )
}
