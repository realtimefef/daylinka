import { Link } from 'react-router-dom'
import { Kbd } from '@/components/ui'
import { DocLayout, type TocItem } from '../blocks'
import { CONTACT } from '../contact'
import { usePageMeta } from '../usePageMeta'
import { LastUpdated, LegalAside, LegalTable, MailLink, Summary, legalCrumbs } from './parts'

const TOC: TocItem[] = [
  { id: 'commitment', title: 'Our commitment' },
  { id: 'standard', title: 'The standard we work to' },
  { id: 'keyboard', title: 'Keyboard access' },
  { id: 'focus', title: 'Focus and navigation' },
  { id: 'screen-readers', title: 'Screen readers and labels' },
  { id: 'color', title: 'Color, contrast and themes' },
  { id: 'motion', title: 'Motion and timing' },
  { id: 'calls', title: 'Calls and classes' },
  { id: 'limitations', title: 'Known limitations' },
  { id: 'testing', title: 'How we test' },
  { id: 'compatibility', title: 'Browsers and assistive technology' },
  { id: 'feedback', title: 'Report a problem' },
  { id: 'formats', title: 'Other formats and help' },
  { id: 'review', title: 'Review of this statement' },
]

export default function AccessibilityPage() {
  usePageMeta(
    'Accessibility',
    'Daylinka’s accessibility commitment: the WCAG 2.2 AA target, keyboard access, screen reader support, color and motion, known limitations and how to report a problem.',
  )
  const co = CONTACT.companyName

  return (
    <DocLayout
      crumbs={legalCrumbs('Accessibility')}
      title="Accessibility statement"
      lead="Daylinka should work for everyone who uses it, whatever device, input or assistive technology they rely on. This page explains what we support today, where we fall short, and how to tell us when something gets in your way."
      meta={<LastUpdated />}
      toc={TOC}
      aside={<LegalAside current="/legal/accessibility" email={CONTACT.supportEmail} emailLabel="Report an accessibility problem" />}
    >
      <div className="tnum">
        <h2 id="commitment">Our commitment</h2>
        <Summary>
          Accessibility is part of how we build Daylinka, not a pass at the end. We treat a barrier that stops someone from doing their work as a bug, and we fix it
          like one.
        </Summary>
        <p>
          People use Daylinka to teach classes, interview candidates, run their team and plan their day. If a screen can’t be used with a keyboard, or a status only
          shows as a color, someone is shut out of their own work. {co} designs each part of the product to be usable with a keyboard, with a screen reader, at
          large text sizes and in both light and dark themes.
        </p>
        <p>
          We haven’t got everything right yet, and this statement lists the gaps we know about. When you report a new one, we add it here until it is fixed.
        </p>

        <h2 id="standard">The standard we work to</h2>
        <Summary>
          We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA across the website and the app. We consider Daylinka partially conformant
          today because of the limitations listed below.
        </Summary>
        <p>
          WCAG is the widely used international standard for accessible web content. Level AA covers the needs most people encounter, such as text alternatives,
          keyboard access, enough contrast, clear labels and predictable behavior. We use it as the bar for new features and for changes to existing ones.
        </p>
        <p>
          “Partially conformant” means some parts of Daylinka don’t fully meet the standard yet. We haven’t had an independent audit of conformance; this assessment
          is our own, and we will say so clearly if that changes.
        </p>

        <h2 id="keyboard">Keyboard access</h2>
        <Summary>
          Everything you can do with a mouse, you can do with a keyboard. Where the app uses drag and drop, there is always a keyboard way to do the same thing.
        </Summary>
        <p>
          Every button, link, menu, dialog and form field can be reached with <Kbd>Tab</Kbd> and <Kbd>Shift</Kbd> + <Kbd>Tab</Kbd>, and used with{' '}
          <Kbd>Enter</Kbd> or <Kbd>Space</Kbd>. Dialogs close with <Kbd>Esc</Kbd>. A few shortcuts save time:
        </p>
        <LegalTable
          caption="Keyboard shortcuts in the Daylinka app"
          columns={['Keys', 'What it does']}
          minWidth={480}
          rows={[
            [
              <>
                <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>, or <Kbd>Cmd</Kbd> + <Kbd>K</Kbd> on a Mac
              </>,
              'Opens the command palette, to jump to any page or action by typing.',
            ],
            [
              <>
                <Kbd>Ctrl</Kbd> + <Kbd>J</Kbd>, or <Kbd>Cmd</Kbd> + <Kbd>J</Kbd> on a Mac
              </>,
              'Opens the assistant from anywhere in the app.',
            ],
            [
              <>
                <Kbd>Alt</Kbd> + <Kbd>Up</Kbd> or <Kbd>Down</Kbd>
              </>,
              'On a focused time block in the daily planner, moves it by 15 minutes. Add Shift to change its length instead.',
            ],
            [<Kbd key="enter">Enter</Kbd>, 'On a focused time block, opens it for editing.'],
            [
              <>
                <Kbd>Up</Kbd> or <Kbd>Down</Kbd>
              </>,
              'On a focused task card in the manager, moves it up or down the list.',
            ],
          ]}
        />
        <h3>Alternatives to drag and drop</h3>
        <ul>
          <li>Team task cards have a “Move to another column” control, so you can change a task’s status without dragging it.</li>
          <li>Task cards in the manager have an actions menu with move up and move down, as well as the arrow keys above.</li>
          <li>Time blocks in the planner can be moved and resized with the keyboard, or edited in a form with exact start and end times.</li>
        </ul>

        <h2 id="focus">Focus and navigation</h2>
        <Summary>
          You can always see where you are: focused items get a clear outline, and a skip link takes you straight past the navigation to the main content.
        </Summary>
        <ul>
          <li>Every focusable element shows a visible outline when it has keyboard focus, in both themes and on dark surfaces such as the call screen.</li>
          <li>
            The first thing you reach with <Kbd>Tab</Kbd> on the website and in the app is a “Skip to content” link.
          </li>
          <li>Each page has one main heading, and headings follow a logical order, so you can move through a page by heading.</li>
          <li>Long pages, like this one, have a list of contents that links to each section.</li>
          <li>When a dialog opens, focus moves into it, and when it closes, focus returns to where you were.</li>
        </ul>

        <h2 id="screen-readers">Screen readers and labels</h2>
        <Summary>
          Controls have names that say what they do, form fields have labels, and changes that happen on their own, like a new message or a finished action, are
          announced.
        </Summary>
        <ul>
          <li>Buttons that show only an icon have a text name for screen readers, and usually a tooltip for everyone else.</li>
          <li>Every form field has a label linked to it. Errors appear next to the field in words and are announced when they appear.</li>
          <li>
            Confirmations, the assistant’s replies and live bot logs use live regions, so screen readers announce new content without moving your focus.
          </li>
          <li>Decorative images and illustrations are hidden from screen readers so they don’t add noise.</li>
          <li>Time blocks in the planner are read out with their title, type and time range, and say how to move them.</li>
          <li>Tables have headers and captions so their content can be read row by row.</li>
        </ul>

        <h2 id="color">Color, contrast and themes</h2>
        <Summary>
          Status is never shown by color alone: it always has an icon and a word. Text is designed to meet contrast requirements, and Daylinka has light and dark
          themes.
        </Summary>
        <ul>
          <li>States like running, failed or needs attention always pair a color with an icon and a label, so they work for people who don’t see color differences.</li>
          <li>The colors used for chart series were chosen to stay distinguishable for the most common kinds of color vision deficiency.</li>
          <li>Text and controls are designed to meet WCAG AA contrast in both the light and the dark theme.</li>
          <li>
            The dark theme can follow your system setting or be chosen directly with the theme switch. Your choice is saved on your device.
          </li>
          <li>Pages are designed to reflow on small screens and when you zoom in to 200%, without content being cut off.</li>
        </ul>

        <h2 id="motion">Motion and timing</h2>
        <Summary>
          If you turn on reduced motion in your system settings, Daylinka turns off its animations and smooth scrolling. Nothing in Daylinka times out while you are
          reading or typing.
        </Summary>
        <ul>
          <li>Daylinka follows the reduce motion setting of your operating system. With it on, animations and transitions finish instantly and scrolling jumps rather than glides.</li>
          <li>Nothing flashes more than three times a second.</li>
          <li>
            Short pop-up confirmations disappear after a few seconds, but they only confirm something you just did, and the result stays on the page.
            Notifications about other events stay in the notification list until you read them.
          </li>
          <li>The focus timer in the daily planner runs only when you start it, and you can pause it at any time.</li>
        </ul>

        <h2 id="calls">Calls and classes</h2>
        <Summary>
          Meet works with a keyboard and screen reader, and every call has text chat. Calls depend on your browser’s camera and microphone permissions, and live
          captions aren’t available yet.
        </Summary>
        <ul>
          <li>Call controls such as mute, camera, share, raise hand, reactions, chat and people have text names and visible captions.</li>
          <li>Text chat is available in every room, for people who prefer to type or can’t use audio.</li>
          <li>The shared code editor is a text editor that works with the keyboard and screen readers, and its content can be followed without seeing the video.</li>
          <li>
            Joining a call needs your browser’s permission to use your camera and microphone. You can join with either one turned off, and change your choice from
            the browser’s site settings.
          </li>
        </ul>

        <h2 id="limitations">Known limitations</h2>
        <Summary>
          A few parts of Daylinka aren’t fully accessible yet. Here is what they are, what you can use instead, and what we plan to do.
        </Summary>
        <LegalTable
          caption="Known accessibility limitations, workarounds and plans"
          columns={['Area', 'Limitation', 'What to use instead', 'Our plan']}
          minWidth={800}
          rows={[
            ['Whiteboard', 'The whiteboard is a drawing canvas. Screen readers can’t read what is drawn on it, and drawing needs a pointer.', 'Use room chat or the shared code editor for content everyone needs to read.', 'Add text descriptions for boards and keyboard tools for basic shapes and notes.'],
            ['Live captions', 'Calls don’t have live captions or transcripts yet.', 'Use room chat alongside the call, or your device’s own live caption feature.', 'Add captions to calls.'],
            ['Device permissions', 'Video calls rely on the browser’s camera and microphone permissions, and how those prompts work varies by browser.', 'Join with camera or microphone off, and use chat.', 'Clearer help in the lobby when a permission is blocked.'],
            ['Charts', 'Some charts in analytics and the tracker show trends visually first.', 'Key figures are also shown as numbers near most charts, and analytics exports to CSV.', 'Add a table view for every chart.'],
            ['Cloud PC desktop', 'The in-browser desktop uses movable windows, and not every part of it is fully labeled for screen readers yet.', 'Start, stop, schedule and snapshot machines from the Cloud PCs page, which works with the keyboard and screen readers.', 'Label every window and control, and add keyboard ways to move and resize windows.'],
            ['Drag and drop', 'Dragging is the quickest way to rearrange boards and timelines.', 'The keyboard alternatives described in keyboard access.', 'Keep a keyboard path for every new drag interaction.'],
          ]}
        />

        <h2 id="testing">How we test</h2>
        <Summary>
          We check new work with a keyboard and a screen reader before it ships, review color and contrast in both themes, and fix reported problems first.
        </Summary>
        <ul>
          <li>New screens are tried with only a keyboard, and with a screen reader on at least one desktop operating system.</li>
          <li>Colors are checked for contrast in the light and the dark theme, and states are checked to make sure they never rely on color alone.</li>
          <li>Pages are checked at narrow widths, down to a small phone, and at high zoom.</li>
          <li>Reduced motion is checked with the system setting turned on.</li>
          <li>Accessibility problems reported by people who use Daylinka are handled as bugs and prioritized by how much they block.</li>
        </ul>

        <h2 id="compatibility">Browsers and assistive technology</h2>
        <Summary>
          Daylinka is built for current versions of the major browsers and works with the screen readers and zoom tools built into common operating systems.
        </Summary>
        <p>
          Daylinka is designed for the latest two versions of Chrome, Edge, Firefox and Safari on desktop, and the current mobile browsers on iOS and Android. It uses
          standard HTML elements and ARIA attributes, so it should work with screen readers, screen magnifiers, voice control and switch access that work with those
          browsers. Video calls need a browser that supports WebRTC.
        </p>
        <p>If something doesn’t work with the assistive technology you use, please tell us which one and which version, so we can reproduce it.</p>

        <h2 id="feedback">Report a problem</h2>
        <Summary>
          Email <MailLink email={CONTACT.supportEmail} /> with what you were trying to do and what got in the way. We reply {CONTACT.supportResponse}.
        </Summary>
        <p>To help us fix it quickly, include:</p>
        <ul>
          <li>the page or feature, and what you were trying to do,</li>
          <li>what happened instead,</li>
          <li>your browser and device, and any assistive technology you use, with versions if you know them.</li>
        </ul>
        <p>
          Write to <MailLink email={CONTACT.supportEmail} />, or use <Link to="/support/contact">contact support</Link>. We confirm receipt{' '}
          {CONTACT.supportResponse}, tell you whether it is a known problem, and let you know when it is fixed. If it blocks your work, say so and we will help you
          find a way around it in the meantime.
        </p>

        <h2 id="formats">Other formats and help</h2>
        <Summary>If you need any of our pages or policies in another format, ask and we will provide it.</Summary>
        <p>
          We can send this statement, our <Link to="/legal/terms">terms</Link>, our <Link to="/legal/privacy">privacy policy</Link> or any help article as plain
          text or in another format that suits you. If a part of Daylinka is hard for you to use, our support team can also walk you through it.
        </p>

        <h2 id="review">Review of this statement</h2>
        <Summary>We review this statement whenever we fix a known limitation or find a new one, and at least once a year.</Summary>
        <p>
          The date at the top shows when this statement was last updated. When we fix one of the known limitations, we remove it from the table, and when we find a
          new one, we add it with a workaround and a plan.
        </p>
      </div>
    </DocLayout>
  )
}
