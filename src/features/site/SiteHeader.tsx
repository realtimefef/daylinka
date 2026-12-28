import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, Menu, X } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { Button, ButtonLink, ThemeToggle } from '@/components/ui'
import { useAuth } from '@/store/auth'
import { cn } from '@/lib/utils'
import { COMPANY, PRODUCT_GROUPS, PRODUCTS, RESOURCES, SOLUTIONS, type SiteLink } from './siteMap'
import { useDemoEntry } from './useDemoEntry'

type MenuId = 'products' | 'solutions' | 'resources' | 'company'

const MENUS: { id: MenuId; label: string }[] = [
  { id: 'products', label: 'Products' },
  { id: 'solutions', label: 'Solutions' },
  { id: 'resources', label: 'Resources' },
  { id: 'company', label: 'Company' },
]

function MenuLink({ item, onNavigate, compact }: { item: SiteLink; onNavigate: () => void; compact?: boolean }) {
  return (
    <Link to={item.to} onClick={onNavigate} className="group flex gap-3 rounded-[10px] p-2.5 transition-colors hover:bg-paper focus-visible:bg-paper">
      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-[9px] bg-night-soft text-night transition-colors group-hover:bg-night-fill group-hover:text-white">
        <item.icon className="size-[18px]" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-[14.5px] font-semibold text-ink">{item.name}</span>
        {!compact && <span className="mt-0.5 block text-[13px] leading-snug text-ink-3">{item.summary}</span>}
      </span>
    </Link>
  )
}

