import { Link } from 'react-router-dom'
import { DocLayout, type TocItem } from '../blocks'
import { CONTACT } from '../contact'
import { usePageMeta } from '../usePageMeta'
import { LastUpdated, LegalAside, LegalTable, MailLink, Summary, legalCrumbs } from './parts'
import { SUBPROCESSORS } from './subprocessors'

const TOC: TocItem[] = [
  { id: 'who-we-are', title: 'Who we are' },
  { id: 'scope', title: 'What this policy covers' },
  { id: 'what-we-collect', title: 'Information we collect' },
  { id: 'how-we-use', title: 'How we use it' },
  { id: 'device-and-server', title: 'On your device and on our servers' },
  { id: 'shared-and-private', title: 'Shared and private data' },
  { id: 'assistant', title: 'The assistant' },
  { id: 'sharing', title: 'Who we share data with' },
  { id: 'legal-bases', title: 'Legal bases' },
  { id: 'retention', title: 'How long we keep data' },
  { id: 'your-rights', title: 'Your rights and choices' },
  { id: 'security', title: 'Keeping data secure' },
  { id: 'transfers', title: 'International transfers' },
  { id: 'children', title: 'Children and students' },
  { id: 'changes', title: 'Changes to this policy' },
  { id: 'contact', title: 'Contact us' },
]

