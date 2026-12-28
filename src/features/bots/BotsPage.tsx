import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Bot as BotGlyph, Rocket } from 'lucide-react'
import { Button, ConfirmDialog, EmptyState, PageHeader, Panel, Tabs } from '@/components/ui'
import { useCompute } from '@/store/compute'
import { useNow } from '@/lib/hooks'
import { BotsByOwner } from './BotsByOwner'
import { BotSummary } from './BotSummary'
import { BotTable } from './BotTable'
import { botActions } from './botActions'
import { DeployWizard } from './deploy/DeployWizard'
import { BotDrawer } from './detail/BotDrawer'
import { useBotSimulator } from './sim'

type View = 'all' | 'owners'

export default function BotsPage() {
  useBotSimulator()
  const bots = useCompute((s) => s.bots)
  const now = useNow(1000)
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState<View>('all')
  const [deploying, setDeploying] = useState(false)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  // Quick actions link here with ?new=1, notifications with ?bot=<id>, possibly while the page is open
  useEffect(() => {
    const isNew = params.get('new') === '1'
    const botId = params.get('bot')
    if (!isNew && !botId) return
    if (isNew) setDeploying(true)
    if (botId) setDetailId(botId)
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('new')
        next.delete('bot')
        return next
      },
      { replace: true },
    )
  }, [params, setParams])

  const openDeploy = useCallback(() => setDeploying(true), [])
  const closeDeploy = useCallback(() => setDeploying(false), [])
  const closeDetail = useCallback(() => setDetailId(null), [])
  const closeDelete = useCallback(() => setDeleteId(null), [])
  const openBotFromDeploy = useCallback((id: string) => {
    setDeploying(false)
    setDetailId(id)
  }, [])

  const detail = detailId ? bots.find((b) => b.id === detailId) : undefined
  const toDelete = deleteId ? bots.find((b) => b.id === deleteId) : undefined

  return (
    <>
      <PageHeader
        title="Bot runner"
        description="Bots and scheduled jobs that keep running after you close the tab. Every bot has an owner, so a failure reaches someone who can fix it."
        actions={
          <Button icon={<Rocket className="size-4" />} onClick={openDeploy}>
            Deploy bot
          </Button>
        }
      />

      {bots.length === 0 ? (
        <Panel>
          <EmptyState
            icon={<BotGlyph className="size-5" />}
            title="No bots yet"
            description="Deploy a chat bot, a scraper or a scheduled job. It runs around the clock, and its owner hears about any crash."
            action={
              <Button icon={<Rocket className="size-4" />} onClick={openDeploy}>
                Deploy bot
              </Button>
            }
          />
        </Panel>
      ) : (
        <>
          <BotSummary bots={bots} now={now} onOpen={setDetailId} />
          <Tabs<View>
            className="mb-4 mt-6"
            value={view}
            onChange={setView}
            items={[
              { value: 'all', label: 'All bots', count: bots.length },
              { value: 'owners', label: 'By owner' },
            ]}
          />
          {view === 'all' ? <BotTable bots={bots} now={now} onOpen={setDetailId} /> : <BotsByOwner bots={bots} now={now} onOpen={setDetailId} />}
        </>
      )}

      <DeployWizard open={deploying} onClose={closeDeploy} onOpenBot={openBotFromDeploy} />
      {detail && <BotDrawer key={detail.id} bot={detail} onClose={closeDetail} onDelete={setDeleteId} />}
      <ConfirmDialog
        open={!!toDelete}
        onClose={closeDelete}
        title={`Delete ${toDelete?.name ?? 'this bot'}?`}
        description={
          toDelete
            ? `This stops ${toDelete.name} and removes its logs and ${toDelete.deploys.length} ${toDelete.deploys.length === 1 ? 'deploy' : 'deploys'}. Its code stays wherever it came from. This can’t be undone.`
            : ''
        }
        confirmLabel="Delete bot"
        danger
        onConfirm={() => {
          if (!toDelete) return
          if (detailId === toDelete.id) setDetailId(null)
          botActions.remove(toDelete)
        }}
      />
    </>
  )
}
