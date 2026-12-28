import { useState } from 'react'
import { RotateCw } from 'lucide-react'
import { Button, Drawer, Tabs } from '@/components/ui'
import type { CloudPc } from '@/store/compute'
import { useNow } from '@/lib/hooks'
import { cn } from '@/lib/utils'
import { PcOverview } from './PcOverview'
import { PcPowerButtons } from './PcRow'
import { PcSettings } from './PcSettings'
import { PcSnapshots } from './PcSnapshots'
import { PcUsageCost } from './PcUsageCost'
import { OS_INFO } from './pcMeta'
import { pcActions } from './pcActions'
import { PcStatusPill, uptimeText } from './pcStatus'

type Tab = 'overview' | 'snapshots' | 'usage' | 'settings'

function LiveUptime({ pc }: { pc: CloudPc }) {
  const now = useNow(1000)
  const u = uptimeText(pc, now)
  return <p className={cn('tnum text-[13px]', u.live ? 'text-ink-2' : 'text-ink-3')}>{u.live ? `Up for ${u.text}` : u.text}</p>
}

export function PcDrawer({ pc, onClose, onDelete }: { pc: CloudPc; onClose: () => void; onDelete: (id: string) => void }) {
  const [tab, setTab] = useState<Tab>('overview')

  return (
    <Drawer
      open
      onClose={onClose}
      title={pc.name}
      width="max-w-2xl"
      description={
        <div className="flex flex-wrap items-center gap-2">
          <PcStatusPill pc={pc} />
          <span>
            {OS_INFO[pc.os].label} in {pc.region}
          </span>
        </div>
      }
    >
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <PcPowerButtons pc={pc} size="md" />
        {pc.status === 'running' && (
          <Button variant="ghost" icon={<RotateCw className="size-4" />} onClick={() => pcActions.restart(pc)}>
            Restart
          </Button>
        )}
        <div className="ml-auto">
          <LiveUptime pc={pc} />
        </div>
      </div>
      <Tabs<Tab>
        className="mb-5"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'overview', label: 'Overview' },
          { value: 'snapshots', label: 'Snapshots', count: pc.snapshots.length },
          { value: 'usage', label: 'Usage and cost' },
          { value: 'settings', label: 'Settings' },
        ]}
      />
      {tab === 'overview' && <PcOverview pc={pc} />}
      {tab === 'snapshots' && <PcSnapshots pc={pc} />}
      {tab === 'usage' && <PcUsageCost pc={pc} />}
      {tab === 'settings' && <PcSettings pc={pc} onDelete={() => onDelete(pc.id)} />}
    </Drawer>
  )
}
