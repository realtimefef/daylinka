import { useState } from 'react'
import { MessageSquare, Play, RotateCw, Square } from 'lucide-react'
import { Button, Drawer, StatusPill, Tabs } from '@/components/ui'
import type { Bot } from '@/store/compute'
import { useMe } from '@/store/team'
import { useNow } from '@/lib/hooks'
import { TEMPLATES, botStatus, statusDetail } from '../botMeta'
import { botActions } from '../botActions'
import { useMemberMap, useOpenDm } from '../people'
import { TemplateIcon } from '../TemplateIcon'
import { BotDeploys } from './BotDeploys'
import { BotLogs } from './BotLogs'
import { BotMetrics } from './BotMetrics'
import { BotOverview } from './BotOverview'
import { BotSettings } from './BotSettings'

export type BotTab = 'overview' | 'logs' | 'metrics' | 'deploys' | 'settings'

function LiveStatus({ bot }: { bot: Bot }) {
  const now = useNow(1000)
  const st = botStatus(bot, now)
  return (
    <span className="flex flex-wrap items-center gap-2">
      <StatusPill status={st.status} label={st.label} />
      <span className="tnum">{statusDetail(bot, now)}</span>
    </span>
  )
}

export function BotDrawer({ bot, onClose, onDelete, initialTab = 'overview' }: { bot: Bot; onClose: () => void; onDelete: (id: string) => void; initialTab?: BotTab }) {
  const [tab, setTab] = useState<BotTab>(initialTab)
  const members = useMemberMap()
  const me = useMe()
  const openDm = useOpenDm()
  const owner = bot.ownerId ? members.get(bot.ownerId) : undefined
  const live = bot.status === 'running' || bot.status === 'starting'

  return (
    <Drawer
      open
      onClose={onClose}
      title={bot.name}
      width="max-w-3xl"
      description={
        <div className="flex flex-col gap-1">
          <span className="flex items-center gap-2">
            <TemplateIcon template={bot.template} size={20} />
            {TEMPLATES[bot.template].label} in {bot.region}
          </span>
          <LiveStatus bot={bot} />
        </div>
      }
    >
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {live ? (
          <Button variant="secondary" icon={<Square className="size-3.5" />} onClick={() => botActions.stop(bot)}>
            Stop
          </Button>
        ) : (
          <Button icon={<Play className="size-4" />} onClick={() => botActions.start(bot)}>
            Start
          </Button>
        )}
        <Button variant="ghost" icon={<RotateCw className="size-4" />} disabled={bot.status !== 'running'} onClick={() => botActions.restart(bot)}>
          Restart
        </Button>
        {owner && owner.id !== me.id && (
          <Button variant="ghost" icon={<MessageSquare className="size-4" />} onClick={() => openDm(owner.id)} className="ml-auto">
            Message owner
          </Button>
        )}
      </div>
      <Tabs<BotTab>
        className="mb-5"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'overview', label: 'Overview' },
          { value: 'logs', label: 'Logs' },
          { value: 'metrics', label: 'Metrics' },
          { value: 'deploys', label: 'Deploys', count: bot.deploys.length },
          { value: 'settings', label: 'Settings' },
        ]}
      />
      {tab === 'overview' && <BotOverview bot={bot} onShowLogs={() => setTab('logs')} />}
      {tab === 'logs' && <BotLogs bot={bot} />}
      {tab === 'metrics' && <BotMetrics bot={bot} />}
      {tab === 'deploys' && <BotDeploys bot={bot} />}
      {tab === 'settings' && <BotSettings bot={bot} onDelete={() => onDelete(bot.id)} />}
    </Drawer>
  )
}
