import { Captions, Hand, KeyRound, Link2, MessageSquare, MonitorSmartphone, MonitorUp, NotebookPen, PenLine } from 'lucide-react'
import { ComparisonTable, CTABand, FAQ, FeatureGrid, PageHero, RelatedLinks, Section, Spotlight, Steps } from '../blocks'
import { SOLUTIONS } from '../siteMap'
import { usePageMeta } from '../usePageMeta'
import { ClassroomVisual, LobbyVisual, MeetHeroVisual, QuestionBankVisual, ScheduleVisual } from './visuals/work/meet'
import { Connections, HeroActions, MoreProducts, productCrumbs } from './visuals/work/parts'
import { SpotlightStack } from './visuals/work/primitives'

const features = [
  { icon: MonitorUp, title: 'Three layouts', text: 'Keep everyone in a video grid, or put the code or the whiteboard on stage with the videos in a strip beside it.' },
  { icon: MessageSquare, title: 'Chat and reactions', text: 'Send links and answers in the room chat without talking over anyone. Reactions float up the stage with the sender’s name.' },
  { icon: Hand, title: 'Raised hands in order', text: 'Hands queue in the order they went up, with how long each person has waited. Lower one or all of them.' },
  { icon: PenLine, title: 'A whiteboard that keeps its pages', text: 'Pen, highlighter, lines, arrows, shapes and text. Add a page per topic, export one as a PNG, or print the set to PDF.' },
  { icon: NotebookPen, title: 'Private interviewer notes', text: 'The host of an interview room gets a notes tab next to the output. Candidates never see it.' },
  { icon: Link2, title: 'Links you can say out loud', text: 'Every room keeps a short permanent link like kqm-tdzr-wpa, so a weekly standup never needs a new invite.' },
  { icon: KeyRound, title: 'Passwords and invite lists', text: 'Ask for a password, or let in only the people invited to a session. The owner always gets straight in.' },
  { icon: MonitorSmartphone, title: 'Runs in the browser', text: 'Laptop, tablet or phone. People pick their camera and microphone in the lobby and join with one click.' },
  { icon: Captions, title: 'Clear device messages', text: 'If a camera is blocked or a mic is in use by another app, the lobby says which one and how to fix it.' },
]

const faqs = [
  {
    q: 'Do people need to install anything to join?',
    a: 'No. Rooms run in the browser. The lobby asks for camera and microphone permission, shows a preview and a mic level so people can check their setup, and they join from there. It works the same on a phone or a tablet.',
  },
  {
    q: 'Which languages does the code editor support, and can code run?',
    a: 'The shared editor highlights JavaScript, TypeScript, Python, Java, C++, Go and Rust, and everyone in the room sees the same text as it’s typed. JavaScript runs right in the browser with a three-second limit, and the output shows who ran it and how long it took. The other languages are for writing and discussing code together; they don’t run inside the room.',
  },
  {
    q: 'Who can read the interviewer notes?',
    a: 'Only the host of an interview room. The notes sit in a tab next to the code output and are saved in that interviewer’s browser, so they aren’t sent to the candidate or anyone else in the room.',
  },
  {
    q: 'How many people fit in a room?',
    a: 'Meetings take 2 to 100 people and interviews 2 to 10; you set the limit when you create the room. Classrooms come in three sizes: up to 30, up to 100 or up to 300 students.',
  },
  {
    q: 'How do private rooms work?',
    a: 'A room can ask for a password, which you share in the invite, or be invite-only, where only you and people invited to a session in that room can get in. Someone who isn’t on the list sees whose room it is and who to ask for an invite, nothing more.',
  },
  {
    q: 'Can I keep what we drew on the whiteboard?',
    a: 'Yes. Export the page you’re on as a PNG image, or open the print view to save every page of the board as one PDF. Students in a classroom follow the host’s page, so everyone sees the same board while you teach.',
  },
  {
    q: 'Do candidates and students need a Daylinka account?',
    a: 'They sign in before joining. For invite-only rooms that’s how Daylinka checks the email address against the invite list, and it puts their name on their video and their messages.',
  },
]

