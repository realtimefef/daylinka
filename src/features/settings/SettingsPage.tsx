import { useSearchParams } from 'react-router-dom'
import { PageHeader, Tabs } from '@/components/ui'
import { useAuth } from '@/store/auth'
import { ProfileTab } from './ProfileTab'
import { TeamTab } from './TeamTab'
import { SecurityTab } from './SecurityTab'
import { BillingTab } from './BillingTab'
import { AuditTab } from './AuditTab'
import { ServerTab } from './ServerTab'

type Tab = 'profile' | 'team' | 'security' | 'billing' | 'audit' | 'server'

export default function SettingsPage() {
  const user = useAuth((s) => s.user)!
  const [params, setParams] = useSearchParams()
  const tab = (['profile', 'team', 'security', 'billing', 'audit', 'server'].includes(params.get('tab') ?? '') ? params.get('tab') : 'profile') as Tab

  return (
    <>
      <PageHeader title="Settings" description={`Your profile and how ${user.org} is run: people, security, billing and the audit trail.`}>
        <Tabs<Tab>
          value={tab}
          onChange={(t) => setParams({ tab: t }, { replace: true })}
          items={[
            { value: 'profile', label: 'Profile and notifications' },
            { value: 'team', label: 'Team and data' },
            { value: 'security', label: 'Security' },
            { value: 'billing', label: 'Plan and billing' },
            { value: 'audit', label: 'Audit log' },
            { value: 'server', label: 'Server and sync' },
          ]}
        />
      </PageHeader>
      {tab === 'profile' && <ProfileTab />}
      {tab === 'team' && <TeamTab />}
      {tab === 'security' && <SecurityTab />}
      {tab === 'billing' && <BillingTab />}
      {tab === 'audit' && <AuditTab />}
      {tab === 'server' && <ServerTab />}
    </>
  )
}
