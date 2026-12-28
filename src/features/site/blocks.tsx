import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowUpRight, Check, CheckCircle2, ChevronRight, Info, Minus, Plus } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { SiteLink } from './siteMap'
import { useDemoEntry } from './useDemoEntry'

/**
 * Building blocks for public pages. Pages compose these; they never re-style them.
 * Tone: 'light' sits on the paper background, 'surface' on white panels with hairlines,
 * 'dark' on night-deep. Headings use the wide display cut; body copy stays under ~70ch.
 */

export type Tone = 'light' | 'surface' | 'dark'

export function Container({ children, className, width = 'default' }: { children: ReactNode; className?: string; width?: 'default' | 'narrow' | 'wide' }) {
  return <div className={cn('mx-auto px-5 sm:px-8', width === 'narrow' ? 'max-w-[880px]' : width === 'wide' ? 'max-w-[1400px]' : 'max-w-[1240px]', className)}>{children}</div>
}

export interface Crumb {
  to?: string
  label: string
}

export function Breadcrumbs({ items, tone = 'light' }: { items: Crumb[]; tone?: Tone }) {
  const dark = tone === 'dark'
  return (
    <nav aria-label="Breadcrumb">
      <ol className={cn('flex flex-wrap items-center gap-1 text-[13px]', dark ? 'text-white/55' : 'text-ink-3')}>
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5 opacity-60" aria-hidden />}
            {c.to && i < items.length - 1 ? (
              <Link to={c.to} className={cn('hover:underline', dark ? 'hover:text-white' : 'hover:text-ink')}>
                {c.label}
              </Link>
            ) : (
              <span aria-current={i === items.length - 1 ? 'page' : undefined} className={dark ? 'text-white/80' : 'text-ink-2'}>
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

const toneClass: Record<Tone, string> = {
  light: 'bg-paper text-ink',
  surface: 'border-y border-line bg-surface text-ink',
  dark: 'on-dark bg-night-deep text-white',
}

/** Top of every page: breadcrumbs, the page title, a lead paragraph, actions and an optional visual. */
export function PageHero({
  crumbs,
  title,
  lead,
  actions,
  visual,
  tone = 'light',
  align = 'split',
  children,
}: {
  crumbs?: Crumb[]
  title: ReactNode
  lead?: ReactNode
  actions?: ReactNode
  visual?: ReactNode
  tone?: Tone
  align?: 'split' | 'center'
  /** Extra content under the actions, e.g. a proof list */
  children?: ReactNode
}) {
  const dark = tone === 'dark'
  const text = (
    <div className={cn(align === 'center' && 'mx-auto flex max-w-[860px] flex-col items-center text-center')}>
      {crumbs && <Breadcrumbs items={crumbs} tone={tone} />}
      <h1 className={cn('display mt-5 text-[40px] sm:text-[56px] xl:text-[64px]', align === 'center' ? 'max-w-[20ch]' : 'max-w-[16ch]')}>{title}</h1>
      {lead && <p className={cn('mt-6 max-w-[60ch] text-[17.5px] leading-relaxed', dark ? 'text-white/70' : 'text-ink-2')}>{lead}</p>}
      {actions && <div className={cn('mt-8 flex flex-wrap gap-3', align === 'center' && 'justify-center')}>{actions}</div>}
      {children && <div className="mt-8">{children}</div>}
    </div>
  )
  return (
    <section className={toneClass[tone]}>
      <Container className={cn('pb-16 pt-10 sm:pb-20 lg:pt-14', !!visual && align === 'split' && 'grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-10')}>
        {text}
        {visual && <div className={cn(align === 'center' && 'mt-14')}>{visual}</div>}
      </Container>
    </section>
  )
}

export function SectionHeading({ title, intro, align = 'left', tone = 'light', actions }: { title: ReactNode; intro?: ReactNode; align?: 'left' | 'center'; tone?: Tone; actions?: ReactNode }) {
  const dark = tone === 'dark'
  return (
    <div className={cn('flex flex-col gap-5 md:flex-row md:items-end md:justify-between', align === 'center' && 'items-center text-center md:flex-col md:items-center')}>
      <div className={cn(align === 'center' && 'flex flex-col items-center')}>
        <h2 className="display max-w-[22ch] text-[32px] sm:text-[42px]">{title}</h2>
        {intro && <p className={cn('mt-4 max-w-[62ch] text-[16.5px] leading-relaxed', dark ? 'text-white/70' : 'text-ink-2')}>{intro}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
    </div>
  )
}

/** A full-width band of the page. Give it an id to make it linkable (#id). */
export function Section({
  id,
  tone = 'light',
  title,
  intro,
  align = 'left',
  actions,
  children,
  className,
  width,
}: {
  id?: string
  tone?: Tone
  title?: ReactNode
  intro?: ReactNode
  align?: 'left' | 'center'
  actions?: ReactNode
  children?: ReactNode
  className?: string
  width?: 'default' | 'narrow' | 'wide'
}) {
  return (
    <section id={id} className={cn('scroll-mt-20', toneClass[tone])}>
      <Container width={width} className={cn('py-16 sm:py-20 lg:py-24', className)}>
        {title && <SectionHeading title={title} intro={intro} align={align} tone={tone} actions={actions} />}
        {children && <div className={cn(!!title && 'mt-12')}>{children}</div>}
      </Container>
    </section>
  )
}

export interface Feature {
  icon?: LucideIcon
  title: string
  text: ReactNode
}

/** Definition-list grid of features: icon, title, short text. No boxes. */
export function FeatureGrid({ items, columns = 3, tone = 'light' }: { items: Feature[]; columns?: 2 | 3 | 4; tone?: Tone }) {
  const dark = tone === 'dark'
  return (
    <dl className={cn('grid grid-cols-1 gap-x-10 gap-y-9 sm:grid-cols-2', columns === 3 && 'lg:grid-cols-3', columns === 4 && 'lg:grid-cols-4')}>
      {items.map((f) => (
        <div key={f.title} className="flex gap-4">
          {f.icon && <f.icon className={cn('mt-0.5 size-5 shrink-0', dark ? 'text-dawn' : 'text-night')} aria-hidden />}
          <div>
            <dt className={cn('heading text-[16.5px]', dark ? 'text-white' : 'text-ink')}>{f.title}</dt>
            <dd className={cn('mt-1.5 text-[14.5px] leading-relaxed', dark ? 'text-white/70' : 'text-ink-2')}>{f.text}</dd>
          </div>
        </div>
      ))}
    </dl>
  )
}

/** Alternating text and visual row for the main capabilities of a page. */
export function Spotlight({
  title,
  text,
  points,
  visual,
  reverse,
  tone = 'light',
  link,
}: {
  title: ReactNode
  text: ReactNode
  points?: ReactNode[]
  visual: ReactNode
  reverse?: boolean
  tone?: Tone
  link?: { to: string; label: string }
}) {
  const dark = tone === 'dark'
  return (
    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className={cn(reverse && 'lg:order-2')}>
        <h3 className="heading text-[26px] sm:text-[30px]">{title}</h3>
        <div className={cn('mt-4 max-w-[54ch] text-[16px] leading-relaxed', dark ? 'text-white/70' : 'text-ink-2')}>{text}</div>
        {points && points.length > 0 && <Checklist items={points} tone={tone} className="mt-6" />}
        {link && (
          <Link to={link.to} className={cn('mt-6 inline-flex items-center gap-1 text-[14.5px] font-semibold hover:underline', dark ? 'text-dawn' : 'text-night')}>
            {link.label}
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
      <div className={cn(reverse && 'lg:order-1')}>{visual}</div>
    </div>
  )
}

export function Checklist({ items, tone = 'light', className }: { items: ReactNode[]; tone?: Tone; className?: string }) {
  const dark = tone === 'dark'
  return (
    <ul className={cn('flex flex-col gap-2.5', className)}>
      {items.map((item, i) => (
        <li key={i} className={cn('flex gap-2.5 text-[15px]', dark ? 'text-white/80' : 'text-ink-2')}>
          <Check className={cn('mt-0.5 size-4 shrink-0', dark ? 'text-dawn' : 'text-night')} aria-hidden />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

/** A real sequence (setup, onboarding, a process). Numbered because order matters. */
export function Steps({ items, tone = 'light' }: { items: { title: string; text: ReactNode }[]; tone?: Tone }) {
  const dark = tone === 'dark'
  return (
    <ol className={cn('grid grid-cols-1 gap-8', items.length === 4 ? 'md:grid-cols-2 xl:grid-cols-4' : 'md:grid-cols-3')}>
      {items.map((s, i) => (
        <li key={s.title} className={cn('border-t-2 pt-5', dark ? 'border-dawn/70' : 'border-night')}>
          <span className={cn('tnum text-[13px] font-semibold', dark ? 'text-dawn' : 'text-night')}>Step {i + 1}</span>
          <p className="heading mt-2 text-[18px]">{s.title}</p>
          <p className={cn('mt-2 text-[14.5px] leading-relaxed', dark ? 'text-white/70' : 'text-ink-2')}>{s.text}</p>
        </li>
      ))}
    </ol>
  )
}

/** A row of headline numbers. The number is the content; the label says what it counts. */
export function Stats({ items, tone = 'light' }: { items: { value: string; label: string }[]; tone?: Tone }) {
  const dark = tone === 'dark'
  return (
    <dl className={cn('grid grid-cols-2 gap-y-8 divide-x lg:grid-cols-4', dark ? 'divide-white/10' : 'divide-line')}>
      {items.map((s) => (
        <div key={s.label} className="px-5 first:pl-0">
          <dd className="tnum text-[44px] font-bold leading-none stretch-cond sm:text-[52px]">{s.value}</dd>
          <dt className={cn('mt-2 text-[13.5px]', dark ? 'text-white/60' : 'text-ink-3')}>{s.label}</dt>
        </div>
      ))}
    </dl>
  )
}

export function Quote({ quote, name, role, tone = 'light' }: { quote: string; name: string; role: string; tone?: Tone }) {
  const dark = tone === 'dark'
  return (
    <figure className="max-w-[880px]">
      <blockquote className="heading text-[24px] leading-snug sm:text-[30px]">“{quote}”</blockquote>
      <figcaption className={cn('mt-6 text-[14.5px]', dark ? 'text-white/65' : 'text-ink-3')}>
        <span className={cn('font-semibold', dark ? 'text-white' : 'text-ink')}>{name}</span>, {role}
      </figcaption>
    </figure>
  )
}

export function FAQ({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[16.5px] font-medium text-ink [&::-webkit-details-marker]:hidden">
            {f.q}
            <Plus className="size-5 shrink-0 text-ink-3 transition-transform group-open:rotate-45" aria-hidden />
          </summary>
          <div className="max-w-[70ch] pb-6 text-[15px] leading-relaxed text-ink-2">{f.a}</div>
        </details>
      ))}
    </div>
  )
}

/** Closing call to action. `primary: 'demo'` opens the demo workspace. */
export function CTABand({
  title,
  text,
  primary = { to: '/register', label: 'Start free' },
  secondary = 'demo',
}: {
  title: string
  text?: string
  primary?: { to: string; label: string }
  secondary?: { to: string; label: string } | 'demo' | null
}) {
  const enterDemo = useDemoEntry()
  return (
    <section className="border-t border-line bg-surface">
      <Container className="flex flex-col items-start justify-between gap-8 py-16 md:flex-row md:items-center">
        <div>
          <h2 className="display max-w-[22ch] text-[30px] text-ink sm:text-[38px]">{title}</h2>
          {text && <p className="mt-3 max-w-[58ch] text-[16px] text-ink-2">{text}</p>}
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <ButtonLink to={primary.to} size="lg">
            {primary.label}
          </ButtonLink>
          {secondary === 'demo' ? (
            <Button variant="secondary" size="lg" onClick={enterDemo}>
              Explore the demo
            </Button>
          ) : secondary ? (
            <ButtonLink to={secondary.to} variant="secondary" size="lg">
              {secondary.label}
            </ButtonLink>
          ) : null}
        </div>
      </Container>
    </section>
  )
}

/** Links to related pages, as a divided list with icons. */
export function RelatedLinks({ items, columns = 3 }: { items: SiteLink[]; columns?: 2 | 3 }) {
  return (
    <ul className={cn('grid grid-cols-1 border-t border-line md:grid-cols-2', columns === 3 && 'lg:grid-cols-3')}>
      {items.map((i) => (
        <li key={i.to} className="border-b border-line md:[&:not(:nth-child(2n))]:border-r lg:[&:nth-child(2n)]:border-r-0 lg:[&:not(:nth-child(3n))]:border-r">
          <Link to={i.to} className="group flex h-full gap-4 p-6 transition-colors hover:bg-surface">
            <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-night-soft text-night transition-colors group-hover:bg-night-fill group-hover:text-white">
              <i.icon className="size-5" aria-hidden />
            </span>
            <span>
              <span className="flex items-center gap-1 text-[16px] font-semibold text-ink">
                {i.name}
                <ArrowUpRight className="size-4 text-ink-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              </span>
              <span className="mt-1 block text-[14px] leading-relaxed text-ink-2">{i.summary}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function Callout({ tone = 'info', title, children }: { tone?: 'info' | 'good' | 'warn'; title?: string; children: ReactNode }) {
  const styles = {
    info: { box: 'border-night/25 bg-night-soft', icon: <Info className="size-4 text-night" aria-hidden /> },
    good: { box: 'border-good/30 bg-good-soft', icon: <CheckCircle2 className="size-4 text-good-text" aria-hidden /> },
    warn: { box: 'border-warn/40 bg-warn-soft', icon: <AlertTriangle className="size-4 text-warn-text" aria-hidden /> },
  }[tone]
  return (
    <div className={cn('flex gap-3 rounded-[var(--radius-panel)] border px-4 py-3.5', styles.box)}>
      <span className="mt-0.5">{styles.icon}</span>
      <div className="text-[14.5px] leading-relaxed text-ink-2">
        {title && <span className="block font-semibold text-ink">{title}</span>}
        {children}
      </div>
    </div>
  )
}

/** Comparison table. Cells: true = included, false = not included, string = value. */
export function ComparisonTable({
  columns,
  rows,
  highlight,
  caption,
}: {
  columns: string[]
  rows: ({ group: string } | { label: string; values: (string | boolean)[] })[]
  highlight?: number
  caption: string
}) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius-panel)] border border-line bg-surface">
      <table className="w-full min-w-[720px] text-left text-[14px]">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className="w-[30%] px-5 py-4 font-medium text-ink-3">
              <span className="sr-only">Feature</span>
            </th>
            {columns.map((c, i) => (
              <th key={c} scope="col" className={cn('px-4 py-4 text-[15px] font-semibold text-ink', i === highlight && 'bg-night-soft/60')}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) =>
            'group' in r ? (
              <tr key={`g-${r.group}`} className="border-b border-line bg-paper">
                <th colSpan={columns.length + 1} scope="colgroup" className="px-5 py-2.5 text-[13px] font-semibold text-ink-2">
                  {r.group}
                </th>
              </tr>
            ) : (
              <tr key={`${r.label}-${idx}`} className="border-b border-line-soft last:border-0">
                <th scope="row" className="px-5 py-3 font-normal text-ink-2">
                  {r.label}
                </th>
                {r.values.map((v, i) => (
                  <td key={i} className={cn('px-4 py-3 text-ink', i === highlight && 'bg-night-soft/40')}>
                    {v === true ? (
                      <>
                        <Check className="size-4 text-night" aria-hidden />
                        <span className="sr-only">Included</span>
                      </>
                    ) : v === false ? (
                      <>
                        <Minus className="size-4 text-ink-3/60" aria-hidden />
                        <span className="sr-only">Not included</span>
                      </>
                    ) : (
                      <span className="tnum">{v}</span>
                    )}
                  </td>
                ))}
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  )
}

/** Window frame for product mockups built in HTML. Always shows a path so it reads as the real app. */
export function AppFrame({ path, children, className, dark = false }: { path: string; children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-[var(--radius-showcase)] border shadow-[0_40px_80px_-40px_rgba(14,26,43,0.45)]',
        dark ? 'on-dark border-white/10 bg-chrome text-white' : 'border-line bg-surface',
        className,
      )}
      aria-hidden
    >
      <div className={cn('flex items-center gap-3 border-b px-4 py-2.5', dark ? 'border-white/10' : 'border-line-soft bg-paper')}>
        <span className={cn('h-2 w-12 rounded-full', dark ? 'bg-white/15' : 'bg-line')} />
        <span className={cn('flex-1 truncate rounded-md px-3 py-1 text-center text-[11.5px]', dark ? 'bg-white/[0.06] text-white/55' : 'bg-surface text-ink-3')}>daylinka.com{path}</span>
        <span className={cn('h-2 w-12 rounded-full', dark ? 'bg-white/15' : 'bg-line')} />
      </div>
      <div className="relative">{children}</div>
    </div>
  )
}

export interface TocItem {
  id: string
  title: string
}

/** Long-form layout for legal pages, docs and help articles: sticky contents on the side, prose in the middle. */
export function DocLayout({
  crumbs,
  title,
  lead,
  meta,
  toc,
  children,
  aside,
}: {
  crumbs: Crumb[]
  title: string
  lead?: ReactNode
  /** e.g. "Last updated October 1, 2026" */
  meta?: ReactNode
  toc: TocItem[]
  children: ReactNode
  /** Extra panel under the contents, e.g. related articles */
  aside?: ReactNode
}) {
  const [active, setActive] = useState(toc[0]?.id)
  useEffect(() => {
    const els = toc.map((t) => document.getElementById(t.id)).filter((el): el is HTMLElement => !!el)
    if (!els.length) return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-80px 0px -65% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [toc])

  return (
    <>
      <section className="border-b border-line bg-surface">
        <Container className="pb-12 pt-10 lg:pt-14">
          <Breadcrumbs items={crumbs} />
          <h1 className="display mt-5 max-w-[22ch] text-[38px] text-ink sm:text-[50px]">{title}</h1>
          {lead && <p className="mt-5 max-w-[66ch] text-[17px] leading-relaxed text-ink-2">{lead}</p>}
          {meta && <p className="mt-4 text-[13.5px] text-ink-3">{meta}</p>}
        </Container>
      </section>
      <Container className="grid grid-cols-1 gap-10 py-12 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-14 lg:py-16">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <details className="group rounded-[var(--radius-panel)] border border-line bg-surface lg:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-[14px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              On this page
              <Plus className="size-4 text-ink-3 transition-transform group-open:rotate-45" aria-hidden />
            </summary>
            <TocList toc={toc} active={active} />
          </details>
          <nav aria-label="On this page" className="hidden lg:block">
            <p className="mb-2 text-[13px] font-semibold text-ink">On this page</p>
            <TocList toc={toc} active={active} />
          </nav>
          {aside && <div className="mt-8 hidden lg:block">{aside}</div>}
        </aside>
        <article className="min-w-0">
          <Prose>{children}</Prose>
          {aside && <div className="mt-12 lg:hidden">{aside}</div>}
        </article>
      </Container>
    </>
  )
}

function TocList({ toc, active }: { toc: TocItem[]; active?: string }) {
  return (
    <ol className="flex flex-col border-l border-line px-0 pb-3 lg:pb-0">
      {toc.map((t) => (
        <li key={t.id}>
          <a
            href={`#${t.id}`}
            aria-current={active === t.id ? 'location' : undefined}
            className={cn(
              '-ml-px block border-l-2 py-1.5 pl-4 pr-3 text-[13.5px] transition-colors',
              active === t.id ? 'border-night font-medium text-ink' : 'border-transparent text-ink-3 hover:text-ink',
            )}
          >
            {t.title}
          </a>
        </li>
      ))}
    </ol>
  )
}

/** Typography for long-form content. Use <h2 id> for each section listed in the contents. */
export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'max-w-[72ch] text-[16px] leading-[1.75] text-ink-2',
        '[&_h2]:heading [&_h2]:mt-14 [&_h2]:scroll-mt-24 [&_h2]:text-[26px] [&_h2]:text-ink [&_h2:first-child]:mt-0',
        '[&_h3]:heading [&_h3]:mt-9 [&_h3]:scroll-mt-24 [&_h3]:text-[19px] [&_h3]:text-ink',
        '[&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mt-1.5 [&_li]:pl-1',
        '[&_a]:font-medium [&_a]:text-night [&_a]:underline [&_a]:decoration-night/30 [&_a]:underline-offset-2 hover:[&_a]:decoration-night',
        '[&_strong]:font-semibold [&_strong]:text-ink',
        '[&_code]:rounded [&_code]:bg-ink/[0.06] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.88em] [&_code]:text-ink',
        '[&_pre]:mt-4 [&_pre]:overflow-x-auto [&_pre]:rounded-[var(--radius-panel)] [&_pre]:bg-chrome [&_pre]:p-4 [&_pre]:text-[13px] [&_pre]:leading-relaxed [&_pre]:text-white/85',
        '[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit',
        '[&_table]:mt-5 [&_table]:w-full [&_table]:border-collapse [&_table]:text-[14.5px] [&_th]:border-b [&_th]:border-line [&_th]:py-2 [&_th]:pr-4 [&_th]:text-left [&_th]:font-semibold [&_th]:text-ink [&_td]:border-b [&_td]:border-line-soft [&_td]:py-2.5 [&_td]:pr-4 [&_td]:align-top',
        '[&_hr]:my-10 [&_hr]:border-line',
        className,
      )}
    >
      {children}
    </div>
  )
}

/** Small label for categories, versions and statuses (not for state; use StatusPill for that). */
export function Tag({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'night' | 'dawn' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-[12px] font-medium',
        tone === 'night' ? 'bg-night-soft text-night' : tone === 'dawn' ? 'bg-dawn-soft text-dawn-text' : 'bg-ink/[0.06] text-ink-2',
      )}
    >
      {children}
    </span>
  )
}

/** "Open Meet" style button that goes to the app (demo workspace when signed out). */
export function OpenInAppButton({ appPath, label, variant = 'primary' }: { appPath: string; label: string; variant?: 'primary' | 'secondary' | 'dawn' | 'inverse' }) {
  const enterDemo = useDemoEntry()
  return (
    <Button
      variant={variant}
      size="lg"
      onClick={() => enterDemo(appPath)}
    >
      {label}
    </Button>
  )
}
