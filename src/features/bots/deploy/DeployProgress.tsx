import { PanelRightOpen } from 'lucide-react'
import { Button, Dialog, Progress, StatusPill } from '@/components/ui'
import { BOT_BUILD_MS, useCompute } from '@/store/compute'
import { useNow } from '@/lib/hooks'
import { botStatus } from '../botMeta'
import { LogPane } from '../LogPane'
import { useBotLogs } from '../sim'

/** After "Deploy bot": streamed build output, then the bot running. */
export function DeployProgress({ botId, onClose, onOpen }: { botId: string; onClose: () => void; onOpen: () => void }) {
  const bot = useCompute((s) => s.bots.find((b) => b.id === botId))
  const logs = useBotLogs(botId)
  const now = useNow(250)

  if (!bot) {
    return (
      <Dialog open onClose={onClose} title="Deploy cancelled" size="sm" footer={<Button onClick={onClose}>Close</Button>}>
        <p className="text-sm text-ink-2">This bot was deleted before it finished deploying.</p>
      </Dialog>
    )
  }

  const running = bot.status === 'running'
  const shipped = bot.deploys[0] ? new Date(bot.deploys[0].at).getTime() : now.getTime()
  const pct = running ? 100 : Math.min(96, ((now.getTime() - shipped) / BOT_BUILD_MS) * 100)
  const st = botStatus(bot, now)

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title={running ? `${bot.name} is running` : `Deploying ${bot.name}`}
      description={running ? 'It keeps running after you close this tab. The owner hears about any crash.' : 'Building and starting it. You can close this window; the deploy carries on.'}
      footer={
        running ? (
          <>
            <Button variant="secondary" onClick={onClose}>
              Done
            </Button>
            <Button icon={<PanelRightOpen className="size-4" />} onClick={onOpen}>
              Open bot
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={onClose}>
            Continue in background
          </Button>
        )
      }
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <StatusPill status={st.status} label={st.label} />
        <span className="tnum text-[12.5px] text-ink-3">{Math.round(pct)}%</span>
      </div>
      <Progress value={pct} tone={running ? 'good' : 'night'} label="Deploy progress" />
      <LogPane entries={logs} label={`Build output for ${bot.name}`} className="mt-4 h-72" live empty="Waiting for the build to start…" />
    </Dialog>
  )
}
