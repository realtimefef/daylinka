import { Link, useParams } from 'react-router-dom'
import { Clock3, FileQuestion } from 'lucide-react'
import { ButtonLink } from '@/components/ui'
import { Breadcrumbs, Container, DocLayout, Section, Tag } from '../blocks'
import { usePageMeta } from '../usePageMeta'
import { ArticleFeedback } from './ArticleFeedback'
import { POPULAR_ARTICLES, articleBySlug, articleToc, readingMinutes, relatedArticles, type HelpArticle } from './articles'
import { categoryBySlug } from './categories'
import { formatDay } from './format'
import { HelpSearch } from './HelpSearch'
import { ArticleList, ContactBox } from './parts'

export default function HelpArticlePage() {
  const { slug } = useParams<{ slug: string }>()
  const article = articleBySlug(slug)
  usePageMeta(article ? article.title : 'Article not found', article?.summary)
  return article ? <ArticleView key={article.slug} article={article} /> : <ArticleNotFound slug={slug ?? ''} />
}

function ArticleView({ article }: { article: HelpArticle }) {
  const category = categoryBySlug(article.category)!
  const related = relatedArticles(article)

  const aside = (
    <div className="flex flex-col gap-6">
      <nav aria-label="Related articles">
        <h2 className="text-[13px] font-semibold text-ink">
          Related articles
        </h2>
        <ul className="mt-2 flex flex-col gap-2.5">
          {related.map((r) => (
            <li key={r.slug}>
              <Link to={`/support/articles/${r.slug}`} className="text-[14px] leading-snug text-ink-2 hover:text-ink hover:underline">
                {r.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <ContactBox />
    </div>
  )

  return (
    <DocLayout
      crumbs={[
        { to: '/', label: 'Home' },
        { to: '/support', label: 'Help center' },
        { to: `/support/${category.slug}`, label: category.name },
        { label: article.title },
      ]}
      title={article.title}
      lead={article.summary}
      meta={
        <span className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link to={`/support/${category.slug}`} className="hover:underline">
            <Tag tone="night">{category.name}</Tag>
          </Link>
          <span className="tnum">
            Updated <time dateTime={article.updated}>{formatDay(article.updated)}</time>
          </span>
          <span className="tnum inline-flex items-center gap-1.5">
            <Clock3 className="size-3.5" aria-hidden />
            {readingMinutes(article)} min read
          </span>
        </span>
      }
      toc={articleToc(article)}
      aside={aside}
    >
      {article.body}
      <ArticleFeedback slug={article.slug} />
    </DocLayout>
  )
}

function ArticleNotFound({ slug }: { slug: string }) {
  const guess = slug.replace(/[-_]+/g, ' ').trim()
  return (
    <>
      <section className="border-b border-line bg-surface">
        <Container width="narrow" className="pb-14 pt-10 lg:pt-14">
          <Breadcrumbs items={[{ to: '/', label: 'Home' }, { to: '/support', label: 'Help center' }, { label: 'Article not found' }]} />
          <FileQuestion className="mt-8 size-9 text-ink-3" aria-hidden />
          <h1 className="display mt-4 text-[36px] text-ink sm:text-[46px]">We couldn’t find that article</h1>
          <p className="mt-4 max-w-[60ch] text-[16.5px] leading-relaxed text-ink-2">
            It may have moved or been merged into another guide. We’ve searched for the words in the link; pick a result or try your own words.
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
      <Section title="Popular articles" width="narrow">
        <ArticleList articles={POPULAR_ARTICLES.slice(0, 5)} />
      </Section>
    </>
  )
}
