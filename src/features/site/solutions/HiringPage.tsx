import { Code2, EyeOff, Globe2, ListChecks, Lock, PenTool, Play, Scale, SquareCode, Users } from 'lucide-react'
import { ButtonLink } from '@/components/ui'
import { CTABand, Checklist, FeatureGrid, OpenInAppButton, PageHero, Section, Spotlight, Steps } from '../blocks'
import { productBySlug } from '../siteMap'
import { usePageMeta } from '../usePageMeta'
import { FaqSplit, MoreSolutions } from './parts/FaqSplit'
import { DebriefTaskMock, InterviewRoomMock, LoopBoardMock, QuestionBankMock, ScheduleMock } from './parts/hiring'
import { PlanPointer } from './parts/PlanPointer'
import { Timeline } from './parts/Timeline'

const loopNotes = [
  { title: 'A room for every stage', text: 'Screens and conversations in a meeting room, technical rounds in an interview room with the editor open, design rounds on the whiteboard.' },
  { title: 'Invites that track replies', text: 'Each stage is a scheduled session. The candidate and the interviewers get the time and the link, and you see who accepted.' },
  { title: 'One task per candidate', text: 'The candidate’s task in your Hiring project collects a scorecard from each interviewer before the debrief.' },
]

const fairness = [
  { icon: Scale, title: 'The same questions for the same level', text: 'Pick from the shared bank by difficulty and tag, so two candidates for one role get comparable problems.' },
  { icon: EyeOff, title: 'Notes stay private', text: 'Interviewer notes are visible only to the person writing them. Nobody is nudged by someone else’s first impression.' },
  { icon: ListChecks, title: 'Scorecards before discussion', text: 'Each interviewer files a call and a reason on the candidate’s task before the debrief starts.' },
  { icon: Globe2, title: 'Nothing to install', text: 'Candidates join from a link in their browser, so a slow laptop or a locked-down machine doesn’t count against them.' },
]

const roomFeatures = [
  { icon: Code2, title: 'Seven languages', text: 'JavaScript, TypeScript, Python, Java, C++, Go and Rust, with highlighting and a default language per room.' },
  { icon: Play, title: 'Run JavaScript in the room', text: 'Code runs in the browser with a three-second limit, and the console output shows for everyone.' },
  { icon: PenTool, title: 'A whiteboard for design rounds', text: 'Pens, shapes, arrows and text across as many pages as the problem needs. Export the board as a PDF.' },
  { icon: SquareCode, title: 'Questions straight into the editor', text: 'Pick a question from the bank during the call and it lands at the top of the shared code as a comment.' },
  { icon: Lock, title: 'Private and password-protected', text: 'Make a room invite-only, add a password, or both. The link alone doesn’t get someone in.' },
  { icon: Users, title: 'Panels up to ten', text: 'Interview rooms hold up to ten people, enough for a panel, a shadow interviewer and the candidate.' },
]

const faqs = [
  {
    q: 'Do candidates need a Daylinka account?',
    a: 'No. They open the link from the invite and join from their browser. If the room has a password, they type it once on the way in.',
  },
  {
    q: 'Can candidates run their code?',
    a: 'JavaScript runs right in the room, in the browser, with a three-second limit, and the output shows for everyone. The other six languages are for writing and reading together, so ask the candidate to talk through what the code would print.',
  },
  {
    q: 'Can a candidate see the interviewer’s notes?',
    a: 'No. Private notes are visible only to the person who writes them. Other interviewers don’t see them either.',
  },
  {
    q: 'Are interviews recorded?',
    a: 'No. Daylinka doesn’t record rooms. What stays afterwards is what you choose to keep: the code you copy out of the editor, a whiteboard export, and the scorecard you file.',
  },
  {
    q: 'How do scorecards work without a hiring tool?',
    a: 'Each candidate gets a task in a Hiring project. Interviewers add their scorecard as a comment with a clear call, and an automation reminds anyone whose scorecard is late. The debrief starts when the task has every card.',
  },
  {
    q: 'Do interviewers each need a seat?',
    a: 'Yes, anyone who interviews or runs the loop is a member on the Business plan. Candidates and outside panelists who only join a room are free guests.',
  },
]

