import { ArticleLink, Keys, Note, Path, TableWrap, To } from './parts'
import type { HelpArticle } from './types'

export const GETTING_STARTED: HelpArticle[] = [
  {
    slug: 'find-your-way-around',
    category: 'getting-started',
    title: 'Find your way around Daylinka',
    summary: 'The sidebar, the Today page, the top bar and notifications: where everything lives and how to get there quickly.',
    updated: '2026-10-20',
    popular: true,
    keywords: 'tour overview navigation sidebar menu home dashboard day dial new menu',
    related: ['keyboard-shortcuts', 'workspace-modes', 'use-the-assistant'],
    body: (
      <>
        <p>
          Daylinka puts meetings, team work, always-on machines and your own planning in one place. Everything you open after signing in lives under the
          sidebar on the left, and the top bar gives you search, quick actions and your account menu on every page.
        </p>

        <h2 id="sidebar">The sidebar</h2>
        <p>The sidebar is grouped by what you’re doing:</p>
        <ul>
          <li>
            <strong>Today</strong>, <strong>Assistant</strong> and <strong>Calendar</strong> sit at the top. They pull from every other part of
            Daylinka.
          </li>
          <li>
            <strong>Team</strong> holds Meet, Messages, People, Team tasks, Daily reports and Analytics.
          </li>
          <li>
            <strong>Compute</strong> holds the Bot runner, Automations and Cloud PCs.
          </li>
          <li>
            <strong>Organize</strong> holds the Manager, Tracker and Daily planner.
          </li>
        </ul>
        <p>
          A card at the top shows your plan and workspace mode, for example “Business plan, business workspace”. Messages shows how many conversations
          are unread, and Daily reports shows <strong>Due</strong> until you’ve sent today’s report. At the bottom you’ll find the{' '}
          <strong>Workspace mode</strong> switch and <strong>Settings</strong>.
        </p>

        <h2 id="today">The Today page</h2>
        <p>
          <To to="/app">Today</To> is the first page you see. The day dial in the middle is a 24-hour clock with four rings. From the outside in, they
          show cloud PCs that are on, bot runs, meetings and classes, and focus time and habits. The center shows the current time and what’s next.
          Hover over or tab to any arc to see what it is.
        </p>
        <p>Below the dial you’ll find:</p>
        <ul>
          <li>
            <strong>Up next</strong>, with a <strong>Join</strong> button for rooms that are about to start
          </li>
          <li>
            <strong>Due soon</strong>, for tasks, assignments and bills with a date coming up
          </li>
          <li>
            <strong>Habits today</strong>, where you can check habits off and see what you’ve spent this month against your budget
          </li>
          <li>
            <strong>Bots and machines</strong>, with a <strong>Connect</strong> button for running cloud PCs
          </li>
          <li>
            <strong>Team today</strong>, which moves to the top in business mode
          </li>
        </ul>

        <h2 id="top-bar">The top bar</h2>
        <ul>
          <li>
            <strong>Search or jump to</strong> opens the command palette. You can also press <Keys keys={['Ctrl', 'K']} /> (or{' '}
            <Keys keys={['⌘', 'K']} /> on a Mac).
          </li>
          <li>
            <strong>New</strong> lists the things you create most, such as <strong>Create a room</strong>, <strong>Log an expense</strong> and{' '}
            <strong>Ask the assistant</strong>.
          </li>
          <li>The sync indicator tells you whether your work is saved on this device or synced to the Daylinka server.</li>
          <li>The bell opens your notifications, and the sun or moon button switches between light and dark.</li>
          <li>
            Your account menu has <strong>Profile and settings</strong>, <strong>Help center</strong>, <strong>What’s new</strong>,{' '}
            <strong>System status</strong> and <strong>Sign out</strong>.
          </li>
        </ul>

        <h2 id="notifications">Notifications</h2>
        <p>
          The bell collects invitations, assignments, bot alerts, reminders from automations and similar updates. Select a notification to open the
          page it’s about, or select <strong>Mark all as read</strong> to clear the count. Daylinka keeps your 30 most recent notifications.
        </p>

        <h2 id="next-steps">Where to go next</h2>
        <ul>
          <li>
            <ArticleLink slug="workspace-modes">Choose a workspace mode</ArticleLink> so the Manager, calendar and assistant fit how you use Daylinka.
          </li>
          <li>
            <ArticleLink slug="change-your-time-zone">Set your display time zone</ArticleLink>. New accounts start on GMT+0.
          </li>
          <li>
            Learn the <ArticleLink slug="keyboard-shortcuts">keyboard shortcuts</ArticleLink>, then{' '}
            <ArticleLink slug="use-the-assistant">ask the assistant</ArticleLink> to plan your afternoon.
          </li>
        </ul>
      </>
    ),
  },
  {
    slug: 'create-an-account',
    category: 'getting-started',
    title: 'Create an account or explore the demo workspace',
    summary: 'Sign up with your name, email and a password, choose what you’ll use Daylinka for, or look around a ready-made workspace first.',
    updated: '2026-10-18',
    popular: true,
    keywords: 'sign up register signup new account login sign in demo trial password rules forgot password reset locked out username',
    related: ['find-your-way-around', 'sync-across-devices', 'invite-people-and-manage-roles'],
    body: (
      <>
        <p>
          You can start using Daylinka in two ways: create your own workspace, or open the demo workspace to see every part of the app filled with sample
          data. Both are free.
        </p>

        <h2 id="create">Create your workspace</h2>
        <ol>
          <li>
            Go to <To to="/register">the sign-up page</To>. It opens with the heading “Create your workspace”.
          </li>
          <li>
            Under <strong>I’m using Daylinka for</strong>, choose <strong>Student</strong>, <strong>Business</strong> or <strong>Personal</strong>.
            Business is selected to start with. You can change this later.
          </li>
          <li>
            Enter your <strong>Full name</strong> and <strong>Email</strong>. In business mode you can also add a <strong>Company or team name</strong>
            . If you leave it empty, the workspace is named after you, for example “Maya’s team”.
          </li>
          <li>
            Choose a <strong>Password</strong> and check the <strong>Time zone</strong>. It starts on GMT+0 (UTC).
          </li>
          <li>
            Select <strong>Create account</strong>.
          </li>
        </ol>
        <p>
          You become the owner of the new workspace. Student workspaces start on the Free plan, business workspaces on the Business plan and personal
          workspaces on the Personal plan.
        </p>

        <h2 id="passwords">Password rules</h2>
        <p>
          Use 8 to 128 characters with at least one uppercase letter, one lowercase letter and one number. A long phrase you can remember is safer than
          a short, complicated one.
        </p>

        <h2 id="demo">Explore the demo workspace</h2>
        <p>
          On the <To to="/login">sign-in page</To>, select <strong>Explore the demo workspace</strong>. You’re signed in as Alex Morgan, a fictional
          member of a sample company called Northwind Labs on the Enterprise plan, with meetings, tasks, bots, cloud PCs and reports already in place.
        </p>
        <Note tone="info" title="The demo stays in this browser.">
          Nothing you change in the demo is sent to a server. If you were signed in to a server account, that session ends first.
        </Note>

        <h2 id="where-it-lives">Where your account is stored</h2>
        <p>A line under the sign-up and sign-in forms tells you where your account will live:</p>
        <ul>
          <li>
            <strong>On the Daylinka server</strong>, when one is running for your workspace. You can sign in from any device and your work syncs.
          </li>
          <li>
            <strong>In this browser only</strong>, when no server is available. Daylinka works fully on the device, but your account and data stay in
            this browser.
          </li>
        </ul>
        <p>
          Read <ArticleLink slug="sync-across-devices">Sync your work across devices</ArticleLink> for how the two compare.
        </p>

        <h2 id="sign-in">Sign in</h2>
        <p>
          On the page titled “Sign in to Daylinka”, enter your <strong>Email or username</strong> and your <strong>Password</strong>, then select{' '}
          <strong>Sign in</strong>. Use the eye button to show the password while you type it.
        </p>
        <p>
          After five failed attempts for the same account from the same network, Daylinka asks you to wait 15 minutes before trying again. A successful
          sign-in resets the count.
        </p>

        <h2 id="forgot-password">If you forget your password</h2>
        <p>
          Daylinka doesn’t send password reset emails yet. If you’re locked out of an account on a Daylinka server, <To to="/support/contact">contact
          support</To> from the email address you signed up with and we’ll help you get back in.
        </p>
      </>
    ),
  },
  {
    slug: 'workspace-modes',
    category: 'getting-started',
    title: 'Choose a workspace mode: student, business or personal',
    summary: 'The workspace mode shapes the Manager, the calendar and the assistant’s suggestions. Switch it any time without losing anything.',
    updated: '2026-09-29',
    keywords: 'persona mode student business personal switch change manager tabs default mode',
    related: ['manager-for-students', 'manager-for-business-and-home', 'calendar-and-ics-export'],
    body: (
      <>
        <p>
          Daylinka has three workspace modes. Each one keeps the same team, compute and planning tools, and changes the parts that depend on what you
          manage day to day.
        </p>

        <h2 id="what-changes">What each mode changes</h2>
        <TableWrap min={560}>
          <table>
            <thead>
              <tr>
                <th>Mode</th>
                <th>Manager tabs</th>
                <th>Extra calendar sources</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Student</td>
                <td>Tasks, Timetable, Assignments, Exams, Courses and grades</td>
                <td>Classes, assignments and exams</td>
              </tr>
              <tr>
                <td>Business</td>
                <td>Tasks, Clients, Projects, Invoices, Team</td>
                <td>Team tasks, invoices due, bills due</td>
              </tr>
              <tr>
                <td>Personal</td>
                <td>Tasks, Bills and subscriptions, Documents, Important dates</td>
                <td>Bills due, important dates</td>
              </tr>
            </tbody>
          </table>
        </TableWrap>
        <p>
          The assistant’s suggested questions change too. In student mode it offers “What’s due this week?”, for example. In business mode the Today
          page puts <strong>Team today</strong> first.
        </p>

        <h2 id="switch">Switch modes</h2>
        <ol>
          <li>
            Find the <strong>Workspace mode</strong> switch at the bottom of the sidebar. The Manager page has the same control at the top.
          </li>
          <li>
            Choose <strong>Student</strong>, <strong>Business</strong> or <strong>Personal</strong>. The change applies straight away.
          </li>
        </ol>
        <p>
          Switching only changes what you see. Courses, clients, bills and everything else you’ve added stay where they are, ready for when you switch
          back. The Manager returns to its <strong>Tasks</strong> tab after a switch.
        </p>

        <h2 id="default">Your saved mode</h2>
        <p>
          Your mode is saved with your profile, so Daylinka opens in the same mode next time. You can also change it in{' '}
          <Path items={['Settings', 'Profile and notifications']} />: choose a <strong>Default workspace mode</strong> and select{' '}
          <strong>Save profile</strong>. With an account on a Daylinka server, the mode follows you to your other devices.
        </p>
        <Note tone="info" title="Modes are personal.">
          Your mode doesn’t change what your teammates see. A student and a teacher can share a workspace and each keep their own mode.
        </Note>
      </>
    ),
  },
  {
    slug: 'keyboard-shortcuts',
    category: 'getting-started',
    title: 'Keyboard shortcuts and the command palette',
    summary: 'Open any page or create anything from the keyboard, and the shortcuts that work in messages, tasks, the planner, the whiteboard and cloud PCs.',
    updated: '2026-10-09',
    popular: true,
    keywords: 'keyboard shortcuts hotkeys keys ctrl k cmd k command palette ctrl j quick search jump',
    related: ['find-your-way-around', 'use-the-assistant', 'plan-your-day'],
    body: (
      <>
        <p>
          Daylinka works well from the keyboard. Every button can be reached with <Keys keys={['Tab']} />, and focus is always visible. On a Mac, use{' '}
          <Keys keys={['⌘']} /> wherever this page says <Keys keys={['Ctrl']} />.
        </p>

        <h2 id="palette">The command palette</h2>
        <p>
          Press <Keys keys={['Ctrl', 'K']} /> on any page in the app, or select <strong>Search or jump to</strong> in the top bar. Type a few letters
          of what you want, such as “invoice”, “focus” or “bot”. Results are labelled <strong>Go to</strong> for pages, <strong>Create</strong> for
          new items and <strong>Help</strong> for this help center and the docs.
        </p>
        <TableWrap>
          <table>
            <thead>
              <tr>
                <th>Shortcut</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <Keys keys={['Ctrl', 'K']} />
                </td>
                <td>Open or close the command palette</td>
              </tr>
              <tr>
                <td>
                  <Keys keys={['↑']} /> <Keys keys={['↓']} />
                </td>
                <td>Move through the results</td>
              </tr>
              <tr>
                <td>
                  <Keys keys={['Enter']} />
                </td>
                <td>Open the highlighted result</td>
              </tr>
              <tr>
                <td>
                  <Keys keys={['Esc']} />
                </td>
                <td>Close the palette</td>
              </tr>
            </tbody>
          </table>
        </TableWrap>

        <h2 id="assistant">The assistant</h2>
        <p>
          Press <Keys keys={['Ctrl', 'J']} /> to open the assistant panel from anywhere, and <Keys keys={['Esc']} /> to close it. On the full
          Assistant page, <Keys keys={['Ctrl', 'J']} /> puts the cursor in the question box. <Keys keys={['Enter']} /> sends your question and{' '}
          <Keys keys={['Shift', 'Enter']} /> starts a new line.
        </p>

        <h2 id="writing">Messages and room chat</h2>
        <TableWrap>
          <table>
            <thead>
              <tr>
                <th>Shortcut</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <Keys keys={['Enter']} />
                </td>
                <td>Send the message</td>
              </tr>
              <tr>
                <td>
                  <Keys keys={['Shift', 'Enter']} />
                </td>
                <td>New line</td>
              </tr>
              <tr>
                <td>
                  <Keys keys={['@']} />
                </td>
                <td>
                  Suggest people to mention. Use the arrow keys, then <Keys keys={['Enter']} /> or <Keys keys={['Tab']} /> to insert, or{' '}
                  <Keys keys={['Esc']} /> to close.
                </td>
              </tr>
              <tr>
                <td>
                  <Keys keys={['Enter']} /> or <Keys keys={['Esc']} />
                </td>
                <td>Save or cancel while editing one of your messages</td>
              </tr>
            </tbody>
          </table>
        </TableWrap>

        <h2 id="tasks">Team tasks and the Manager</h2>
        <ul>
          <li>
            <Keys keys={['Ctrl', 'Enter']} /> posts a comment on a team task.
          </li>
          <li>
            In the labels field, <Keys keys={['Enter']} /> or a comma adds a label and <Keys keys={['Backspace']} /> removes the last one.
          </li>
          <li>
            On the Manager’s task board, focus a card and press <Keys keys={['Shift', '←']} /> or <Keys keys={['Shift', '→']} /> to move it to
            another column, or <Keys keys={['Shift', '↑']} /> and <Keys keys={['Shift', '↓']} /> to reorder it.
          </li>
        </ul>

        <h2 id="planner">Daily planner</h2>
        <ul>
          <li>
            Focus a time block and press <Keys keys={['Alt', '↑']} /> or <Keys keys={['Alt', '↓']} /> to move it 15 minutes earlier or later.
          </li>
          <li>
            While dragging a block, press <Keys keys={['Esc']} /> to put it back.
          </li>
        </ul>

        <h2 id="whiteboard">Whiteboard</h2>
        <ul>
          <li>
            <Keys keys={['Ctrl', 'Z']} /> undoes, and <Keys keys={['Ctrl', 'Shift', 'Z']} /> or <Keys keys={['Ctrl', 'Y']} /> redoes.
          </li>
          <li>
            With the Text tool, <Keys keys={['Enter']} /> places the text and <Keys keys={['Esc']} /> cancels it.
          </li>
        </ul>

        <h2 id="cloud-pcs">Cloud PC terminal and editor</h2>
        <ul>
          <li>
            <Keys keys={['Ctrl', 'C']} /> stops the running command and <Keys keys={['Ctrl', 'L']} /> clears the screen.
          </li>
          <li>
            <Keys keys={['↑']} /> and <Keys keys={['↓']} /> step through earlier commands, and <Keys keys={['Tab']} /> completes file names.
          </li>
          <li>
            <Keys keys={['Ctrl', 'S']} /> saves in the text editor.
          </li>
        </ul>
      </>
    ),
  },
  {
    slug: 'use-the-assistant',
    category: 'getting-started',
    title: 'Ask the assistant to plan, create and report',
    summary: 'Open the assistant with Ctrl+J, ask about your day, and let it create tasks, plan time, message teammates and draft your report.',
    updated: '2026-10-08',
    popular: true,
    keywords: 'ai assistant chat ask ctrl j claude model actions tools confirm undo conversation history built-in engine',
    related: ['keyboard-shortcuts', 'write-your-daily-report', 'plan-your-day'],
    body: (
      <>
        <p>
          The assistant answers questions about your own workspace and carries out actions for you, such as adding a task or planning a focus block.
          It only works with what’s in your workspace: if something isn’t there, it says so rather than guessing.
        </p>

        <h2 id="open">Open the assistant</h2>
        <ul>
          <li>
            Press <Keys keys={['Ctrl', 'J']} /> on any page, or select the <strong>Assistant</strong> button in the corner of the screen.
          </li>
          <li>
            The panel has <strong>New conversation</strong>, <strong>Open full page</strong> and <strong>Close assistant</strong> buttons.
          </li>
          <li>
            For longer sessions, go to <To to="/app/assistant">Assistant</To> in the sidebar.
          </li>
        </ul>

        <h2 id="what-to-ask">What to ask</h2>
        <p>Under “Try asking”, the assistant suggests questions that fit your workspace mode. A few that work well:</p>
        <ul>
          <li>“Summarize my day” or “What’s overdue?”</li>
          <li>“Schedule a 30-minute call with Paige tomorrow at 10”</li>
          <li>“Assign the release notes to Daniel”</li>
          <li>“Plan a 2-hour focus block this afternoon”</li>
          <li>“Log 12.50 for lunch” or “Check off reading for today”</li>
          <li>“Which bots need attention?” or “Who’s online on my team?”</li>
          <li>“Draft my daily report”</li>
        </ul>
        <p>
          Relative times like “tomorrow at 10” or “Friday” are read in your display time zone.
        </p>

        <h2 id="actions">What it can do</h2>
        <p>The assistant can summarize your day and list what’s due, and it can take these actions:</p>
        <ul>
          <li>Plan a time block, start the focus timer or open any page</li>
          <li>Add a personal task, or assign a team task to a teammate</li>
          <li>Send a direct message</li>
          <li>Draft or submit your daily report</li>
          <li>Create a Meet room, or schedule a session and invite people</li>
          <li>Check bot health or restart a bot</li>
          <li>Log spending, or check a habit on or off</li>
        </ul>

        <h2 id="confirm">Confirming and undoing</h2>
        <p>
          Three actions wait for you before they happen: sending a message, submitting your daily report and restarting a bot. The assistant shows a
          card with the details and a confirm button such as <strong>Send message</strong>, <strong>Submit report</strong> or{' '}
          <strong>Restart bot</strong>. Select <strong>Cancel</strong> if it isn’t right.
        </p>
        <p>
          After most create and log actions you’ll see <strong>Undo</strong>, which works until you reload the page, and <strong>Open</strong> to jump
          to the new item.
        </p>

        <h2 id="engines">Who answers</h2>
        <p>
          When your workspace runs on a Daylinka server that has a Claude model set up, and you’re signed in to an account on that server, a model answers
          and each reply notes which one. Otherwise a built-in engine answers on your device. It understands the common requests listed above; ask it
          “What can you do?” for the full list.
        </p>
        <Note tone="info" title="It keeps working when the model can’t answer.">
          If the model is busy or unreachable, the built-in engine answers instead and adds a short note so you know.
        </Note>

        <h2 id="history">Conversation history</h2>
        <p>
          Past conversations are listed under <strong>Conversations</strong>, titled after your first question. Daylinka keeps up to 50 conversations.
          To remove one, open it and select <strong>Delete conversation</strong>. Conversations are private to you: they’re saved on your device and,
          with a server account, synced to your other devices only.
        </p>
      </>
    ),
  },
]
