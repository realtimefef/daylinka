import { Link, useParams } from 'react-router-dom'
import { ArrowUpRight, SearchX } from 'lucide-react'
import { ButtonLink } from '@/components/ui'
import { CTABand, Container, PageHero, Section, Stats, Tag, type Crumb } from '../blocks'
import { usePageMeta } from '../usePageMeta'
import { STORIES, formatDay, relatedStories, segmentById, storyBySlug, storyProducts, type CustomerStory } from './customers'
import { InitialsAvatar, StoryCard } from './parts'
import { StoryWorkspace } from './visuals'

const BASE_CRUMBS: Crumb[] = [{ to: '/', label: 'Home' }, { label: 'Company' }, { to: '/company/customers', label: 'Customers' }]

const SECTIONS = [
  { id: 'challenge', title: 'The challenge' },
  { id: 'approach', title: 'What they did' },
  { id: 'products', title: 'The products they use' },
  { id: 'measured', title: 'How the numbers came out' },
  { id: 'next', title: 'What’s next' },
]

export default function CustomerStoryPage() {
  const { slug } = useParams()
  const story = storyBySlug(slug)
  usePageMeta(
    story ? `${story.short}: customer story` : 'Customer story not found',
    story ? story.summary : 'We couldn’t find that customer story. Browse every story about how teams use Daylinka.',
  )
  if (!story) return <StoryNotFound slug={slug} />
  return <Story story={story} />
}

