import { ArticleLink, Keys, Note, TableWrap, To } from './parts'
import type { HelpArticle } from './types'

export const MEET: HelpArticle[] = [
  {
    slug: 'create-and-schedule-rooms',
    category: 'meet',
    title: 'Create a room and schedule a session',
    summary: 'Set up meeting, interview and classroom rooms, schedule sessions with invitees, and share a room link.',
    updated: '2026-10-12',
    popular: true,
    keywords: 'meet room create video call meeting schedule session invite link password invite-only instant meeting capacity max participants',
    related: ['join-a-room', 'run-a-technical-interview', 'teach-a-class'],
    body: (
      <>
        <p>
          In Meet, a <strong>room</strong> is a place people join, with its own link, and a <strong>session</strong> is a time you’ve booked in a
          room. You can meet in a room any time, or schedule sessions so they show up on everyone’s calendar.
        </p>

        <h2 id="room-kinds">Kinds of room</h2>
        <TableWrap min={560}>
          <table>
            <thead>
              <tr>
                <th>Kind</th>
                <th>Best for</th>
                <th>Size</th>
                <th>Opens with</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Meeting</td>
                <td>Team calls, one-to-ones, client calls</td>
                <td className="tnum">2 to 100 people, 25 by default</td>
                <td>Videos only</td>
              </tr>
              <tr>
                <td>Interview</td>
                <td>Technical interviews and pairing</td>
                <td className="tnum">2 to 10 people, 4 by default</td>
                <td>The code editor</td>
              </tr>
              <tr>
                <td>Classroom</td>
                <td>Lessons, workshops and lectures</td>
                <td className="tnum">Small (up to 30), Medium (up to 100) or Large (up to 300)</td>
                <td>The whiteboard</td>
              </tr>
            </tbody>
          </table>
        </TableWrap>

        <h2 id="create-room">Create a room</h2>
        <ol>
          <li>
            Go to <To to="/app/meet">Meet</To> and select <strong>Create room</strong>.
          </li>
          <li>
            Enter a <strong>Room name</strong> (under 60 characters) and choose the <strong>Kind of room</strong>. Add a{' '}
            <strong>Description</strong> if it helps people find the right room.
          </li>
          <li>
            Set <strong>Max participants</strong>, or <strong>Class size</strong> for a classroom. Interview rooms also ask for a{' '}
            <strong>Default editor language</strong>.
          </li>
          <li>
            To limit who gets in, turn on <strong>Require a password</strong> (at least 4 characters) or <strong>Invite-only</strong>.
          </li>
          <li>
            Select <strong>Create room</strong>. The invite window opens next so you can add people straight away.
          </li>
        </ol>
        <p>
          Need to talk right now? <strong>Start instant meeting</strong> creates a meeting room for up to 25 people, named after you, and takes you
          into it.
        </p>

        <h2 id="schedule">Schedule a session</h2>
        <ol>
          <li>
            Select <strong>Schedule session</strong>, or <strong>Schedule a session</strong> on the <To to="/app/calendar">calendar</To>.
          </li>
          <li>
            Pick the <strong>Room</strong> and give the session a <strong>Title</strong>.
          </li>
          <li>
            Choose the <strong>Date</strong>, when it <strong>Starts</strong> and when it <strong>Ends</strong>. Times move in 5-minute steps, the
            end has to be after the start, and the start can’t be in the past.
          </li>
          <li>
            Add <strong>Invitees</strong> and any <strong>Notes</strong>, then select <strong>Schedule session</strong>, or{' '}
            <strong>Schedule and send invites</strong> if you added people.
          </li>
        </ol>
        <p>You need at least one room before you can schedule. If you don’t have one yet, the window offers to create it first.</p>

        <h2 id="invite">Invite people</h2>
        <p>
          From a room’s row, choose invite to open “Invite people to …”. You’ll see the <strong>Room link</strong> with a <strong>Copy link</strong>{' '}
          button. Under <strong>Add them to</strong>, pick a session, or <strong>No session, just send the room link</strong>. Then search for
          teammates or type an email address and press <Keys keys={['Enter']} /> or a comma to add someone from outside your team.
        </p>
        <Note tone="warn" title="Daylinka doesn’t send invitation emails yet.">
          Teammates see the invitation in their Upcoming sessions list, where they can select <strong>Accept</strong> or <strong>Decline</strong>.
          For guests outside your workspace, copy the room link and send it yourself.
        </Note>

        <h2 id="manage">Manage sessions and rooms</h2>
        <ul>
          <li>
            <strong>Upcoming sessions</strong> are grouped by today, tomorrow and later dates. A session shows “Live now” or “Starts in 5 min” as it
            gets close.
          </li>
          <li>
            The <strong>Join</strong> button appears once a session is live or starts within 10 minutes.
          </li>
          <li>
            A session’s menu has <strong>Edit session</strong>, <strong>Invite people</strong>, <strong>Copy room link</strong> and{' '}
            <strong>Cancel session</strong>.
          </li>
          <li>
            The <strong>Rooms</strong> table shows each room’s kind, access (password, invite-only or anyone with the link) and capacity. Deleting a
            room also cancels its sessions.
          </li>
        </ul>
      </>
    ),
  },
  {
    slug: 'join-a-room',
    category: 'meet',
    title: 'Join a room and fix camera or microphone problems',
    summary: 'Check your camera and microphone in the lobby, use the controls in a room, and what to try when people can’t see or hear you.',
    updated: '2026-10-16',
    popular: true,
    keywords: 'camera microphone mic not working permission blocked lobby join video black screen echo screen share audio devices connection firewall',
    related: ['create-and-schedule-rooms', 'teach-a-class', 'sync-across-devices'],
    body: (
      <>
        <p>
          Every room has a lobby where you check how you look and sound before anyone else can see you. Nothing is shared until you select{' '}
          <strong>Join room</strong>.
        </p>

        <h2 id="before-lobby">Before the lobby</h2>
        <ul>
          <li>
            <strong>Password rooms</strong> ask for the <strong>Room password</strong>. Enter it and select <strong>Continue to the lobby</strong>.
          </li>
          <li>
            <strong>Invite-only rooms</strong> let in the room’s owner and people invited to it. If you see “… is invite-only”, ask the organizer to
            invite you.
          </li>
          <li>
            If you see “This room isn’t available”, the room was deleted or the link is incomplete.
          </li>
        </ul>

        <h2 id="lobby">In the lobby</h2>
        <ol>
          <li>Check the preview. Use the microphone and camera buttons under it to turn either off before you join.</li>
          <li>
            Speak and watch the meter: it says “We hear you” when your microphone picks you up, and “Say something” when it’s waiting.
          </li>
          <li>
            Check <strong>Your name</strong>, and choose the right <strong>Microphone</strong> and <strong>Camera</strong> if you have more than one.
          </li>
          <li>
            Select <strong>Join room</strong>. If your devices aren’t available, you can still select <strong>Join without camera and mic</strong>.
          </li>
        </ol>

        <h2 id="controls">Controls in the room</h2>
        <p>
          The bar at the bottom has <strong>Mute</strong>, <strong>Stop video</strong>, <strong>Share</strong> (your screen),{' '}
          <strong>Raise hand</strong>, <strong>React</strong>, <strong>Chat</strong>, <strong>People</strong>, <strong>Code</strong>,{' '}
          <strong>Board</strong>, <strong>Layout</strong> and <strong>Leave</strong>. The top bar shows how long you’ve been in the room, how many
          people are there and a <strong>Copy invite link</strong> button.
        </p>
        <p>
          <strong>Layout</strong> switches between videos in a grid, the code editor on stage with videos in a strip, and the whiteboard on stage with
          videos in a strip. When you leave, Daylinka asks “Leave this session?” so you don’t drop out by accident.
        </p>

        <h2 id="no-camera">If your camera or microphone doesn’t work</h2>
        <ol>
          <li>
            <strong>Allow access in the browser.</strong> Select the icon at the left of the address bar, set Camera and Microphone to Allow, then
            select <strong>Try again</strong> in the lobby.
          </li>
          <li>
            <strong>Close other apps that use the camera.</strong> Most cameras work with one app at a time, so a video call in another app can block
            Daylinka.
          </li>
          <li>
            <strong>Pick the right device.</strong> Headsets and docks add extra microphones. Choose the one you’re using in the lobby.
          </li>
          <li>
            <strong>Use a secure address.</strong> Browsers only allow cameras on pages served over https (or on localhost when you run Daylinka
            yourself).
          </li>
          <li>
            <strong>Allow screen recording for sharing on a Mac.</strong> In System Settings, under Privacy and Security, allow your browser to record
            the screen, then restart the browser.
          </li>
        </ol>

        <h2 id="connection">How connections work</h2>
        <p>
          Video and audio go directly between participants’ browsers. Each person connects to every other person, so a large meeting asks more of
          everyone’s upload speed than a small one. Daylinka asks for 1280 × 720 video at 24 frames per second, and 15 frames per second for screen
          sharing.
        </p>
        <p>
          The top bar tells you how you’re connected. “Connected across devices” means you’re using the Daylinka server and anyone with the link can
          join. “Connected to other tabs in this browser” means there’s no server available, so the room only reaches other tabs on this computer. See{' '}
          <ArticleLink slug="sync-across-devices">Sync your work across devices</ArticleLink> for how the server fits in.
        </p>
        <Note tone="warn" title="Strict networks can block video.">
          Daylinka doesn’t relay video through its own servers. If both people are on networks that block direct connections, such as some office or
          school networks, video may not connect. Try another network or a phone hotspot.
        </Note>
      </>
    ),
  },
  {
    slug: 'run-a-technical-interview',
    category: 'meet',
    title: 'Run a technical interview with the code editor and question bank',
    summary: 'Build a question bank, open an interview room with a shared editor, run JavaScript in the browser and keep private notes.',
    updated: '2026-09-21',
    keywords: 'interview coding pair programming code editor run code javascript python question bank private notes candidate hiring',
    related: ['create-and-schedule-rooms', 'join-a-room', 'teach-a-class'],
    body: (
      <>
        <p>
          Interview rooms open with a shared code editor next to the videos, so you and the candidate can talk through a problem while you both see
          the same code.
        </p>

        <h2 id="question-bank">Build your question bank</h2>
        <ol>
          <li>
            In <To to="/app/meet">Meet</To>, open the <strong>Interview question bank</strong> tab.
          </li>
          <li>
            Select <strong>Add question</strong> and fill in the <strong>Title</strong>, <strong>Problem</strong>, <strong>Difficulty</strong> and{' '}
            <strong>Tags</strong> (separate tags with commas).
          </li>
          <li>Use the search box and the Easy, Medium and Hard filters to find questions later. You can edit or delete any question.</li>
        </ol>

        <h2 id="set-up">Set up the room</h2>
        <p>
          Create a room with the kind set to <strong>Interview</strong>. These rooms hold 2 to 10 people. Pick the{' '}
          <strong>Default editor language</strong> the candidate will start in, then schedule a session and invite the candidate and any other
          interviewers.
        </p>

        <h2 id="editor">Use the code editor</h2>
        <ul>
          <li>The editor highlights JavaScript, TypeScript, Python, Java, C++, Go and Rust.</li>
          <li>
            Use <strong>Questions</strong> to insert a question from your bank at the top of the editor as a comment.
          </li>
          <li>
            Everyone in the room edits the same code, and the latest edit wins, so agree on who’s typing.
          </li>
          <li>
            <strong>Reset to the starter code</strong> clears the editor, and <strong>Put code on stage</strong> makes the code large with the videos
            in a strip.
          </li>
        </ul>

        <h2 id="run">Run code</h2>
        <p>
          JavaScript runs right in your browser. Select <strong>Run</strong> and the result appears under <strong>Output</strong>. Each run stops
          after 3 seconds and shows up to 400 lines, so an endless loop can’t freeze the room.
        </p>
        <Note tone="info" title="Other languages are for reading and writing.">
          Code in TypeScript, Python, Java, C++, Go and Rust is highlighted but doesn’t run in this version. The editor tells you it needs a cloud
          runner.
        </Note>

        <h2 id="notes">Keep private notes</h2>
        <p>
          The room’s host also gets a <strong>Private notes</strong> tab. Notes are saved on your device only and are never shared with anyone in the
          room, which makes them a good place for your scorecard while you listen.
        </p>
      </>
    ),
  },
  {
    slug: 'teach-a-class',
    category: 'meet',
    title: 'Teach a class with the whiteboard and classroom controls',
    summary: 'Use classroom rooms, host controls, raised hands and a multi-page whiteboard you can export as images or a PDF.',
    updated: '2026-08-14',
    keywords: 'classroom teacher class lesson students mute all whiteboard draw raise hand host controls export pdf png lecture',
    related: ['create-and-schedule-rooms', 'join-a-room', 'manager-for-students'],
    body: (
      <>
        <p>
          Classroom rooms are built for one person teaching many. They open with the whiteboard on stage and give the host controls for the whole
          class.
        </p>

        <h2 id="host">Who the host is</h2>
        <p>
          The room’s owner is the host when they’re in the room. If the owner isn’t there, the person who joined first becomes the host.
        </p>

        <h2 id="controls">Classroom controls</h2>
        <p>
          Open <strong>People</strong> in the room. In classroom rooms, the host sees <strong>Host controls</strong>:
        </p>
        <ul>
          <li>
            <strong>Mute all students</strong> and <strong>Turn off student cameras</strong>. Students can turn their own microphone back on when
            they need to speak.
          </li>
          <li>
            <strong>Lower all hands</strong> once you’ve answered the questions in the queue.
          </li>
          <li>
            <strong>Students can share their screen</strong> and <strong>Students can draw on the whiteboard</strong>, to switch each of those on or
            off.
          </li>
        </ul>

        <h2 id="hands">Raised hands</h2>
        <p>
          When students select <strong>Raise hand</strong>, they appear under <strong>Raised hands</strong> in the order they raised them. The host
          can lower any hand after answering.
        </p>

        <h2 id="whiteboard">Use the whiteboard</h2>
        <ul>
          <li>Tools: pen, highlighter, line, arrow, rectangle, ellipse, text and eraser, in 7 colors and three widths, with an option to fill shapes.</li>
          <li>
            Undo with <Keys keys={['Ctrl', 'Z']} /> and redo with <Keys keys={['Ctrl', 'Y']} />.
          </li>
          <li>
            Select <strong>Add a page</strong> for a fresh page. Double-click a page’s tab to rename it, or use its menu to clear or delete it.
          </li>
          <li>Students follow the page the host is on, so everyone looks at the same thing.</li>
          <li>When drawing is off for students, they see that the host made the whiteboard view-only.</li>
        </ul>

        <h2 id="export">Keep the board after class</h2>
        <p>
          Export the current page as a PNG image, or choose <strong>Print every page or save as PDF</strong> to keep all pages in one file you can
          share with the class.
        </p>
        <Note tone="warn" title="Daylinka doesn’t record classes.">
          Room chat isn’t kept after the session either, though people who join late see the last 200 messages. Export the whiteboard and copy anything
          you need from the chat before everyone leaves.
        </Note>
      </>
    ),
  },
]
