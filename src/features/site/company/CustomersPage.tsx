import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, BellRing, Clock3, FileText, Lock, Ruler, Target } from 'lucide-react'
import { ButtonLink, buttonClass } from '@/components/ui'
import { CTABand, Container, FeatureGrid, PageHero, RelatedLinks, Section } from '../blocks'
import { SOLUTIONS } from '../siteMap'
import { usePageMeta } from '../usePageMeta'
import { FEATURED_STORY, SEGMENTS, STORIES, segmentById, storyBySlug, type SegmentId } from './customers'
import { FilterChips, InitialsAvatar, Monogram, StoryCard, useFilterParams } from './parts'
import { ResultsMosaic } from './visuals'

type Filter = SegmentId | 'all'

const PATTERNS = [
  {
    icon: Target,
    title: 'They started with one painful thing',
    text: 'Office hours at Wrenfield, setup week at Lanternworks, the late-night stand-up at Tidewell. Each team fixed one problem first and added the rest once it worked.',
  },
  {
    icon: FileText,
    title: 'They wrote things down',
    text: 'Daily reports replaced status calls at Tidewell and gave Wrenfield’s module leads one summary to read. Writing travels across time zones; meetings don’t.',
  },
  {
    icon: BellRing,
    title: 'They let automations do the chasing',
    text: 'Reminders for missing reports, feedback after interviews and invoices after projects close. Nobody at Brightmoor or Fernhill & Ochre chases by email any more.',
  },
  {
    icon: Clock3,
    title: 'They respected each other’s clocks',
    text: 'Local time sits next to every name, and meetings that need everyone stay inside the shared overlap. Evenings became evenings again.',
  },
  {
    icon: Lock,
    title: 'They kept personal things personal',
    text: 'Students plan their own term and families keep their own budgets in private spaces. Shared workspace data stays separate from what belongs to one person.',
  },
  {
    icon: Ruler,
    title: 'They measured before and after',
    text: 'Every result on this page compares a period before Daylinka with one after it, measured by the customer in their own records, not estimated by us.',
  },
]

const VOICES = ['wrenfield-computing', 'fernhill-and-ochre', 'brightmoor-health-hiring'].map((slug) => storyBySlug(slug)!)