function ProductsPanel({ onNavigate }: { onNavigate: () => void }) {
  const enterDemo = useDemoEntry()
  return (
    <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-8 px-5 py-7 sm:px-8 lg:grid-cols-[repeat(3,minmax(0,1fr))_260px]">
      {PRODUCT_GROUPS.map((g) => (
        <div key={g.title}>
          <p className="px-2.5 text-[13px] font-semibold text-ink">{g.title}</p>
          <p className="px-2.5 pb-2 text-[12.5px] text-ink-3">{g.summary}</p>
          <div className="flex flex-col">
            {PRODUCTS.filter((p) => p.group === g.title).map((p) => (
              <MenuLink key={p.slug} item={p} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      ))}
      <aside className="on-dark flex flex-col justify-between rounded-[var(--radius-panel)] bg-night-deep p-5 text-white">
        <div>
          <p className="heading text-[17px]">See it with real data</p>
          <p className="mt-2 text-[13.5px] leading-relaxed text-white/70">The demo workspace has a team, bots, cloud PCs and a week of history. No sign-up.</p>
        </div>
        <div className="mt-5 flex flex-col gap-2">
          <Button
            variant="dawn"
            onClick={() => {
              onNavigate()
              enterDemo()
            }}
          >
            Explore the demo
          </Button>
          <Link to="/pricing" onClick={onNavigate} className="text-center text-[13.5px] font-medium text-white/80 hover:text-white">
            Compare plans
          </Link>
        </div>
      </aside>
    </div>
  )
}

function ListPanel({ items, onNavigate, columns = 1, footer }: { items: SiteLink[]; onNavigate: () => void; columns?: 1 | 2; footer?: React.ReactNode }) {
  return (
    <div className={cn('p-3', columns === 2 ? 'w-[min(640px,calc(100vw-2rem))]' : 'w-[min(380px,calc(100vw-2rem))]')}>
      <div className={cn('grid grid-cols-1 gap-0.5', columns === 2 && 'sm:grid-cols-2')}>
        {items.map((i) => (
          <MenuLink key={i.to} item={i} onNavigate={onNavigate} />
        ))}
      </div>
      {footer && <div className="mt-2 border-t border-line-soft px-2.5 pt-3">{footer}</div>}
    </div>
  )
}

/** Desktop navigation with dropdown menus. Click or hover to open; Escape, outside click or navigation closes. */
function DesktopNav() {
  const [open, setOpen] = useState<MenuId | null>(null)
  const location = useLocation()
  const ref = useRef<HTMLDivElement>(null)
  const triggers = useRef<Partial<Record<MenuId, HTMLButtonElement | null>>>({})
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const baseId = useId()
  const close = useCallback(() => setOpen(null), [])

  useEffect(() => close(), [location.pathname, close])
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      triggers.current[open]?.focus()
      setOpen(null)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const hover = (id: MenuId | null) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current)
    hoverTimer.current = setTimeout(() => setOpen(id), id ? 80 : 180)
  }

  const isSection = (id: MenuId) =>
    (id === 'products' && location.pathname.startsWith('/product/')) ||
    (id === 'solutions' && location.pathname.startsWith('/solutions/')) ||
    (id === 'resources' && /^\/(support|docs|changelog|status)/.test(location.pathname)) ||
    (id === 'company' && location.pathname.startsWith('/company/'))

  return (
    <div ref={ref} className="hidden lg:block" onMouseLeave={() => hover(null)}>
      <nav aria-label="Site" className="flex items-center gap-0.5">
        {MENUS.map((m) => (
          <button
            key={m.id}
            ref={(el) => {
              triggers.current[m.id] = el
            }}
            type="button"
            aria-expanded={open === m.id}
            aria-controls={`${baseId}-${m.id}`}
            onClick={() => setOpen((o) => (o === m.id ? null : m.id))}
            onMouseEnter={() => hover(m.id)}
            className={cn(
              'flex h-10 items-center gap-1 rounded-md px-2 text-[14px] transition-colors xl:px-3',
              open === m.id || isSection(m.id) ? 'text-ink' : 'text-ink-2 hover:text-ink',
              open === m.id && 'bg-ink/5',
            )}
          >
            {m.label}
            <ChevronDown className={cn('size-3.5 transition-transform', open === m.id && 'rotate-180')} aria-hidden />
          </button>
        ))}
        {[
          { to: '/pricing', label: 'Pricing' },
          { to: '/enterprise', label: 'Enterprise' },
        ].map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            onMouseEnter={() => hover(null)}
            className={({ isActive }) => cn('flex h-10 items-center rounded-md px-2 text-[14px] transition-colors xl:px-3', isActive ? 'text-ink' : 'text-ink-2 hover:text-ink')}
          >
            {l.label}
          </NavLink>
        ))}
      </nav>

      {open === 'products' && (
        <div id={`${baseId}-products`} onMouseEnter={() => hover('products')} className="absolute inset-x-0 top-full animate-fade-in border-b border-line bg-surface shadow-[0_24px_48px_-24px_rgba(14,26,43,0.35)]">
          <ProductsPanel onNavigate={close} />
        </div>
      )}
      {open && open !== 'products' && (
        <div
          id={`${baseId}-${open}`}
          onMouseEnter={() => hover(open)}
          className="absolute top-full animate-rise rounded-b-[var(--radius-panel)] border border-t-0 border-line bg-surface shadow-[0_24px_48px_-24px_rgba(14,26,43,0.35)]"
          style={{ left: Math.max(16, (triggers.current[open]?.getBoundingClientRect().left ?? 0) - (ref.current?.closest('header')?.getBoundingClientRect().left ?? 0) - 12) }}
        >
          {open === 'solutions' && <ListPanel items={SOLUTIONS} columns={2} onNavigate={close} />}
          {open === 'resources' && (
            <ListPanel
              items={RESOURCES}
              onNavigate={close}
              footer={
                <Link to="/sitemap" onClick={close} className="text-[13px] font-medium text-night hover:underline">
                  See every page on the sitemap
                </Link>
              }
            />
          )}
          {open === 'company' && <ListPanel items={COMPANY} onNavigate={close} />}
        </div>
      )}
    </div>
  )
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const user = useAuth((s) => s.user)
  const groups: { title: string; items: SiteLink[] }[] = [
    { title: 'Products', items: PRODUCTS },
    { title: 'Solutions', items: SOLUTIONS },
    { title: 'Resources', items: RESOURCES },
    { title: 'Company', items: COMPANY },
  ]
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in flex-col bg-surface lg:hidden" role="dialog" aria-modal="true" aria-label="Site menu">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
        <Logo />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button type="button" onClick={onClose} aria-label="Close menu" className="grid size-10 place-items-center rounded-md text-ink hover:bg-ink/5">
            <X className="size-5" />
          </button>
        </div>
      </div>
      <nav aria-label="Site" className="flex-1 overflow-y-auto px-5 py-3">
        {groups.map((g) => (
          <details key={g.title} className="group border-b border-line-soft">
            <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-[17px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              {g.title}
              <ChevronDown className="size-4 text-ink-3 transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <div className="flex flex-col pb-3">
              {g.items.map((i) => (
                <MenuLink key={i.to} item={i} onNavigate={onClose} compact />
              ))}
            </div>
          </details>
        ))}
        {[
          { to: '/pricing', label: 'Pricing' },
          { to: '/enterprise', label: 'Enterprise' },
        ].map((l) => (
          <Link key={l.to} to={l.to} onClick={onClose} className="block border-b border-line-soft py-4 text-[17px] font-semibold text-ink">
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-line p-5">
        {user ? (
          <ButtonLink to="/app" className="col-span-2" onClick={onClose}>
            Open your workspace
          </ButtonLink>
        ) : (
          <>
            <ButtonLink to="/login" variant="secondary" onClick={onClose}>
              Sign in
            </ButtonLink>
            <ButtonLink to="/register" onClick={onClose}>
              Start free
            </ButtonLink>
          </>
        )}
      </div>
    </div>
  )
}

export function SiteHeader() {
  const user = useAuth((s) => s.user)
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeMobile = useCallback(() => setMobileOpen(false), [])
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  useEffect(() => setMobileOpen(false), [location.pathname])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={cn('sticky top-0 z-40 transition-colors', scrolled ? 'border-b border-line bg-paper/92 backdrop-blur' : 'border-b border-transparent bg-paper')}>
      <a href="#site-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-4 px-5 sm:px-8 xl:gap-6">
        <Logo />
        <DesktopNav />
        <div className="ml-auto hidden items-center gap-2 sm:flex">
          <ThemeToggle />
          {user ? (
            <ButtonLink to="/app">Open your workspace</ButtonLink>
          ) : (
            <>
              <ButtonLink to="/login" variant="ghost">
                Sign in
              </ButtonLink>
              <ButtonLink to="/register">Start free</ButtonLink>
            </>
          )}
        </div>
        <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open menu" className="ml-auto grid size-10 place-items-center rounded-md text-ink hover:bg-ink/5 sm:ml-0 lg:hidden">
          <Menu className="size-5" />
        </button>
      </div>
      {mobileOpen && <MobileMenu onClose={closeMobile} />}
    </header>
  )
}
