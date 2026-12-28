import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { ButtonLink } from '@/components/ui'
import { PRODUCTS, RESOURCES } from '@/features/site/siteMap'
import { usePageMeta } from '@/features/site/usePageMeta'

/** Shown for unknown addresses. Inside the app it offers the way back to Today; on the site, the main pages. */
export default function NotFoundPage({ inApp = false }: { inApp?: boolean }) {
  usePageMeta('Page not found', 'This page doesn’t exist. Find what you need from the home page, the help center or the sitemap.')
  if (inApp) {
    return (
      <div className="flex flex-col items-center py-24 text-center">
        <div className="mb-4 grid size-12 place-items-center rounded-full bg-night-soft text-night">
          <Compass className="size-5" aria-hidden />
        </div>
        <h1 className="heading text-[26px] text-ink">This page doesn’t exist</h1>
        <p className="mt-2 max-w-sm text-[14.5px] text-ink-3">The link may be old or mistyped. Head back and pick up where you left off.</p>
        <ButtonLink to="/app" className="mt-6">
          Go to Today
        </ButtonLink>
      </div>
    )
  }
  return (
    <section className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 lg:py-28">
      <div className="grid size-12 place-items-center rounded-full bg-night-soft text-night">
        <Compass className="size-5" aria-hidden />
      </div>
      <h1 className="display mt-6 max-w-[18ch] text-[40px] text-ink sm:text-[54px]">This page doesn’t exist.</h1>
      <p className="mt-5 max-w-[56ch] text-[17px] leading-relaxed text-ink-2">The link may be old or mistyped. These pages are a good place to pick up from.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink to="/" size="lg">
          Go to the home page
        </ButtonLink>
        <ButtonLink to="/sitemap" variant="secondary" size="lg">
          See every page
        </ButtonLink>
      </div>
      <div className="mt-16 grid grid-cols-1 gap-10 border-t border-line pt-10 md:grid-cols-2">
        <div>
          <h2 className="heading text-[18px] text-ink">Products</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2">
            {PRODUCTS.map((p) => (
              <li key={p.to}>
                <Link to={p.to} className="text-[15px] text-ink-2 hover:text-night hover:underline">
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="heading text-[18px] text-ink">Help and resources</h2>
          <ul className="mt-4 flex flex-col gap-2">
            {RESOURCES.map((r) => (
              <li key={r.to}>
                <Link to={r.to} className="text-[15px] text-ink-2 hover:text-night hover:underline">
                  {r.name}
                </Link>
                <span className="text-[14px] text-ink-3">, {r.summary.charAt(0).toLowerCase() + r.summary.slice(1)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
