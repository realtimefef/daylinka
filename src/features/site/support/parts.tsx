import { Link } from 'react-router-dom'
import { Clock3, LifeBuoy, Mail, Radio } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Tag } from '../blocks'
import { CONTACT } from '../contact'
import { articlesIn, readingMinutes, type HelpArticle } from './articles'
import { CATEGORIES, categoryBySlug, type HelpCategory } from './categories'
import { formatDay } from './format'

/** A list of articles with category, reading time and last update. */
export function ArticleList({
  articles,
  showCategory = true,
  headingLevel = 3,
}: {
  articles: HelpArticle[]
  showCategory?: boolean
  headingLevel?: 2 | 3
}) {
  const H = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <ul className="divide-y divide-line border-y border-line">
      {articles.map((a) => (
        <li key={a.slug}>
          <Link to={`/support/articles/${a.slug}`} className="group block py-5 sm:px-2">
            <H className="heading text-[18px] text-ink group-hover:underline group-hover:decoration-night/40 group-hover:underline-offset-4">{a.title}</H>
            <p className="mt-1.5 max-w-[68ch] text-[14.5px] leading-relaxed text-ink-2">{a.summary}</p>
            <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-ink-3">
              {showCategory && <Tag>{categoryBySlug(a.category)?.name}</Tag>}
              <span className="tnum inline-flex items-center gap-1.5">
                <Clock3 className="size-3.5" aria-hidden />
                {readingMinutes(a)} min read
              </span>
              <span className="tnum">Updated {formatDay(a.updated)}</span>
            </p>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Category cards for the help center and not-found pages. */
export function CategoryGrid({ exclude, compact = false }: { exclude?: string; compact?: boolean }) {
  const list = CATEGORIES.filter((c) => c.slug !== exclude)
  return (
    <ul className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2', !compact && 'lg:grid-cols-3')}>
      {list.map((c) => (
        <li key={c.slug}>
          <CategoryCard category={c} />
        </li>
      ))}
    </ul>
  )
}

function CategoryCard({ category }: { category: HelpCategory }) {
  const count = articlesIn(category.slug).length
  return (
    <Link
      to={`/support/${category.slug}`}
      className="group flex h-full gap-4 rounded-[var(--radius-panel)] border border-line bg-surface p-5 transition-colors hover:border-night/40 hover:bg-night-soft/40"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-[10px] bg-night-soft text-night transition-colors group-hover:bg-night-fill group-hover:text-white">
        <category.icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-[16.5px] font-semibold text-ink">{category.name}</span>
        <span className="mt-1 block text-[14px] leading-relaxed text-ink-2">{category.summary}</span>
        <span className="tnum mt-2.5 block text-[13px] font-medium text-night">
          {count} {count === 1 ? 'article' : 'articles'}
        </span>
      </span>
    </Link>
  )
}

/** Compact "still need help" box for sidebars. */
export function ContactBox({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-[var(--radius-panel)] border border-line bg-surface p-5', className)}>
      <p className="flex items-center gap-2 text-[15px] font-semibold text-ink">
        <LifeBuoy className="size-4 text-night" aria-hidden />
        Still need help?
      </p>
      <p className="mt-2 text-[14px] leading-relaxed text-ink-2">Our support team replies {CONTACT.supportResponse}.</p>
      <ul className="mt-3 flex flex-col gap-2 text-[14px]">
        <li>
          <Link to="/support/contact" className="inline-flex items-center gap-2 font-medium text-night hover:underline">
            <LifeBuoy className="size-4" aria-hidden />
            Contact support
          </Link>
        </li>
        <li>
          <a href={`mailto:${CONTACT.supportEmail}`} className="inline-flex items-center gap-2 break-all font-medium text-night hover:underline">
            <Mail className="size-4 shrink-0" aria-hidden />
            {CONTACT.supportEmail}
          </a>
        </li>
        <li>
          <Link to="/status" className="inline-flex items-center gap-2 font-medium text-night hover:underline">
            <Radio className="size-4" aria-hidden />
            System status
          </Link>
        </li>
      </ul>
    </div>
  )
}
