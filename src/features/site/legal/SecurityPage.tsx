import { Link } from 'react-router-dom'
import { DocLayout, type TocItem } from '../blocks'
import { CONTACT } from '../contact'
import { usePageMeta } from '../usePageMeta'
import { LastUpdated, LegalAside, LegalTable, MailLink, Summary, legalCrumbs } from './parts'

const TOC: TocItem[] = [
  { id: 'approach', title: 'Our approach' },
  { id: 'infrastructure', title: 'Infrastructure and hosting' },
  { id: 'encryption', title: 'Encryption' },
  { id: 'sign-in', title: 'Passwords and sessions' },
  { id: 'access', title: 'Access control and roles' },
  { id: 'audit-log', title: 'Audit log' },
  { id: 'data-location', title: 'Where data lives' },
  { id: 'backups', title: 'Backups and recovery' },
  { id: 'safeguards', title: 'Application safeguards' },
  { id: 'calls-assistant', title: 'Calls, realtime and the assistant' },
  { id: 'development', title: 'Secure development' },
  { id: 'disclosure', title: 'Reporting a vulnerability' },
  { id: 'incidents', title: 'Incident response' },
  { id: 'roadmap', title: 'What we’re working toward' },
]

export default function SecurityPage() {
  usePageMeta(
    'Security',
    'How Daylinka protects your workspace: hosting, encryption, password and session handling, roles, the audit log, backups, vulnerability reporting and incident response.',
  )
  const co = CONTACT.companyName

  return (
    <DocLayout
      crumbs={legalCrumbs('Security')}
      title="Security overview"
      lead={`A plain account of how Daylinka is built and run: where it is hosted, how your data is protected, who can see what, and how to tell ${co} about a problem. Where something isn’t in place yet, we say so.`}
      meta={<LastUpdated />}
      toc={TOC}
      aside={<LegalAside current="/legal/security" email={CONTACT.securityEmail} emailLabel="Report a security issue" />}
    >
      <div className="tnum">
        <h2 id="approach">Our approach</h2>
        <Summary>
          We keep the system small, store as little as we can, and protect what we do store with well-tested, standard methods. We would rather tell you what we
          don’t do yet than overstate what we do.
        </Summary>
        <p>
          Daylinka is one workspace for meetings, team work, always-on machines and personal planning. That breadth means a single account can hold a lot of different
          information, so we try to make the system that holds it as simple as possible. A small system has fewer places for mistakes to hide, and it is easier to
          explain to you.
        </p>
        <p>Four ideas guide the decisions on this page:</p>
        <ul>
          <li>
            <strong>Keep less.</strong> We don’t store what we don’t need. Passwords and session tokens are never stored in a form that can be read back, and
            records that only matter for a while, such as sessions and audit events, are deleted on a schedule.
          </li>
          <li>
            <strong>Give each person only what they need.</strong> Workspace roles decide who can change shared work, and personal areas stay private to the person
            who owns them.
          </li>
          <li>
            <strong>Safe by default.</strong> Protections such as rate limits, security headers and size limits are always on. You don’t have to find a setting to
            turn them on.
          </li>
          <li>
            <strong>Say it plainly.</strong> This page describes what the product does today. Plans are listed separately, under{' '}
            <a href="#roadmap">what we’re working toward</a>.
          </li>
        </ul>

        <h2 id="infrastructure">Infrastructure and hosting</h2>
        <Summary>
          Daylinka runs on Render, a cloud hosting platform. One web service serves the app, the API and the live connection, and keeps its database on a persistent
          disk that only that service can reach.
        </Summary>
        <p>
          The hosted service is a single web service on Render. It serves the web app, the API under <code>/api</code> and the realtime connection used for chat,
          presence and call setup. Its database is a SQLite file on a persistent disk attached to that service. The disk is not exposed to the internet; only the
          running service reads and writes it.
        </p>
        <p>
          Render operates the data centers, the physical security of the hardware, the network in front of the service and the operating system underneath it. Its
          own security and compliance documents describe those controls and are available from Render. They cover the hosting platform, not Daylinka itself, so we
          don’t present them as certifications of our own.
        </p>
        <p>
          Each release is built from source before it starts: the build type-checks the web app and compiles it, and the service only takes traffic once its health
          check at <code>/api/health</code> answers. Today the service runs as one instance. That keeps rate limits and realtime presence consistent, and we will
          update this page before that changes.
        </p>
        <p>
          The secrets the service needs, such as the optional key for the assistant model, are set as environment variables on the host. They are never committed
          to the code, never written to logs and never sent to browsers.
        </p>

        <h2 id="encryption">Encryption</h2>
        <Summary>
          Traffic between your browser and Daylinka is encrypted with TLS, including the live connection used for chat and calls. Stored data sits on a disk that the
          hosting provider encrypts at rest, and backups are encrypted the same way.
        </Summary>
        <h3>In transit</h3>
        <p>
          Every page, API request and realtime message travels over HTTPS or a secure WebSocket. When the service is reached over HTTPS it also sends a strict
          transport security header, which tells your browser to use only encrypted connections to Daylinka for the next 180 days, including on subdomains.
        </p>
        <p>
          Video and audio in Meet don’t pass through our servers at all. They travel directly between participants’ browsers, which encrypt the media themselves
          as part of the WebRTC standard. More on that under <a href="#calls-assistant">calls, realtime and the assistant</a>.
        </p>
        <h3>At rest</h3>
        <p>
          The database disk and its snapshots are encrypted at rest by the hosting provider. On top of that, the most sensitive values are never stored in a usable
          form in the first place:
        </p>
        <ul>
          <li>Passwords are stored only as salted scrypt hashes.</li>
          <li>Session tokens and invite tokens are stored only as SHA-256 fingerprints.</li>
          <li>API keys created in Settings are shown once; afterwards only their name and first few characters are kept.</li>
        </ul>
        <p>
          Customer-managed encryption keys are not available today. They are on our list under <a href="#roadmap">what we’re working toward</a>.
        </p>

        <h2 id="sign-in">Passwords and sessions</h2>
        <Summary>
          Passwords are stored only as slow, salted hashes. When you sign in you get a random session token. We keep only a fingerprint of it, and it stops working
          after 30 days or as soon as you sign out.
        </Summary>
        <h3>Passwords</h3>
        <ul>
          <li>A password needs 8 to 128 characters, with at least one uppercase letter, one lowercase letter and one number.</li>
          <li>
            It is hashed with scrypt, an algorithm designed to be slow and memory-hungry so that guessing many passwords is expensive. Every account has its own random
            salt, so two people with the same password get different hashes.
          </li>
          <li>When you sign in, the check compares hashes in constant time, so the time it takes reveals nothing about how close a guess was.</li>
          <li>
            Signing in with an email address that has no account takes the same time as a real check. That stops someone from learning which addresses have accounts
            by timing the response.
          </li>
        </ul>
        <h3>Limits on guessing</h3>
        <LegalTable
          caption="Rate limits on sign-in and registration"
          columns={['What is limited', 'Limit', 'What happens next']}
          minWidth={600}
          rows={[
            ['Failed sign-ins for one account from one network', '5 in 15 minutes', 'Further attempts are refused until the window passes.'],
            ['All sign-in attempts from one network', '40 in 15 minutes', 'Further attempts are refused until the window passes.'],
            ['New accounts from one network', '10 in one hour', 'Registration pauses for that network until the window passes.'],
          ]}
        />
        <h3>Sessions</h3>
        <p>
          Signing in creates a session: a random 32-byte token that your browser keeps and sends with each request. The server stores only the token’s SHA-256
          fingerprint, together with when the session started, when it was last used, the IP address and a short description of the browser. Someone who could
          read the database still couldn’t use those fingerprints to sign in.
        </p>
        <ul>
          <li>Every session expires 30 days after sign-in. Expired sessions are deleted by a cleanup job that runs at startup and every hour.</li>
          <li>Signing out deletes that session immediately and ends its live connection.</li>
          <li>Signing out everywhere deletes every session on your account and closes all of their live connections at once.</li>
        </ul>
        <p>
          In the browser, the token is kept in local storage under <code>kairo:token</code> rather than in a cookie, and is sent as a request header only to the
          Daylinka API. Because it lives on your device, the best protection is the usual one: sign out on shared computers and keep your device locked. The{' '}
          <Link to="/legal/cookies">cookie and storage policy</Link> lists everything else the app keeps in your browser.
        </p>
        <h3>Invite links</h3>
        <p>
          Invite links carry a random token. As with sessions, only its fingerprint is stored. An invite works once, only for the email address it was sent to,
          expires after 7 days and can be revoked by an owner or admin at any time before it is used.
        </p>

        <h2 id="access">Access control and roles</h2>
        <Summary>
          Each workspace has four roles. Owners and admins manage people and settings, members work in the shared spaces, and guests can see shared work but can’t
          change it. Your planner, tracker, manager and assistant history stay private to you.
        </Summary>
        <LegalTable
          caption="What each workspace role can do"
          columns={['Role', 'Can', 'Can’t']}
          minWidth={620}
          rows={[
            ['Owner', 'Everything an admin can do, plus inviting admins and adding or removing admin rights. The person who creates a workspace is its owner.', 'Have their role changed by anyone, or open other people’s private areas.'],
            ['Admin', 'Invite members and guests, revoke invites, change members’ and guests’ roles, edit workspace settings and read the audit log.', 'Make someone an admin, change their own role, or open other people’s private areas.'],
            ['Member', 'Read and change shared work: tasks, messages, reports, rooms, bots, cloud PCs and automations.', 'Manage people or read the audit log.'],
            ['Guest', 'Read the workspace’s shared work.', 'Change shared work, manage people or read the audit log.'],
          ]}
        />
        <h3>Keeping workspaces apart</h3>
        <p>
          Every request is tied to a signed-in session, and the server decides what that session may reach. Shared documents are filed under the workspace, and
          private documents are filed under the individual person, so one workspace’s data is never returned to another. Realtime topics are scoped the same way:
          two workspaces that both have a room called “standup” never see each other’s messages.
        </p>
        <p>
          Some values never reach the server at all. Your local copy of your profile, your theme choice and your session token are refused if anything tries to
          store them there.
        </p>
        <h3>Access by our team</h3>
        <p>
          A small number of people who operate the service can reach the production database. They use that access to keep the service running, to investigate a
          problem you have asked us to look into, or when the law requires it, and they look only at what the task needs. We don’t browse customer content.
        </p>

        <h2 id="audit-log">Audit log</h2>
        <Summary>
          Owners and admins can see a record of sign-ins, invites, role changes and workspace changes. Entries are kept for 180 days and then deleted
          automatically.
        </Summary>
        <p>The server records an audit event for each of these actions:</p>
        <LegalTable
          caption="Events recorded in the audit log"
          columns={['Area', 'Events']}
          minWidth={520}
          rows={[
            ['Sign-in', 'Successful sign-ins, failed sign-in attempts, signing out and signing out everywhere.'],
            ['Membership', 'A workspace being created and a person joining through an invite.'],
            ['Invites', 'Invites created and invites revoked.'],
            ['Roles', 'Role changes, with the old and the new role.'],
            ['Workspace', 'Changes to workspace settings such as its name or plan.'],
          ]}
        />
        <p>
          Each entry records who acted, what they did, what it affected, when it happened and the IP address it came from. Owners and admins can read the most
          recent entries, up to 200 at a time, through the API. Other roles can’t read the log. Separately, Settings shows an activity list of changes made in
          workspace settings, which you can export as a CSV file.
        </p>
        <p>
          The same hourly cleanup job that removes expired sessions deletes audit events once they are 180 days old. If you need records for longer, export them
          before they age out.
        </p>

        <h2 id="data-location">Where data lives</h2>
        <Summary>
          Each Daylinka deployment runs in one hosting region, chosen when it is set up. Data stored on the server stays in that region, apart from the providers listed
          in our subprocessor table.
        </Summary>
        <p>
          The region is a property of the deployment. Our hosting provider offers regions in the United States (Oregon, Ohio and Virginia), in Europe (Frankfurt)
          and in Asia-Pacific (Singapore). The region for the shared service is stated in your order form or available on request. Enterprise customers can ask for
          a dedicated deployment in a specific region, which we confirm in writing.
        </p>
        <p>
          The data region setting in workspace settings is a preview: it records the region you would like, but it doesn’t move stored data between regions yet.
          The deployment region described above is the one that applies.
        </p>
        <p>
          Two things can leave the region. When the assistant model is switched on, assistant requests go to the AI provider. And when a call starts, browsers
          contact a connection-setup server that sees IP addresses. Both are explained below, and the{' '}
          <Link to="/legal/dpa">data processing addendum</Link> lists every provider that may process customer data.
        </p>

        <h2 id="backups">Backups and recovery</h2>
        <Summary>
          The hosting provider takes a snapshot of the database disk every day and keeps each one for at least seven days. If something goes badly wrong, we can
          restore the service from a snapshot.
        </Summary>
        <p>
          Snapshots cover the whole disk, so they include every account, workspace and document stored on the server. They are encrypted at rest like the disk
          itself. Inside the database, every change is written in a transaction with write-ahead logging, so a crash leaves the data in its last consistent state
          rather than half-written.
        </p>
        <p>
          Restoring from a snapshot returns the server to the moment the snapshot was taken. In the worst case, up to a day of changes stored on the server could be
          lost, so we only restore when the alternative is worse, and we tell affected customers when we do.
        </p>
        <p>
          Two consequences are worth knowing. First, data you delete stays in older snapshots until they age out, which takes at least seven more days. Second,
          several parts of Daylinka let you keep your own copy at any time: the calendar exports to <code>.ics</code> files, and transactions, analytics and the
          settings activity list export to CSV.
        </p>

        <h2 id="safeguards">Application safeguards</h2>
        <Summary>
          The server checks every request, limits how much any single client can send, and tells browsers to block common attacks such as framing and content
          sniffing.
        </Summary>
        <h3>Browser protections</h3>
        <ul>
          <li>Daylinka pages can’t be shown inside a frame on another site, which blocks clickjacking.</li>
          <li>Browsers are told not to guess content types, and to send only the origin, not the full address, when you follow a link to another site.</li>
          <li>Daylinka’s window is isolated from windows opened by other sites, and its resources can’t be loaded by other origins.</li>
          <li>
            Camera, microphone and screen sharing are allowed only for Daylinka itself. Location and payment features are switched off entirely, because Daylinka doesn’t use
            them.
          </li>
          <li>API responses are marked as not cacheable and come with a content policy that allows nothing to load from them.</li>
        </ul>
        <h3>Checks on input</h3>
        <ul>
          <li>Every field is checked for type and length before it is used. Emails, names, usernames, phone numbers and time zones each have their own rules.</li>
          <li>Database queries use prepared statements with parameters, so input is never stitched into a query as text.</li>
          <li>Account requests are limited to 32 KB, each stored document to 2 MB, and each realtime message to 256 KB.</li>
          <li>
            Each live connection may send at most 400 messages every 10 seconds, may follow a limited number of topics, and is skipped rather than allowed to pile up
            memory if it reads too slowly.
          </li>
        </ul>
        <h3>Errors</h3>
        <p>
          Errors come back as a short code and a sentence written for people. They don’t include stack traces, queries or other internal details.
        </p>

        <h2 id="calls-assistant">Calls, realtime and the assistant</h2>
        <Summary>
          Video and audio go directly between participants’ browsers, encrypted by the browsers themselves. The assistant only uses an outside AI provider when the
          service operator turns it on, and it never takes actions on the server.
        </Summary>
        <h3>Meet</h3>
        <p>
          Calls use WebRTC. Each participant’s browser connects directly to the others and encrypts the audio and video it sends. Our server relays only the short
          setup messages that let browsers find each other, over the same authenticated, workspace-scoped connection used for chat. The media itself never touches
          our servers.
        </p>
        <p>
          To find a route between two devices, browsers ask a public connection-setup server (a STUN server) what their public address is. That server sees IP
          addresses, but it doesn’t see who is in the call or anything said in it. Some strict networks block direct connections; in that case the call doesn’t
          connect, rather than being routed through a relay.
        </p>
        <p>
          Chat, the shared code editor and the whiteboard in a room sync through the realtime relay, scoped to your workspace. Code you run in the editor runs in
          your own browser, not on our servers.
        </p>
        <h3>The assistant</h3>
        <p>
          Without a model configured, the assistant runs a built-in engine inside your browser, and nothing you ask it leaves your device. When the service operator
          sets an Anthropic API key, the server sends your conversation and a compact snapshot of your workspace (such as today’s schedule, open tasks, bots and
          teammates’ names) to Anthropic to produce a reply.
        </p>
        <ul>
          <li>The server never carries out actions itself. It passes the actions the model suggests back to your browser, which runs them with your permissions.</li>
          <li>Sending a message, restarting a bot and submitting a daily report always wait for you to confirm in the app.</li>
          <li>Each request is limited in size and stopped after 30 seconds. The API key is never logged or returned to the browser.</li>
        </ul>

        <h2 id="development">Secure development</h2>
        <Summary>
          Changes are type-checked and built before they ship, we keep dependencies few, and code that touches sign-in, permissions or storage gets an extra
          review.
        </Summary>
        <ul>
          <li>The web app and the server are both written in strict TypeScript and type-checked on every build.</li>
          <li>
            We rely on the platform where we can. Password hashing, token generation and hashing use Node’s built-in cryptography, and the database uses Node’s
            built-in SQLite module rather than a third-party driver.
          </li>
          <li>We add dependencies sparingly, review updates before taking them, and remove packages we no longer use.</li>
          <li>Changes to sign-in, sessions, roles, invites and stored data are reviewed with security in mind before release.</li>
          <li>Development and testing use the demo workspace and fictional data. We don’t copy customer data into development.</li>
          <li>Secrets live only in the host’s environment settings and are never checked into the code.</li>
        </ul>

        <h2 id="disclosure">Reporting a vulnerability</h2>
        <Summary>
          If you find a security problem, email <MailLink email={CONTACT.securityEmail} />. We will confirm we have it, keep you updated, and won’t take legal action
          over research done in good faith.
        </Summary>
        <h3>How to report</h3>
        <p>
          Write to <MailLink email={CONTACT.securityEmail} /> with what you found, the steps to reproduce it, the pages or API routes involved and what you think an
          attacker could do with it. Screenshots or a short recording help. We confirm receipt {CONTACT.supportResponse}, share our assessment once we have
          reproduced the issue, and tell you when it is fixed.
        </p>
        <h3>Ground rules</h3>
        <ul>
          <li>Use accounts and workspaces you created yourself. Don’t access, change or delete other people’s data beyond the minimum needed to show the problem.</li>
          <li>Don’t run denial-of-service tests, send spam, or try social engineering or physical attacks against our team or our providers.</li>
          <li>Give us a reasonable time to fix the issue before you talk about it publicly. We ask for up to 90 days and will usually need far less.</li>
          <li>If you come across personal data, stop, don’t keep a copy, and tell us.</li>
        </ul>
        <h3>Our commitment to you</h3>
        <p>
          If you follow these rules, we won’t pursue or support legal action against you for your research, and we will work with you to understand and fix the
          problem. We don’t run a paid bounty programme yet, but we are glad to credit reporters who would like to be named.
        </p>
        <h3>Usually out of scope</h3>
        <ul>
          <li>Copies of Daylinka that other people host themselves.</li>
          <li>Reports from automated scanners that don’t show a real way to cause harm.</li>
          <li>Missing headers or settings with no demonstrated impact.</li>
          <li>Problems that need a device that is already compromised, or physical access to an unlocked device.</li>
        </ul>

        <h2 id="incidents">Incident response</h2>
        <Summary>
          If something goes wrong that affects your data, we contain it first, then tell affected customers without undue delay what happened, what it means for
          them and what we are doing about it.
        </Summary>
        <ol>
          <li>
            <strong>Detect and assess.</strong> Reports from customers and researchers, health checks and host logs all feed one queue. Someone decides quickly
            whether it is a security incident and how serious it is.
          </li>
          <li>
            <strong>Contain.</strong> We stop the harm first: for example by ending sessions, revoking invites, rotating secrets or blocking traffic.
          </li>
          <li>
            <strong>Investigate.</strong> We use the audit log, host logs and the database to work out what happened, what data was involved and who was affected.
          </li>
          <li>
            <strong>Notify.</strong> We tell affected customers without undue delay, and within 72 hours of confirming a personal data breach that affects them,
            following the commitments in our <Link to="/legal/dpa">data processing addendum</Link>. We keep updating them as we learn more.
          </li>
          <li>
            <strong>Recover and learn.</strong> We fix the cause, restore service, and write up what went wrong and what we changed so it doesn’t happen again.
          </li>
        </ol>
        <p>
          Service problems that aren’t security incidents, such as an outage, are posted on the <Link to="/status">system status page</Link>.
        </p>

        <h2 id="roadmap">What we’re working toward</h2>
        <Summary>
          {co} doesn’t hold any security certifications today. Here is what we are working on next, and we will update this page as each item lands.
        </Summary>
        <LegalTable
          caption="Security roadmap and the status of each item"
          columns={['Item', 'Status', 'What it means']}
          minWidth={640}
          rows={[
            ['Independent penetration test of the app and API', 'Planned', 'An outside firm tests Daylinka, and we share a summary of the results with customers under confidentiality.'],
            ['SOC 2 assessment', 'Planned', 'We are preparing for an independent SOC 2 audit. We are not SOC 2 certified, and we won’t say we are until a report exists.'],
            ['ISO 27001', 'Under consideration', 'We will decide after the SOC 2 work. No certification is held or claimed.'],
            ['Two-step verification', 'In progress', 'The setting in Settings is a preview and doesn’t yet protect sign-in. It will be connected to authenticator apps.'],
            ['Single sign-on and SCIM', 'In progress', 'The Settings screens are previews. Connecting them to identity providers is part of the Enterprise plan work.'],
            ['Customer-managed encryption keys', 'Planned', 'Enterprise customers would hold the key that protects their workspace’s stored data.'],
            ['Email alerts for new sign-ins', 'Planned', 'Needs email delivery, which isn’t configured yet.'],
          ]}
        />
        <p>
          Have a question that isn’t answered here, or a security questionnaire to complete? Write to <MailLink email={CONTACT.securityEmail} />, or talk to us
          through <Link to="/company/contact">contact sales</Link> if you are planning a larger rollout.
        </p>
      </div>
    </DocLayout>
  )
}
