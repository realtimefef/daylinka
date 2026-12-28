import { Link, useParams } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { ButtonLink } from '@/components/ui'
import { Breadcrumbs, Container, Section } from '../blocks'
import { usePageMeta } from '../usePageMeta'
import { articlesIn } from './articles'
import { CATEGORIES, categoryBySlug, type HelpCategory } from './categories'
import { formatDay } from './format'
import { HelpSearch } from './HelpSearch'
import { ArticleList, CategoryGrid, ContactBox } from './parts'

export default function HelpCategoryPage() {
  const { category: slug } = useParams<{ category: string }>()
  const category = categoryBySlug(slug)
  usePageMeta(category ? `${category.name} help` : 'Help topic not found', category?.intro)
  return category ? <CategoryView category={category} /> : <CategoryNotFound slug={slug ?? ''} />
}

function CategoryView({ category }: { category: HelpCategory }) {
  const articles = articlesIn(category.slug)
  const lastUpdated = articles.map((a) => a.updated).sort().at(-1)
  const others = CATEGORIES.filter((c) => c.slug !== category.slug)

  return (
    <>
      <section className="border-b border-line bg-surface">
        <Container className="pb-12 pt-10 lg:pt-14">
          <Breadcrumbs items={[{ to: '/', label: 'Home' }, { to: '/support', label: 'Help center' }, { label: category.name }]} />
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start">
            <span className="grid size-14 shrink-0 place-items-center rounded-[14px] bg-night-soft text-night">
              <category.icon className="size-7" aria-hidden />
            </span>
            <div>
              <h1 className="display max-w-[20ch] text-[38px] text-ink sm:text-[50px]">{category.name}</h1>
              <p className="mt-4 max-w-[64ch] text-[17px] leading-relaxed text-ink-2">{category.intro}</p>
              <p className="tnum mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[13.5px] text-ink-3">
                <span>
                  {articles.length} {articles.length === 1 ? 'article' : 'articles'}
                </span>
                {lastUpdated && (
                  <span>
                    Last updated <time dateTime={lastUpdated}>{formatDay(lastUpdated)}</time>
                  </span>
                )}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Container className="grid grid-cols-1 gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16 lg:py-16">
        <section aria-labelledby="category-articles">
          <h2 id="category-articles" className="heading text-[24px] text-ink">
            Articles in this topic
          </h2>
          <div className="mt-6">
            <ArticleList articles={articles} showCategory={false} />
          </div>
        </section>

        <aside className="flex flex-col gap-8 lg:sticky lg:top-24 lg:self-start">
          <section aria-labelledby="category-search">
            <h2 id="category-search" className="text-[15px] font-semibold text-ink">
              Search every topic
            </h2>
            <div className="mt-3">
              <HelpSearch size="md" placeholder="Search the help center" />
            </div>
          </section>
          <nav aria-labelledby="category-others">
            <h2 id="category-others" className="text-[15px] font-semibold text-ink">
              Other topics
            </h2>
            <ul className="mt-3 flex flex-col border-l border-line">
              {others.map((c) => (
                <li key={c.slug}>
                  <Link to={`/support/${c.slug}`} className="-ml-px flex items-center gap-2.5 border-l-2 border-transparent py-1.5 pl-4 text-[14px] text-ink-2 hover:border-night hover:text-ink">
                    <c.icon className="size-4 shrink-0 text-ink-3" aria-hidden />
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ContactBox />
        </aside>
      </Container>
    </>
  )
}

function CategoryNotFound({ slug }: { slug: string }) {
  const guess = slug.replace(/[-_]+/g, ' ').trim()
  return (
    <>
      <section className="border-b border-line bg-surface">
        <Container width="narrow" className="pb-14 pt-10 lg:pt-14">
          <Breadcrumbs items={[{ to: '/', label: 'Home' }, { to: '/support', label: 'Help center' }, { label: 'Topic not found' }]} />
          <SearchX className="mt-8 size-9 text-ink-3" aria-hidden />
          <h1 className="display mt-4 text-[36px] text-ink sm:text-[46px]">We couldn’t find that help topic</h1>
          <p className="mt-4 max-w-[60ch] text-[16.5px] leading-relaxed text-ink-2">
            {guess ? (
              <>
                There’s no topic called “{guess}”. The link may be out of date, or the topic may have a new name. Search for what you need, or pick a
                topic below.
              </>
            ) : (
              'The link may be out of date. Search for what you need, or pick a topic below.'
            )}
          </p>
          <div className="mt-8">
            <HelpSearch size="lg" initialQuery={guess} inline />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink to="/support" variant="secondary">
              Go to the help center
            </ButtonLink>
            <ButtonLink to="/support/contact" variant="ghost">
              Contact support
            </ButtonLink>
          </div>
        </Container>
      </section>
      <Section title="All help topics">
        <CategoryGrid />
      </Section>
    </>
  )
}
