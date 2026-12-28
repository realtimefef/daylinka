import { Link } from 'react-router-dom'
import { DocLayout, type TocItem } from '../blocks'
import { CONTACT } from '../contact'
import { usePageMeta } from '../usePageMeta'
import { LastUpdated, LegalAside, LegalTable, MailLink, Summary, legalCrumbs } from './parts'
import { SUBPROCESSORS } from './subprocessors'

const TOC: TocItem[] = [
  { id: 'scope', title: 'Scope' },
  { id: 'definitions', title: 'Words we use' },
  { id: 'roles', title: 'Roles of the parties' },
  { id: 'instructions', title: 'Processing on your instructions' },
  { id: 'details', title: 'Details of the processing' },
  { id: 'personnel', title: 'People who handle the data' },
  { id: 'security-measures', title: 'Security measures' },
  { id: 'subprocessors', title: 'Subprocessors' },
  { id: 'assistance', title: 'Helping you meet your obligations' },
  { id: 'breaches', title: 'Personal data breaches' },
  { id: 'audits', title: 'Audits and information' },
  { id: 'deletion', title: 'Deletion and return' },
  { id: 'transfers', title: 'International transfers' },
  { id: 'precedence', title: 'Liability and precedence' },
  { id: 'contact', title: 'Contact' },
]

