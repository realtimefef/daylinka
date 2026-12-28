import { Link } from 'react-router-dom'
import { Cloud, FileCheck2, FileText, Globe2, KeyRound, Lock, Receipt, Server, ShieldCheck, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { ButtonLink } from '@/components/ui'
import { REGIONS } from '@/store/computeCatalog'
import { CTABand, Callout, Container, PageHero, Quote, Section, Spotlight, Stats, Steps } from '../blocks'
import { CONTACT } from '../contact'
import { usePageMeta } from '../usePageMeta'
import { FaqSplit } from '../solutions/parts/FaqSplit'
import { AdminConsoleMock, RegionPolicyMock, SpendControlsMock } from './parts/mocks'
import { SupportTiers } from './parts/SupportTiers'

const proof = [
  { icon: KeyRound, text: 'SAML and OIDC single sign-on' },
  { icon: Globe2, text: `Data kept in ${REGIONS.length} regions` },
  { icon: ShieldCheck, text: '99.95% uptime SLA' },
]

const controlGroups: { title: string; items: { title: string; text: string }[] }[] = [
  {
    title: 'Identity and access',
    items: [
      { title: 'Single sign-on', text: 'SAML 2.0 or OpenID Connect with your identity provider. Route people by email domain and require SSO for everyone.' },
      { title: 'SCIM provisioning', text: 'People and groups sync from your directory. Remove someone there and their access ends at once.' },
      { title: 'Roles and permissions', text: 'Owner, admin, member and guest, with access set per room and per machine.' },
      { title: 'Sessions and two-step sign-in', text: 'Require an authenticator app, see where each person is signed in and end any session.' },
    ],
  },
  {
    title: 'Data protection',
    items: [
      { title: `Residency in ${REGIONS.length} regions`, text: `${REGIONS.map((r) => r.name).join(', ')}. Pin each product to the region you choose.` },
      { title: 'Encryption', text: 'TLS 1.3 in transit and AES-256 at rest, for every product and every region.' },
      { title: 'Customer-managed keys', text: 'Encrypt workspace data with keys you hold. Revoke a key and the data it protects can no longer be read.' },
      { title: 'Retention', text: 'Choose how long messages, reports, bot logs and the audit log are kept, product by product.' },
    ],
  },
  {
    title: 'Oversight',
    items: [
      { title: 'Audit log', text: 'Sign-ins, role changes, rooms, deploys and machine actions, filtered by area and exportable to your SIEM.' },
      { title: 'API keys you can see', text: 'Every key shows when it was created and last used, and an admin can revoke it in one step.' },
      { title: 'Uptime SLA', text: '99.95% monthly uptime with service credits, and a public status page for every incident.' },
      { title: 'Admin console', text: 'Usage by team, spend limits for compute and policy controls for each product, in one place.' },
    ],
  },
]

const deployment: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Cloud, title: 'Hosted in a shared region', text: 'The usual setup. Your workspace runs in the region you pick, isolated from other customers’ data and keys.' },
  { icon: Server, title: 'Private regions for cloud PCs', text: 'Cloud PCs run on capacity reserved for your organization, in the region you choose, with their own network rules.' },
  { icon: Lock, title: 'Self-hosted', text: 'The Daylinka server can run in your own environment. The self-hosting guide is in the developer docs; sales can scope support for it.' },
]

const dataRules = [
  {
    title: 'Shared data belongs to the workspace',
    text: 'Rooms, channels, team tasks, daily reports, bots and cloud PCs belong to the organization. When someone leaves, their work stays and you choose who takes over their bots and machines.',
  },
  {
    title: 'Personal data stays personal',
    text: 'Each person’s tracker, daily planner, journal and personal manager are private to them. Admins manage the workspace, not people’s private planning.',
  },
  {
    title: 'Export on your schedule',
    text: 'Export the workspace whenever you want, the audit log as CSV and calendars as ICS. The REST API covers the rest, so nothing is locked in.',
  },
]

const procurement: { icon: LucideIcon; title: string; text: string; link?: { to: string; label: string } }[] = [
  {
    icon: FileCheck2,
    title: 'Security questionnaire',
    text: 'Send us yours, or start from our completed standard questionnaire and the security overview. A security engineer joins the call if you want one.',
    link: { to: '/legal/security', label: 'Read the security overview' },
  },
  {
    icon: FileText,
    title: 'Data processing addendum',
    text: 'A DPA ready to sign, with the subprocessor list and the regions each one operates in. We review your own paper if you prefer it.',
    link: { to: '/legal/dpa', label: 'Read the DPA' },
  },
  {
    icon: Users,
    title: 'A pilot before you commit',
    text: 'Thirty days with one team, single sign-on switched on from the first day, and success measures agreed up front. If you go ahead, the pilot workspace becomes your production workspace.',
  },
  {
    icon: Receipt,
    title: 'Invoicing that fits',
    text: 'One annual invoice for seats, net 30 terms and your PO number on every invoice. Compute is invoiced monthly or drawn from a prepaid commitment.',
  },
]

