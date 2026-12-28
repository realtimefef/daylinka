import { CONTACT } from '../../contact'
import { ArticleLink, Note, Path, TableWrap, To } from './parts'
import type { HelpArticle } from './types'

export const ACCOUNT: HelpArticle[] = [
  {
    slug: 'change-your-time-zone',
    category: 'account-and-billing',
    title: 'Change your display time zone',
    summary: 'Daylinka shows every time in one zone you choose. New accounts start on GMT+0; here’s how to switch and what changes.',
    updated: '2026-10-22',
    popular: true,
    keywords: 'time zone timezone tz utc gmt offset wrong time hour off daylight saving dst local time clock settings profile',
    related: ['availability-and-status', 'calendar-and-ics-export', 'sync-across-devices'],
    body: (
      <>
        <p>
          Every time in Daylinka, from the day dial and calendar to bot schedules and report deadlines, is shown in one display time zone that you
          choose. New accounts start on <strong>GMT+0 (UTC)</strong>, so if times look a few hours off, this is the setting to change.
        </p>

        <h2 id="change">Change your time zone</h2>
        <ol>
          <li>
            Go to <Path items={['Settings', 'Profile and notifications']} />.
          </li>
          <li>
            Open <strong>Time zone</strong>. Each zone is listed with its offset from GMT, such as “(GMT+09:00) Asia/Tokyo”, sorted from west to
            east, with UTC first.
          </li>
          <li>
            Choose your zone. Daylinka notes that every time will switch to it and that the page reloads when you save.
          </li>
          <li>
            Select <strong>Save profile</strong>.
          </li>
        </ol>
        <p>
          The page reloads and a message confirms the change, for example “Times now show in GMT+09:00 (Asia/Tokyo).” Daylinka reloads so that no
          screen ever mixes two time zones.
        </p>
        <p>
          You can also choose a zone when you create your account, in the <strong>Time zone</strong> field on the sign-up page.
        </p>

        <h2 id="what-changes">What changes, and what doesn’t</h2>
        <ul>
          <li>
            <strong>Changes:</strong> how every time and date is shown to you, what “today” means for your planner and reports, and how times you type
            are read, such as a session at 09:00.
          </li>
          <li>
            <strong>Doesn’t change:</strong> when things actually happen. Daylinka stores moments in time, so a session at 14:00 GMT+0 shows as 23:00 for
            a teammate in Tokyo and both of you join at the same moment.
          </li>
        </ul>

        <h2 id="daylight-saving">Daylight saving time</h2>
        <p>
          Choose a city zone, such as Europe/London or America/New_York, rather than a fixed offset. City zones follow daylight saving changes
          automatically. The offsets in the list are today’s offsets, so they shift by an hour when the clocks change.
        </p>

        <h2 id="devices">On other devices</h2>
        <p>
          With an account on a Daylinka server, your time zone is saved to your account and follows you. If you change it on one device, your other
          devices reload with the new zone the next time they connect to the server.
        </p>

        <h2 id="teammates">Teammates’ local time</h2>
        <p>
          Your display zone is personal. Teammates’ local times in People and Messages come from the time zone on each person’s profile, so ask them to
          keep it current.
        </p>
        <Note tone="info" title="Times still look wrong?">
          Check that your computer’s clock is set automatically. Daylinka converts from your device’s clock, so a clock that’s a few minutes out makes
          everything a few minutes out.
        </Note>
      </>
    ),
  },
  {
    slug: 'appearance-and-notifications',
    category: 'account-and-billing',
    title: 'Switch to dark mode and choose your notifications',
    summary: 'Use light, dark or your system’s theme, and decide which updates reach you and where.',
    updated: '2026-09-30',
    keywords: 'dark mode light mode theme appearance match system night notifications email push bell preferences profile name username phone email change',
    related: ['change-your-time-zone', 'find-your-way-around', 'keyboard-shortcuts'],
    body: (
      <>
        <p>Your profile settings cover how Daylinka looks and which updates you hear about.</p>

        <h2 id="theme">Light, dark or match system</h2>
        <p>
          Select the sun or moon button in the top bar, or go to <Path items={['Settings', 'Profile and notifications']} /> and find{' '}
          <strong>Appearance</strong>. Choose <strong>Light</strong>, <strong>Dark</strong> or <strong>Match system</strong>. Match system is the
          default and follows your device, switching when your computer does.
        </p>
        <p>
          The theme is saved on each device rather than in your account, so your phone can be dark while your desktop stays light. The sidebar and
          video rooms stay dark in both themes so video and controls stand out.
        </p>

        <h2 id="notifications">Choose your notifications</h2>
        <p>
          In the <strong>Notifications</strong> panel, each kind of update has an <strong>Email</strong> and a <strong>Push</strong> switch:
        </p>
        <ul>
          <li>Meetings and invites</li>
          <li>Bot runner</li>
          <li>Cloud PCs</li>
          <li>Due dates</li>
          <li>Tracker nudges</li>
          <li>Billing</li>
        </ul>
        <p>Everything starts on except email for tracker nudges.</p>
        <Note tone="info" title="Where notifications arrive today.">
          In this version Daylinka delivers notifications inside the app, in the bell in the top bar. Email and push delivery aren’t connected yet; your
          choices here are saved for when they are.
        </Note>

        <h2 id="profile">Your profile</h2>
        <p>
          In the <strong>Profile</strong> panel you can change your <strong>Full name</strong>, <strong>Username</strong> (people find you by it when
          they invite you), <strong>Phone number</strong>, <strong>Time zone</strong> and <strong>Default workspace mode</strong>. The buttons stay
          disabled until you change something; select <strong>Save profile</strong> when you’re done.
        </p>

        <h2 id="email">Change your sign-in email</h2>
        <p>
          The <strong>Sign-in email</strong> panel shows your current address. Because email delivery isn’t connected yet, the verification link
          can’t reach you. To change the email on an account on a Daylinka server, write to {CONTACT.supportEmail} from your current address.
        </p>
      </>
    ),
  },
  {
    slug: 'plans-and-billing',
    category: 'account-and-billing',
    title: 'Plans, billing and invoices',
    summary: 'What each plan costs, how to change plans, and where to find usage and invoices.',
    updated: '2026-10-06',
    keywords: 'pricing plans free personal business enterprise price cost upgrade downgrade change plan billing invoice card payment receipt students',
    related: ['cloud-pc-costs-snapshots-resize', 'invite-people-and-manage-roles', 'create-an-account'],
    body: (
      <>
        <p>
          Your plan belongs to the workspace. You’ll find it, with usage and invoices, in{' '}
          <Path items={['Settings', 'Plan and billing']} />.
        </p>

        <h2 id="plans">Plans</h2>
        <TableWrap min={460}>
          <table>
            <thead>
              <tr>
                <th>Plan</th>
                <th>Price</th>
                <th>Who it’s for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Free</td>
                <td className="tnum">$0</td>
                <td>Students. New student workspaces start here.</td>
              </tr>
              <tr>
                <td>Personal</td>
                <td className="tnum">$8 a month</td>
                <td>One person organizing work and home</td>
              </tr>
              <tr>
                <td>Business</td>
                <td className="tnum">$18 per member a month</td>
                <td>Teams, with single sign-on settings</td>
              </tr>
              <tr>
                <td>Enterprise</td>
                <td>Custom</td>
                <td>Larger organizations with security reviews</td>
              </tr>
            </tbody>
          </table>
        </TableWrap>
        <p>
          See <To to="/pricing">Pricing</To> for everything each plan includes, or <To to="/company/contact">contact sales</To> about Enterprise.
        </p>

        <h2 id="change">Change your plan</h2>
        <ol>
          <li>
            Go to <Path items={['Settings', 'Plan and billing']} />.
          </li>
          <li>
            Select <strong>Change plan</strong> and pick the new plan. It takes effect straight away.
          </li>
        </ol>
        <p>
          On a workspace hosted on a Daylinka server, only the owner or an admin can change the plan for everyone.
        </p>

        <h2 id="usage">Usage and invoices</h2>
        <p>
          The billing tab shows usage bars, spend over the last six months, the card on file and a list of invoices you can download.
        </p>
        <Note tone="warn" title="Payments aren’t processed in this version.">
          Changing plans takes effect right away and nothing is charged. The card, spend chart and invoices on the billing tab are examples so you can
          see how billing will look.
        </Note>

        <h2 id="compute">Cloud PCs and the bot runner</h2>
        <p>
          Cloud PCs show their own monthly estimate, based on size and how many hours they’re on, separately from your plan. See{' '}
          <ArticleLink slug="cloud-pc-costs-snapshots-resize">Estimate costs, take snapshots and resize a PC</ArticleLink> for how it’s worked out and
          how a power schedule brings it down.
        </p>

        <h2 id="students">Students</h2>
        <p>
          Student workspaces start on the Free plan, which covers classes, assignments, exams, grades, the planner and the tracker.
          If a student joins a team’s workspace through an invite link, that workspace’s plan applies.
        </p>

        <h2 id="questions">Billing questions</h2>
        <p>
          Write to {CONTACT.supportEmail} or use the <To to="/support/contact">contact form</To> with the topic set to billing. We reply{' '}
          {CONTACT.supportResponse}.
        </p>
      </>
    ),
  },
  {
    slug: 'sync-across-devices',
    category: 'account-and-billing',
    title: 'Sync your work across devices',
    summary: 'How Daylinka saves on your device first, syncs through the Daylinka server, and what’s shared with your workspace or kept private.',
    updated: '2026-10-19',
    popular: true,
    keywords: 'sync syncing offline server saved on this device synced conflict last write wins shared private workspace data devices retry connection sync now',
    related: ['invite-people-and-manage-roles', 'change-your-time-zone', 'export-your-data'],
    body: (
      <>
        <p>
          Daylinka saves every change on your device first, so it works even without a connection. When your workspace uses the Daylinka server, those
          changes also sync to the server and reach your other devices and your teammates live.
        </p>

        <h2 id="indicator">Read the sync indicator</h2>
        <p>The indicator in the top bar shows one of three states:</p>
        <ul>
          <li>
            <strong>Synced</strong>: your changes are on the server.
          </li>
          <li>
            <strong>Syncing</strong>: changes are on their way.
          </li>
          <li>
            <strong>Saved on this device</strong>: no server is available, or you’re using an account stored in this browser. Your work is safe here
            but isn’t reaching other devices.
          </li>
        </ul>
        <p>
          Select it for <strong>Retry connection</strong> and <strong>Sync settings</strong>. If your session ended, you’ll see{' '}
          <strong>Sign in again</strong> instead. Daylinka checks for the server every 30 seconds and reconnects on its own.
        </p>

        <h2 id="how">How changes travel</h2>
        <ol>
          <li>You make a change. It’s saved on your device immediately.</li>
          <li>About a second after you stop, Daylinka sends that area of your workspace to the server.</li>
          <li>The server tells your other open tabs and devices, and anyone else who shares that area, and they fetch the new version.</li>
        </ol>
        <p>If you’re offline, changes wait on your device and go up with the next change or the next sync.</p>

        <h2 id="shared-private">What’s shared and what’s private</h2>
        <TableWrap min={480}>
          <table>
            <thead>
              <tr>
                <th>Shared with your workspace</th>
                <th>Private to you</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>People, team tasks, messages, daily reports, automations, Meet rooms and sessions, bots and cloud PCs, workspace settings</td>
                <td>Manager, tracker, daily planner, assistant conversations and notifications</td>
              </tr>
            </tbody>
          </table>
        </TableWrap>
        <p>Your theme and your sign-in stay on each device and are never stored on the server.</p>

        <h2 id="conflicts">When two people edit at once</h2>
        <p>
          The most recent save wins. If you and a teammate change the same area within a second or two of each other, such as both editing team tasks,
          the later save replaces the earlier one. It’s rare in practice, but for big changes, give each other a heads-up in Messages.
        </p>

        <h2 id="settings">Server and sync settings</h2>
        <p>
          <Path items={['Settings', 'Server and sync']} /> shows the connection (server, server version, assistant model, live updates and last
          synced), your account and workspace, and your role. Select <strong>Sync now</strong> to pull everything from the server, or{' '}
          <strong>Retry connection</strong> if it’s offline. If you started with an account in this browser and a server is now running, you can{' '}
          <strong>Create a server account</strong> from here.
        </p>

        <h2 id="limits">Good to know</h2>
        <ul>
          <li>Guests can see shared workspace data but can’t change it.</li>
          <li>
            Each area of a workspace can hold up to 2 MB. If one gets too big to sync, Daylinka says so; archive or delete old items to make room.
          </li>
          <li>Signing in to a different account on the same device clears the previous account’s data from that device first.</li>
        </ul>
        <Note tone="info" title="Running your own server?">
          The <To to="/docs">developer docs</To> explain how sync works under the hood. See <ArticleLink slug="export-your-data">Export your data</ArticleLink>{' '}
          for backups.
        </Note>
      </>
    ),
  },
]