function Story({ story }: { story: CustomerStory }) {
  const segment = segmentById(story.segment)
  const products = storyProducts(story)
  const related = relatedStories(story.slug, 3)

  return (
    <>
      <PageHero crumbs={[...BASE_CRUMBS, { label: story.short }]} title={story.headline} lead={story.summary} visual={<StoryWorkspace story={story} />}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-ink-3">
          <Tag tone="night">{segment.label}</Tag>
          <span>{story.org}</span>
          <span>
            Published{' '}
            <time dateTime={story.published} className="tnum">
              {formatDay(story.published)}
            </time>
          </span>
        </div>
      </PageHero>

      <Section tone="dark" id="results" title="The results" intro={`Measured by ${story.short} in its own records, comparing the period before Daylinka with the period after.`}>
        <Stats tone="dark" items={story.results} />
      </Section>

      <Container className="grid grid-cols-1 gap-12 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16 lg:py-24">
        <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:order-last lg:self-start">
          <div className="rounded-[var(--radius-panel)] border border-line bg-surface p-6">
            <h2 className="heading text-[17px] text-ink">At a glance</h2>
            <dl className="mt-4 flex flex-col gap-3.5 text-[14px]">
              {[
                { term: 'Organization', value: story.org },
                { term: 'Kind of team', value: segment.label },
                { term: 'Size', value: story.size },
                { term: 'Where', value: story.location },
                { term: 'Plan', value: story.plan },
                { term: 'Rollout', value: story.rollout },
              ].map((row) => (
                <div key={row.term}>
                  <dt className="text-ink-3">{row.term}</dt>
                  <dd className="tnum mt-0.5 text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <nav aria-label="In this story" className="rounded-[var(--radius-panel)] border border-line bg-surface p-6">
            <h2 className="heading text-[17px] text-ink">In this story</h2>
            <ul className="mt-3 flex flex-col gap-1.5 text-[14px]">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-ink-2 hover:text-ink hover:underline">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="rounded-[var(--radius-panel)] border border-line bg-night-soft p-6">
            <h2 className="heading text-[17px] text-ink">Run a pilot like this</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-2">We’ll help you pick a first problem, agree what success looks like and measure it.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink to="/company/contact">Contact sales</ButtonLink>
              <ButtonLink to={segment.solution.to} variant="secondary">
                {segment.solution.label}
              </ButtonLink>
            </div>
          </div>
        </aside>

        <article className="min-w-0 max-w-[70ch]">
          <h2 id="challenge" className="heading scroll-mt-24 text-[28px] text-ink">
            The challenge
          </h2>
          {story.challenge.map((p) => (
            <p key={p.slice(0, 24)} className="mt-4 text-[16.5px] leading-[1.75] text-ink-2">
              {p}
            </p>
          ))}

          <h2 id="approach" className="heading mt-16 scroll-mt-24 text-[28px] text-ink">
            What they did
          </h2>
          <ol className="mt-6 flex flex-col gap-8">
            {story.approach.map((step, i) => (
              <li key={step.title} className="grid grid-cols-[40px_minmax(0,1fr)] gap-4">
                <span aria-hidden className="tnum grid size-10 place-items-center rounded-full bg-night-fill text-[15px] font-semibold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="heading pt-1.5 text-[19px] text-ink">{step.title}</h3>
                  <p className="mt-2 text-[16px] leading-[1.7] text-ink-2">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <figure className="mt-16 rounded-[var(--radius-panel)] border-l-4 border-dawn bg-surface p-7 sm:p-9">
            <blockquote className="heading text-[22px] leading-snug text-ink sm:text-[26px]">“{story.quote.text}”</blockquote>
            <figcaption className="mt-6 flex items-center gap-3 text-[14.5px] text-ink-3">
              <InitialsAvatar name={story.quote.name} size={44} swatch="dawn" />
              <span>
                <span className="block font-semibold text-ink">{story.quote.name}</span>
                {story.quote.role}
              </span>
            </figcaption>
          </figure>

          <h2 id="products" className="heading mt-16 scroll-mt-24 text-[28px] text-ink">
            The products they use
          </h2>
          <p className="mt-4 text-[16.5px] leading-[1.75] text-ink-2">
            {story.short} uses {products.length} of Daylinka’s products, all in one workspace and on one clock. Each links to the product page.
          </p>
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {products.map((p) => (
              <li
                key={p.slug}
                className="relative flex gap-4 rounded-[var(--radius-panel)] border border-line bg-surface p-5 transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-night hover:border-ink-3/40"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-night-soft text-night">
                  <p.icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <h3 className="flex items-center gap-1 text-[16px] font-semibold text-ink">
                    <Link to={p.to} className="after:absolute after:inset-0 focus-visible:outline-none">
                      {p.name}
                    </Link>
                    <ArrowUpRight className="size-4 text-ink-3" aria-hidden />
                  </h3>
                  <p className="mt-1 text-[14.5px] leading-relaxed text-ink-2">{p.how}</p>
                </div>
              </li>
            ))}
          </ul>

          <h2 id="measured" className="heading mt-16 scroll-mt-24 text-[28px] text-ink">
            How the numbers came out
          </h2>
          {story.outcome.map((p) => (
            <p key={p.slice(0, 24)} className="mt-4 text-[16.5px] leading-[1.75] text-ink-2">
              {p}
            </p>
          ))}

          <figure className="mt-10 border-t border-line pt-8">
            <blockquote className="text-[18px] leading-relaxed text-ink">“{story.secondQuote.text}”</blockquote>
            <figcaption className="mt-5 flex items-center gap-3 text-[14px] text-ink-3">
              <InitialsAvatar name={story.secondQuote.name} size={40} />
              <span>
                <span className="block font-semibold text-ink">{story.secondQuote.name}</span>
                {story.secondQuote.role}
              </span>
            </figcaption>
          </figure>

          <h2 id="next" className="heading mt-16 scroll-mt-24 text-[28px] text-ink">
            What’s next
          </h2>
          <p className="mt-4 text-[16.5px] leading-[1.75] text-ink-2">{story.next}</p>
          <p className="mt-8 text-[13.5px] leading-relaxed text-ink-3">
            {story.org} is a fictional organization. Stories like this one show how teams use Daylinka; names, people and figures are illustrative.
          </p>
        </article>
      </Container>

      <Section
        tone="surface"
        id="more-stories"
        title="More customer stories"
        actions={
          <ButtonLink to="/company/customers" variant="secondary">
            See all stories
          </ButtonLink>
        }
      >
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {related.map((s) => (
            <li key={s.slug}>
              <StoryCard story={s} />
            </li>
          ))}
        </ul>
      </Section>

      <CTABand
        title="Start with one problem, like they did"
        text="Most teams begin with a single painful thing. Try it in the demo workspace, or start your own for free."
      />
    </>
  )
}

function StoryNotFound({ slug }: { slug?: string }) {
  return (
    <>
      <PageHero
        crumbs={[...BASE_CRUMBS, { label: 'Story not found' }]}
        title="We couldn’t find that story"
        lead={
          <>
            There is no customer story at{' '}
            <code className="break-all rounded bg-ink/[0.06] px-1.5 py-0.5 font-mono text-[0.88em] text-ink">/company/customers/{slug ?? ''}</code>. The link may be
            mistyped, or the story may have moved. Every story we have published is listed below.
          </>
        }
        actions={
          <>
            <ButtonLink to="/company/customers" size="lg">
              See all customer stories
            </ButtonLink>
            <ButtonLink to="/company/contact" variant="secondary" size="lg">
              Talk to sales
            </ButtonLink>
          </>
        }
        visual={
          <div aria-hidden className="grid place-items-center rounded-[var(--radius-showcase)] border border-dashed border-line bg-surface py-16">
            <SearchX className="size-14 text-ink-3" />
            <p className="tnum mt-4 text-[14px] text-ink-3">{STORIES.length} stories are available</p>
          </div>
        }
      />
      <Section tone="surface" title="All customer stories">
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {STORIES.map((s) => (
            <li key={s.slug}>
              <StoryCard story={s} />
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
