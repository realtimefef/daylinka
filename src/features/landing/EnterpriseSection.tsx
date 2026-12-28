import { Activity, Building2, FileClock, Globe2, KeyRound, Lock, UserCog, Users } from 'lucide-react'
import { MoreLinks } from './MoreLinks'

const controls = [
  { icon: KeyRound, title: 'Single sign-on', text: 'SAML 2.0 and OpenID Connect with your identity provider. Enforce SSO for every member.' },
  { icon: Users, title: 'SCIM provisioning', text: 'People and groups sync from your directory. Leavers lose access the moment they are removed.' },
  { icon: UserCog, title: 'Roles and permissions', text: 'Owner, admin, member and guest roles, with per-room and per-machine access.' },
  { icon: FileClock, title: 'Audit log', text: 'Every sign-in, room, deploy and machine action is recorded and exportable to your SIEM.' },
  { icon: Globe2, title: 'Data residency', text: 'Choose where recordings, files and cloud PCs live across 8 regions.' },
  { icon: Lock, title: 'Encryption', text: 'TLS 1.3 in transit and AES-256 at rest, with customer-managed keys on Enterprise.' },
  { icon: Activity, title: 'Uptime SLA', text: '99.95% monthly uptime with service credits and a public status page.' },
  { icon: Building2, title: 'Admin console', text: 'Usage by team, spend limits for compute, and policy controls for every product.' },
]

export function EnterpriseSection() {
  return (
    <section id="enterprise" className="scroll-mt-20 border-y border-line bg-surface">
      <div className="mx-auto grid grid-cols-1 max-w-[1240px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:py-28">
        <div>
          <h2 className="display text-[36px] text-ink sm:text-[46px]">Ready for the security review.</h2>
          <p className="mt-5 max-w-[44ch] text-[16.5px] leading-relaxed text-ink-2">
            IT gets one vendor to assess instead of six. Controls apply to meetings, compute and planning data alike, and a ready security questionnaire and DPA keep the review
            short.
          </p>
          <MoreLinks
            className="mt-6"
            links={[
              { to: '/enterprise', label: 'Daylinka for enterprise' },
              { to: '/legal/security', label: 'Security overview' },
            ]}
          />
          <div className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-6">
            <div>
              <p className="tnum text-[40px] font-bold leading-none text-ink stretch-cond">99.95%</p>
              <p className="mt-1 text-[13px] text-ink-3">Uptime commitment</p>
            </div>
            <div>
              <p className="tnum text-[40px] font-bold leading-none text-ink stretch-cond">8</p>
              <p className="mt-1 text-[13px] text-ink-3">Data regions</p>
            </div>
          </div>
        </div>
        <dl className="grid grid-cols-1 gap-x-10 gap-y-7 sm:grid-cols-2">
          {controls.map((c) => (
            <div key={c.title} className="flex gap-4">
              <c.icon className="mt-0.5 size-5 shrink-0 text-night" aria-hidden />
              <div>
                <dt className="heading text-[16px] text-ink">{c.title}</dt>
                <dd className="mt-1 text-[14.5px] leading-relaxed text-ink-2">{c.text}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
