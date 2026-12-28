import { Link } from 'react-router-dom'
import { ButtonLink } from '@/components/ui'
import { CTABand, Callout, OpenInAppButton, PageHero, Quote, Section, Spotlight, Steps } from '../blocks'
import { LEGAL } from '../siteMap'
import { usePageMeta } from '../usePageMeta'
import { AssignmentMock, BoardPagesMock, ClassroomMock, RaisedHandsMock, SeatDots, TeachingWeekMock } from './parts/education'
import { FaqSplit, MoreSolutions } from './parts/FaqSplit'
import { HeadlineSplit } from './parts/HeadlineSplit'
import { PlanPointer } from './parts/PlanPointer'
import { ProductMap } from './parts/ProductMap'
import { Timeline } from './parts/Timeline'

const sizes = [
  { name: 'Small', limit: 30, use: 'Seminars, tutorials, language classes and lab groups.', plans: 'On every plan', dots: { count: 30, cols: 10, size: 9 } },
  { name: 'Medium', limit: 100, use: 'A full year group, a lecture, or two classes taught together.', plans: 'On every plan', dots: { count: 100, cols: 20, size: 6 } },
  { name: 'Large', limit: 300, use: 'Lecture halls, assemblies and open evenings for families.', plans: 'On Business and Enterprise', dots: { count: 300, cols: 30, size: 4 } },
]

const controls = [
  { title: 'Mute all students', text: 'Start a lesson or a quiz quietly with one click. Students can still unmute themselves when they want to answer.' },
  { title: 'Turn off student cameras', text: 'Useful on a weak connection, or when a class needs a break from being on screen.' },
  { title: 'Lower all hands', text: 'Clear the queue when you move on, so old questions don’t linger next to new ones.' },
  { title: 'Students can share their screen', text: 'Switch it off for a lecture. Turning it off stops anyone who is presenting at that moment.' },
  { title: 'Students can draw on the whiteboard', text: 'Let the class annotate a diagram, then make the board view-only again before you explain it.' },
]

const faqs = [
  {
    q: 'Do students need an account?',
    a: 'No. They open the class link and join from their browser as guests. Students with a school email can also sign up for the free Student plan to keep their own timetable and assignments.',
  },
  {
    q: 'How many students can join one class?',
    a: 'Classroom rooms come in three sizes: up to 30, up to 100 and up to 300 people. The 300-person size needs the Business or Enterprise plan.',
  },
  {
    q: 'If I mute everyone, can students unmute?',
    a: 'Yes. Mute all and cameras off apply once, to everyone except you, and students can switch their own microphone and camera back on. Screen sharing and drawing are different: when you switch those off, they stay off until you switch them back on.',
  },
  {
    q: 'Can I keep the whiteboard after class?',
    a: 'Export a single page as an image, or print every page and save the whole board as a PDF. Do it before you close the room, then share the file wherever your class finds its materials.',
  },
  {
    q: 'Does Daylinka replace our learning management system?',
    a: 'No. Daylinka has no gradebook and doesn’t collect submissions. It’s where the live lesson happens and where you plan your own week, next to the systems your school already uses.',
  },
  {
    q: 'Is there a discount for schools?',
    a: 'Schools and registered nonprofits can ask sales about discounted Business pricing. Students never pay to join a class.',
  },
  {
    q: 'Can students who use assistive technology take part?',
    a: (
      <>
        Rooms run in the browser and work with the keyboard. Our{' '}
        <Link to="/legal/accessibility" className="font-medium text-night underline decoration-night/30 underline-offset-2 hover:decoration-night">
          accessibility statement
        </Link>{' '}
        lists what conforms today and what we’re still fixing.
      </>
    ),
  },
]

