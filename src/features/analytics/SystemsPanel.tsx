import { Panel, PanelHeader, StatusPill, type Status } from '@/components/ui'
import { fmtNumber } from '@/lib/utils'
import type { BotStatus, CloudPc, PcStatus } from '@/store/compute'
import { botStats, pcHours } from './metrics'
import type { Source } from './source'

const BOT_STATUS: Record<BotStatus, Status> = { running: 'running', starting: 'starting', stopped: 'stopped', failed: 'failed' }
const PC_STATUS: Record<PcStatus, { status: Status; label?: string }> = {
  running: { status: 'running' },
  starting: { status: 'starting' },
  stopping: { status: 'starting', label: 'Stopping' },
  stopped: { status: 'stopped' },
}

function powerLabel(pc: CloudPc) {
  if (pc.power.mode === 'always') return 'Always on'
  if (pc.power.mode === 'autosleep') return `Sleeps after ${pc.power.idleMins} min idle`
  return 'On a schedule'
}

export function SystemsPanel({ src, dates }: { src: Source; dates: string[] }) {
  const bots = botStats(src.bots, dates)
  const pcs = pcHours(src.pcs, dates)
  const measured = bots.filter((b) => b.uptime !== null)
  const avgUptime = measured.length ? measured.reduce((a, b) => a + (b.uptime ?? 0), 0) / measured.length : null
  const crashes = bots.reduce((a, b) => a + b.crashes, 0)
  const pcTotal = pcs.reduce((a, p) => a + p.hours, 0)

  return (
    <Panel>
      <PanelHeader title="Systems" description="Workspace bots and cloud PCs. Uptime and hours are estimates from each one's status, restarts and power settings." />
      <div className="grid grid-cols-1 divide-y divide-line-soft lg:grid-cols-2 lg:divide-x lg:divide-y-0">
        <section aria-label="Bots" className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 px-5 pt-4">
            <p className="text-[13px] text-ink-3">
              Average uptime <span className="ml-1 text-[20px] font-semibold text-ink stretch-wide">{avgUptime === null ? 'None' : `${fmtNumber(avgUptime * 100, 1)}%`}</span>
            </p>
            <p className="text-[13px] text-ink-3">
              Crashes <span className="ml-1 text-[20px] font-semibold text-ink stretch-wide">{crashes}</span>
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="mt-2 w-full min-w-[420px] text-left text-sm">
              <thead className="text-[12.5px] text-ink-3">
                <tr className="border-b border-line-soft">
                  <th scope="col" className="px-5 py-2 font-medium">
                    Bot
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Status
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">
                    Uptime
                  </th>
                  <th scope="col" className="px-5 py-2 text-right font-medium">
                    Crashes
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {bots.map(({ bot, uptime, crashes: c }) => (
                  <tr key={bot.id}>
                    <td className="px-5 py-2.5 font-medium text-ink">{bot.name}</td>
                    <td className="px-3 py-2.5">
                      <StatusPill status={BOT_STATUS[bot.status]} />
                    </td>
                    <td className="tnum px-3 py-2.5 text-right text-ink">{uptime === null ? <span className="text-ink-3">Stopped on purpose</span> : `${fmtNumber(uptime * 100, 1)}%`}</td>
                    <td className="tnum px-5 py-2.5 text-right text-ink">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-5 py-2.5 text-[12px] text-ink-3">Crashes count since each bot's last deploy.</p>
        </section>
        <section aria-label="Cloud PCs" className="min-w-0">
          <div className="px-5 pt-4">
            <p className="text-[13px] text-ink-3">
              Hours on <span className="ml-1 text-[20px] font-semibold text-ink stretch-wide">{fmtNumber(pcTotal, pcTotal < 10 ? 1 : 0)}h</span>
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="mt-2 w-full min-w-[420px] text-left text-sm">
              <thead className="text-[12.5px] text-ink-3">
                <tr className="border-b border-line-soft">
                  <th scope="col" className="px-5 py-2 font-medium">
                    Cloud PC
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Power
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-2 text-right font-medium">
                    Hours on
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {pcs.map(({ pc, hours }) => (
                  <tr key={pc.id}>
                    <td className="px-5 py-2.5 font-medium text-ink">{pc.name}</td>
                    <td className="px-3 py-2.5 text-ink-2">{powerLabel(pc)}</td>
                    <td className="px-3 py-2.5">
                      <StatusPill status={PC_STATUS[pc.status].status} label={PC_STATUS[pc.status].label} />
                    </td>
                    <td className="tnum px-5 py-2.5 text-right text-ink">{fmtNumber(hours, hours < 10 ? 1 : 0)}h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </Panel>
  )
}
