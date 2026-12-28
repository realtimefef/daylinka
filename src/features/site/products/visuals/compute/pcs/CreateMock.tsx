import type { ReactNode } from 'react'
import { PC_PLANS, REGIONS } from '@/store/computeCatalog'
import { cn } from '@/lib/utils'
import { AppFrame } from '../../../../blocks'
import { Mock } from '../kit'
import { OS_INFO, OS_ORDER } from '../catalog'
import { OsMark } from '../glyphs'
import { planSpec, usd } from './pricing'

/** Same estimate the app uses (6 ms plus 1 ms per 60 km), from a browser in London. */
function latencyFromLondon(lat: number, lon: number) {
  const rad = Math.PI / 180
  const a = { lat: 51.5, lon: -0.1 }
  const dLat = (lat - a.lat) * rad
  const dLon = (lon - a.lon) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(lat * rad) * Math.sin(dLon / 2) ** 2
  return Math.round(6 + (2 * 6371 * Math.asin(Math.sqrt(h))) / 60)
}

const regions = REGIONS.map((r) => ({ name: r.name, ms: latencyFromLondon(r.lat, r.lon) })).sort((a, b) => a.ms - b.ms)

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <p className="heading text-[13px] text-ink">{title}</p>
      {hint && <p className="text-[11px] text-ink-3">{hint}</p>}
      <div className="mt-2">{children}</div>
    </div>
  )
}

/** The create dialog: system, size and region, with prices and latency. */
export function CreateMock() {
  return (
    <AppFrame path="/app/pcs?new=1">
      <Mock className="bg-paper p-3 sm:p-5">
        <div className="rounded-[var(--radius-panel)] border border-line bg-surface">
          <p className="heading border-b border-line-soft px-4 py-3 text-[15px] text-ink">Create a cloud PC</p>
          <div className="flex flex-col gap-4 p-4">
            <Group title="Operating system">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {OS_ORDER.map((os) => (
                  <div key={os} className={cn('flex items-center gap-2 rounded-[var(--radius-control)] border px-2 py-2', os === 'ubuntu2404' ? 'border-night bg-night-soft/60' : 'border-line')}>
                    <OsMark os={os} size={22} />
                    <span className="min-w-0 truncate text-[11.5px] font-medium text-ink">{OS_INFO[os].short}</span>
                  </div>
                ))}
              </div>
            </Group>
            <Group title="Size" hint="Prices are for a machine that stays on all month.">
              <ul className="divide-y divide-line-soft rounded-[var(--radius-control)] border border-line">
                {PC_PLANS.map((p) => (
                  <li key={p.id} className={cn('flex items-center gap-3 px-3 py-2', p.id === 'gpu' && 'bg-night-soft/50')}>
                    <span className={cn('grid size-3.5 shrink-0 place-items-center rounded-full border-2', p.id === 'gpu' ? 'border-night' : 'border-line')}>
                      {p.id === 'gpu' && <span className="size-1.5 rounded-full bg-night-fill" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12.5px] font-medium text-ink">{p.name}</span>
                      <span className="block truncate text-[11px] text-ink-3">{planSpec(p)}</span>
                    </span>
                    <span className="tnum shrink-0 text-[12.5px] font-semibold text-ink">
                      {usd(p.price)}
                      <span className="font-normal text-ink-3">/mo</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Group>
            <Group title="Region" hint="Closest first, measured from your browser.">
              <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {regions.slice(0, 4).map((r, i) => (
                  <li key={r.name} className={cn('flex items-center justify-between gap-2 rounded-[var(--radius-control)] border px-2.5 py-1.5 text-[12px]', i === 0 ? 'border-night bg-night-soft/60 font-medium text-ink' : 'border-line text-ink-2')}>
                    <span className="truncate">{r.name}</span>
                    <span className="tnum shrink-0 text-[11px] text-ink-3">about {r.ms} ms</span>
                  </li>
                ))}
              </ul>
              <p className="mt-1.5 text-[11px] text-ink-3">{regions.length - 4} more regions, up to {regions[regions.length - 1]?.ms} ms away</p>
            </Group>
          </div>
        </div>
      </Mock>
    </AppFrame>
  )
}