export default function MeetProductPage() {
  usePageMeta(
    'Meet',
    'Video rooms for meetings, interviews and classes, with a shared code editor, a whiteboard with pages, classroom host controls and scheduled invites.',
  )
  const teachingAndHiring = SOLUTIONS.filter((s) => ['/solutions/hiring', '/solutions/education', '/solutions/remote-teams'].includes(s.to))

  return (
    <>
      <PageHero
        crumbs={productCrumbs('Meet')}
        title="Video rooms that open with the right tool out"
        lead="Pick meeting, interview or classroom and the room starts where that kind of call starts: a video grid, a shared code editor, or a whiteboard with pages. Schedule it, invite people by email and keep it private with a password or an invite list."
        actions={<HeroActions slug="meet" />}
        visual={<MeetHeroVisual />}
      />

      <Section id="rooms" title="Made for the call you’re actually having" intro="Interviews, lessons and standups need different things from a video call. Each room type opens the tools for its job, and every tool is one click away in any room.">
        <SpotlightStack>
          <Spotlight
            title="Interview on real code, then run it"
            text="Keep your questions in a shared bank with difficulty and tags. In the room, drop one into the editor as a comment and both of you start typing in the same file. When it’s time to test, run it and everyone sees the same output."
            points={[
              'Seven editor languages; JavaScript runs in the browser',
              'Questions land at the top of the shared code',
              'A notes tab only the interviewer can see',
            ]}
            visual={<QuestionBankVisual />}
          />
          <Spotlight
            reverse
            title="Teach from a whiteboard the class follows"
            text="Classroom rooms open on the board. Add a page for each part of the lesson; when you turn the page, students turn with you. From the people panel you can quiet the room, switch off student cameras and decide who gets to draw or share."
            points={['Mute all students or turn off their cameras in one click', 'Raised hands queue in order, with wait times', 'Make the board view-only and block screen sharing']}
            visual={<ClassroomVisual />}
          />
          <Spotlight
            title="Schedule it, invite people, see who’s coming"
            text="Rooms are permanent; sessions are the times you meet in them. Schedule a session, add teammates or outside email addresses, and Daylinka tracks every reply. When a session is live, its join button lights up on the agenda."
            points={['Invite teammates by name or anyone by email', 'Accepted, pending and declined at a glance', 'Sessions show up on the Daylinka calendar']}
            visual={<ScheduleVisual />}
          />
          <Spotlight
            reverse
            title="Check your camera before anyone sees you"
            text="Every room starts in a lobby with a camera preview, a mic level and device pickers, so nobody spends the first five minutes asking if they can be heard. Password-protected rooms ask first and invite-only rooms check the invite list."
            points={['Pick the camera and microphone you want', 'Join with camera and mic off if you prefer', 'Rooms can require a password, an invite, or both']}
            visual={<LobbyVisual />}
          />
        </SpotlightStack>
      </Section>

      <Section id="features" tone="surface" title="Everything else in the room" intro="The small things that decide whether a call runs on time.">
        <FeatureGrid items={features} />
      </Section>

      <Section
        id="room-types"
        title="Three room types, one set of tools"
        intro="The room type decides what opens first and how many people fit. The editor, the whiteboard, chat and screen sharing are available in all of them."
      >
        <ComparisonTable
          caption="What each Meet room type opens with and includes"
          columns={['Meeting', 'Interview', 'Classroom']}
          rows={[
            { group: 'When you join' },
            { label: 'Opens with', values: ['Video grid', 'Code editor', 'Whiteboard'] },
            { label: 'People per room', values: ['2 to 100', '2 to 10', '30, 100 or 300'] },
            { group: 'In the room' },
            { label: 'Shared code editor', values: [true, true, true] },
            { label: 'Whiteboard with pages', values: [true, true, true] },
            { label: 'Chat, reactions and raised hands', values: [true, true, true] },
            { label: 'Question bank in the editor', values: [false, true, false] },
            { label: 'Private interviewer notes', values: [false, true, false] },
            { label: 'Host controls for the class', values: [false, false, true] },
            { group: 'Access' },
            { label: 'Password', values: ['Optional', 'Optional', 'Optional'] },
            { label: 'Invite-only', values: ['Optional', 'Optional', 'Optional'] },
          ]}
        />
        <div className="mt-14">
          <h3 className="heading text-[19px] text-ink">See how teams use it</h3>
          <div className="mt-5">
            <RelatedLinks items={teachingAndHiring} />
          </div>
        </div>
      </Section>

      <Section id="interview-loop" tone="surface" title="Run an interview loop from start to finish" intro="The same four steps work for a single screen or a full day of rounds.">
        <Steps
          items={[
            { title: 'Create an interview room', text: 'Name it after the role, choose the editor language candidates start in, and set a password or make it invite-only.' },
            { title: 'Schedule and invite', text: 'Pick a time and add the candidate’s email and your panel. Everyone gets the link, and you see who accepted.' },
            { title: 'Pair in the room', text: 'Pull a question from the bank into the editor, work through it together and run it. Keep notes in your private tab as you go.' },
            { title: 'Hand off the next round', text: 'The next interviewer uses the same room link. Share feedback with the panel in Messages while it’s fresh.' },
          ]}
        />
      </Section>

      <Section id="works-with" title="Works with the rest of Daylinka" intro="Meet is where the talking happens. The scheduling, follow-ups and numbers live next door.">
        <Connections
          items={[
            { slug: 'calendar', text: 'Scheduled sessions sit on the calendar next to time blocks and due dates, with how many invitees have accepted.' },
            { slug: 'messages', text: 'Start a call from any channel or direct message. Daylinka opens a room and posts the link in the conversation.' },
            { slug: 'people', text: 'Call anyone from their profile in the directory, with their local time right there so you don’t wake them up.' },
            { slug: 'assistant', text: 'Say “schedule a 30-minute call with Dana tomorrow at 10” and the assistant books the session and sends the invite.' },
            { slug: 'automations', text: 'Turn on the session heads-up template and the room owner gets a direct message ten minutes before a session starts, with a nudge to open the room early and check audio.' },
            { slug: 'analytics', text: 'Meeting time from Meet sits next to focus time, so you can see when calls start crowding out deep work.' },
          ]}
        />
        <MoreProducts slug="meet" />
      </Section>

      <Section id="faq" tone="surface" title="Questions about Meet" width="narrow">
        <FAQ items={faqs} />
      </Section>

      <CTABand title="Open a room and send the link in a minute." text="Create a meeting, interview or classroom room, or walk into the demo workspace where a few are already scheduled." />
    </>
  )
}
