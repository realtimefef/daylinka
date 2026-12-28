import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Tone } from '../../blocks'
import { productBySlug } from '../../siteMap'
import { cn } from '@/lib/utils'

export interface TimelineEntry {
  time: string
  title: string
  text: ReactNode
  /** Product slug from siteMap */
  product?: string
  /** Marks the moment the page is talking about, in the dawn accent */
  highlight?: boolean
}

/** A vertical day, hour by hour. Times in a rail on the left, a dot per moment. */
export function Timeline({ entries, tone = 'light' }: { entries: TimelineEntry[]; tone?: Tone }) {
  const dark = tone === 'dark'
  return (
    <ol className="relative">
      {entries.map((e, i) => {
        const product = e.product ? productBySlug(e.product) : undefined
        const last = i === entries.length - 1
        return (
          <li key={e.time + e.title} className="grid grid-cols-[3.5rem_1.25rem_minmax(0,1fr)] gap-x-3 sm:grid-cols-[5rem_1.5rem_minmax(0,1fr)] sm:gap-x-4">
            <span className={cn('tnum pt-px text-right text-[14.5px] font-semibold stretch-cond', dark ? 'text-white/80' : 'text-ink')}>{e.time}</span>
            <span className="relative flex justify-center" aria-hidden>
              {!last && <span className={cn('absolute bottom-0 top-3 w-px', dark ? 'bg-white/15' : 'bg-line')} />}
              <span
                className={cn(
                  'relative mt-1.5 size-2.5 rounded-full',
                  e.highlight ? 'bg-dawn ring-4 ring-dawn/25' : dark ? 'bg-white/70' : 'bg-night-fill',
                )}
              />
            </span>
            <div className={cn('min-w-0', last ? 'pb-0' : 'pb-9')}>
              <h3 className={cn('heading text-[17px]', dark ? 'text-white' : 'text-ink')}>{e.title}</h3>
              <p className={cn('mt-1.5 max-w-[60ch] text-[14.5px] leading-relaxed', dark ? 'text-white/70' : 'text-ink-2')}>{e.text}</p>
              {product && (
                <Link
                  to={product.to}
                  className={cn('mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-medium hover:underline', dark ? 'text-dawn' : 'text-night')}
                >
                  <product.icon className="size-3.5" aria-hidden />
                  {product.name}
                </Link>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