const faqs = [
  {
    q: 'How is Enterprise priced?',
    a: 'On an annual agreement sized to the number of members, the compute you expect to run and the support you need. Pricing per member comes down as the organization grows. Sales will put a quote together after a short call.',
  },
  {
    q: 'Do you have SOC 2 or ISO 27001 reports?',
    a: 'Not yet. Independent audits against both are on our roadmap, and sales can share the current timeline. In the meantime we describe our controls in the security overview, answer your questionnaire in full and make engineers available for your review.',
  },
  {
    q: 'Which identity providers work with single sign-on?',
    a: 'Any provider that supports SAML 2.0 or OpenID Connect. You add the metadata or issuer URL, choose the email domain to route, and decide whether SSO is required for everyone.',
  },
  {
    q: 'What happens when someone leaves?',
    a: 'Remove them in your directory and SCIM ends their access straight away. Their shared work stays in the workspace, and an admin picks who takes over their bots and cloud PCs.',
  },
  {
    q: 'Can admins see people’s personal planning?',
    a: 'No. The tracker, daily planner, journal and personal manager are private to each person. Admins see workspace data: rooms, channels, tasks, reports, bots and machines.',
  },
  {
    q: 'Can we run Daylinka on our own infrastructure?',
    a: 'Yes. The server can be self-hosted, and the guide is in the developer docs. Talk to sales about support terms for self-hosted deployments.',
  },
  {
    q: 'What does the uptime SLA cover?',
    a: 'Availability of the Daylinka service, measured each month, with service credits if we fall below 99.95%. Incidents and maintenance are posted on the public status page as they happen.',
  },
]