export default function EducationPage() {
  usePageMeta(
    'Daylinka for teachers',
    'Live classes for up to 300 students with a whiteboard that has pages, classroom controls, scheduling and a teaching week on one calendar. Students join free.',
  )

  return (
    <>
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Solutions' }, { label: 'Teaching' }]}
        title="Live lessons that run like a good classroom."
        lead="Daylinka classrooms come with a whiteboard that has pages, controls for a full class and a fixed link students can bookmark. Students join from their browser, free, with nothing to install."
        actions={
          <>
            <ButtonLink to="/register" size="lg">
              Start a 14-day trial
            </ButtonLink>
            <OpenInAppButton appPath="/app/meet" label="Open a demo classroom" variant="secondary" />
          </>
        }
        visual={<ClassroomMock />}
      />

      <Section id="sizes" tone="surface" title="Pick the room size that fits the class" intro="Each class gets its own classroom with a link that doesn’t change, so students bookmark it once at the start of term.">
        <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-[var(--radius-showcase)] border border-line bg-line lg:grid-cols-3">
          {sizes.map((s) => (
            <li key={s.name} className="flex flex-col bg-paper p-6 sm:p-8">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="heading text-[20px] text-ink">{s.name}</h3>
                <span className="text-[12.5px] text-ink-3">{s.plans}</span>
              </div>
              <p className="tnum mt-4 text-[48px] font-bold leading-none text-ink stretch-cond">
                {s.limit}
                <span className="ml-1.5 text-[15px] font-medium text-ink-3 stretch-wide">people</span>
              </p>
              <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">{s.use}</p>
              <div className="mt-8 flex flex-1 items-end">
                <SeatDots {...s.dots} />
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="controls">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div>
            <h2 className="display max-w-[18ch] text-[32px] text-ink sm:text-[42px]">Controls for a full class, in one panel.</h2>
            <p className="mt-5 max-w-[54ch] text-[16px] leading-relaxed text-ink-2">
              Host controls apply to everyone except you. They’re built to quiet a room, not to lock students out of it.
            </p>
            <dl className="mt-8 divide-y divide-line border-y border-line">
              {controls.map((c) => (
                <div key={c.title} className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6">
                  <dt className="text-[15px] font-semibold text-ink">{c.title}</dt>
                  <dd className="text-[14.5px] leading-relaxed text-ink-2">{c.text}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:pt-6">
            <RaisedHandsMock />
          </div>
        </div>
      </Section>

      <Section id="whiteboard" tone="dark">
        <HeadlineSplit
          tone="dark"
          title="A whiteboard that keeps the whole lesson"
          text="Give each part of the lesson its own page: the warm-up, the diagram, the practice question and the worked answer. Students follow along page by page, and you can open the board for them to draw on when it’s their turn."
          points={['Pens, shapes, arrows and text in several colors', 'As many pages as the lesson needs', 'Export a page as an image or the board as a PDF']}
          visual={<BoardPagesMock />}
          link={{ to: '/product/meet', label: 'More about rooms' }}
        />
      </Section>

      <Section id="week" title="Your week, and the work you set" intro="Daylinka isn’t a gradebook. It’s where the lesson happens and where your week gets planned around it.">
        <div className="flex flex-col gap-20 lg:gap-24">
          <Spotlight
            title="A teaching week on one calendar"
            text="Schedule each lesson as a session in its classroom and it lands on your calendar with the link attached. Marking, planning and office hours go in as time blocks around the lessons, so the gaps in the week are honest."
            points={['Lessons, meetings and time blocks side by side', 'Reminders ten minutes before a lesson starts', 'Export the week as an ICS file for another calendar']}
            visual={<TeachingWeekMock />}
            link={{ to: '/product/calendar', label: 'More about the calendar' }}
          />
          <Spotlight
            reverse
            title="Set the work before they leave"
            text="Post the assignment in the room chat at the end of the lesson and keep the brief on the last page of the board. Students on the free Student plan add it to their own assignments list, where it gets a countdown."
            points={['The brief stays with the lesson it came from', 'Students track due dates in their own workspace', 'Your marking goes on the calendar as a block']}
            visual={<AssignmentMock />}
          />
          <Callout title="What Daylinka doesn’t do">
            It doesn’t keep grades, collect submissions or replace your school’s learning platform. Use it for the live lesson and your own planning, next to the systems your
            school already runs.
          </Callout>
        </div>
      </Section>

      <Section id="day" tone="surface">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="display max-w-[16ch] text-[32px] text-ink sm:text-[42px]">A teaching day, lesson by lesson</h2>
            <p className="mt-5 max-w-[44ch] text-[16px] leading-relaxed text-ink-2">
              Adele Newsome teaches physics to Year 10 and chemistry to Year 11 at Westbrook Secondary School. Two of her classes are taught live online this term.
            </p>
            <div className="mt-10 border-t border-line pt-8">
              <Quote
                quote="The page strip changed how I plan. Each lesson is six pages now, and I know exactly where we stopped."
                name="Adele Newsome"
                role="Physics and chemistry teacher, Westbrook Secondary School"
              />
            </div>
          </div>
          <Timeline
            entries={[
              { time: '07:45', title: 'The day on one screen', text: 'Three lessons as sessions, a marking block after lunch and the department check-in at 15:30.', product: 'calendar' },
              { time: '08:55', title: 'Students arrive from a bookmark', text: 'Physics 10B uses the same classroom link all term. Twenty-eight students are in before the bell.', product: 'meet' },
              { time: '09:05', title: 'Quiet start, then hands', text: 'She mutes all students to begin. By the third question, three hands are up; she lowers them all when she moves on.', product: 'meet' },
              { time: '09:30', title: 'The class draws on page four', text: 'She opens the board for drawing and the class adds the friction arrow. Then the board goes back to view-only.', product: 'meet', highlight: true },
              { time: '09:58', title: 'Work set before the end', text: 'The lab brief is on page six and in the room chat, due Thursday at 23:59. She exports the board as a PDF for students who missed it.', product: 'meet' },
              { time: '13:30', title: 'A marking block that holds', text: 'Ninety minutes on the daily planner with the focus timer running. Nothing gets booked over it.', product: 'daily-planner' },
              { time: '15:30', title: 'Department check-in', text: 'Fifteen minutes in a meeting room with the other science teachers, then a two-line daily report for the head of department.', product: 'daily-reports' },
            ]}
          />
        </div>
      </Section>

      <Section id="products" title="What teachers open, and what for" intro="Rooms do most of the work. The rest keeps your week and your department in step.">
        <ProductMap
          items={[
            { slug: 'meet', use: 'One classroom per class with a fixed link, a whiteboard with pages, host controls and chat. Meeting rooms for parents’ evenings and department meetings.' },
            { slug: 'calendar', use: 'Lessons, office hours and marking blocks on one calendar, with reminders before each lesson and an ICS export.' },
            { slug: 'daily-planner', use: 'Plan marking and preparation in time blocks, and run the focus timer when the pile is tall.' },
            { slug: 'messages', use: 'A channel for your department and direct messages with colleagues, with presence so you know who’s free between lessons.' },
            { slug: 'team-tasks', use: 'Shared work for a department, like writing the Year 10 mock paper, with owners and due dates.' },
            { slug: 'assistant', use: 'Ask it to schedule next week’s lessons, find a free hour for marking or tell you what’s on tomorrow.' },
          ]}
        />
      </Section>

      <Section id="setup" tone="surface" title="Set up your term in an afternoon" intro="Do this once at the start of term. After that, each lesson starts from a link everyone already has.">
        <Steps
          items={[
            { title: 'Create a classroom for each class', text: 'Pick small, medium or large, and add a password if your school asks for one. The link stays the same all term.' },
            { title: 'Share the links with students', text: 'Post each link where your class already finds its materials. Students bookmark it and join as guests.' },
            { title: 'Schedule the first weeks of lessons', text: 'One session per lesson in the class’s room. Your calendar fills in, with marking blocks around it.' },
            { title: 'Prepare the first board', text: 'Lay out the first lesson as pages, and decide whether students can draw on it from the start.' },
          ]}
        />
      </Section>

      <PlanPointer
        plan="business"
        tone="light"
        title="Plans for tutors, teachers and schools"
        text={<p>Students always join a class free. What you pay depends on who’s teaching and how many classrooms you need at once.</p>}
        note="Schools and registered nonprofits can ask sales about discounted Business pricing."
        alternatives={[
          { plan: 'personal', text: 'For independent tutors: classrooms up to 100 people, the whiteboard and your own planning.' },
          { plan: 'student', text: 'For students with a school email: their own free timetable, assignments and study rooms.' },
          { plan: 'enterprise', text: 'For districts and universities: single sign-on, directory sync and data kept in your region.' },
        ]}
      />

      <FaqSplit
        title="Questions teachers ask"
        intro="Setting Daylinka up for a whole school? Sales can help plan rooms and accounts for every class."
        items={faqs}
        links={[
          { to: '/solutions/students', label: 'Daylinka for students' },
          { to: '/company/contact', label: 'Talk to sales about a school' },
        ]}
      />

      <MoreSolutions current="/solutions/education" title="Daylinka for other kinds of work" extra={LEGAL.find((l) => l.to === '/legal/accessibility')} />

      <CTABand
        title="Teach your next lesson in a Daylinka classroom."
        text="Create a classroom, share the link, and draw the first diagram. Students join free from their browser."
        primary={{ to: '/register', label: 'Start a 14-day trial' }}
      />
    </>
  )
}
