import { Link } from 'react-router-dom'
import { PRODUCT_GROUPS, PRODUCTS } from '@/features/site/siteMap'

export function ProductIndex() {
  return (
    <section id="products" className="scroll-mt-20 border-y border-line bg-surface">
      <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-end">
          <h2 className="display text-[36px] text-ink sm:text-[46px]">One account instead of a dozen tabs.</h2>
          <p className="max-w-[52ch] text-[16.5px] leading-relaxed text-ink-2">
            Everything shares one calendar, one search, one sign-in and one assistant. A bot failure lands in the owner’s messages, a blocker in a daily report becomes a
            task, and your day dial shows all of it.
          </p>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-10">
          {PRODUCT_GROUPS.map((g) => (
            <div key={g.title}>
              <h3 className="heading text-[19px] text-ink">{g.title}</h3>
              <p className="mt-1 text-[14px] text-ink-3">{g.summary}</p>
              <ul className="mt-5 divide-y divide-line border-t border-line">
                {PRODUCTS.filter((p) => p.group === g.title).map((p) => (
                  <li key={p.slug}>
                    <Link to={p.to} className="group grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 py-4">
                      <span className="mt-0.5 grid size-9 place-items-center rounded-[9px] bg-night-soft text-night transition-colors group-hover:bg-night-fill group-hover:text-white">
                        <p.icon className="size-[18px]" aria-hidden />
                      </span>
                      <span>
                        <span className="block text-[15.5px] font-semibold text-ink group-hover:underline">{p.name}</span>
                        <span className="mt-0.5 block text-[14px] leading-relaxed text-ink-2">{p.summary}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
