import { ArticleLink, Keys, Note, TableWrap, To } from './parts'
import type { HelpArticle } from './types'

export const TASKS_REPORTS: HelpArticle[] = [
  {
    slug: 'assign-and-track-team-tasks',
    category: 'tasks-and-reports',
    title: 'Assign and track team tasks',
    summary: 'Create tasks, assign owners, move work across the board, reassign by person and keep the conversation in comments.',
    updated: '2026-10-07',
    popular: true,
    keywords: 'team tasks board kanban list assign assignee priority status due date estimate labels project comments KAI overdue',
    related: ['people-directory-and-workload', 'review-team-reports', 'create-an-automation'],
    body: (
      <>
        <p>
          <To to="/app/tasks">Team tasks</To> is where shared work lives. Each task gets a key such as KAI-142 that you can mention in messages and
          reports.
        </p>

        <h2 id="create">Create and assign a task</h2>
        <ol>
          <li>
            Select <strong>New task</strong>, use the plus button at the top of a board column, or choose <strong>Assign a team task</strong> in the
            command palette.
          </li>
          <li>
            Give it a <strong>Title</strong> and, if useful, a <strong>Description</strong>.
          </li>
          <li>
            Choose the <strong>Assignee</strong>, <strong>Status</strong>, <strong>Priority</strong> and <strong>Due date</strong>. Add an{' '}
            <strong>Estimate in hours</strong> so it counts toward the person’s workload.
          </li>
          <li>
            Pick a <strong>Project</strong> (or <strong>New project…</strong>) and add <strong>Labels</strong>, pressing <Keys keys={['Enter']} /> or
            a comma after each.
          </li>
          <li>
            Select <strong>Create task</strong>.
          </li>
        </ol>
        <p>
          When you assign someone else, they get a notification. The option to send them a direct message about it is on by default.
        </p>

        <h2 id="statuses">Statuses and priorities</h2>
        <p>
          Tasks move through <strong>Backlog</strong>, <strong>To do</strong>, <strong>In progress</strong>, <strong>In review</strong> and{' '}
          <strong>Done</strong>. Priorities are Urgent, High, Medium and Low. Board columns sort by priority, then by due date, so the most pressing
          work is always on top.
        </p>

        <h2 id="views">Board, list and by person</h2>
        <ul>
          <li>
            <strong>Board</strong>: drag cards between columns, or use a card’s menu and choose <strong>Move to another column</strong>. The Done
            column shows the latest 12 cards with a link to show the rest.
          </li>
          <li>
            <strong>List</strong>: sort by key, title, assignee, status, priority, due date, estimate or project.
          </li>
          <li>
            <strong>By person</strong>: one row per person, plus Unassigned, with a workload bar. Drag a card into someone’s row to reassign it.
          </li>
        </ul>
        <p>
          The quick filters <strong>All</strong>, <strong>Mine</strong>, <strong>Unassigned</strong> and <strong>Overdue</strong> show counts, and
          you can narrow further by person, project, priority, label or due date. The summary tiles at the top count open work, what’s due this week,
          what’s overdue and what was completed in the last 7 days.
        </p>

        <h2 id="details">Edit and comment</h2>
        <p>
          Select a task to open it. Change any field and select <strong>Save changes</strong>. Under <strong>Comments</strong>, write in{' '}
          <strong>Add a comment</strong> and select <strong>Post comment</strong>, or press <Keys keys={['Ctrl', 'Enter']} />.
        </p>
        <Note tone="info" title="Comments don’t notify anyone.">
          To make sure someone sees a comment, mention the task key in a message to them.
        </Note>

        <h2 id="delete">Delete a task</h2>
        <p>
          Open the task, select <strong>Delete task</strong> and confirm. Deleting can’t be undone, so consider moving finished work to Done instead.
        </p>
      </>
    ),
  },
  {
    slug: 'write-your-daily-report',
    category: 'tasks-and-reports',
    title: 'Write and send your daily report',
    summary: 'Draft a report from your own activity, say what got done, what’s next and what’s in your way, and keep your streak going.',
    updated: '2026-10-03',
    popular: true,
    keywords: 'daily report standup check-in done next blockers mood hours worked draft from activity streak due',
    related: ['review-team-reports', 'use-the-assistant', 'plan-your-day'],
    body: (
      <>
        <p>
          A daily report takes about two minutes: what you got done, what’s next and anything blocking you. <To to="/app/reports">Daily reports</To>{' '}
          shows <strong>Due</strong> in the sidebar until you’ve sent today’s.
        </p>

        <h2 id="draft">Start from your activity</h2>
        <p>
          On the <strong>Write my report</strong> tab, select <strong>Draft from my activity</strong>. Daylinka fills in team tasks you finished today or
          yesterday, today’s focus sessions, time blocks you completed and the meetings you joined. Edit the draft so it reads the way you’d say it.
          If you haven’t done anything Daylinka can see yet, it tells you there’s no activity for today.
        </p>

        <h2 id="fields">Fill in the report</h2>
        <ul>
          <li>
            <strong>What got done</strong> (required)
          </li>
          <li>
            <strong>What’s next</strong>
          </li>
          <li>
            <strong>Blockers</strong>, for anything you need help with
          </li>
          <li>
            <strong>How did today feel?</strong>, from Rough to Great
          </li>
          <li>
            <strong>Hours worked</strong>, from 0 to 24 (required)
          </li>
          <li>
            <strong>Linked team tasks</strong>, to connect the report to the work
          </li>
        </ul>
        <p>
          Select <strong>Submit report</strong>. The panel shows the time it’s due by, which your team sets in Report settings.
        </p>

        <h2 id="update">Change a report you’ve sent</h2>
        <p>
          You send one report a day. To change it, edit the fields and select <strong>Update report</strong>. The new version replaces the earlier
          one.
        </p>

        <h2 id="streak">Your streak</h2>
        <p>
          The side panel shows your current streak and your recent reports. Days your team doesn’t expect reports, such as weekends by default, don’t
          break a streak.
        </p>

        <h2 id="assistant">Let the assistant draft it</h2>
        <p>
          Ask the assistant to “Draft my daily report”. It fills in the form for you to review. If you ask it to submit, it shows a confirmation card
          first. See <ArticleLink slug="use-the-assistant">Ask the assistant to plan, create and report</ArticleLink>.
        </p>
      </>
    ),
  },
  {
    slug: 'review-team-reports',
    category: 'tasks-and-reports',
    title: 'Review team reports and clear blockers',
    summary: 'See who has reported, turn blockers into tasks, nudge people who haven’t sent theirs, export the day and set the team’s schedule.',
    updated: '2026-09-18',
    keywords: 'team reports manager review blockers remind late not sent export markdown csv summary general settings due time history heatmap',
    related: ['write-your-daily-report', 'understand-analytics', 'create-an-automation'],
    body: (
      <>
        <p>
          The <strong>Team</strong> tab in <To to="/app/reports">Daily reports</To> shows one day of reports for the whole team. Use the arrows to move
          between days, or <strong>Today</strong> to come back.
        </p>

        <h2 id="read">Read the day</h2>
        <p>
          The tiles count reports sent, reports not sent, blockers and the average mood. Reports with blockers are listed first. Use{' '}
          <strong>Expand all</strong> to read everything at once, and <strong>Comment</strong> on any report to reply.
        </p>

        <h2 id="blockers">Clear blockers</h2>
        <p>On a report with a blocker you have two options:</p>
        <ul>
          <li>
            <strong>Create task from blocker</strong> opens a team task titled “Unblock” with the person’s name and the blocker. It’s set to High
            priority, due tomorrow, labelled “blocker” and assigned to the person’s manager, or to you if they don’t have one.
          </li>
          <li>
            <strong>Message</strong> the person directly to sort it out.
          </li>
        </ul>

        <h2 id="missing">Follow up on missing reports</h2>
        <p>
          The <strong>Not sent</strong> panel lists who hasn’t reported, marked late once the due time has passed. Select <strong>Remind</strong> to
          send them a direct message. To remind people automatically, use the <strong>Daily report reminder</strong> automation template.
        </p>

        <h2 id="share">Share and export</h2>
        <ul>
          <li>
            <strong>Post summary to #general</strong> shares a short summary of the day with the team.
          </li>
          <li>
            <strong>Export</strong> downloads the day as Markdown or as a CSV file.
          </li>
        </ul>

        <h2 id="history">History</h2>
        <p>
          The <strong>History</strong> tab shows a 12-week heatmap of reports sent per day, the team’s submission rate, the longest current streak and
          a table with each person’s streak, submission rate, average mood and last report.
        </p>

        <h2 id="settings">Report settings</h2>
        <p>
          Select <strong>Report settings</strong> to choose the <strong>Due by</strong> time (10:30 by default), the{' '}
          <strong>Days reports are expected</strong> (Monday to Friday by default) and <strong>Who sends reports</strong>. Select{' '}
          <strong>Save settings</strong>.
        </p>
        <Note tone="warn" title="These settings apply to everyone.">
          Anyone in the workspace can change them, so agree on the schedule as a team. The due time uses each person’s display time zone.
        </Note>
      </>
    ),
  },
  {
    slug: 'understand-analytics',
    category: 'tasks-and-reports',
    title: 'Read your analytics and insights',
    summary: 'Pick a period and scope, read the plain-language insights, and understand delivery, time, people and systems numbers.',
    updated: '2026-09-25',
    keywords: 'analytics insights metrics charts delivery cycle time focus meetings capacity mood submission rate export csv print uptime',
    related: ['review-team-reports', 'assign-and-track-team-tasks', 'plan-your-day'],
    body: (
      <>
        <p>
          <To to="/app/analytics">Analytics</To> turns what already happens in Daylinka into a daily read on how work is going. Every number is worked
          out from your workspace’s own tasks, reports, planner, focus timer and Meet sessions. Daylinka doesn’t track anything outside the app.
        </p>

        <h2 id="period">Choose a period and scope</h2>
        <p>
          Under <strong>Date range</strong>, choose <strong>Today</strong>, <strong>7 days</strong>, <strong>30 days</strong> or{' '}
          <strong>90 days</strong>. Each range is compared with the period just before it, so “7 days” is compared with the 7 days before that. Under{' '}
          <strong>Whose activity</strong>, choose <strong>Me</strong> or <strong>Team</strong>.
        </p>

        <h2 id="insights">Insights</h2>
        <p>
          The <strong>Insights</strong> panel says what stands out, in sentences, grouped as <strong>Needs attention</strong>,{' '}
          <strong>Going well</strong> and <strong>Worth knowing</strong>. Each insight links to the place to act, such as the blockers, team tasks,
          the bot runner or the focus timer.
        </p>
        <p>
          The <strong>Daily summary</strong> describes one day at a time. Use <strong>Copy summary</strong> or <strong>Post to #general</strong> to
          share it.
        </p>

        <h2 id="panels">What each panel measures</h2>
        <TableWrap min={540}>
          <table>
            <thead>
              <tr>
                <th>Panel</th>
                <th>What it shows</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Delivery</td>
                <td>Team tasks completed and opened, the median time from start to done, and tasks per day</td>
              </tr>
              <tr>
                <td>Time</td>
                <td>Focus time from the focus timer, time in meetings, and hours planned in time blocks</td>
              </tr>
              <tr>
                <td>People</td>
                <td>Report submission rate, average mood, blockers raised, and open work against weekly capacity, with a row per person</td>
              </tr>
              <tr>
                <td>Systems</td>
                <td>Average bot uptime and crashes, and hours cloud PCs were on. These are estimates.</td>
              </tr>
            </tbody>
          </table>
        </TableWrap>
        <p>
          With <strong>Me</strong> selected, the People panel becomes <strong>You</strong> and shows only your own numbers.
        </p>

        <h2 id="export">Export and print</h2>
        <p>
          <strong>Export CSV</strong> downloads one row per day with tasks opened and completed, focus minutes, meeting minutes, time block hours,
          reports sent and expected, average mood and blockers. <strong>Print</strong> gives you a clean copy for a review meeting.
        </p>
        <Note tone="info" title="Numbers look low?">
          Analytics can only count what happens in Daylinka. Teams that log focus sessions, plan time blocks and send daily reports get the most useful
          picture.
        </Note>
      </>
    ),
  },
]
