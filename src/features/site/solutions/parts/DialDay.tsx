import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { DayDial, type DialItem, type DialRing } from '@/components/DayDial'
import { productBySlug } from '../../siteMap'

export interface Moment {
  time: string
  title: string
  text: ReactNode
  /** Product slug from siteMap, linked under the moment */
  product?: string
}

/** A day in the life: the 24-hour dial on one side, the moments that matter on the other. */
export function DialDay({ items, rings, moments, caption }: { items: DialItem[]; rings: DialRing[]; moments: Moment[]; caption: string }) {
  return (
    <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16">
      <div className="lg:sticky lg:top-24">
        <DayDial items={items} rings={rings} caption={<p className="text-center text-[12.5px] text-ink-3">{caption}</p>} />
      </div>
      <ol className="border-b border-line">
        {moments.map((m) => {
          const product = m.product ? productBySlug(m.product) : undefined
          return (
            <li key={m.time + m.title} className="grid grid-cols-[3.75rem_minmax(0,1fr)] gap-4 border-t border-line py-5 sm:grid-cols-[4.5rem_minmax(0,1fr)]">
              <span className="tnum pt-0.5 text-[15px] font-semibold text-ink stretch-cond">{m.time}</span>
              <div className="min-w-0">
                <h3 className="heading text-[17px] text-ink">{m.title}</h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{m.text}</p>
                {product && (
                  <Link to={product.to} className="mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-medium text-night hover:underline">
                    <product.icon className="size-3.5" aria-hidden />
                    {product.name}
                  </Link>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
