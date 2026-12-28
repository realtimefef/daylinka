import { SERIES } from '@/components/charts/Charts'
import type { CloudPc } from '@/store/compute'
import { cn } from '@/lib/utils'
import { usePcSeries } from './sim'

function Meter({ label, value, color }: { label: string; value: number; color: string }) {
  const pct = Math.round(value)
  return (
    <div className="flex items-center gap-2" title={`${label} ${pct}%`}>
      <span className="w-8 shrink-0 text-[11.5px] text-ink-3">{label}</span>
      <span className="h-1.5 min-w-10 flex-1 overflow-hidden rounded-full bg-line-soft" aria-hidden>
        <span className="block h-full rounded-full transition-[width] duration-700" style={{ width: `${pct}%`, background: color }} />
      </span>
      <span className="tnum w-9 shrink-0 text-right text-[12px] font-medium text-ink">{pct}%</span>
    </div>
  )
}

/** Live CPU and memory load for a machine row. CPU and RAM keep series colors 1 and 2. */
export function PcMeters({ pc, className }: { pc: CloudPc; className?: string }) {
  const series = usePcSeries(pc.id)
  const cpu = series.cpu[series.cpu.length - 1] ?? 0
  const ram = series.ram[series.ram.length - 1] ?? 0
  if (pc.status === 'stopped') {
    return <p className={cn('text-[12.5px] text-ink-3', className)}>No load while it’s off</p>
  }
  return (
    <div className={cn('flex flex-col gap-1', className)} role="group" aria-label={`Load: CPU ${Math.round(cpu)} percent, memory ${Math.round(ram)} percent`}>
      <Meter label="CPU" value={cpu} color={SERIES[0]} />
      <Meter label="RAM" value={ram} color={SERIES[1]} />
    </div>
  )
}
