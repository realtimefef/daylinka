import { Link } from 'react-router-dom'
import { DocLayout, type TocItem } from '../blocks'
import { CONTACT } from '../contact'
import { usePageMeta } from '../usePageMeta'
import { LastUpdated, LegalAside, LegalTable, MailLink, Summary, legalCrumbs } from './parts'

const TOC: TocItem[] = [
  { id: 'about', title: 'About these terms' },
  { id: 'accounts', title: 'Your account' },
  { id: 'workspaces', title: 'Workspaces, owners and admins' },
  { id: 'acceptable-use', title: 'Acceptable use' },
  { id: 'bots-and-pcs', title: 'Bots, automations and cloud PCs' },
  { id: 'your-content', title: 'Your content' },
  { id: 'our-service', title: 'Our service and feedback' },
  { id: 'plans', title: 'Plans, billing and trials' },
  { id: 'cancellation', title: 'Cancellation and refunds' },
  { id: 'availability', title: 'Availability and support' },
  { id: 'third-parties', title: 'Third-party services' },
  { id: 'termination', title: 'Suspension and termination' },
  { id: 'disclaimers', title: 'Disclaimers' },
  { id: 'liability', title: 'Limits of liability' },
  { id: 'law', title: 'Governing law and disputes' },
  { id: 'changes', title: 'Changes to these terms' },
  { id: 'contact', title: 'Contact' },
]

