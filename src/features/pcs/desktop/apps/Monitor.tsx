import { useMemo, useState } from 'react'
import { LineChart } from '@/components/charts/Charts'
import { useInterval } from '@/lib/hooks'
import { fmtUptime } from '@/lib/utils'
import { pcBaseline, samplePc } from '../../sim'
import { useDesktop, type AppWindowProps } from '../context'
import { processTable } from '../processes'
import { uptimeSeconds } from '../shellInfo'

const POINTS = 60

interface Series {
  cpu: number[]
  ram: number[]
  gpu: number[]
}

const LABELS = Array.from({ length: POINTS }, (_, i) => (i === POINTS - 1 ? 'Now' : `${POINTS - 1 - i}s ago`))

export function MonitorApp(_props: AppWindowProps) {
  const { pc, family, user } = useDesktop()
  const hasGpu = !!pc.size.gpu
  const [series, setSeries] = useState<Series>(() => {
    const out: Series = { cpu: [], ram: [], gpu: [] }
    let prev = pcBaseline(pc)
    for (let i = 0; i < POINTS; i++) {
      prev = samplePc({ ...pc, status: 'running' }, prev)
      out.cpu.push(prev.cpu)
      out.ram.push(prev.ram)
      out.gpu.push(prev.gpu)
    }
    return out
  })

  useInterval(() => {
    setSeries((s) => {
      const prev = { cpu: s.cpu[s.cpu.length - 1] ?? 0, ram: s.ram[s.ram.length - 1] ?? 0, gpu: s.gpu[s.gpu.length - 1] ?? 0 }
      const next = samplePc(pc, prev)
      return {
        cpu: [...s.cpu.slice(1), next.cpu],
        ram: [...s.ram.slice(1), next.ram],
        gpu: [...s.gpu.slice(1), next.gpu],
      }
    })
  }, 1000)

  const cpu = series.cpu[POINTS - 1] ?? 0
  const ram = series.ram[POINTS - 1] ?? 0
  const gpu = series.gpu[POINTS - 1] ?? 0
  // Refresh the process list every other second so rows are readable
  const tick = Math.floor(Date.now() / 2000)
  const procs = useMemo(() => processTable(pc, family, user, cpu, ram).slice(0, 8), [tick]) // eslint-disable-line react-hooks/exhaustive-deps

  const chartSeries = [
    { name: 'CPU', values: series.cpu },
    { name: 'Memory', values: series.ram },
    ...(hasGpu ? [{ name: 'GPU', values: series.gpu }] : []),
  ]

  const stats = [
    { label: 'CPU', value: `${Math.round(cpu)}%`, sub: `${pc.size.vcpu} vCPU` },
    { label: 'Memory', value: `${((ram / 100) * pc.size.ramGb).toFixed(1)} GB`, sub: `of ${pc.size.ramGb} GB` },
    ...(hasGpu ? [{ label: 'GPU', value: `${Math.round(gpu)}%`, sub: pc.size.gpu ?? '' }] : []),
    { label: 'Uptime', value: fmtUptime(uptimeSeconds(pc)), sub: pc.region },
  ]

  return (
    <div className="h-full overflow-y-auto bg-surface text-ink">
      <dl className="grid grid-cols-2 divide-line-soft border-b border-line-soft sm:flex sm:divide-x">
        {stats.map((s) => (
          <div key={s.label} className="min-w-0 flex-1 px-4 py-3">
            <dt className="text-[12px] text-ink-3">{s.label}</dt>
            <dd className="tnum mt-0.5 text-[20px] font-semibold leading-tight stretch-wide">{s.value}</dd>
            <dd className="truncate text-[11.5px] text-ink-3">{s.sub}</dd>
          </div>
        ))}
      </dl>
      <div className="px-4 pb-2 pt-3">
        <h4 className="mb-2 text-[13px] font-medium text-ink-2">Utilization, last 60 seconds</h4>
        <LineChart
          labels={LABELS}
          series={chartSeries}
          yMax={100}
          height={170}
          formatValue={(n) => `${Math.round(n)}%`}
          ariaLabel={`CPU at ${Math.round(cpu)} percent and memory at ${Math.round(ram)} percent over the last minute`}
        />
      </div>
      <div className="px-4 pb-4">
        <h4 className="mb-1 text-[13px] font-medium text-ink-2">Processes</h4>
        <table className="w-full text-[12.5px]">
          <thead className="text-left text-[11.5px] text-ink-3">
            <tr className="border-b border-line-soft">
              <th className="py-1.5 pr-2 font-medium">Name</th>
              <th className="py-1.5 pr-2 font-medium">User</th>
              <th className="py-1.5 pr-2 text-right font-medium">CPU</th>
              <th className="py-1.5 text-right font-medium">Memory</th>
            </tr>
          </thead>
          <tbody>
            {procs.map((p) => (
              <tr key={p.name} className="border-b border-line-soft last:border-0">
                <td className="max-w-[160px] truncate py-1.5 pr-2 font-mono text-[12px]">{p.name}</td>
                <td className="py-1.5 pr-2 text-ink-3">{p.user}</td>
                <td className="tnum py-1.5 pr-2 text-right">{p.cpu.toFixed(1)}%</td>
                <td className="tnum py-1.5 text-right">{p.memMb >= 1024 ? `${(p.memMb / 1024).toFixed(1)} GB` : `${Math.round(p.memMb)} MB`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