export default function EnterprisePage() {
  usePageMeta(
    'Enterprise',
    'Daylinka for large organizations: SSO with SAML or OIDC, SCIM, an audit log, data residency in eight regions, customer-managed keys, compute spend controls and a 99.95% uptime SLA.',
  )

  return (
    <>
      <PageHero
        tone="dark"
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Enterprise' }]}
        title="Roll Daylinka out to everyone, with the controls IT expects."
        lead="Single sign-on, directory sync, an audit log, regional data and spend limits for compute, applied the same way to meetings, machines and planning. One vendor to review instead of six."
        actions={
          <>
            <ButtonLink to="/company/contact" size="lg" variant="inverse">
              Talk to sales
            </ButtonLink>
            <Link
              to="/legal/security"
              className="inline-flex h-12 items-center rounded-[var(--radius-control)] border border-white/25 px-6 text-[15px] font-medium text-white transition-colors hover:border-white/50 hover:bg-white/[0.06]"
            >
              Read the security overview
            </Link>
          </>
        }
        visual={<AdminConsoleMock />}
      >
        <ul className="flex flex-wrap gap-x-6 gap-y-3 text-[13.5px] text-white/65">
          {proof.map((p) => (
            <li key={p.text} className="flex items-center gap-2">
              <p.icon className="size-4 text-dawn" aria-hidden />
              {p.text}
            </li>
          ))}
        </ul>
      </PageHero>

      <section className="border-b border-line bg-surface" aria-label="Enterprise commitments">
        <Container className="py-12">
          <Stats
            items={[
              { value: '99.95%', label: 'Monthly uptime, with service credits' },
              { value: String(REGIONS.length), label: 'Regions to keep data in' },
              { value: '1 hour', label: 'First reply to urgent issues, 24×7' },
              { value: '300', label: 'People in a single room' },
            ]}
          />
        </Container>
      </section>

      <Section id="security" title="Security controls that cover every product" intro="The same identity, data and oversight controls apply to rooms, messages, tasks, bots, cloud PCs and planning. Review them once.">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-10">
          {controlGroups.map((g) => (
            <div key={g.title}>
              <h3 className="heading border-b-2 border-night pb-3 text-[19px] text-ink">{g.title}</h3>
              <dl className="mt-5 flex flex-col gap-5">
                {g.items.map((i) => (
                  <div key={i.title}>
                    <dt className="text-[15px] font-semibold text-ink">{i.title}</dt>
                    <dd className="mt-1 text-[14.5px] leading-relaxed text-ink-2">{i.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <div className="mt-12 max-w-[880px]">
          <Callout title="About certifications">
            We describe our controls rather than point to badges. Independent SOC 2 and ISO 27001 audits are on our roadmap, and we’ll share the timeline and our full
            security overview with your team. Questions go to{' '}
            <a href={`mailto:${CONTACT.securityEmail}`} className="font-medium text-night underline decoration-night/30 underline-offset-2 hover:decoration-night">
              {CONTACT.securityEmail}
            </a>
            .
          </Callout>
        </div>
      </Section>

      <Section id="residency" tone="surface" title="Where data lives, and what compute costs" intro="Two questions every review asks. Admins answer both from the same console.">
        <div className="flex flex-col gap-20 lg:gap-24">
          <Spotlight
            title={`Data residency in ${REGIONS.length} regions`}
            text="Choose where each product keeps its data, from messages and whiteboards to bot logs and cloud PC disks. Use your own keys for the products that need them, and Daylinka’s for the rest."
            points={['A region per product, not just per workspace', 'Customer-managed keys you can rotate or revoke', 'A subprocessor list with the regions each one uses']}
            visual={<RegionPolicyMock />}
            link={{ to: '/legal/dpa', label: 'Data processing and subprocessors' }}
          />
          <Spotlight
            reverse
            title="Spend controls for compute"
            text="Cloud PCs and bots are where costs can surprise you. Set a monthly limit for each team, warn owners before they reach it, and decide who can start large machines and where."
            points={['Monthly limits per team and per person', 'Approval for GPU workstations', 'Default sleep timers and allowed regions']}
            visual={<SpendControlsMock />}
            link={{ to: '/product/cloud-pcs', label: 'More about cloud PCs' }}
          />
        </div>
      </Section>

      <Section id="deployment" tone="dark" title="Deployment and data, on your terms" intro="Pick where Daylinka runs, keep the line between company and personal data clear, and leave with everything whenever you choose.">
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {deployment.map((d) => (
            <li key={d.title} className="rounded-[var(--radius-panel)] border border-white/10 bg-white/[0.04] p-6">
              <d.icon className="size-5 text-dawn" aria-hidden />
              <h3 className="heading mt-4 text-[18px] text-white">{d.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-white/70">{d.text}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-14 grid grid-cols-1 gap-10 border-t border-white/10 pt-10 md:grid-cols-3">
          {dataRules.map((r) => (
            <div key={r.title}>
              <dt className="heading text-[17px] text-white">{r.title}</dt>
              <dd className="mt-2 text-[14.5px] leading-relaxed text-white/70">{r.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="procurement" title="Ready for procurement" intro="The paperwork a security and purchasing review asks for, ready before you ask.">
        <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-[var(--radius-showcase)] border border-line bg-line md:grid-cols-2">
          {procurement.map((p) => (
            <li key={p.title} className="flex flex-col bg-surface p-7 sm:p-8">
              <p.icon className="size-5 text-night" aria-hidden />
              <h3 className="heading mt-4 text-[19px] text-ink">{p.title}</h3>
              <p className="mt-2 max-w-[52ch] text-[14.5px] leading-relaxed text-ink-2">{p.text}</p>
              {p.link && (
                <Link to={p.link.to} className="mt-4 self-start text-[14.5px] font-semibold text-night hover:underline">
                  {p.link.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="support" tone="surface" title="Support that scales with the rollout" intro="Every plan gets a person, not a bot. Enterprise adds a named lead who knows your setup, and a one-hour reply to urgent issues at any time of day.">
        <SupportTiers />
      </Section>

      <Section id="rollout" title="How a rollout usually goes" intro="Most organizations go from pilot to everyone in six to ten weeks. The order matters: identity first, then policy, then people.">
        <Steps
          items={[
            { title: 'Pilot with one team', text: 'Thirty days, single sign-on on from day one, and two or three success measures agreed with your sponsor.' },
            { title: 'Connect identity', text: 'Single sign-on for everyone, SCIM for people and groups, and directory groups mapped to Daylinka roles.' },
            { title: 'Set policy and regions', text: 'Regions per product, retention windows, compute limits per team and who may start large machines.' },
            { title: 'Roll out by department', text: 'Admin training, open office hours in the first weeks, and your named support lead on call for questions.' },
          ]}
        />
        <div className="mt-16 border-t border-line pt-12">
          <Quote
            quote="Security signed off in one review instead of six. The pilot team never had to move workspaces, so the rollout felt like inviting people in."
            name="Marta Lindqvist"
            role="IT director, Calder Freight Group"
          />
        </div>
      </Section>

      <FaqSplit
        title="Questions from security and IT"
        intro={
          <>
            For anything specific to your review, write to{' '}
            <a href={`mailto:${CONTACT.salesEmail}`} className="font-medium text-night underline decoration-night/30 underline-offset-2 hover:decoration-night">
              {CONTACT.salesEmail}
            </a>
            . We reply {CONTACT.supportResponse}.
          </>
        }
        items={faqs}
        links={[
          { to: '/legal/security', label: 'Security overview' },
          { to: '/legal/dpa', label: 'Data processing addendum' },
          { to: '/pricing#compare', label: 'Compare plans' },
        ]}
      />

      <CTABand
        title="Plan a rollout with someone who has done it before."
        text="Tell us about your organization and your review process. We’ll set up a pilot and send the paperwork your security team needs."
        primary={{ to: '/company/contact', label: 'Contact sales' }}
        secondary={{ to: '/legal/security', label: 'Security overview' }}
      />
    </>
  )
}
