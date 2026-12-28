import { ArticleLink, Keys, Note, TableWrap, To } from './parts'
import type { HelpArticle } from './types'

export const ORGANIZE: HelpArticle[] = [
  {
    slug: 'manager-for-students',
    category: 'organize',
    title: 'Track classes, assignments, exams and your GPA',
    summary: 'Add your courses and class times, keep assignments and exams in one list, and see your GPA, including what-if grades.',
    updated: '2026-09-09',
    keywords: 'student manager courses classes timetable schedule assignments homework exams grades gpa what-if calculator credits',
    related: ['workspace-modes', 'calendar-and-ics-export', 'plan-your-day'],
    body: (
      <>
        <p>
          In student mode, the <To to="/app/manager">Manager</To> has five tabs: <strong>Tasks</strong>, <strong>Timetable</strong>,{' '}
          <strong>Assignments</strong>, <strong>Exams</strong> and <strong>Courses and grades</strong>. If you see clients or bills instead, switch
          the workspace mode to Student. See <ArticleLink slug="workspace-modes">Choose a workspace mode</ArticleLink>.
        </p>

        <h2 id="courses">Add your courses</h2>
        <ol>
          <li>
            Open <strong>Courses and grades</strong> and select <strong>Add course</strong>.
          </li>
          <li>
            Enter the <strong>Course name</strong>, <strong>Code</strong>, <strong>Instructor</strong>, <strong>Credits</strong> (0 to 12) and your{' '}
            <strong>Current grade</strong> as a percentage. Pick a color so the course is easy to spot.
          </li>
          <li>
            Under <strong>Class times</strong>, select <strong>Add class time</strong> for each meeting, with the day, start, end and room.
          </li>
        </ol>
        <p>
          Your classes then fill the <strong>Timetable</strong> for the week, with a panel for today. Select a class to open its course.
        </p>

        <h2 id="assignments">Assignments</h2>
        <p>
          Select <strong>Add assignment</strong> and enter the title, course, due date and time, its weight in your grade, its status and, once
          marked, your score. Statuses go from Not started to In progress, Submitted and Graded. Use <strong>Mark submitted</strong> on a row when
          you hand it in.
        </p>

        <h2 id="exams">Exams</h2>
        <p>
          Select <strong>Add exam</strong> and enter the title, course, date, start time, location and the topics it covers. The topics list is a
          handy starting point for study blocks in the daily planner.
        </p>

        <h2 id="gpa">How your GPA is worked out</h2>
        <p>
          Daylinka turns each course’s current grade into a letter and grade points on a 4.0 scale, then averages them weighted by credits.
        </p>
        <TableWrap min={420}>
          <table>
            <thead>
              <tr>
                <th>Grade</th>
                <th>Letter</th>
                <th>Grade</th>
                <th>Letter</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="tnum">93 and up</td>
                <td>A</td>
                <td className="tnum">73 to 76</td>
                <td>C</td>
              </tr>
              <tr>
                <td className="tnum">90 to 92</td>
                <td>A-</td>
                <td className="tnum">70 to 72</td>
                <td>C-</td>
              </tr>
              <tr>
                <td className="tnum">87 to 89</td>
                <td>B+</td>
                <td className="tnum">67 to 69</td>
                <td>D+</td>
              </tr>
              <tr>
                <td className="tnum">83 to 86</td>
                <td>B</td>
                <td className="tnum">63 to 66</td>
                <td>D</td>
              </tr>
              <tr>
                <td className="tnum">80 to 82</td>
                <td>B-</td>
                <td className="tnum">60 to 62</td>
                <td>D-</td>
              </tr>
              <tr>
                <td className="tnum">77 to 79</td>
                <td>C+</td>
                <td className="tnum">Below 60</td>
                <td>F</td>
              </tr>
            </tbody>
          </table>
        </TableWrap>

        <h2 id="what-if">Try what-if grades</h2>
        <p>
          The <strong>What-if calculator</strong> lets you drag a course’s grade to see how your GPA would change. Nothing is saved, and{' '}
          <strong>Reset</strong> puts everything back.
        </p>
        <Note tone="info" title="See it all on your calendar.">
          Turn on <strong>Classes</strong> and <strong>Assignments and exams</strong> under Show on calendar to see your week in one place.
        </Note>
      </>
    ),
  },
  {
    slug: 'manager-for-business-and-home',
    category: 'organize',
    title: 'Manage clients and invoices, or bills and documents',
    summary: 'Business mode tracks clients, projects and invoices. Personal mode keeps bills, documents and important dates in order.',
    updated: '2026-09-23',
    keywords: 'business clients crm projects budget invoices invoice paid overdue print personal bills subscriptions documents passport expiry important dates birthdays',
    related: ['workspace-modes', 'tracker-habits-money-health', 'calendar-and-ics-export'],
    body: (
      <>
        <p>
          The <To to="/app/manager">Manager</To> changes with your workspace mode. Every mode starts with a <strong>Tasks</strong> tab for your own
          to-dos, shown as a board or a list.
        </p>

        <h2 id="tasks">Personal tasks</h2>
        <p>
          Select <strong>Add task</strong> and set the title, status, priority, due date, tags and notes. Add a checklist with{' '}
          <strong>Add subtask</strong>. Drag cards between To do, In progress and Done, or focus a card and use <Keys keys={['Shift', '←']} /> and{' '}
          <Keys keys={['Shift', '→']} />.
        </p>

        <h2 id="clients">Business: clients</h2>
        <p>
          Select <strong>Add client</strong> and enter the company, contact person, email, phone, stage (Lead, Proposal, Active or Paused) and deal
          value. After a call or email, use <strong>Log contact</strong> so you know when you last spoke.
        </p>

        <h2 id="projects">Business: projects</h2>
        <p>
          Select <strong>New project</strong> to track a piece of client work with its status (Planning, Active, On hold or Done), budget, amount
          spent and team.
        </p>

        <h2 id="invoices">Business: invoices</h2>
        <ol>
          <li>
            Select <strong>Create invoice</strong> and choose the client. Daylinka numbers invoices for you, starting at INV-1001.
          </li>
          <li>Set the issue and due dates and the tax rate, then add line items with a description, quantity and rate.</li>
          <li>
            Save it as a draft. When you send it, select <strong>Mark sent</strong>; when the client pays, select <strong>Mark paid</strong>.
          </li>
        </ol>
        <p>
          A sent invoice past its due date shows as overdue automatically. Filter by All, Unpaid, Paid or Drafts, and use print to get a clean copy
          you can save as a PDF.
        </p>
        <Note tone="info" title="Send invoices yourself.">
          Daylinka doesn’t email invoices or take payments. Print or save the invoice as a PDF and send it the way your client expects.
        </Note>

        <h2 id="bills">Personal: bills and subscriptions</h2>
        <p>
          Select <strong>Add bill</strong> with a name, amount, category, next due date and how often it repeats (every month, every year or
          doesn’t repeat). Tick <strong>Paid automatically</strong> for direct debits. When you pay a repeating bill, select{' '}
          <strong>Mark paid</strong> and its due date moves to the next one.
        </p>

        <h2 id="documents">Personal: documents</h2>
        <p>
          Keep track of passports, licences and policies with <strong>Add document</strong>: name, type, number, expiry date and notes. Numbers stay
          hidden until you reveal them and hide again after 30 seconds. Daylinka warns you 60 days before a document expires.
        </p>

        <h2 id="dates">Personal: important dates</h2>
        <p>
          Add birthdays, anniversaries and other yearly dates with <strong>Add important date</strong>. They repeat every year and can appear on your
          calendar.
        </p>
      </>
    ),
  },
  {
    slug: 'tracker-habits-money-health',
    category: 'organize',
    title: 'Track habits, money, health and goals',
    summary: 'Build habits with streaks, log spending against monthly budgets, keep a daily health log and break goals into milestones.',
    updated: '2026-08-26',
    keywords: 'tracker habits streak check in money expenses income budget currency export csv health water sleep steps weight mood goals milestones',
    related: ['plan-your-day', 'use-the-assistant', 'manager-for-business-and-home'],
    body: (
      <>
        <p>
          The <To to="/app/tracker">Tracker</To> has five tabs: <strong>Overview</strong>, <strong>Habits</strong>, <strong>Money</strong>,{' '}
          <strong>Health</strong> and <strong>Goals</strong>.
        </p>

        <h2 id="habits">Habits</h2>
        <ol>
          <li>
            On the Habits tab, select <strong>Add habit</strong>.
          </li>
          <li>
            Enter a name and a weekly target, from 1 day to every day. Pick a color, and optionally a usual time and how many minutes it takes so the
            habit shows on your day dial.
          </li>
          <li>Check it off in the 7-day grid, or from Habits today on the Today page.</li>
        </ol>
        <p>
          A streak counts days in a row. If you haven’t checked today off yet, your streak still runs through yesterday, so you have all day to keep
          it. Archive habits you’ve finished with; you can restore or delete them from Archived habits.
        </p>

        <h2 id="money">Money</h2>
        <p>
          Select <strong>Log transaction</strong>, choose Expense or Income, and enter the amount, category, date and a note. Select{' '}
          <strong>Set budgets</strong> to set a monthly limit per category and your currency.
        </p>
        <Note tone="info" title="Currency changes the symbol only.">
          Daylinka doesn’t convert amounts between currencies, so pick the one you spend in. <strong>Export CSV</strong> downloads the month’s
          transactions for a spreadsheet.
        </Note>

        <h2 id="health">Health</h2>
        <p>
          The Health tab is a log for today: water in 250 ml steps toward 2,500 ml, sleep, steps toward 8,000, weight and mood. Changes save as you
          make them.
        </p>

        <h2 id="goals">Goals</h2>
        <p>
          Select <strong>Add goal</strong> with the goal, area (career, learning, health, finance or personal), target and unit, progress so far, a
          deadline and milestones, one per line. Open a goal to <strong>Update progress</strong> or <strong>Add milestone</strong>.
        </p>

        <h2 id="assistant">Quicker with the assistant</h2>
        <p>
          Press <Keys keys={['Ctrl', 'J']} /> and type “Log 12.50 for lunch” or “Check off reading for today”. The assistant shows an{' '}
          <strong>Undo</strong> button in case it got something wrong.
        </p>
      </>
    ),
  },
  {
    slug: 'plan-your-day',
    category: 'organize',
    title: 'Plan your day with time blocks, the focus timer and a review',
    summary: 'Block out your day, pick your top three, focus in timed rounds and close the day with a short review.',
    updated: '2026-10-01',
    popular: true,
    keywords: 'daily planner time blocks time blocking focus timer pomodoro priorities journal review end of day schedule plan',
    related: ['calendar-and-ics-export', 'write-your-daily-report', 'tracker-habits-money-health'],
    body: (
      <>
        <p>
          The <To to="/app/daily">Daily planner</To> shows your day as a timeline. Switch between <strong>Day</strong> and <strong>Week</strong>, and
          use <strong>Today</strong> to jump back.
        </p>

        <h2 id="blocks">Plan time blocks</h2>
        <ol>
          <li>
            Select <strong>Plan a block</strong>, or click an empty slot on the timeline.
          </li>
          <li>
            Enter a title, the day, when it starts and ends, and a category: Focus, Meeting, Study, Personal, Health or Break.
          </li>
          <li>
            Select <strong>Plan block</strong>.
          </li>
        </ol>
        <p>
          Drag a block to move it; it snaps to 15 minutes. With the keyboard, focus a block and press <Keys keys={['Alt', '↑']} /> or{' '}
          <Keys keys={['Alt', '↓']} />. Tick <strong>Mark as done</strong> when you finish one; done blocks feed your daily report draft.
        </p>

        <h2 id="priorities">Top priorities</h2>
        <p>Pick up to three priorities for the day. Keeping the list short is the point: if everything is a priority, nothing is.</p>

        <h2 id="focus">Focus timer</h2>
        <p>
          Type what you’re working on in <strong>What are you focusing on?</strong> and select <strong>Start focus</strong>. By default you focus for
          25 minutes, take a 5-minute break, and after 4 rounds take a 15-minute break. Use <strong>Pause</strong>, <strong>Skip to break</strong>{' '}
          and <strong>Reset timer</strong> as you need.
        </p>
        <p>
          In <strong>Focus timer settings</strong> you can change the lengths (focus up to 180 minutes, short breaks up to 60, long breaks up to 90,
          and up to 12 rounds) and turn on <strong>Play a chime</strong>. Focus sessions count toward Focus today on the Today page and in Analytics.
        </p>

        <h2 id="review">End-of-day review</h2>
        <p>
          Before you stop, fill in the review: mood, energy, what went well, what you’re grateful for and notes for tomorrow. Select{' '}
          <strong>Save review</strong>. Earlier entries are under <strong>Past reviews</strong>.
        </p>
        <Note tone="good" title="Make tomorrow easier.">
          Write one concrete first step in Notes for tomorrow. When you plan the next morning, open yesterday’s review under Past reviews and turn it
          into your first time block.
        </Note>
      </>
    ),
  },
  {
    slug: 'calendar-and-ics-export',
    category: 'organize',
    title: 'Use the calendar and export it to other apps',
    summary: 'See sessions, time blocks, due dates, classes and bot runs together, and export what you see as an .ics file.',
    updated: '2026-10-21',
    keywords: 'calendar month week day view ics export google calendar outlook apple calendar import sources schedule session time block',
    related: ['plan-your-day', 'create-and-schedule-rooms', 'change-your-time-zone'],
    body: (
      <>
        <p>
          The <To to="/app/calendar">Calendar</To> brings together everything with a time from across Daylinka. It shows times in your display time
          zone.
        </p>

        <h2 id="views">Views</h2>
        <p>
          Switch between <strong>Month</strong>, <strong>Week</strong> and <strong>Day</strong>. Week is the starting view, and Daylinka remembers your
          choice on this device.
        </p>

        <h2 id="sources">Choose what appears</h2>
        <p>
          Under <strong>Show on calendar</strong>, turn sources on or off. Every mode has Meet sessions, time blocks, your tasks and bot runs (in week
          and day views). The rest depends on your workspace mode:
        </p>
        <ul>
          <li>Student: classes, and assignments and exams</li>
          <li>Business: team tasks (assigned to you, or the whole team), invoices due and bills due</li>
          <li>Personal: bills due and important dates</li>
        </ul>

        <h2 id="create">Add to the calendar</h2>
        <p>
          Select <strong>Plan a time block</strong> or <strong>Schedule a session</strong>, or click an empty slot and choose one. When you schedule
          a session here, you can pick an existing room or <strong>New private room</strong>, choose the room type (meeting, interview or class) and a
          length from 15 minutes to 2 hours, and add other people by email.
        </p>
        <p>
          Select an event to see its details, <strong>Mark done</strong> where it applies, or open it in the part of Daylinka it came from.
        </p>

        <h2 id="export">Export to another calendar</h2>
        <ol>
          <li>Move to the dates you want and turn on the sources you want to include.</li>
          <li>
            Select <strong>Export .ics</strong>. Daylinka downloads a file named for the date range, such as daylinka-calendar-2026-10-26-to-2026-11-01.ics.
          </li>
          <li>
            Import the file in your other calendar app. Most have an import option in their settings, often under a heading like “Import and
            export”.
          </li>
        </ol>
        <Note tone="info" title="An export is a snapshot.">
          The file holds the events as they were when you exported them. Export again after changes; it isn’t a live subscription.
        </Note>
      </>
    ),
  },
]
