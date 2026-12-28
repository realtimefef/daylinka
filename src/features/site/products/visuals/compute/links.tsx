import { ButtonLink } from '@/components/ui'
import { OpenInAppButton, type Crumb } from '../../../blocks'
import { PRODUCTS, productBySlug, relatedProducts, type SiteLink } from '../../../siteMap'

/** Home › Products › Name */
export function productCrumbs(slug: string): Crumb[] {
  const p = productBySlug(slug)
  return [{ to: '/', label: 'Home' }, { to: '/#products', label: 'Products' }, { label: p?.name ?? slug }]
}

/** The two hero actions every product page carries: open it in the demo, or sign up. */
export function HeroActions({ slug, appPath }: { slug: string; appPath?: string }) {
  const p = productBySlug(slug)
  return (
    <>
      {p && <OpenInAppButton appPath={appPath ?? p.appPath} label={`Open ${p.name} in the demo`} />}
      <ButtonLink to="/register" variant="secondary" size="lg">
        Start free
      </ButtonLink>
    </>
  )
}

/**
 * Related products for a "Works with" section, in relatedProducts order, with each
 * summary replaced by how that product connects to this one.
 */
export function worksWith(slug: string, notes: Partial<Record<string, string>>): SiteLink[] {
  return relatedProducts(slug, PRODUCTS.length).flatMap((p) => {
    const note = notes[p.slug]
    return note ? [{ to: p.to, name: p.name, icon: p.icon, summary: note }] : []
  })
}
