import { LineChart, SERIES, type LineSeries } from '@/components/charts/Charts'
import type { CloudPc } from '@/store/compute'
import { downsample, seriesLabels, usePcSeries } from './sim'

/** CPU, memory (and GPU when fitted) over the last 30 minutes, all on one percent axis. */
export function PcMetricsChart({ pc }: { pc: CloudPc }) {
  const s = usePcSeries(pc.id)
  if (!s.cpu.length) return <div className="h-[220px] animate-pulse rounded-[var(--radius-control)] bg-line-soft" aria-label="Loading metrics" />

  const labels = downsample(seriesLabels(s.cpu.length, s.last), 60)
  const series: LineSeries[] = [
    { name: 'CPU', values: downsample(s.cpu, 60), color: SERIES[0] },
    { name: 'Memory', values: downsample(s.ram, 60), color: SERIES[1] },
  ]
  if (pc.size.gpu) series.push({ name: 'GPU', values: downsample(s.gpu, 60), color: SERIES[2] })

  const now = series.map((x) => ({ name: x.name, value: Math.round(x.values[x.values.length - 1] ?? 0), color: x.color! }))

  return (
    <div>
      <dl className="mb-4 flex flex-wrap divide-x divide-line-soft">
        {now.map((n) => (
          <div key={n.name} className="px-4 first:pl-0">
            <dt className="text-[12px] text-ink-3">{n.name} now</dt>
            <dd className="tnum text-[20px] font-semibold leading-tight text-ink stretch-wide">{pc.status === 'stopped' ? 'Off' : `${n.value}%`}</dd>
          </div>
        ))}
      </dl>
      <LineChart
        labels={labels}
        series={series}
        height={220}
        yMax={100}
        formatValue={(n) => `${Math.round(n)}%`}
        ariaLabel={`${pc.name} CPU, memory${pc.size.gpu ? ' and GPU' : ''} use over the last 30 minutes`}
      />
      {pc.status === 'stopped' && <p className="mt-2 text-[12.5px] text-ink-3">The machine is off. Metrics pick up again when it starts.</p>}
    </div>
  )
}
