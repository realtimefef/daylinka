import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { productBySlug } from '../../siteMap'

export interface ProductUse {
  /** Product slug from siteMap */
  slug: string
  /** How this audience uses it, in one or two sentences */
  use: ReactNode
}

/**
 * Which Daylinka products an audience opens, and what for. 'rows' is a divided list with the
 * product on the left; 'grid' is a tiled set for pages that list more products.
 */
export function ProductMap({ items, layout = 'rows' }: { items: ProductUse[]; layout?: 'rows' | 'grid' }) {
  const resolved = items.flatMap((i) => {
    const product = productBySlug(i.slug)
    return product ? [{ use: i.use, product }] : []
  })

  if (layout === 'grid') {
    return (
      <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-[var(--radius-panel)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {resolved.map(({ product, use }) => (
          <li key={product.slug} className="flex flex-col bg-surface p-6">
            <Link to={product.to} className="group inline-flex items-center gap-3 self-start">
              <span className="grid size-9 place-items-center rounded-[10px] bg-night-soft text-night transition-colors group-hover:bg-night-fill group-hover:text-white">
                <product.icon className="size-[18px]" aria-hidden />
              </span>
              <span className="heading text-[16.5px] text-ink group-hover:underline">{product.name}</span>
            </Link>
            <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">{use}</p>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <ul className="divide-y divide-line border-y border-line">
      {resolved.map(({ product, use }) => (
        <li key={product.slug} className="grid grid-cols-1 gap-2 py-5 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] md:gap-10">
          <Link to={product.to} className="group inline-flex items-center gap-3 self-start">
            <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-night-soft text-night transition-colors group-hover:bg-night-fill group-hover:text-white">
              <product.icon className="size-[18px]" aria-hidden />
            </span>
            <span className="heading text-[16.5px] text-ink group-hover:underline">{product.name}</span>
          </Link>
          <p className="max-w-[68ch] text-[15px] leading-relaxed text-ink-2 md:pt-1.5">{use}</p>
        </li>
      ))}
    </ul>
  )
}
