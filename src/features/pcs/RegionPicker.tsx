import { useMemo } from 'react'
import { Badge } from '@/components/ui'
import { estimateLatency, regionsByLatency } from '@/store/compute'
import { cn } from '@/lib/utils'

/** Regions nearest first, each with an estimated round trip from this browser. */
export function RegionPicker({ value, onChange, name = 'pc-region' }: { value: string; onChange: (region: string) => void; name?: string }) {
  const regions = useMemo(() => regionsByLatency().map((r) => ({ name: r.name, ms: estimateLatency(r.name) })), [])
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {regions.map((r, i) => {
        const selected = r.name === value
        return (
          <label
            key={r.name}
            className={cn(
              'flex cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-control)] border px-3 py-2.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-night',
              selected ? 'border-night bg-night-soft/60' : 'border-line hover:border-ink-3/40',
            )}
          >
            <input type="radio" name={name} value={r.name} checked={selected} onChange={() => onChange(r.name)} className="sr-only" />
            <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-ink">
              <span className="truncate">{r.name}</span>
              {i === 0 && <Badge tone="night">Closest to you</Badge>}
            </span>
            <span className="tnum shrink-0 text-[12.5px] text-ink-3">about {r.ms} ms</span>
          </label>
        )
      })}
    </div>
  )
}
