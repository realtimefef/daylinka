import { LineChart, SERIES } from '@/components/charts/Charts'
import type { Bot } from '@/store/compute'
import { downsample, seriesLabels } from '@/features/pcs/sim'
import { fmtCpu, fmtMemory, isScheduled } from '../botMeta'
import { BOT_SAMPLE_MS, useBotSeries } from '../sim'

function Now({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-4 first:pl-0">
      <dt className="text-[12px] text-ink-3">{label}</dt>
      <dd className="tnum text-[20px] font-semibold leading-tight text-ink stretch-wide">{value}</dd>
    </div>
  )
}

/** CPU and memory over the last 30 minutes. */
export function BotMetrics({ bot }: { bot: Bot }) {
  const s = useBotSeries(bot.id)
  if (!s.cpu.length) return <div className="h-[420px] animate-pulse rounded-[var(--radius-control)] bg-line-soft" aria-label="Loading metrics" />

  const labels = downsample(seriesLabels(s.cpu.length, s.last, BOT_SAMPLE_MS), 60)
  const cpu = downsample(s.cpu, 60)
  const mem = downsample(s.mem, 60)
  const cpuNow = s.cpu[s.cpu.length - 1] ?? 0
  const memNow = s.mem[s.mem.length - 1] ?? 0
  const memPeak = Math.max(...s.mem)
  const off = bot.status === 'stopped' || bot.status === 'failed'

  return (
    <div className="flex flex-col gap-7">
      <dl className="flex flex-wrap gap-y-2 divide-x divide-line-soft">
        <Now label="CPU now" value={off ? 'Off' : `${Math.round(cpuNow)}%`} />
        <Now label="Memory now" value={off ? 'Off' : `${Math.round(memNow)} MB`} />
        <Now label="Memory peak, 30 min" value={`${Math.round(memPeak)} MB`} />
      </dl>

      <section aria-labelledby={`${bot.id}-cpu`}>
        <h3 id={`${bot.id}-cpu`} className="heading text-[14.5px] text-ink">
          CPU
        </h3>
        <p className="mb-3 text-[12.5px] text-ink-3">Percent of its {fmtCpu(bot.cpuShare)} share, last 30 minutes.</p>
        <LineChart
          labels={labels}
          series={[{ name: 'CPU', values: cpu, color: SERIES[0] }]}
          area
          height={180}
          yMax={100}
          formatValue={(n) => `${Math.round(n)}%`}
          ariaLabel={`${bot.name} CPU use over the last 30 minutes`}
        />
      </section>

      <section aria-labelledby={`${bot.id}-mem`}>
        <h3 id={`${bot.id}-mem`} className="heading text-[14.5px] text-ink">
          Memory
        </h3>
        <p className="mb-3 text-[12.5px] text-ink-3">Used against the {fmtMemory(bot.memoryMb)} limit. Going over the limit restarts the bot.</p>
        <LineChart
          labels={labels}
          series={[
            { name: 'Used', values: mem, color: SERIES[1] },
            { name: 'Limit', values: mem.map(() => bot.memoryMb), color: SERIES[7] },
          ]}
          height={180}
          yMax={Math.ceil((bot.memoryMb * 1.1) / 64) * 64}
          formatValue={(n) => `${Math.round(n)} MB`}
          ariaLabel={`${bot.name} memory use against its limit over the last 30 minutes`}
        />
      </section>

      {off && <p className="text-[12.5px] text-ink-3">The bot isn’t running, so there is no load. Metrics pick up when it starts.</p>}
      {!off && isScheduled(bot) && <p className="text-[12.5px] text-ink-3">Scheduled bots only use CPU and memory while a run is in progress.</p>}
    </div>
  )
}