export default function PrivacyPage() {
  usePageMeta(
    'Privacy policy',
    'What personal data Daylinka collects, why, where it is stored, who it is shared with, how long it is kept and how to use your rights.',
  )
  const co = CONTACT.companyName

  return (
    <DocLayout
      crumbs={legalCrumbs('Privacy policy')}
      title="Privacy policy"
      lead="What we collect when you use Daylinka, why we need it, where it lives, who else sees it, how long we keep it, and what you can do about any of it. Each section starts with a short summary."
      meta={<LastUpdated />}
      toc={TOC}
      aside={<LegalAside current="/legal/privacy" email={CONTACT.privacyEmail} emailLabel="Privacy questions" />}
    >
      <div className="tnum">
        <h2 id="who-we-are">Who we are</h2>
        <Summary>
          Daylinka is provided by {co}, a remote-first company. For your own account we decide how your data is used. When an organization runs a workspace you
          belong to, it makes those decisions for the workspace and we act on its behalf.
        </Summary>
        <p>
          In this policy, “{co}”, “we” and “us” mean the company that provides Daylinka to you, as named on your order form, invoice or account. We work remotely and
          don’t receive visitors at a public office, so email is the way to reach us.
        </p>
        <p>Which of us is responsible for your data depends on how you use Daylinka:</p>
        <ul>
          <li>
            <strong>Your own account and workspace.</strong> If you sign up for yourself, for example as a student, a freelancer or for your household, {co} decides
            how your personal data is used. In data protection terms, we are the controller.
          </li>
          <li>
            <strong>A workspace run by an organization.</strong> If a school, an employer or another organization creates a workspace and invites you, that
            organization decides how the workspace’s data is used and is the controller. We process the data on its instructions, under our{' '}
            <Link to="/legal/dpa">data processing addendum</Link>. Questions about how your organization uses Daylinka are best sent to it first.
          </li>
        </ul>

        <h2 id="scope">What this policy covers</h2>
        <Summary>This policy covers the Daylinka service we host, the app in your browser and this website. Copies of Daylinka that other people host themselves aren’t covered.</Summary>
        <p>It applies when you:</p>
        <ul>
          <li>visit this website or explore the demo workspace,</li>
          <li>create an account, sign in, or are invited to a workspace,</li>
          <li>use any part of the app, from Meet and Messages to the tracker and the daily planner,</li>
          <li>write to our support, sales, security or privacy teams.</li>
        </ul>
        <p>
          The Daylinka server can also be run by others on their own infrastructure. If someone else hosts the server you sign in to, that operator is responsible for
          the data stored there, and their own privacy terms apply. The parts of this policy about your browser still describe how the app itself behaves.
        </p>

        <h2 id="what-we-collect">Information we collect</h2>
        <Summary>
          We collect what you give us to set up an account, the content you create, and a small amount of technical information needed to keep you signed in and
          the service secure. We don’t use advertising or analytics trackers.
        </Summary>
        <LegalTable
          caption="Categories of information we collect"
          columns={['What', 'Examples', 'Where it comes from']}
          minWidth={680}
          rows={[
            ['Account details', 'Name, email address, a username made from your email, whether you use Daylinka as a student, for business or personally, an optional phone number and your time zone.', 'You, when you register or edit your profile.'],
            ['Sign-in records', 'A salted hash of your password (never the password itself) and, for each session, a fingerprint of the session token, when it started and was last used, the IP address and a short browser description.', 'Created when you register and each time you sign in.'],
            ['Workspace and membership', 'Workspace name and plan, who belongs to it and in which role, and invites with the invited email, role, inviter and expiry date.', 'You, your workspace’s owner and admins.'],
            ['Content you create', 'Tasks, messages, reports, rooms and schedules, interview questions, bot and cloud PC settings, automations, notes, plans, habits, money records, health logs, goals and assistant conversations.', 'You and the people you work with.'],
            ['Audit events', 'Sign-ins and failed attempts, sign-outs, invites, role changes and workspace changes, each with the IP address it came from.', 'Recorded by the server when those actions happen.'],
            ['Realtime presence', 'The display name others see when you are in a room or channel, and your IP address while the live connection is open.', 'Your browser, while the app is open.'],
            ['Messages to us', 'What you write to support, sales, security or privacy, and anything you send through a form on this website.', 'You.'],
            ['Hosting logs', 'Request details such as the time, the address requested, the IP address and the response.', 'Our hosting provider, as part of running the service.'],
          ]}
        />
        <h3>What we don’t collect</h3>
        <ul>
          <li>We don’t use advertising identifiers, tracking pixels or third-party analytics scripts.</li>
          <li>We don’t record your calls. Video and audio travel directly between participants and aren’t stored on our servers.</li>
          <li>We don’t ask for your precise location. The app turns location access off for itself entirely.</li>
          <li>
            We don’t take card details today. Billing in the app is not yet connected to a payment provider. Before it is, we will update this policy and our list
            of providers.
          </li>
        </ul>

        <h2 id="how-we-use">How we use it</h2>
        <Summary>
          We use your data to run Daylinka for you, keep it secure, help you when you ask, and tell you about changes that affect you. We don’t sell it, and we don’t
          use your content to train AI models.
        </Summary>
        <ul>
          <li>
            <strong>To provide the service.</strong> Storing and syncing your work across devices, sharing workspace content with your teammates, sending invites,
            relaying chat and call setup, and showing times in your time zone.
          </li>
          <li>
            <strong>To keep it secure.</strong> Checking sign-ins, limiting repeated attempts, recording audit events, and investigating abuse or a suspected
            breach.
          </li>
          <li>
            <strong>To help you.</strong> Answering support requests, and looking into a problem with your workspace when you ask us to.
          </li>
          <li>
            <strong>To keep you informed.</strong> Telling you about changes to the service, these policies or your plan. We don’t send marketing email without
            your permission.
          </li>
          <li>
            <strong>To keep the service healthy.</strong> Watching error rates, response times and capacity. That work uses technical measures, not the content of
            what you write.
          </li>
          <li>
            <strong>To meet legal obligations.</strong> Keeping records the law requires and responding to valid legal requests.
          </li>
        </ul>
        <p>
          We don’t sell or rent personal data, we don’t show ads, and we don’t build advertising profiles. We don’t use your workspace content to train AI models.
        </p>

        <h2 id="device-and-server">On your device and on our servers</h2>
        <Summary>
          Daylinka saves everything in your browser first. With a server account, most of it is also copied to our servers so it reaches your other devices and your
          team. In the demo workspace, nothing you create leaves your browser.
        </Summary>
        <h3>In your browser</h3>
        <p>
          Every part of the app keeps a working copy in your browser’s local storage, so it opens instantly and keeps working offline. If you only use the demo
          workspace, or use the app without a server, that copy is the only one: nothing you create is sent to us, and live features such as chat work between tabs
          on the same computer.
        </p>
        <p>
          A few things are only ever kept in your browser and are refused by the server: your session token, your theme choice and the local copy of your profile.
          Some small helpers, such as which calendar view you prefer, also stay on the device. The{' '}
          <Link to="/legal/cookies">cookie and storage policy</Link> lists every key with its purpose.
        </p>
        <h3>On our servers</h3>
        <p>
          When you sign in to a server account, your account details, sessions, workspace membership and audit events are stored in our database. The app also
          syncs its working copies to the server: changes go up a moment after you make them, and other devices and teammates receive them live. Each synced
          document can be up to 2 MB.
        </p>
        <p>
          Clearing your browser’s site data removes the copy on that device but not the copy on our servers. Signing in to a different account on the same device
          clears the previous account’s local copies, so they can’t mix.
        </p>

        <h2 id="shared-and-private">Shared and private data</h2>
        <Summary>
          Work that belongs to the team, like tasks, messages and rooms, is shared with everyone in the workspace. Your personal areas, like the planner, tracker,
          manager and assistant history, stay private to you, even from workspace admins.
        </Summary>
        <LegalTable
          caption="Which data is shared with the workspace and which is private"
          columns={['Shared with your workspace', 'Private to your account']}
          minWidth={560}
          rows={[
            ['People directory, team tasks and projects', 'Assistant conversations'],
            ['Channels and direct messages', 'Manager: classes, clients, invoices, bills and documents'],
            ['Daily reports', 'Tracker: habits, money, health logs and goals'],
            ['Meet rooms, schedules and the question bank', 'Daily planner: time blocks, focus sessions and journal'],
            ['Bots, cloud PCs and automations', 'Notifications'],
            ['Workspace settings', ''],
          ]}
        />
        <p>
          Everyone in a workspace can read its shared data, and members, admins and the owner can change it. Guests can read but not change it. Direct messages are
          stored with the workspace’s messages, so treat a workspace as a space your organization controls.
        </p>
        <p>
          When you leave a workspace or are removed from it, what you contributed to shared spaces, such as messages, task comments and reports, stays with the
          workspace. Your private areas belong to your account, not the workspace.
        </p>

        <h2 id="assistant">The assistant</h2>
        <Summary>
          Out of the box, the assistant runs inside your browser and sends nothing to anyone. If the service operator switches on an AI model, your questions and a
          compact snapshot of your workspace are sent to Anthropic, which processes them for us to write the reply.
        </Summary>
        <p>The assistant can work in two ways:</p>
        <ul>
          <li>
            <strong>Built-in engine.</strong> Without a model configured, the assistant answers from your workspace data inside your browser. Nothing you ask it is
            sent to us or to anyone else.
          </li>
          <li>
            <strong>AI model.</strong> When the operator of the server sets an API key for Anthropic, each request sends the conversation so far and a compact
            snapshot of your workspace, such as today’s schedule, open tasks, bots and teammates’ names, to Anthropic’s API. Anthropic acts as our processor to
            produce the reply.
          </li>
        </ul>
        <p>
          The snapshot can include personal data about other people in your workspace, such as their names and the tasks assigned to them. Only send the assistant
          what you would be comfortable sharing with a teammate. The server never acts on the reply by itself: any action the assistant suggests runs in your
          browser with your permissions, and sending messages, restarting bots and submitting reports wait for your confirmation.
        </p>
        <p>
          Assistant conversations are saved in your private data and sync to your account. If you aren’t sure whether the AI model is switched on for your
          workspace, ask your workspace owner or <MailLink email={CONTACT.privacyEmail} />.
        </p>

        <h2 id="sharing">Who we share data with</h2>
        <Summary>
          We share data only with the providers that help us run Daylinka, with the people in your workspace, and with authorities when the law requires it. We never
          sell it.
        </Summary>
        <h3>Service providers</h3>
        <LegalTable
          caption="Service providers that process personal data"
          columns={['Provider', 'What they do', 'When']}
          minWidth={620}
          rows={SUBPROCESSORS.map((s) => [<strong key={s.name}>{s.name}</strong>, s.purpose, s.when])}
        />
        <p>
          The full details, including what data each provider handles and where, are in our <Link to="/legal/dpa#subprocessors">list of subprocessors</Link>.
          When a call starts, your browser also contacts a public connection-setup server that sees your IP address but nothing about the call itself.
        </p>
        <h3>People in your workspace</h3>
        <p>
          Other members see your name, role, availability and local time, your presence when you are online, and everything you post in shared spaces. Owners and
          admins can also read the workspace audit log, which includes sign-in records with IP addresses.
        </p>
        <h3>When the law requires it</h3>
        <p>
          We disclose data to authorities only when we are legally required to. We check that each request is valid, push back on requests that are too broad, and
          tell the affected customer first unless we are legally prevented from doing so.
        </p>
        <h3>If the company changes</h3>
        <p>
          If {co} is involved in a merger, acquisition or sale of assets, personal data may move to the new owner. This policy, or one at least as protective,
          will keep applying, and we will tell you before anything changes.
        </p>

        <h2 id="legal-bases">Legal bases</h2>
        <Summary>
          Where the law asks us to name a reason for using personal data, it is usually that we need it to provide the service you signed up for, or that we have a
          legitimate need to keep the service secure.
        </Summary>
        <LegalTable
          caption="Purposes of processing and their legal bases"
          columns={['Purpose', 'Legal basis']}
          minWidth={520}
          rows={[
            ['Creating your account, storing and syncing your content, invites and realtime features', 'Necessary to perform our contract with you or your organization'],
            ['Sign-in checks, rate limits, the audit log and investigating abuse', 'Our legitimate interest in keeping Daylinka and its users secure'],
            ['Answering support, sales and privacy messages', 'Performing our contract, or taking steps you ask for before one'],
            ['Monitoring the health and capacity of the service', 'Our legitimate interest in running a reliable service'],
            ['Sending the assistant’s requests to an AI provider, when switched on', 'Performing the contract, as part of the feature you choose to use'],
            ['Optional marketing email, if you ask for it', 'Your consent, which you can withdraw at any time'],
            ['Keeping records the law requires, such as invoices', 'Compliance with a legal obligation'],
          ]}
        />
        <p>
          Where we rely on legitimate interests, we have weighed them against your rights, and you can object as described under{' '}
          <a href="#your-rights">your rights and choices</a>.
        </p>

        <h2 id="retention">How long we keep data</h2>
        <Summary>
          We keep your account and content while you use Daylinka. Short-lived records delete themselves: sessions after 30 days at most, audit events after 180 days.
          Backups age out after at least seven days.
        </Summary>
        <LegalTable
          caption="How long each kind of data is kept"
          columns={['Data', 'How long']}
          minWidth={540}
          rows={[
            ['Account details and private content', 'While your account exists. Deleted within 30 days of a confirmed deletion request.'],
            ['Shared workspace content', 'While the workspace exists. Deleted within 30 days of the owner asking us to close it.'],
            ['Sessions', 'Until you sign out, and never longer than 30 days. Expired sessions are removed every hour.'],
            ['Invites', 'An invite link works for 7 days. The record of the invite stays with the workspace until the workspace is deleted.'],
            ['Audit events', '180 days, then deleted automatically.'],
            ['Daily disk snapshots', 'At least 7 days each, on a rolling basis. Deleted data stays in older snapshots until they age out.'],
            ['Hosting logs', 'Kept by our hosting provider for a limited period under its own retention settings.'],
            ['Messages to support, sales and privacy', 'As long as we need them to help you, and no longer than two years after the conversation ends unless the law requires more.'],
            ['Copies in your browser', 'Until you clear site data, delete the item, or sign in to a different account on that device.'],
          ]}
        />

        <h2 id="your-rights">Your rights and choices</h2>
        <Summary>
          You can see, correct, export and delete your data, and object to how we use it. Much of it you can do yourself in the app. For anything else, email{' '}
          <MailLink email={CONTACT.privacyEmail} />.
        </Summary>
        <p>Depending on where you live, the law may give you the right to:</p>
        <ul>
          <li>get a copy of the personal data we hold about you,</li>
          <li>have inaccurate data corrected,</li>
          <li>have your data deleted,</li>
          <li>receive your data in a portable format,</li>
          <li>object to, or ask us to restrict, how we use it,</li>
          <li>withdraw consent you have given, without affecting what happened before,</li>
          <li>complain to your data protection authority.</li>
        </ul>
        <h3>Things you can do yourself</h3>
        <ul>
          <li>Change your name, username, phone number and time zone in Settings, under Profile.</li>
          <li>Export your calendar as an <code>.ics</code> file, and transactions and analytics as CSV files.</li>
          <li>Sign out of every device at once.</li>
          <li>Delete individual items you created, such as tasks, notes, habits or machines.</li>
          <li>Clear Daylinka’s data from a browser by clearing site data in your browser settings.</li>
        </ul>
        <h3>Requests by email</h3>
        <p>
          Deleting a whole account is not self-serve yet. To delete your account, or for any other request, write to <MailLink email={CONTACT.privacyEmail} /> from
          the email address on your account. That is how we confirm the request comes from you; we may ask for more if something doesn’t match. We answer within
          one month, and tell you if a complex request needs longer. Requests are free unless they are clearly excessive.
        </p>
        <p>
          If your account belongs to a workspace run by an organization, we may pass your request to that organization, because it decides what happens to the
          workspace’s data.
        </p>

        <h2 id="security">Keeping data secure</h2>
        <Summary>
          Data is encrypted in transit and at rest, passwords and session tokens are stored only as hashes, and access is limited by role. The full details are on
          our security page.
        </Summary>
        <p>
          Our <Link to="/legal/security">security overview</Link> explains the hosting, encryption, password and session handling, roles, audit log, backups and how
          we respond to incidents. No system is perfectly secure. If we learn of a breach that affects your personal data, we will tell you without undue delay and
          explain what happened and what you can do.
        </p>

        <h2 id="transfers">International transfers</h2>
        <Summary>
          Data stored on our servers stays in the hosting region of the deployment. Some providers, including the AI provider when it is switched on, may process
          data in other countries, under safeguards the law recognizes.
        </Summary>
        <p>
          Each Daylinka deployment runs in one hosting region, described on our <Link to="/legal/security#data-location">security page</Link>. When personal data is
          processed in a country that the law where you live doesn’t consider to offer adequate protection, we use the safeguards that law recognizes, such as
          standard contractual clauses with the provider. You can ask for a copy of the relevant safeguards at <MailLink email={CONTACT.privacyEmail} />.
        </p>

        <h2 id="children">Children and students</h2>
        <Summary>
          Daylinka isn’t meant for children to sign up for on their own. Schools that use Daylinka with younger students are responsible for getting the consent the law
          requires.
        </Summary>
        <p>
          You need to be at least 13 years old, or older where local law sets a higher age, to create an account yourself. The Student plan is for students who meet
          that age. A school or other organization that invites younger students into its workspace must have the consent the law requires, and acts as the
          controller of that workspace’s data.
        </p>
        <p>
          If we learn that we hold personal data from a child who signed up without the required consent, we will delete it. If you think that has happened, write
          to <MailLink email={CONTACT.privacyEmail} />.
        </p>

        <h2 id="changes">Changes to this policy</h2>
        <Summary>When this policy changes, the date at the top changes too. For changes that matter, we tell you before they take effect.</Summary>
        <p>
          We update this policy when the product or the law changes. Small clarifications take effect when we publish them. For material changes, such as a new
          kind of data, a new purpose or a new provider that sees your content, we give notice in the app or by email before the change takes effect. Earlier
          versions are available on request.
        </p>

        <h2 id="contact">Contact us</h2>
        <Summary>
          Email <MailLink email={CONTACT.privacyEmail} /> for anything about your personal data. We reply {CONTACT.supportResponse}.
        </Summary>
        <p>
          Privacy questions and requests: <MailLink email={CONTACT.privacyEmail} />. Help with using Daylinka: <MailLink email={CONTACT.supportEmail} />. Security
          issues: <MailLink email={CONTACT.securityEmail} />.
        </p>
        <p>
          {co} is a remote-first company without a public office. If you need a postal address to send a formal notice, ask at{' '}
          <MailLink email={CONTACT.privacyEmail} /> and we will provide one. You can also contact the data protection authority where you live or work.
        </p>
      </div>
    </DocLayout>
  )
}