export default function CustomersPage() {
  usePageMeta(
    'Customers',
    'How a computing school, a coding bootcamp, a design agency, a remote startup, a family and a hiring team use Daylinka, with the results they measured.',
  )
  const [params, updateParams] = useFilterParams()
  const filter: Filter = SEGMENTS.find((s) => s.id === params.get('segment'))?.id ?? 'all'
  const setFilter = (next: Filter) => updateParams({ segment: next === 'all' ? null : next })
  const countRef = useRef<HTMLParagraphElement>(null)
  const showAll = () => {
    setFilter('all')
    countRef.current?.focus()
  }

  const featured = storyBySlug(FEATURED_STORY)!
  const shown = filter === 'all' ? STORIES : STORIES.filter((s) => s.segment === filter)
  const active = filter === 'all' ? null : segmentById(filter)

  return (
    <>
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Company' }, { label: 'Customers' }]}
        title="Teams that run their day on Daylinka"
        lead="Six stories from a computing school, a coding bootcamp, a design agency, a remote startup, a family of five and a hiring team. Different work, the same problem: too many tools and too many clocks."
        actions={
          <>
            <a href="#stories" className={buttonClass('primary', 'lg')}>
              Browse the stories
            </a>
            <ButtonLink to="/company/contact" variant="secondary" size="lg">
              Talk to sales
            </ButtonLink>
          </>
        }
        visual={<ResultsMosaic />}
      />

      <section id="featured" aria-labelledby="featured-title" className="scroll-mt-20 bg-paper">
        <Container className="pb-16 sm:pb-20">
          <div className="on-dark overflow-hidden rounded-[var(--radius-showcase)] bg-night-deep text-white">
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
              <div className="p-7 sm:p-12">
                <h2 id="featured-title" className="display max-w-[20ch] text-[30px] sm:text-[40px]">
                  {featured.headline}
                </h2>
                <p className="mt-4 flex items-center gap-3 text-[14.5px] text-white/70">
                  <Monogram text={featured.short} swatch="dawn" size={32} />
                  <span>
                    {featured.org}, {featured.size}
                  </span>
                </p>
                <figure className="mt-10 max-w-[60ch]">
                  <blockquote className="heading text-[20px] leading-snug text-white sm:text-[24px]">“{featured.quote.text}”</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 text-[14px] text-white/65">
                    <InitialsAvatar name={featured.quote.name} size={36} swatch="dawn" />
                    <span>
                      <span className="block font-semibold text-white">{featured.quote.name}</span>
                      {featured.quote.role}
                    </span>
                  </figcaption>
                </figure>
                <ButtonLink to={`/company/customers/${featured.slug}`} variant="dawn" size="lg" className="mt-10">
                  Read the {featured.short} story
                </ButtonLink>
              </div>
              <dl className="grid grid-cols-2 gap-px border-t border-white/10 bg-white/10 lg:grid-cols-1 lg:border-l lg:border-t-0">
                {featured.results.map((r) => (
                  <div key={r.label} className="flex flex-col-reverse justify-center bg-night-deep p-6 sm:p-8">
                    <dt className="mt-2 text-[13.5px] leading-snug text-white/65">{r.label}</dt>
                    <dd className="tnum text-[38px] font-bold leading-none text-dawn stretch-cond sm:text-[46px]">{r.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Container>
      </section>

      <Section
        tone="surface"
        id="stories"
        title="Find a story like yours"
        intro="Pick the kind of team closest to yours. Every number was measured by the customer, over a period before and after they moved to Daylinka."
      >
        <div className="flex flex-col gap-5">
          <FilterChips<Filter>
            label="Filter stories by kind of team"
            value={filter}
            onChange={setFilter}
            countLabel="stories"
            options={[
              { value: 'all', label: 'All teams', count: STORIES.length },
              ...SEGMENTS.map((s) => ({ value: s.id, label: s.label, count: STORIES.filter((st) => st.segment === s.id).length })),
            ]}
          />
          <p ref={countRef} tabIndex={-1} aria-live="polite" className="tnum self-start rounded-sm text-[14px] text-ink-3">
            {active ? `Showing ${shown.length} ${shown.length === 1 ? 'story' : 'stories'} from ${active.label.toLowerCase()}` : `Showing all ${shown.length} stories`}
          </p>
        </div>
        <ul className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((s) => (
            <li key={s.slug}>
              <StoryCard story={s} />
            </li>
          ))}
        </ul>
        {active && (
          <div className="mt-10 flex flex-col gap-4 rounded-[var(--radius-panel)] border border-line bg-paper p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[15px] text-ink-2">
              Want the bigger picture for {active.label.toLowerCase()}? See which products fit and how teams usually start.
            </p>
            <div className="flex shrink-0 flex-wrap gap-3">
              <ButtonLink to={active.solution.to} variant="secondary">
                {active.solution.label}
              </ButtonLink>
              <button type="button" onClick={showAll} className={buttonClass('ghost')}>
                Show all stories
              </button>
            </div>
          </div>
        )}
      </Section>

      <Section
        id="patterns"
        title="What these teams have in common"
        intro="Six very different organizations, and the same handful of habits behind their results."
      >
        <FeatureGrid items={PATTERNS} />
      </Section>

      <Section tone="surface" id="voices" title="In their own words" intro="Not only the people who signed the order. These are the people who use Daylinka every day.">
        <ul className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-8">
          {VOICES.map((s) => (
            <li key={s.slug} className="flex flex-col border-t-2 border-night pt-6">
              <figure className="flex flex-1 flex-col">
                <blockquote className="text-[17px] leading-relaxed text-ink">“{s.secondQuote.text}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 text-[14px] text-ink-3">
                  <InitialsAvatar name={s.secondQuote.name} size={40} />
                  <span>
                    <span className="block font-semibold text-ink">{s.secondQuote.name}</span>
                    {s.secondQuote.role}
                  </span>
                </figcaption>
              </figure>
              <Link
                to={`/company/customers/${s.slug}`}
                className="mt-5 inline-flex items-center gap-1 self-start text-[14px] font-semibold text-night hover:underline"
              >
                Read the {s.short} story
                <ArrowUpRight className="size-4" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="solutions" title="Daylinka for your kind of team" intro="Each solution page shows the products that fit a kind of team, and where most of them start.">
        <RelatedLinks items={SOLUTIONS} />
      </Section>

      <CTABand
        title="Planning a rollout like these?"
        text="Tell us about your team and we’ll help you design a pilot with clear goals from the first day."
        primary={{ to: '/company/contact', label: 'Contact sales' }}
      />
    </>
  )
}
