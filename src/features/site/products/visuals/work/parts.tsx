import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ButtonLink } from '@/components/ui'
import { cn } from '@/lib/utils'
import { OpenInAppButton, RelatedLinks, type Crumb } from '@/features/site/blocks'
import { productBySlug, relatedProducts } from '@/features/site/siteMap'

/** Home › Products › Name, the same trail on every product page. */
export function productCrumbs(name: string): Crumb[] {
  return [{ to: '/', label: 'Home' }, { to: '/#products', label: 'Products' }, { label: name }]
}

/** The two hero actions: open this product in the demo workspace, or create an account. */
export function HeroActions({ slug }: { slug: string }) {
  const p = productBySlug(slug)
  if (!p) return null
  return (
    <>
      <OpenInAppButton appPath={p.appPath} label={`Open ${p.name} in the demo`} />
      <ButtonLink to="/register" variant="secondary" size="lg">
        Start free
      </ButtonLink>
    </>
  )
}

/**
 * How this product connects to other Daylinka products. Names, icons and links come from
 * the site map; the sentence says what actually flows between the two.
 */
export function Connections({ items, columns = 2 }: { items: { slug: string; text: ReactNode }[]; columns?: 2 | 3 }) {
  return (
    <ul className={cn('grid grid-cols-1 gap-x-12 md:grid-cols-2', columns === 3 && 'lg:grid-cols-3')}>
      {items.map(({ slug, text }) => {
        const p = productBySlug(slug)
        if (!p) return null
        return (
          <li key={slug} className="flex gap-4 border-t border-line py-6">
            <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-night-soft text-night">
              <p.icon className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <h3 className="heading text-[17px] text-ink">
                <Link to={p.to} className="hover:underline">
                  {p.name}
                </Link>
              </h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{text}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/** Next pages to read, from the site map's related products. */
export function MoreProducts({ slug }: { slug: string }) {
  return (
    <div className="mt-14">
      <h3 className="heading text-[19px] text-ink">More from Daylinka</h3>
      <div className="mt-5">
        <RelatedLinks items={relatedProducts(slug)} />
      </div>
    </div>
  )
}