export default function DpaPage() {
  usePageMeta(
    'Data processing addendum',
    'How Daylinka processes personal data on behalf of organizations: roles, processing details, security measures, subprocessors, breach notification, audits, deletion and transfers.',
  )
  const co = CONTACT.companyName

  return (
    <DocLayout
      crumbs={legalCrumbs('Data processing addendum')}
      title="Data processing addendum"
      lead="When an organization uses Daylinka, we handle personal data on its behalf. This addendum sets out how: what we process, the measures that protect it, who helps us, and what happens if something goes wrong."
      meta={<LastUpdated />}
      toc={TOC}
      aside={<LegalAside current="/legal/dpa" email={CONTACT.privacyEmail} emailLabel="Data protection contact" />}
    >
      <div className="tnum">
        <h2 id="scope">Scope</h2>
        <Summary>
          This addendum is part of your agreement with us whenever we process personal data for your organization. You don’t need to sign anything separately, but
          we will countersign a copy if you would like one.
        </Summary>
        <p>
          This data processing addendum (the “addendum”) forms part of the <Link to="/legal/terms">terms of service</Link>, or of any other agreement between you
          and {co} for Daylinka (together, the “agreement”). It applies when we process personal data on your behalf as part of providing Daylinka, and to no other
          processing.
        </p>
        <p>
          It takes effect when you accept the agreement and lasts as long as we process personal data for you. If you need a signed copy for your records, write to{' '}
          <MailLink email={CONTACT.privacyEmail} /> or <MailLink email={CONTACT.salesEmail} />.
        </p>

        <h2 id="definitions">Words we use</h2>
        <Summary>We use the ordinary terms from data protection law, explained here in plain words.</Summary>
        <ul>
          <li>
            <strong>Customer personal data</strong> means personal data in your workspaces that we process on your behalf under the agreement.
          </li>
          <li>
            <strong>Controller</strong> is whoever decides why and how personal data is processed. <strong>Processor</strong> is whoever processes it on the
            controller’s behalf.
          </li>
          <li>
            <strong>Subprocessor</strong> means a provider we engage that may process customer personal data.
          </li>
          <li>
            <strong>Personal data breach</strong> means a breach of security that leads to customer personal data being accidentally or unlawfully destroyed, lost,
            changed, disclosed or accessed.
          </li>
          <li>
            <strong>Data protection law</strong> means the laws on personal data that apply to the processing, wherever they come from.
          </li>
        </ul>

        <h2 id="roles">Roles of the parties</h2>
        <Summary>
          Your organization is the controller of its workspace data and we are the processor. For the small amount of data we need to run our own business, such
          as billing contacts, we are a controller in our own right.
        </Summary>
        <p>
          For customer personal data, you are the controller, or a processor acting for another controller, and we are your processor, or subprocessor. You are
          responsible for having a lawful basis for the processing, for the instructions you give, and for the content your workspace members add.
        </p>
        <p>
          We act as an independent controller only for personal data we need to run our own business: account administration, billing, security records about
          the service as a whole, and our correspondence with you. That data is covered by our <Link to="/legal/privacy">privacy policy</Link>.
        </p>

        <h2 id="instructions">Processing on your instructions</h2>
        <Summary>
          We only process your data to provide Daylinka as described in the agreement, and as you direct through your settings and requests. If we think an
          instruction breaks the law, we tell you.
        </Summary>
        <p>
          Your instructions are the agreement, this addendum and how you and your members configure and use Daylinka, for example the people you invite, the roles you
          assign, and whether the assistant’s AI model is switched on for your deployment. Other instructions must be in writing and agreed by both of us.
        </p>
        <p>
          We won’t process customer personal data for any other purpose, unless the law requires it. In that case we tell you first, unless the law forbids it. We
          won’t sell customer personal data, use it for advertising, or use it to train AI models. If we believe an instruction breaks data protection law, we tell
          you and may pause that processing until it is resolved.
        </p>

        <h2 id="details">Details of the processing</h2>
        <Summary>
          We store, sync and display your workspace data so your team can work together. The table below is the formal description of what that involves.
        </Summary>
        <LegalTable
          caption="Details of the processing"
          columns={['Item', 'Description']}
          minWidth={600}
          rows={[
            ['Subject matter', 'Providing Daylinka, the hosted workspace for meetings, team work, bots, cloud PCs and personal planning, under the agreement.'],
            ['Duration', 'The term of the agreement, plus the time needed to delete or return data as described in this addendum.'],
            [
              'Nature and purpose',
              'Hosting and storing data; syncing it between devices and members; relaying chat, presence and call setup in real time; recording audit events; generating assistant replies when that feature is switched on; and providing support you ask for.',
            ],
            [
              'People the data is about',
              'Your workspace members and guests, people you invite, and people mentioned in your content, such as interview candidates, students, clients and contacts.',
            ],
            [
              'Kinds of personal data',
              'Names, email addresses, usernames, optional phone numbers, time zones and roles; password hashes and session records, including IP addresses and browser descriptions; invites; audit events; and whatever personal data your members put into their content, including messages, tasks, reports, schedules, notes and assistant conversations.',
            ],
            [
              'Sensitive data',
              'Daylinka isn’t designed for special categories of personal data, and you agree not to add them unless you need to and the law allows it. The personal tracker includes optional health logs, such as sleep, which stay private to the person who enters them.',
            ],
            ['How often', 'Continuously, while the service is in use.'],
            [
              'Retention',
              'Sessions last up to 30 days, audit events are deleted after 180 days, daily disk snapshots age out after at least 7 days, and content is kept until you or your members delete it or the agreement ends.',
            ],
          ]}
        />

        <h2 id="personnel">People who handle the data</h2>
        <Summary>
          Only people who need access to run the service can reach your data, and they are bound to keep it confidential.
        </Summary>
        <p>
          We limit access to customer personal data to the people who need it to provide, maintain and support Daylinka. Everyone with access is bound by a duty of
          confidentiality, through their employment or contract, that continues after they leave. They use the access only for those purposes, look only at what
          the task requires, and lose it when their role no longer needs it.
        </p>

        <h2 id="security-measures">Security measures</h2>
        <Summary>
          We protect customer personal data with technical and organizational measures suited to the risk. The main ones are listed here, and the security overview
          explains them in more depth.
        </Summary>
        <LegalTable
          caption="Technical and organizational security measures"
          columns={['Area', 'Measures']}
          minWidth={600}
          rows={[
            ['Access control', 'Owner, admin, member and guest roles. Guests can read shared data but not change it. Inviting people, changing roles and reading the audit log need an owner or admin.'],
            ['Workspace separation', 'Shared documents are stored per workspace and private documents per person. Realtime topics are scoped to the workspace.'],
            ['Authentication', 'Passwords hashed with scrypt and a per-account salt, compared in constant time. Rate limits on sign-in attempts and registrations.'],
            ['Sessions', 'Random tokens stored only as SHA-256 fingerprints, expiring after 30 days, and revoked on sign-out or sign-out everywhere.'],
            ['Encryption in transit', 'TLS for every request and the realtime connection, with strict transport security. Call media is encrypted between browsers.'],
            ['Encryption at rest', 'The database disk and its snapshots are encrypted by the hosting provider.'],
            ['Logging', 'Audit events for sign-ins, invites, role changes and workspace changes, kept for 180 days.'],
            ['Availability', 'Daily disk snapshots kept for at least 7 days, transactional writes, and health checks on the service.'],
            ['Application safeguards', 'Input validation, prepared database statements, size and rate limits, and browser security headers.'],
            ['Development', 'Strict type checking on every build, few dependencies, review of security-sensitive changes, and no customer data in development.'],
          ]}
        />
        <p>
          We review these measures as Daylinka changes and may update them, as long as the overall level of protection doesn’t go down. The{' '}
          <Link to="/legal/security">security overview</Link> describes each one in more detail, including what we haven’t put in place yet.
        </p>

        <h2 id="subprocessors">Subprocessors</h2>
        <Summary>
          Render hosts Daylinka. Anthropic writes assistant replies, but only when that feature is switched on. An email provider will be added only when email
          delivery is configured. We tell you before adding anyone new.
        </Summary>
        <LegalTable
          caption="Subprocessors that may process customer personal data"
          columns={['Subprocessor', 'Purpose', 'Data involved', 'Location', 'When it is used']}
          minWidth={860}
          rows={SUBPROCESSORS.map((s) => [<strong key={s.name}>{s.name}</strong>, s.purpose, s.data, s.location, s.when])}
        />
        <p>
          When a call starts, participants’ browsers also contact a public connection-setup server, which sees their IP addresses but no call content and no
          workspace data. We don’t treat it as a subprocessor, but we mention it so the picture is complete.
        </p>
        <h3>Our responsibilities</h3>
        <p>
          We choose subprocessors with care, bind each one by written contract to data protection obligations at least as protective as this addendum, and remain
          responsible to you for their work.
        </p>
        <h3>Changes</h3>
        <p>
          We give at least 30 days’ notice before adding or replacing a subprocessor, by updating this page and notifying workspace owners in the app or by email.
          If you have a reasonable data protection objection, tell us within that period at <MailLink email={CONTACT.privacyEmail} />. We will try to find a
          solution, such as not using the new subprocessor for your data. If we can’t, you may end the affected part of the service and receive a refund of fees you
          paid in advance for the time after it ends.
        </p>

        <h2 id="assistance">Helping you meet your obligations</h2>
        <Summary>
          If one of your members asks to see or delete their data, or you need to assess a risk, we help you, taking into account what we can reasonably do.
        </Summary>
        <ul>
          <li>
            <strong>Requests from individuals.</strong> If someone contacts us directly about customer personal data, we pass the request to you and don’t answer
            it ourselves unless you ask us to. Daylinka lets you correct, export and delete much of the data yourself, and we help with the rest.
          </li>
          <li>
            <strong>Assessments.</strong> We give you the information you reasonably need for data protection impact assessments and for consultations with
            authorities about the processing.
          </li>
          <li>
            <strong>Security questionnaires.</strong> We answer reasonable security questionnaires about Daylinka.
          </li>
        </ul>

        <h2 id="breaches">Personal data breaches</h2>
        <Summary>
          If a breach affects your data, we tell you without undue delay, and within 72 hours of confirming it, with what we know and what we are doing about it.
        </Summary>
        <p>
          When we become aware of a personal data breach affecting customer personal data, we notify the workspace owner and your other designated contacts without
          undue delay, and within 72 hours of confirming the breach. As far as we know at the time, the notice describes:
        </p>
        <ul>
          <li>what happened and when,</li>
          <li>the kinds of data and the approximate number of people and records involved,</li>
          <li>the likely consequences,</li>
          <li>what we have done and are doing to contain it and reduce the harm,</li>
          <li>who to contact for more information.</li>
        </ul>
        <p>
          If we don’t know everything yet, we send what we have and follow up as we learn more. We work with you on any notice you need to give to authorities or
          individuals. Telling you about a breach doesn’t mean we accept fault for it.
        </p>

        <h2 id="audits">Audits and information</h2>
        <Summary>
          We give you the information you need to check that we keep these commitments. Because we are remote-first, audits are done through documents and remote
          sessions.
        </Summary>
        <p>
          On request, we provide information that shows how we meet this addendum, including this page, the security overview, answers to security
          questionnaires and, once they exist, reports from independent assessments. {co} doesn’t hold security certifications today, and our plans are listed on
          the <Link to="/legal/security#roadmap">security page</Link>.
        </p>
        <p>If that information isn’t enough, you or an independent auditor bound by confidentiality may audit our compliance with this addendum, as long as:</p>
        <ul>
          <li>you give at least 30 days’ notice and agree the scope with us beforehand,</li>
          <li>the audit is carried out remotely, during business hours, and avoids disrupting the service or other customers’ data,</li>
          <li>it happens no more than once a year, unless a regulator requires it or it follows a personal data breach,</li>
          <li>you cover your own costs and share the findings with us.</li>
        </ul>
        <p>Audits of our subprocessors take place through the reports and information those providers make available.</p>

        <h2 id="deletion">Deletion and return</h2>
        <Summary>
          When the agreement ends you have 30 days to export your data. We then delete it within a further 30 days, and backups age out on their normal schedule.
        </Summary>
        <p>
          While the agreement is in force, you and your members can export and delete content using the features in Daylinka, and we help with anything those
          features don’t cover.
        </p>
        <p>
          When the agreement ends, you have 30 days to export customer personal data. We then delete it from the live service within 30 days. Copies in daily
          disk snapshots are deleted as those snapshots age out, after at least 7 more days, and stay protected by this addendum until then. On request, we
          confirm deletion in writing. If the law requires us to keep some data for longer, we keep it protected and use it only for that requirement.
        </p>

        <h2 id="transfers">International transfers</h2>
        <Summary>
          Your data is stored in the hosting region of your deployment. If personal data has to move to a country without adequate protection, we use safeguards
          the law recognizes.
        </Summary>
        <p>
          Each deployment runs in one hosting region. A subprocessor may process data in another country, as shown in the subprocessor table. Where data
          protection law restricts a transfer, we rely on a recognized mechanism, such as standard contractual clauses with the recipient, and we can sign the
          appropriate clauses with you as part of the agreement.
        </p>
        <p>
          If a transfer mechanism we rely on stops being valid, we work with you to put another one in place or to stop the transfer.
        </p>

        <h2 id="precedence">Liability and precedence</h2>
        <Summary>
          The liability limits in the agreement also apply to this addendum. On anything about personal data, this addendum wins over the terms of service.
        </Summary>
        <p>
          Each party’s liability under this addendum is subject to the limits in the agreement, unless data protection law says otherwise. If this addendum
          conflicts with the terms of service, this addendum applies to the processing of personal data. If transfer clauses we have signed with you conflict with
          this addendum, those clauses apply.
        </p>
        <p>
          We may update this addendum to reflect changes in the law or in Daylinka. We give notice before material changes, and we won’t reduce the overall
          protection of customer personal data during your term.
        </p>

        <h2 id="contact">Contact</h2>
        <Summary>
          For anything about this addendum, write to <MailLink email={CONTACT.privacyEmail} />. Security issues go to <MailLink email={CONTACT.securityEmail} />.
        </Summary>
        <p>
          Data protection questions, signed copies and subprocessor objections: <MailLink email={CONTACT.privacyEmail} />. Security issues and suspected breaches:{' '}
          <MailLink email={CONTACT.securityEmail} />. Order forms and Enterprise agreements: <MailLink email={CONTACT.salesEmail} />.
        </p>
      </div>
    </DocLayout>
  )
}
