import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SUPPORT_TIERS } from '../../pricing/parts/plans'

/** The three support tiers side by side, Enterprise marked. */
export function SupportTiers() {
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {SUPPORT_TIERS.map((t) => {
        const top = t.name === 'Enterprise'
        return (
          <li key={t.name} className={cn('relative flex flex-col rounded-[var(--radius-panel)] border p-6', top ? 'border-night/40 bg-night-soft/40' : 'border-line bg-surface')}>
            {top && <span className="absolute inset-x-0 top-0 h-1 rounded-t-[var(--radius-panel)] bg-night-fill" aria-hidden />}
            <h3 className="heading text-[19px] text-ink">{t.name}</h3>
            <p className="mt-1 text-[13.5px] text-ink-3">With {t.plans}</p>
            <dl className="mt-5 divide-y divide-line border-y border-line text-[14px]">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-2">Normal requests</dt>
                <dd className="tnum text-right font-medium text-ink">{t.normal}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-2">Urgent issues</dt>
                <dd className="tnum text-right font-medium text-ink">{t.urgent}</dd>
              </div>
            </dl>
            <p className="mt-4 text-[14px] leading-relaxed text-ink-2">{t.channels}.</p>
            <ul className="mt-4 flex flex-col gap-2 text-[14px] text-ink-2">
              {t.extras.map((e) => (
                <li key={e} className="flex gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-night" aria-hidden />
                  {e}
                </li>
              ))}
            </ul>
          </li>
        )
      })}
    </ul>
  )
}
