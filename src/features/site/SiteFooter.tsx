import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { Button, ButtonLink, ThemeToggle } from '@/components/ui'
import { COMPANY, LEGAL, PRODUCTS, RESOURCES, SOLUTIONS, type SiteLink } from './siteMap'
import { useDemoEntry } from './useDemoEntry'

function Column({ title, items, className }: { title: string; items: SiteLink[]; className?: string }) {
  return (
    <div className={className}>
      <p className="text-[13.5px] font-semibold text-white">{title}</p>
      <ul className="mt-3 flex flex-col gap-2">
        {items.map((i) => (
          <li key={i.to}>
            <Link to={i.to} className="text-[14px] text-white/60 transition-colors hover:text-white">
              {i.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function SiteFooter({ showCta = true }: { showCta?: boolean }) {
  const enterDemo = useDemoEntry()
  const half = Math.ceil(PRODUCTS.length / 2)
  return (
    <footer className="on-dark bg-night-deep text-white">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        {showCta && (
          <div className="flex flex-col items-start justify-between gap-8 border-b border-white/10 py-16 md:flex-row md:items-end">
            <div>
              <h2 className="display max-w-[16ch] text-[40px] sm:text-[52px]">Set up your workspace in two minutes.</h2>
              <p className="mt-4 max-w-[52ch] text-[16px] text-white/65">Free for students. Business and personal plans include a 14-day trial with cloud PC hours on us.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink to="/register" variant="dawn" size="lg">
                Start free
              </ButtonLink>
              <Button variant="inverse" size="lg" onClick={enterDemo}>
                Explore the demo
              </Button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:grid-cols-4 xl:grid-cols-[1.4fr_repeat(6,minmax(0,1fr))]">
          <div className="col-span-2 md:col-span-4 xl:col-span-1">
            <Logo dark />
            <p className="mt-4 max-w-[30ch] text-[14px] text-white/55">One clock for your meetings, machines and day.</p>
            <Link to="/status" className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[13px] text-white/80 hover:border-white/30 hover:text-white">
              <CheckCircle2 className="size-4 text-[#63d47c]" aria-hidden />
              All systems normal
            </Link>
            <div className="mt-4 [&_button]:text-white/70 [&_button:hover]:bg-white/10 [&_button:hover]:text-white">
              <ThemeToggle />
            </div>
          </div>
          <Column title="Products" items={PRODUCTS.slice(0, half)} />
          <Column title="More products" items={PRODUCTS.slice(half)} />
          <Column title="Solutions" items={SOLUTIONS} />
          <Column title="Resources" items={RESOURCES} />
          <Column title="Company" items={COMPANY} />
          <Column title="Legal" items={LEGAL} />
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 py-6 text-[13px] text-white/45 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Daylinka. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link to="/pricing" className="hover:text-white">
              Pricing
            </Link>
            <Link to="/enterprise" className="hover:text-white">
              Enterprise
            </Link>
            <Link to="/sitemap" className="hover:text-white">
              Sitemap
            </Link>
            <span>Prices in US dollars</span>
            <span>Hosted in 8 regions</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
