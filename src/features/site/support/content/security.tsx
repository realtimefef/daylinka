import { CONTACT } from '../../contact'
import { ArticleLink, Note, Path, TableWrap, To } from './parts'
import type { HelpArticle } from './types'

export const SECURITY: HelpArticle[] = [
  {
    slug: 'invite-people-and-manage-roles',
    category: 'security-and-admin',
    title: 'Invite people and manage roles',
    summary: 'Create invite links for your workspace on the Daylinka server, choose each person’s role and change roles later.',
    updated: '2026-10-17',
    popular: true,
    keywords: 'invite link invitation add member join workspace role owner admin member guest permissions revoke expire change role admin access',
    related: ['sync-across-devices', 'review-the-audit-log', 'security-settings'],
    body: (
      <>
        <p>
          People join a workspace on the Daylinka server through an invite link. Owners and admins create links in{' '}
          <Path items={['Settings', 'Server and sync']} />, under <strong>Members</strong>. You need an account on the server and the server needs to
          be running.
        </p>

        <h2 id="invite">Create an invite link</h2>
        <ol>
          <li>
            Go to <Path items={['Settings', 'Server and sync']} /> and find <strong>Members</strong>.
          </li>
          <li>
            Enter the person’s <strong>Email address</strong> and choose a <strong>Role</strong>. Owners can invite admins, members and guests;
            admins can invite members and guests.
          </li>
          <li>
            Select <strong>Create invite link</strong>, then <strong>Copy</strong>.
          </li>
          <li>Send the link to the person yourself, by email or chat. Daylinka doesn’t send invitation emails.</li>
        </ol>
        <p>
          The link works for 7 days. If you create a new link for the same email address, the earlier one stops working, so the newest link is always
          the one that counts.
        </p>

        <h2 id="accept">What the invited person sees</h2>
        <p>
          The link opens the sign-up page with the heading “Join” and your workspace’s name. Their email is filled in and can’t be changed. They add
          their name and a password and select the join button to land in your workspace with the role you chose.
        </p>
        <Note tone="info" title="Invite links create new accounts.">
          Each account belongs to one workspace. If the person already has an account with that email, ask them for a different address to invite.
        </Note>

        <h2 id="pending">Pending invites</h2>
        <p>
          Unused links are listed under <strong>Pending invites</strong> with their expiry date. Select the remove button next to one to revoke it
          straight away.
        </p>

        <h2 id="roles">Roles</h2>
        <TableWrap min={560}>
          <table>
            <thead>
              <tr>
                <th>Role</th>
                <th>What they can do</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Owner</td>
                <td>
                  Everything an admin can do, plus invite admins and make or remove admins. The person who created the workspace. The owner’s role
                  can’t be changed.
                </td>
              </tr>
              <tr>
                <td>Admin</td>
                <td>
                  Invite members and guests, revoke invites, change members to guests and back, rename the workspace, change the plan and read the
                  server’s audit log.
                </td>
              </tr>
              <tr>
                <td>Member</td>
                <td>Use everything in the workspace and change shared work such as tasks, messages, reports and rooms.</td>
              </tr>
              <tr>
                <td>Guest</td>
                <td>
                  See shared workspace data without changing it. Their own manager, tracker and planner work as usual. Good for clients and
                  contractors.
                </td>
              </tr>
            </tbody>
          </table>
        </TableWrap>

        <h2 id="change-role">Change someone’s role</h2>
        <p>
          In the <strong>Members</strong> list, pick a new role next to the person. Nobody can change their own role, the owner’s role is locked, and
          only the owner can make someone an admin or change an admin’s role. Every change is recorded in the audit log.
        </p>

        <h2 id="remove">Removing access</h2>
        <p>
          Removing a member from a workspace on the server isn’t available in this version. To stop someone changing shared work right away, make them a
          guest, then <To to="/support/contact">contact support</To> to close the account.
        </p>
        <Note tone="info" title="Two kinds of member list.">
          The People directory and <Path items={['Settings', 'Team and data']} /> describe your team inside the app. The roles above, in{' '}
          <Path items={['Settings', 'Server and sync']} />, decide what each person can do on the server. See{' '}
          <ArticleLink slug="people-directory-and-workload">the people directory</ArticleLink>.
        </Note>
      </>
    ),
  },
  {
    slug: 'security-settings',
    category: 'security-and-admin',
    title: 'Single sign-on, two-step verification and API keys',
    summary: 'What the Security tab offers, what’s enforced today, and how Daylinka protects accounts on the server.',
    updated: '2026-10-11',
    keywords: 'sso single sign-on saml oidc openid connect okta azure entra google workspace two-step verification 2fa mfa api keys tokens devices sessions sign out security',
    related: ['invite-people-and-manage-roles', 'review-the-audit-log', 'export-your-data'],
    body: (
      <>
        <p>
          <Path items={['Settings', 'Security']} /> collects the settings that control how people sign in: single sign-on, two-step verification,
          signed-in devices and API keys.
        </p>
        <Note tone="warn" title="Saved, but not yet enforced at sign-in.">
          In this version, the Security tab saves your settings with the workspace but isn’t connected to sign-in yet: single sign-on, two-step codes
          and API keys aren’t checked, and the device list is an example. Accounts on the Daylinka server sign in with an email and password, protected
          as described at the end of this article.
        </Note>

        <h2 id="sso">Single sign-on</h2>
        <p>
          Single sign-on settings are available on the Business and Enterprise plans. On other plans the fields are shown but disabled.
        </p>
        <ol>
          <li>
            Choose the <strong>Protocol</strong>: <strong>SAML 2.0</strong> or <strong>OpenID Connect</strong>.
          </li>
          <li>
            Enter your company’s <strong>Email domain</strong>.
          </li>
          <li>
            Paste the <strong>Metadata URL</strong> (SAML) or <strong>Issuer URL</strong> (OpenID Connect) from your identity provider. It must start
            with https://.
          </li>
          <li>
            Turn on <strong>Require SSO for everyone</strong> if nobody should use a password, then select <strong>Save single sign-on</strong>.
          </li>
        </ol>

        <h2 id="two-step">Two-step verification</h2>
        <p>
          The <strong>Two-step verification</strong> switch shows whether it’s on for your account. Turning it on or off is recorded in the workspace
          activity log.
        </p>

        <h2 id="devices">Where you’re signed in</h2>
        <p>
          This list shows the devices signed in to your account, with <strong>This device</strong> marked. Select <strong>Sign out</strong> next to
          any device you don’t recognize.
        </p>

        <h2 id="api-keys">API keys</h2>
        <ol>
          <li>
            Select <strong>Create API key</strong>.
          </li>
          <li>
            Enter a <strong>Key name</strong> that says what it’s for and choose its <strong>Scopes</strong>: meet:read, meet:write, bots:read,
            bots:deploy or pcs:power.
          </li>
          <li>
            Select <strong>Create key</strong> and copy it straight away. The full key, starting with kai_live_, is only shown once.
          </li>
        </ol>
        <p>
          Select <strong>Revoke</strong> to retire a key you no longer use. The Daylinka server’s API uses session tokens instead; see{' '}
          <To to="/docs#authentication">Authentication in the developer docs</To>.
        </p>

        <h2 id="server-protection">How the server protects accounts</h2>
        <ul>
          <li>Passwords are hashed with scrypt and a random salt for each person. Nobody, including us, can read them.</li>
          <li>Sessions use random tokens. The server keeps only a fingerprint of each token, and sessions end after 30 days.</li>
          <li>After five failed sign-ins for one account from one network, sign-in pauses for 15 minutes.</li>
          <li>Sign-ins, failed sign-ins, sign-outs, invites and role changes are written to the server’s audit log.</li>
        </ul>
        <p>
          Read more on our <To to="/legal/security">security page</To>, or report a concern to {CONTACT.securityEmail}.
        </p>
      </>
    ),
  },
  {
    slug: 'review-the-audit-log',
    category: 'security-and-admin',
    title: 'Review the audit log',
    summary: 'See who signed in, who was invited and whose role changed, filter activity and export it as a CSV file.',
    updated: '2026-10-13',
    keywords: 'audit log activity history security events sign in failed login invite role change export csv admin compliance ip address',
    related: ['invite-people-and-manage-roles', 'security-settings', 'export-your-data'],
    body: (
      <>
        <p>Daylinka keeps two records of activity: the workspace activity log in Settings, and the audit log on the Daylinka server.</p>

        <h2 id="settings-log">The Audit log tab</h2>
        <p>
          Go to <Path items={['Settings', 'Audit log']} />. Filter by area (<strong>Everything</strong>, <strong>Access</strong>,{' '}
          <strong>Meet</strong>, <strong>Compute</strong>, <strong>Workspace</strong> or <strong>Billing</strong>) and search by person, action or
          target. <strong>Export CSV</strong> downloads the list as daylinka-audit-log.csv. The tab keeps the latest 200 events.
        </p>
        <Note tone="info" title="Use the server log as your record.">
          The Audit log tab is part of your workspace data, and in the demo workspace it’s filled with sample events. For a record that people in the
          workspace can’t edit, use the server’s audit log below.
        </Note>

        <h2 id="server-log">The server’s audit log</h2>
        <p>
          On a workspace hosted on a Daylinka server, owners and admins see <strong>Recent server activity</strong> in{' '}
          <Path items={['Settings', 'Server and sync']} />, with the 12 latest events. The server records:
        </p>
        <TableWrap min={480}>
          <table>
            <thead>
              <tr>
                <th>Event</th>
                <th>When it’s recorded</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>workspace.created</code>
                </td>
                <td>Someone signed up and created the workspace</td>
              </tr>
              <tr>
                <td>
                  <code>member.joined</code>
                </td>
                <td>Someone joined through an invite link</td>
              </tr>
              <tr>
                <td>
                  <code>auth.sign_in</code>
                </td>
                <td>Someone signed in or registered</td>
              </tr>
              <tr>
                <td>
                  <code>auth.sign_in_failed</code>
                </td>
                <td>A wrong password was entered for an account</td>
              </tr>
              <tr>
                <td>
                  <code>auth.sign_out</code>, <code>auth.sign_out_everywhere</code>
                </td>
                <td>Someone signed out of one device or all of them</td>
              </tr>
              <tr>
                <td>
                  <code>invite.created</code>, <code>invite.revoked</code>
                </td>
                <td>An invite link was created or revoked</td>
              </tr>
              <tr>
                <td>
                  <code>member.role_changed</code>
                </td>
                <td>Someone’s role changed, with the old and new role</td>
              </tr>
              <tr>
                <td>
                  <code>workspace.updated</code>
                </td>
                <td>The workspace was renamed or its plan changed</td>
              </tr>
            </tbody>
          </table>
        </TableWrap>
        <p>
          Each event has who did it, what it affected, the IP address and the time. The server keeps events for 180 days. To read more than the latest
          12, or to feed events into another tool, use the <To to="/docs#audit-log">audit log API</To>.
        </p>
      </>
    ),
  },
  {
    slug: 'export-your-data',
    category: 'security-and-admin',
    title: 'Export your data',
    summary: 'Where to download reports, analytics, money, calendar, logs and boards, and how to back up a self-hosted server.',
    updated: '2026-10-23',
    keywords: 'export download data backup csv markdown ics pdf png log json gdpr portability delete account database sqlite',
    related: ['review-the-audit-log', 'sync-across-devices', 'calendar-and-ics-export'],
    body: (
      <>
        <p>
          Daylinka doesn’t have a single export-everything button yet. Each part of the app exports its own data in a format other tools understand.
        </p>

        <h2 id="in-the-app">Exports in the app</h2>
        <TableWrap min={560}>
          <table>
            <thead>
              <tr>
                <th>What</th>
                <th>Where</th>
                <th>Format</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>A day of team reports</td>
                <td>Daily reports, Team tab, Export</td>
                <td>Markdown or CSV</td>
              </tr>
              <tr>
                <td>Analytics by day</td>
                <td>Analytics, Export CSV</td>
                <td>CSV</td>
              </tr>
              <tr>
                <td>Transactions for a month</td>
                <td>Tracker, Money tab, Export CSV</td>
                <td>CSV</td>
              </tr>
              <tr>
                <td>Calendar events</td>
                <td>Calendar, Export .ics</td>
                <td>iCalendar (.ics)</td>
              </tr>
              <tr>
                <td>Activity log</td>
                <td>Settings, Audit log, Export CSV</td>
                <td>CSV</td>
              </tr>
              <tr>
                <td>Bot logs</td>
                <td>Bot runner, a bot’s Logs tab, Download .log</td>
                <td>Text</td>
              </tr>
              <tr>
                <td>Whiteboard pages</td>
                <td>In a room, the whiteboard’s export options</td>
                <td>PNG or PDF</td>
              </tr>
              <tr>
                <td>Invoices to clients</td>
                <td>Manager, Invoices, print</td>
                <td>Print or PDF</td>
              </tr>
            </tbody>
          </table>
        </TableWrap>

        <h2 id="api">Everything as JSON</h2>
        <p>
          With an account on a Daylinka server, every synced part of your workspace is available as JSON from the API. Developers can follow{' '}
          <To to="/docs#state-sync">State sync in the developer docs</To> to download it.
        </p>

        <h2 id="self-hosted">Back up a self-hosted server</h2>
        <p>
          A Daylinka server keeps everything in one SQLite database file, set by <code>KAIRO_DB</code> and <code>server/data/kairo.db</code> by
          default. To back it up, stop the server and copy the file along with any <code>-wal</code> and <code>-shm</code> files next to it. On
          Render, the file lives on the service’s disk at <code>/var/data/kairo.db</code>.
        </p>

        <h2 id="delete">Deleting your data</h2>
        <p>
          Accounts can’t be deleted from inside the app yet. Write to {CONTACT.privacyEmail} from the email address on the account and we’ll delete it
          and confirm when it’s done. Read the <To to="/legal/privacy">privacy policy</To> for what we keep and why.
        </p>
      </>
    ),
  },
]
