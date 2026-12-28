import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Kbd } from '@/components/ui'
import { Callout } from '../../blocks'

/**
 * Small pieces for writing help articles inside <Prose>. The search index reads their
 * props (`items`, `keys`, `title`) as text, so keep labels in props or children.
 */

/** A callout with spacing that suits long-form text. The title is set inline so Prose spacing can’t push it down. */
export function Note({ tone = 'info', title, children }: { tone?: 'info' | 'good' | 'warn'; title?: string; children: ReactNode }) {
  return (
    <div className="mt-6">
      <Callout tone={tone}>
        {title && <strong>{title} </strong>}
        {children}
      </Callout>
    </div>
  )
}

/** A path through the interface, e.g. Settings, then Profile and notifications. */
export function Path({ items }: { items: string[] }) {
  return (
    <span>
      {items.map((item, i) => (
        <span key={item}>
          {i > 0 && (
            <>
              <ChevronRight className="mx-0.5 inline size-3.5 align-[-2px] text-ink-3" aria-hidden />
              <span className="sr-only">, then </span>
            </>
          )}
          <strong>{item}</strong>
        </span>
      ))}
    </span>
  )
}

/** A key combination, e.g. <Keys keys={['Ctrl', 'K']} /> */
export function Keys({ keys }: { keys: string[] }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-0.5 align-[1px]">
      {keys.map((k, i) => (
        <span key={`${k}-${i}`} className="inline-flex items-center gap-0.5">
          {i > 0 && <span className="text-[12px] text-ink-3">+</span>}
          <Kbd>{k}</Kbd>
        </span>
      ))}
    </span>
  )
}

/** Link to another help article. */
export function ArticleLink({ slug, children }: { slug: string; children: ReactNode }) {
  return <Link to={`/support/articles/${slug}`}>{children}</Link>
}

/** Link into the app or to another site page. */
export function To({ to, children }: { to: string; children: ReactNode }) {
  return <Link to={to}>{children}</Link>
}

/** Tables scroll inside themselves on narrow screens instead of widening the page. */
export function TableWrap({ children, min = 520 }: { children: ReactNode; min?: number }) {
  return (
    <div className="overflow-x-auto [&_table]:min-w-[var(--table-min)]" style={{ '--table-min': `${min}px` } as CSSProperties}>
      {children}
    </div>
  )
}
