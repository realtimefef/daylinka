import { ArticleLink, Note, TableWrap, To } from './parts'
import type { HelpArticle } from './types'

export const BOTS_AUTOMATIONS: HelpArticle[] = [
  {
    slug: 'deploy-a-bot',
    category: 'bots-and-automations',
    title: 'Deploy a bot with the six-step wizard',
    summary: 'Pick a template, point Daylinka at your code, choose a runtime and schedule, set resources and give the bot an owner.',
    updated: '2026-10-10',
    popular: true,
    keywords: 'bot runner deploy discord telegram slack scraper scheduled job webhook runtime node python go docker environment variables secrets memory cpu region owner',
    related: ['bot-schedules', 'bot-alerts-logs-rollback', 'create-an-automation'],
    body: (
      <>
        <p>
          The <To to="/app/bots">Bot runner</To> keeps bots and scheduled jobs running with an owner and alerts for each one. Select{' '}
          <strong>Deploy bot</strong> to start the wizard. It has six steps, and you can go <strong>Back</strong> at any point.
        </p>
        <Note tone="warn" title="Bot hosting is a preview in this version.">
          Daylinka walks through the full deploy flow and tracks each bot’s status, owner, alerts and history, but it doesn’t download or run your code
          yet. Builds, logs and metrics are generated in your browser and only move while Daylinka is open.
        </Note>

        <h2 id="template">Step 1: Template</h2>
        <p>
          Choose what you’re deploying: <strong>Discord bot</strong>, <strong>Telegram bot</strong>, <strong>Slack app</strong>,{' '}
          <strong>Web scraper</strong>, <strong>Scheduled job</strong>, <strong>API or webhook</strong>, <strong>Trading bot</strong> or{' '}
          <strong>Custom</strong>. The template fills in sensible defaults for the next steps.
        </p>

        <h2 id="code">Step 2: Name and code</h2>
        <ul>
          <li>
            Give it a <strong>Bot name</strong> that no other bot in the workspace uses.
          </li>
          <li>
            Under <strong>Where the code comes from</strong>, choose <strong>Git repository</strong> (with a repository URL and branch),{' '}
            <strong>Upload a file</strong> or <strong>Starter template</strong>.
          </li>
          <li>
            Pick the <strong>Runtime</strong>: Node.js 22, Python 3.13, Go 1.24 or a Docker image, and check the <strong>Start command</strong>.
          </li>
        </ul>

        <h2 id="schedule">Step 3: Schedule</h2>
        <p>
          Choose <strong>Always on</strong> for bots that listen all the time, or <strong>On a schedule</strong> for jobs that run and finish. See{' '}
          <ArticleLink slug="bot-schedules">Schedule a bot</ArticleLink> for every option.
        </p>

        <h2 id="resources">Step 4: Variables and resources</h2>
        <ul>
          <li>
            Add <strong>Environment variables</strong> such as tokens and URLs. Mark tokens and passwords as secret so they’re hidden after you deploy.
          </li>
          <li>
            Choose <strong>Memory</strong> (256 MB to 4 GB), <strong>CPU share</strong> (0.25 to 2 vCPU) and a <strong>Region</strong> close to the
            service your bot talks to.
          </li>
        </ul>

        <h2 id="owner">Step 5: Owner and alerts</h2>
        <p>
          Every bot needs an <strong>Owner</strong>, the person who gets paged when it fails. Add anyone else under{' '}
          <strong>Who else gets alerted</strong>. <strong>Post failures to #alerts</strong> is on by default so the team sees problems too. Tags help
          you filter the list later.
        </p>

        <h2 id="review">Step 6: Review and deploy</h2>
        <p>
          Check the summary, use <strong>Edit</strong> on any row to change it, then select <strong>Deploy bot</strong>. You can watch the progress
          or choose <strong>Continue in background</strong>, then <strong>Open bot</strong> when it’s ready.
        </p>

        <h2 id="statuses">Bot statuses</h2>
        <TableWrap>
          <table>
            <thead>
              <tr>
                <th>Status</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Building, Starting</td>
                <td>A deploy or restart is in progress</td>
              </tr>
              <tr>
                <td>Running</td>
                <td>An always-on bot is up</td>
              </tr>
              <tr>
                <td>Scheduled</td>
                <td>A scheduled job is waiting for its next run</td>
              </tr>
              <tr>
                <td>Recovered</td>
                <td>The bot crashed and restarted itself</td>
              </tr>
              <tr>
                <td>Failed</td>
                <td>The bot is down and its owner was alerted</td>
              </tr>
              <tr>
                <td>Stopped</td>
                <td>Someone stopped it on purpose</td>
              </tr>
            </tbody>
          </table>
        </TableWrap>
        <p>
          In the list, filter by status (<strong>Running</strong>, <strong>Needs attention</strong>, <strong>Stopped</strong>), owner or tag, or
          select several bots to <strong>Restart</strong>, <strong>Stop</strong> or <strong>Assign owner</strong> together.
        </p>
      </>
    ),
  },
  {
    slug: 'bot-schedules',
    category: 'bots-and-automations',
    title: 'Schedule a bot: set times, intervals or cron',
    summary: 'Run a job at set times each day, every few hours, or on a custom cron expression, with retries and a next-run preview.',
    updated: '2026-09-14',
    keywords: 'cron expression schedule interval every hours daily time retry next run crontab scheduled job minute hour weekday',
    related: ['deploy-a-bot', 'bot-alerts-logs-rollback', 'calendar-and-ics-export'],
    body: (
      <>
        <p>
          You choose a bot’s schedule in step 3 of the deploy wizard. Schedules use your display time zone, and the wizard previews the next run so
          you can check it before you deploy.
        </p>

        <h2 id="always-on">Always on</h2>
        <p>
          For bots that listen for messages or requests. Keep <strong>Restart automatically if it crashes</strong> turned on so a crash brings the
          bot straight back, with a “Recovered” status and an alert to its owner.
        </p>

        <h2 id="daily">Daily at set times</h2>
        <p>
          Choose <strong>On a schedule</strong>, then <strong>Daily at set times</strong>. Select <strong>Add a time</strong> for each run, up to 8
          a day.
        </p>

        <h2 id="interval">Every few hours</h2>
        <p>
          Choose <strong>Every few hours</strong>, pick how often under <strong>Run every</strong> (every hour, or every 2, 3, 4, 6, 8 or 12 hours)
          and set the <strong>First run of the day</strong>.
        </p>

        <h2 id="cron">Custom cron</h2>
        <p>
          Choose <strong>Custom cron</strong> and enter a five-field <strong>Cron expression</strong>: minute, hour, day of the month, month and day
          of the week. You can use lists (<code>1,15</code>), ranges (<code>1-5</code>), steps (<code>*/6</code>) and names such as <code>mon</code>{' '}
          or <code>jan</code>.
        </p>
        <TableWrap>
          <table>
            <thead>
              <tr>
                <th>Expression</th>
                <th>Runs</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>0 9 * * 1-5</code>
                </td>
                <td>09:00 on weekdays</td>
              </tr>
              <tr>
                <td>
                  <code>*/15 * * * *</code>
                </td>
                <td>Every 15 minutes</td>
              </tr>
              <tr>
                <td>
                  <code>0 */6 * * *</code>
                </td>
                <td>Every 6 hours, on the hour</td>
              </tr>
              <tr>
                <td>
                  <code>30 6 1 * *</code>
                </td>
                <td>06:30 on the first of each month</td>
              </tr>
              <tr>
                <td>
                  <code>0 18 * * fri</code>
                </td>
                <td>18:00 every Friday</td>
              </tr>
            </tbody>
          </table>
        </TableWrap>
        <Note tone="info" title="Two schedules Daylinka won’t accept.">
          Anything that runs more often than every 5 minutes, and expressions that would never run, such as the 31st of February. The wizard explains
          what to change.
        </Note>

        <h2 id="runs">Run length and retries</h2>
        <p>
          Tell Daylinka how long a run usually takes under <strong>Each run takes about</strong> (5, 15 or 30 minutes, or 1 or 2 hours). Turn on{' '}
          <strong>Retry a failed run</strong> so a run that fails is tried again.
        </p>

        <h2 id="calendar">See runs on your calendar</h2>
        <p>
          Scheduled runs appear on the Today page’s day dial and, in week and day views, on the <To to="/app/calendar">calendar</To> under{' '}
          <strong>Bot runs</strong>.
        </p>
      </>
    ),
  },
  {
    slug: 'bot-alerts-logs-rollback',
    category: 'bots-and-automations',
    title: 'Handle bot alerts, logs, metrics and rollbacks',
    summary: 'Route failures to the right people, read and download logs, watch CPU and memory, and roll back a bad deploy.',
    updated: '2026-09-07',
    keywords: 'bot alerts crash failure owner alert routing logs download metrics cpu memory redeploy rollback roll back restart stop test crash',
    related: ['deploy-a-bot', 'bot-schedules', 'create-an-automation'],
    body: (
      <>
        <p>
          Open any bot in the <To to="/app/bots">Bot runner</To> to see its drawer, with <strong>Start</strong> or <strong>Stop</strong>,{' '}
          <strong>Restart</strong> and <strong>Message owner</strong> at the top and five tabs below.
        </p>

        <h2 id="alerts">Who gets alerted</h2>
        <p>
          When a bot fails, its owner and everyone on its alert list get a notification, and the failure is posted in #alerts if that option is on.
          The <strong>By owner</strong> tab shows <strong>Alert routing</strong> and <strong>Who owns what</strong>, so you can spot bots with no
          owner or one person carrying too many.
        </p>
        <p>
          To check that the right people hear about a failure, open the bot’s <strong>Settings</strong> tab and select{' '}
          <strong>Send a test crash</strong>.
        </p>

        <h2 id="logs">Logs</h2>
        <ul>
          <li>
            Set a <strong>Minimum level</strong> to hide routine lines, and use <strong>Search logs</strong> to find an error.
          </li>
          <li>
            <strong>Pause</strong> stops the log from scrolling while you read; <strong>Follow</strong> picks it up again. Neither affects the bot.
          </li>
          <li>
            <strong>Download .log</strong> saves what’s on screen as a file.
          </li>
        </ul>

        <h2 id="metrics">Metrics</h2>
        <p>
          The <strong>Metrics</strong> tab charts CPU and memory for the last 30 minutes. Memory that keeps climbing usually means a leak; a bot that
          sits at its CPU share may need a bigger share.
        </p>

        <h2 id="deploys">Redeploy and roll back</h2>
        <ol>
          <li>
            Open the <strong>Deploys</strong> tab to see every version.
          </li>
          <li>
            Select <strong>Redeploy</strong> to ship again, with a short message that says why.
          </li>
          <li>
            If the latest version misbehaves, select <strong>Roll back</strong> on an earlier version, then <strong>Roll back to v4</strong> (or
            whichever version you picked) to confirm.
          </li>
        </ol>

        <h2 id="settings">Settings</h2>
        <p>
          The <strong>Settings</strong> tab lets you rename the bot, edit variables (saving them restarts a running bot), change crash handling, the
          owner, alerts and tags, or delete the bot.
        </p>
        <Note tone="info" title="Automate the follow-up.">
          The <strong>Bot failure alerts</strong> automation template posts in #alerts and notifies the owner the moment a bot fails, and the{' '}
          <strong>Restart a bot</strong> action can bring it back. See <ArticleLink slug="create-an-automation">Create an automation</ArticleLink>.
        </Note>
      </>
    ),
  },
  {
    slug: 'create-an-automation',
    category: 'bots-and-automations',
    title: 'Create an automation',
    summary: 'Start from a template or from scratch, choose a time or an event, add up to five steps and check the run log.',
    updated: '2026-10-14',
    popular: true,
    keywords: 'automations rules workflow trigger event schedule action reminder summary template run log skipped paused run now placeholders',
    related: ['review-team-reports', 'bot-alerts-logs-rollback', 'assign-and-track-team-tasks'],
    body: (
      <>
        <p>
          <To to="/app/automations">Automations</To> are rules that do routine team work for you: remind people, post summaries, open tasks and
          restart bots.
        </p>

        <h2 id="templates">Start from a template</h2>
        <p>
          Select <strong>Create automation</strong> and pick a template, or <strong>Start from scratch</strong>. The templates are:
        </p>
        <ul>
          <li>
            <strong>Daily report reminder</strong>: on weekdays at 10:30, messages everyone who hasn’t sent today’s report
          </li>
          <li>
            <strong>Daily summary to #general</strong>: posts the day’s reports, finished work and open blockers at 18:00
          </li>
          <li>
            <strong>Bot failure alerts</strong>: posts in #alerts and notifies the bot’s owner as soon as it fails
          </li>
          <li>
            <strong>Overdue follow-ups</strong>: opens a follow-up task for the assignee’s manager when a task is a day overdue
          </li>
          <li>
            <strong>Weekly team digest</strong>: posts a summary of the week in #general every Friday at 16:00
          </li>
          <li>
            <strong>Session heads-up</strong>: tells the room owner 10 minutes before a session starts
          </li>
        </ul>

        <h2 id="when">Choose when it runs</h2>
        <p>
          Give it a <strong>Name</strong>, a <strong>Description</strong> and an <strong>Owner</strong>. Under <strong>When</strong>, choose:
        </p>
        <ul>
          <li>
            <strong>At a set time</strong>, with a time and the days of the week, or
          </li>
          <li>
            <strong>When something happens</strong>: a bot fails, daily reports are missing after the due time, a team task is past its due date, a
            team task is marked done, a cloud PC stops, or a session starts in 10 minutes.
          </li>
        </ul>

        <h2 id="then">Add steps</h2>
        <p>
          Under <strong>Then</strong>, select <strong>Add a step</strong> up to five times. Each step can send a notification, post in a channel, send
          a direct message, create a team task, restart a bot or post the team summary.
        </p>
        <p>
          Messages can go to people who haven’t sent today’s report, the person the event is about, or that person’s manager. In the text, use{' '}
          <code>{'{name}'}</code>, <code>{'{subject}'}</code>, <code>{'{people}'}</code>, <code>{'{date}'}</code> and <code>{'{time}'}</code>,
          and Daylinka fills them in. <strong>In plain words</strong> reads the whole rule back to you before you save.
        </p>

        <h2 id="manage">Pause, test and review</h2>
        <ul>
          <li>Use the switch on each row to pause or resume an automation.</li>
          <li>
            <strong>Run now</strong> runs it once immediately, which is the quickest way to test it.
          </li>
          <li>
            The row menu has <strong>Edit</strong>, <strong>Duplicate</strong> (the copy starts paused) and <strong>Delete</strong>.
          </li>
          <li>
            The <strong>Run log</strong> lists every run as Succeeded, Failed or Skipped, and you can filter it by automation.
          </li>
        </ul>

        <h2 id="when-they-run">When automations actually run</h2>
        <p>
          Automations run in the browser, checking every 30 seconds while Daylinka is open in at least one tab. Tabs in the same browser take turns, so a
          rule doesn’t fire twice.
        </p>
        <Note tone="warn" title="Keep Daylinka open for scheduled rules.">
          If Daylinka wasn’t open at a scheduled time and more than two hours have passed, the run is logged as skipped, for example “Skipped because
          Daylinka wasn’t open at 09:00”. Each automation also runs at most 6 times in 10 minutes, so a busy event can’t flood the team.
        </Note>
      </>
    ),
  },
]
