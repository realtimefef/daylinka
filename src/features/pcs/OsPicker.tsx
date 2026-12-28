import type { PcOs } from '@/store/compute'
import { cn } from '@/lib/utils'
import { OsGlyph } from './OsGlyph'
import { OS_INFO, OS_ORDER } from './pcMeta'

const BLURB: Record<PcOs, string> = {
  windows11: 'Desktop apps, office suites and creative tools',
  ubuntu2404: 'A friendly Linux desktop for coding and data work',
  debian12: 'Stable and lean, good for servers and tinkering',
  fedora41: 'The newest Linux desktop features and toolchains',
}

export function OsPicker({ value, onChange }: { value: PcOs; onChange: (os: PcOs) => void }) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {OS_ORDER.map((os) => {
        const selected = os === value
        return (
          <label
            key={os}
            className={cn(
              'flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] border p-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-night',
              selected ? 'border-night bg-night-soft/60' : 'border-line hover:border-ink-3/40',
            )}
          >
            <input type="radio" name="pc-os" value={os} checked={selected} onChange={() => onChange(os)} className="sr-only" />
            <OsGlyph os={os} size={34} />
            <span className="min-w-0">
              <span className="block text-sm font-medium text-ink">{OS_INFO[os].label}</span>
              <span className="block text-[12.5px] leading-snug text-ink-3">{BLURB[os]}</span>
            </span>
          </label>
        )
      })}
    </div>
  )
}