export default function HiringPage() {
  usePageMeta(
    'Daylinka for hiring and interviews',
    'Interview loops with a room for every stage, a shared question bank, a live code editor and whiteboard, private notes and scorecards that land before the debrief.',
  )
  const meet = productBySlug('meet')

  return (
    <>
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Solutions' }, { label: 'Hiring and interviews' }]}
        title="Run every interview loop the same careful way."
        lead="Daylinka gives each stage its own room, a question bank your interviewers share, a live code editor and whiteboard, and one place for every scorecard to land before the debrief."
        actions={
          <>
            <ButtonLink to="/register" size="lg">
              Start a 14-day trial
            </ButtonLink>
            <OpenInAppButton appPath="/app/meet" label="Open an interview room" variant="secondary" />
          </>
        }
        visual={<InterviewRoomMock />}
      />

      <Section id="loop" title="One candidate, one loop, one page" intro="Five stages across a week, each with its own room, interviewer and state. Here is Nora’s loop on Wednesday morning.">
        <LoopBoardMock />
        <dl className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {loopNotes.map((n) => (
            <div key={n.title}>
              <dt className="heading text-[16.5px] text-ink">{n.title}</dt>
              <dd className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{n.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="prepare" tone="surface" title="Prepare once, interview consistently" intro="The questions and the schedule are set up before the candidate ever opens a link.">
        <div className="flex flex-col gap-20 lg:gap-24">
          <Spotlight
            title="A question bank the whole panel shares"
            text="Write each question once with the problem, a difficulty and tags. During the call, an interviewer picks it from the bank and it appears at the top of the shared editor, so nobody pastes from a doc mid-interview."
            points={['Easy, medium and hard, with a meter you can scan', 'Tags like arrays, async or system design', 'Search across titles, problems and tags']}
            visual={<QuestionBankMock />}
            link={{ to: '/product/meet', label: 'More about Meet' }}
          />
          <Spotlight
            reverse
            title="Scheduling without a coordinator"
            text="Schedule each stage as a session in its room and add the candidate and the panel by email. Daylinka sends the invites and shows who accepted. An automation can remind everyone ten minutes before it starts."
            points={['Invite-only rooms with an optional password', 'Replies tracked per invitee', 'Sessions on the panel’s Daylinka calendars']}
            visual={<ScheduleMock />}
            link={{ to: '/product/calendar', label: 'More about the calendar' }}
          />
        </div>
      </Section>

      <Section id="scorecards">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <h2 className="display max-w-[16ch] text-[32px] text-ink sm:text-[42px]">Scorecards land before anyone talks.</h2>
            <p className="mt-5 max-w-[52ch] text-[16px] leading-relaxed text-ink-2">
              Daylinka doesn’t need a separate hiring tool for this. Each candidate gets a task in a Hiring project in team tasks. After their stage, each interviewer adds a
              comment with a clear call and the evidence behind it.
            </p>
            <Checklist
              className="mt-6"
              items={[
                'Calls from strong no hire to strong hire, with a reason',
                'A rule that reminds anyone whose scorecard is late',
                'A debrief that starts once every card is in',
                'Interview hours show up in each person’s daily report',
              ]}
            />
          </div>
          <DebriefTaskMock />
        </div>
      </Section>

      <Section id="fair" tone="dark" title="Fair by design" intro="Structure is what makes interviews comparable. Daylinka bakes in a few habits that good panels already follow.">
        <FeatureGrid items={fairness} columns={4} tone="dark" />
      </Section>

      <Section id="day">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="display max-w-[16ch] text-[32px] text-ink sm:text-[42px]">A Wednesday for the hiring manager</h2>
            <p className="mt-5 max-w-[44ch] text-[16px] leading-relaxed text-ink-2">
              Kevin Mercer leads frontend at Orrin Bay Robotics and is filling two senior roles. On interview days, the loop runs around his own work, not instead of it.
            </p>
          </div>
          <Timeline
            entries={[
              { time: '08:50', title: 'Ten minutes’ warning', text: 'A notification for the 09:00 technical round, with the room link and the candidate’s task one click away.', product: 'automations' },
              { time: '09:00', title: 'Technical round in Python', text: 'He picks “Fewest meeting rooms” from the bank. It lands at the top of the editor, and his notes stay private in the panel below.', product: 'meet' },
              { time: '10:05', title: 'The scorecard, while it’s fresh', text: 'Strong hire, with two lines of evidence, added to HIR-31 before his next meeting.', product: 'team-tasks' },
              { time: '11:00', title: 'Ellen runs system design', text: 'On the whiteboard this time. She exports the three pages as a PDF and attaches them to the task.', product: 'meet', highlight: true },
              { time: '16:30', title: 'Two loops planned for next week', text: 'Five sessions each, scheduled in their rooms. The invites go out and the replies start coming back within the hour.', product: 'calendar' },
              { time: '17:15', title: 'His own daily report', text: 'Drafted for him: two interviews, one scorecard, and the code review he finished between them.', product: 'daily-reports' },
            ]}
          />
        </div>
      </Section>

      <Section id="rooms" tone="surface" title="Rooms built for interviewing" intro="Pick the interview room type and the editor opens first, in the language you set for that room.">
        <FeatureGrid items={roomFeatures} columns={3} />
      </Section>

      <Section id="setup" title="Build your first loop in an afternoon" intro="Do this once per role. The next candidate takes ten minutes to schedule.">
        <Steps
          items={[
            { title: 'Create a room for each stage', text: 'Interview rooms with a default language for technical rounds, meeting rooms for conversations. Make them invite-only.' },
            { title: 'Fill the question bank', text: 'Ten to fifteen questions per role is plenty to start. Give each a difficulty and two or three tags.' },
            { title: 'Agree on the scorecard', text: 'Create a Hiring project in team tasks and agree the four or five signals each call should cover.' },
            { title: 'Schedule the loop', text: 'One session per stage, candidate and panel invited, and a reminder rule ten minutes before each.' },
          ]}
        />
      </Section>

      <PlanPointer
        plan="business"
        title="Interview kits come with Business"
        text={
          <p>
            The question bank and interview kits are part of the Business plan at $18 per member a month. Candidates and outside panelists join free as guests.
          </p>
        }
        note={
          <p>
            <span className="font-semibold text-ink">Example:</span> a hiring team of six interviewers pays <span className="tnum">$108</span> a month, or{' '}
            <span className="tnum">$90</span> a month on yearly billing.
          </p>
        }
        alternatives={[{ plan: 'enterprise', text: 'Adds single sign-on for your interviewers and an audit log of who changed rooms, roles and access.' }]}
      />

      <FaqSplit
        title="Questions from hiring teams"
        intro="Planning a hiring push? Sales can help you set up rooms and a question bank for each role."
        items={faqs}
        links={[
          { to: '/product/meet', label: 'Everything rooms can do' },
          { to: '/company/contact', label: 'Talk to sales' },
        ]}
      />

      <MoreSolutions current="/solutions/hiring" title="Daylinka for other kinds of work" extra={meet} />

      <CTABand
        title="Make the next loop the most consistent one yet."
        text="Fourteen days free with the question bank, interview rooms and everything else in Business."
        primary={{ to: '/register', label: 'Start a 14-day trial' }}
      />
    </>
  )
}

