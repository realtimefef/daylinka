import { toast } from '@/components/ui'
import { useCompute, type Bot, type BotDeploy } from '@/store/compute'
import { useTeam } from '@/store/team'

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** Bot actions with the toast that echoes each button. */
export const botActions = {
  start(bot: Bot) {
    useCompute.getState().startBot(bot.id)
    toast(`Starting ${bot.name}`, { description: 'It’s running again in a few seconds.' })
  },
  stop(bot: Bot) {
    useCompute.getState().stopBot(bot.id)
    toast(`${bot.name} stopped`, { description: 'Runtime billing pauses until you start it again.' })
  },
  restart(bot: Bot) {
    useCompute.getState().restartBot(bot.id)
    toast(`Restarting ${bot.name}`)
  },
  redeploy(bot: Bot, message?: string) {
    useCompute.getState().redeployBot(bot.id, message)
    toast(`Redeploying ${bot.name}`, { description: 'Build output streams into the logs.' })
  },
  rollback(bot: Bot, deploy: BotDeploy) {
    useCompute.getState().rollbackBot(bot.id, deploy.id)
    toast(`Rolling back ${bot.name} to ${deploy.version}`, { description: 'It restarts on that version in a few seconds.' })
  },
  remove(bot: Bot) {
    useCompute.getState().deleteBot(bot.id)
    toast('Bot deleted', { description: `${bot.name}, its logs and its deploy history were removed.` })
  },
  testCrash(bot: Bot) {
    useCompute.getState().crashBot(bot.id, 'test crash requested from settings')
  },
  restartMany(bots: Bot[]) {
    const targets = bots.filter((b) => b.status !== 'starting')
    targets.forEach((b) => (b.status === 'stopped' || b.status === 'failed' ? useCompute.getState().startBot(b.id) : useCompute.getState().restartBot(b.id)))
    toast(`Restarting ${plural(targets.length, 'bot')}`)
  },
  stopMany(bots: Bot[]) {
    const targets = bots.filter((b) => b.status !== 'stopped')
    targets.forEach((b) => useCompute.getState().stopBot(b.id))
    toast(`${plural(targets.length, 'bot')} stopped`)
  },
  assignOwner(bots: Bot[], ownerId: string | undefined) {
    useCompute.getState().assignBotOwner(
      bots.map((b) => b.id),
      ownerId,
    )
    const owner = useTeam.getState().members.find((m) => m.id === ownerId)
    if (owner) toast(`${owner.name} now owns ${bots.length === 1 ? bots[0]!.name : plural(bots.length, 'bot')}`, { description: 'They were added to the alert list too.' })
    else toast(`Owner removed from ${plural(bots.length, 'bot')}`, { description: 'Failures only reach the remaining alert list.' })
  },
}