export default function TermsPage() {
  usePageMeta(
    'Terms of service',
    'The agreement for using Daylinka: accounts, acceptable use, rules for bots and cloud PCs, your content, plans and billing, availability, termination and liability.',
  )
  const co = CONTACT.companyName

  return (
    <DocLayout
      crumbs={legalCrumbs('Terms of service')}
      title="Terms of service"
      lead="The agreement between you and us for using Daylinka. We have tried to write it so it can be read in one sitting, with a summary at the top of each section. The summaries help you find your way; the full text of each section is what applies."
      meta={<LastUpdated />}
      toc={TOC}
      aside={<LegalAside current="/legal/terms" email={CONTACT.supportEmail} emailLabel="Questions about these terms" />}
    >
      <div className="tnum">
        <h2 id="about">About these terms</h2>
        <Summary>
          By using Daylinka you agree to these terms. If you use it for an organization, you agree on the organization’s behalf. A signed order form, if you have one,
          takes priority.
        </Summary>
        <p>
          These terms are an agreement between you and {co}, meaning the company that provides Daylinka to you, as named on your order form, invoice or account (“we”,
          “us”). They cover the Daylinka app, the hosted service behind it and this website.
        </p>
        <p>
          If you accept these terms for a school, a company or another organization, you confirm that you are allowed to bind it, and “you” means that
          organization. You must be old enough to form a binding contract where you live, and at least 13 in any case.
        </p>
        <p>Some other documents form part of the agreement:</p>
        <ul>
          <li>an order form or other signed agreement, if you have one,</li>
          <li>
            our <Link to="/legal/dpa">data processing addendum</Link>, when we process personal data on behalf of an organization,
          </li>
          <li>
            our <Link to="/legal/privacy">privacy policy</Link>, <Link to="/legal/cookies">cookie policy</Link> and{' '}
            <Link to="/legal/security">security overview</Link>, which describe how we handle data.
          </li>
        </ul>
        <p>
          If they conflict, an order form comes first, then the data processing addendum on anything about personal data, then these terms, then the policies.
        </p>

        <h2 id="accounts">Your account</h2>
        <Summary>
          Give accurate details, keep your password to yourself, and tell us if you think someone else has got into your account. You are responsible for what
          happens under it.
        </Summary>
        <ul>
          <li>Use your real name and an email address you control. We use that address to confirm requests and to reach you about your account.</li>
          <li>Keep your password private and don’t reuse one from another site. Each person needs their own account; accounts can’t be shared.</li>
          <li>Sign out on shared computers. A sign-in lasts up to 30 days, and you can sign out of every device at once.</li>
          <li>
            If you suspect someone else is using your account, sign out everywhere, change your password, and write to{' '}
            <MailLink email={CONTACT.securityEmail} />.
          </li>
        </ul>
        <p>
          The demo workspace is for trying Daylinka. It is saved only in your browser, it isn’t backed up, and we can’t recover it if your browser’s data is cleared.
        </p>

        <h2 id="workspaces">Workspaces, owners and admins</h2>
        <Summary>
          A workspace belongs to its owner, or to the organization the owner acts for. Owners and admins decide who joins and what role they have, and they are
          responsible for the people they invite.
        </Summary>
        <p>
          Whoever creates a workspace becomes its owner. If you create it for an organization, the organization controls it, and it can ask us to transfer
          ownership to someone else if the owner leaves. Owners and admins can invite people, change their roles and revoke invites, and they agree to invite only
          people who are allowed to see the workspace’s shared content.
        </p>
        <p>
          If you join a workspace that someone else controls, the owner can change your role or remove you. The content you contributed to shared spaces stays with
          the workspace. Your private areas, such as your planner, tracker and assistant history, stay with your account.
        </p>

        <h2 id="acceptable-use">Acceptable use</h2>
        <Summary>
          Use Daylinka for lawful purposes, treat other people with respect, and don’t attack, overload or misuse the service. Breaking these rules can get content
          removed or an account suspended.
        </Summary>
        <p>You agree not to use Daylinka to:</p>
        <ul>
          <li>break the law, or help someone else break it,</li>
          <li>harass, threaten, bully or discriminate against anyone, including in interviews, classes and messages,</li>
          <li>record or share other people in a call without the consent the law requires, or share someone’s private information without permission,</li>
          <li>upload content you don’t have the right to use, or content that sexually exploits anyone,</li>
          <li>send spam or unsolicited bulk messages, including through invites, automations or bots,</li>
          <li>distribute malware, phishing pages or anything designed to damage or take over devices,</li>
          <li>pretend to be another person or organization, or mislead people about who is behind a workspace, bot or message,</li>
          <li>probe, scan or test the security of Daylinka outside our vulnerability reporting rules, or get around rate limits, plan limits or access controls,</li>
          <li>scrape the service, or copy it to build a competing product,</li>
          <li>resell or provide Daylinka to others as a service without a written agreement with us.</li>
        </ul>
        <p>
          Researchers who follow the rules on our <Link to="/legal/security#disclosure">security page</Link> are welcome to test Daylinka, and those rules take priority
          over this section for that work.
        </p>

        <h2 id="bots-and-pcs">Bots, automations and cloud PCs</h2>
        <Summary>
          You are responsible for what your bots, automations and machines do. Run them for your own work, keep them away from other people’s systems, and don’t
          use them to hide abuse. We may stop a machine that puts others at risk.
        </Summary>
        <p>
          The bot runner, automations and cloud PCs give you compute that keeps running when you aren’t watching. Because they act on your behalf, these extra rules
          apply to anything you run with them:
        </p>
        <ul>
          <li>Every bot and machine needs a named owner in the workspace who watches its alerts and can stop it.</li>
          <li>Don’t mine cryptocurrency, unless we have agreed to it in writing.</li>
          <li>
            Don’t scan, attack or flood other networks, run open proxies or relays, or use machines to hide where traffic really comes from.
          </li>
          <li>
            Follow the rules of the services your bots talk to. A bot that posts to another platform must follow that platform’s terms and rate limits.
          </li>
          <li>Don’t use automations or bots to send messages people haven’t agreed to receive.</li>
          <li>Don’t store payment card numbers or passwords for other people’s accounts on a machine or in a bot’s settings.</li>
          <li>Keep credentials, such as API keys and bot tokens, secret, and rotate them if they may have leaked.</li>
          <li>Use resources within your plan. Sustained heavy use beyond what your plan includes needs a plan or agreement that covers it.</li>
        </ul>
        <p>
          If a bot or machine is harming the service, other customers or third parties, we may pause or stop it. Where we can, we tell the owner first and give
          them a chance to fix it. Where the harm is serious or ongoing, we act first and explain straight afterwards.
        </p>

        <h2 id="your-content">Your content</h2>
        <Summary>
          What you put into Daylinka stays yours. You let us store and process it only to run the service for you, and you make sure you have the right to put it
          there.
        </Summary>
        <p>
          “Your content” means everything you or your workspace create or upload: tasks, messages, reports, notes, code, files, settings, plans and the rest. You
          keep all your rights in it.
        </p>
        <p>
          You give us permission to host, copy, transmit, process and display your content only as needed to provide and support Daylinka for you. That includes
          showing shared content to the people in your workspace, and sending it to the providers listed in our{' '}
          <Link to="/legal/dpa#subprocessors">subprocessor list</Link> when you use the features they support, such as the assistant. This permission ends when the
          content is deleted, apart from copies in backups that age out on their normal schedule.
        </p>
        <p>
          We don’t use your content for advertising, and we don’t use it to train AI models. We look at it only to provide the service, to help when you ask, to
          investigate a breach of these terms, or when the law requires it.
        </p>
        <p>
          You are responsible for your content and for having the rights and consents it needs, for example from interview candidates, students or clients whose
          details you add.
        </p>

        <h2 id="our-service">Our service and feedback</h2>
        <Summary>Daylinka itself, its design and its code belong to us. You may use it under these terms. If you send us ideas, we may use them freely.</Summary>
        <p>
          We keep all rights in Daylinka, including the software, the design, the name and the documentation. While you follow these terms, we give you a personal,
          non-exclusive, non-transferable right to use Daylinka for your own purposes or your organization’s.
        </p>
        <p>
          Suggestions and feedback are welcome. If you send them, we may use them to improve Daylinka without owing you anything, and we won’t name you without asking.
        </p>
        <p>
          Some features may be marked as previews. They are offered to try out, may change or be removed, and aren’t covered by any service level commitment.
        </p>

        <h2 id="plans">Plans, billing and trials</h2>
        <Summary>
          Students use Daylinka free. Personal and Business plans are paid per month or per year, with a 14-day trial. Enterprise plans are agreed in writing. Cloud PCs
          are billed per machine.
        </Summary>
        <LegalTable
          caption="Daylinka plans"
          columns={['Plan', 'Price', 'Billing']}
          minWidth={560}
          rows={[
            ['Student', 'Free', 'For students, with a school email address.'],
            ['Personal', '$8 per month', 'Monthly, or yearly with two months free. 14-day trial.'],
            ['Business', '$18 per member, per month', 'Monthly, or yearly with two months free. 14-day trial.'],
            ['Enterprise', 'Agreed with you', 'Annual agreement set out in an order form.'],
          ]}
        />
        <ul>
          <li>
            Cloud PCs are billed per machine, on top of your plan, and you pay only for the hours a scheduled machine is on. Your plan’s included usage, such as bot
            runtime and cloud PC hours, is shown on the <Link to="/pricing">pricing page</Link>.
          </li>
          <li>Prices don’t include taxes, which are added where the law requires.</li>
          <li>Paid plans renew automatically at the end of each billing period until you cancel.</li>
          <li>
            If we change prices, we tell you at least 30 days before the change applies to you, and it takes effect at your next renewal. Enterprise prices are
            fixed for the term of the order form.
          </li>
          <li>If a payment fails, we let you know and give you time to fix it before paid features are paused.</li>
        </ul>
        <h3>Trials</h3>
        <p>
          Personal and Business plans start with a 14-day trial. When it ends, you can choose a paid plan. If you don’t, paid features stop and the workspace keeps
          working within the limits of the free plan. Nothing is deleted because a trial ended.
        </p>
        <h3>Billing today</h3>
        <p>
          Paid billing is not yet connected in the app. Until it is switched on for your workspace, no charges are made, and we will tell you before the first one.
        </p>

        <h2 id="cancellation">Cancellation and refunds</h2>
        <Summary>
          You can cancel at any time. Your plan stays active to the end of the period you paid for, and you keep access to your data for 30 days after that.
        </Summary>
        <ul>
          <li>Cancel from your workspace’s billing settings, or by writing to <MailLink email={CONTACT.supportEmail} />.</li>
          <li>After you cancel, the plan runs to the end of the current billing period and then doesn’t renew. We don’t charge cancellation fees.</li>
          <li>
            We don’t refund partial periods, except where the law gives you that right, where we end the service without cause, or where these terms say otherwise.
          </li>
          <li>If you live somewhere that gives consumers a right to cancel a new subscription within a set period, you keep that right.</li>
          <li>Enterprise agreements are cancelled as set out in the order form.</li>
        </ul>

        <h2 id="availability">Availability and support</h2>
        <Summary>
          We work to keep Daylinka available all the time, but there will be maintenance and the occasional outage. An uptime commitment with service credits applies
          only where an order form includes one.
        </Summary>
        <p>
          We monitor Daylinka and post incidents and maintenance on the <Link to="/status">system status page</Link>. We try to schedule maintenance for quiet hours and
          to announce it in advance when it will interrupt the service.
        </p>
        <p>
          Enterprise customers can have a service level agreement in their order form, setting a monthly uptime commitment and the service credits that apply if
          we miss it. Without one, Daylinka is provided without a specific uptime commitment.
        </p>
        <p>
          Support is by email at <MailLink email={CONTACT.supportEmail} /> and through the <Link to="/support">help center</Link>. We reply{' '}
          {CONTACT.supportResponse}. Video calls connect browsers directly, so call quality also depends on your network and devices.
        </p>

        <h2 id="third-parties">Third-party services</h2>
        <Summary>
          Daylinka relies on a few outside services, and you may connect it to others. Their terms apply to them, and we aren’t responsible for services we don’t run.
        </Summary>
        <p>
          We use providers to run Daylinka, such as our hosting provider and, when it is switched on, an AI provider for the assistant. They are listed in our{' '}
          <Link to="/legal/dpa#subprocessors">subprocessor list</Link>, and we remain responsible to you for the parts of the service they help us provide.
        </p>
        <p>
          Separately, you may link Daylinka to services you choose, point bots at other platforms, or follow links to other websites. Those services are governed by
          their own terms and privacy policies, and we aren’t responsible for how they work or what they do with data you send them.
        </p>
        <p>
          The assistant’s answers are generated automatically and can be wrong or incomplete. Check anything important before you rely on it.
        </p>

        <h2 id="termination">Suspension and termination</h2>
        <Summary>
          You can stop using Daylinka whenever you like. We only suspend or close accounts for serious reasons, and we warn you first when we can. You get time to take
          your data with you.
        </Summary>
        <p>
          You can stop using Daylinka at any time. To have your account deleted, write to <MailLink email={CONTACT.privacyEmail} /> from the email address on the
          account.
        </p>
        <p>We may suspend or end your access if:</p>
        <ul>
          <li>you seriously or repeatedly break these terms,</li>
          <li>payment is overdue after we have reminded you,</li>
          <li>we must, to comply with the law or a court order, or</li>
          <li>your use puts the service, other customers or third parties at real risk.</li>
        </ul>
        <p>
          Where we can, we tell you first, explain why and give you a reasonable chance to fix the problem. If we stop offering Daylinka altogether, we give at least
          90 days’ notice and refund any prepaid fees for the time after it closes.
        </p>
        <p>
          When an account or workspace ends, you have 30 days to export your content, unless we closed it for serious abuse or the law prevents it. After that we
          delete it, and backups age out on their normal schedule. Sections that by their nature should continue, such as those on content, liability and
          disputes, survive the end of the agreement.
        </p>

        <h2 id="disclaimers">Disclaimers</h2>
        <Summary>
          We work hard to make Daylinka reliable, but we can’t promise it will be perfect or never fail. Nothing here takes away rights that consumer law gives you.
        </Summary>
        <p>
          Apart from the commitments in these terms and any order form, Daylinka is provided “as is” and “as available”. To the extent the law allows, we don’t give
          other promises, whether stated or implied, for example that Daylinka will be uninterrupted or error-free, or that it will suit a particular purpose.
        </p>
        <p>
          Daylinka helps you organize work, money, health habits and studies, but it doesn’t give professional advice. Figures such as budgets, analytics and
          estimates are only as accurate as the data behind them.
        </p>
        <p>If you are a consumer, the law where you live may give you rights that can’t be limited. Nothing in these terms affects them.</p>

        <h2 id="liability">Limits of liability</h2>
        <Summary>
          If something goes wrong, each side’s liability is capped, and neither side is liable for indirect losses. The cap doesn’t apply where the law says it
          can’t.
        </Summary>
        <p>To the extent the law allows:</p>
        <ul>
          <li>
            neither you nor we are liable for indirect or consequential losses, such as lost profits, lost revenue or lost goodwill, even if they were foreseeable,
          </li>
          <li>
            each side’s total liability under this agreement is limited to the amount you paid us for Daylinka in the 12 months before the event that caused the
            claim, or the equivalent of 100 US dollars if that amount is lower or you use a free plan.
          </li>
        </ul>
        <p>These limits don’t apply to:</p>
        <ul>
          <li>liability the law doesn’t allow to be limited, such as for fraud, or for death or personal injury caused by negligence,</li>
          <li>your obligation to pay fees you owe,</li>
          <li>a breach of the acceptable use rules, or the rules for bots and machines.</li>
        </ul>
        <h3>Claims about your content</h3>
        <p>
          If you use Daylinka for an organization and someone brings a claim against us because of your content, or because of what your bots, automations or machines
          did, you agree to cover our reasonable costs of dealing with it, as long as we tell you promptly and let you take part in handling it. This doesn’t apply
          to consumers.
        </p>

        <h2 id="law">Governing law and disputes</h2>
        <Summary>
          If there is a problem, talk to us first. If we can’t solve it together, the law and courts named in your order form apply, or otherwise those of the place
          where the company that provides Daylinka is established.
        </Summary>
        <p>
          Before starting any formal dispute, write to us at <MailLink email={CONTACT.supportEmail} /> and describe the problem. We will try in good faith to
          resolve it within 30 days.
        </p>
        <p>
          These terms are governed by the laws named in your order form. If you don’t have an order form, they are governed by the laws of the place where the
          company that provides Daylinka to you is established, as shown on your invoice or account, without regard to rules that would point to another country’s
          law. The courts of that place decide disputes.
        </p>
        <p>
          If you are a consumer, you can also bring a claim in the courts where you live, and you keep the protection of the mandatory consumer laws of that place.
        </p>

        <h2 id="changes">Changes to these terms</h2>
        <Summary>
          We may update these terms as Daylinka changes. For changes that matter, we tell you at least 30 days ahead, and you can leave before they apply.
        </Summary>
        <p>
          When we change these terms, we update the date at the top of this page. For material changes, we give at least 30 days’ notice in the app or by email
          before they apply to you, unless a change is needed sooner for legal or security reasons. If you don’t agree with a change, you can cancel before it takes
          effect. If you keep using Daylinka after it takes effect, the new terms apply. Changes don’t alter a signed order form during its term.
        </p>
        <p>
          A few general points: if one part of these terms can’t be enforced, the rest still applies. If we don’t enforce a right straight away, we haven’t given it
          up. You can’t transfer this agreement without our consent, but we may transfer it to a company that takes over Daylinka, and we will tell you if we do.
        </p>

        <h2 id="contact">Contact</h2>
        <Summary>
          Questions about these terms go to <MailLink email={CONTACT.supportEmail} />. For plans and order forms, write to <MailLink email={CONTACT.salesEmail} />.
        </Summary>
        <p>
          General questions and support: <MailLink email={CONTACT.supportEmail} />. Plans, order forms and Enterprise agreements:{' '}
          <MailLink email={CONTACT.salesEmail} />. Security issues: <MailLink email={CONTACT.securityEmail} />. Privacy and data requests:{' '}
          <MailLink email={CONTACT.privacyEmail} />.
        </p>
        <p>
          {co} is a remote-first company. Formal legal notices can be sent by email to <MailLink email={CONTACT.supportEmail} />, and we will give you a postal
          address on request if you need one.
        </p>
      </div>
    </DocLayout>
  )
}
