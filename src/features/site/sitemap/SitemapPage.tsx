import { Link } from 'react-router-dom'
import { Container, PageHero } from '../blocks'
import { COMPANY, LEGAL, PRODUCT_GROUPS, PRODUCTS, RESOURCES, SOLUTIONS, TOP_LINKS, type SiteLink } from '../siteMap'
import { usePageMeta } from '../usePageMeta'

function Group({ title, items }: { title: string; items: SiteLink[] }) {
  return (
    <section aria-labelledby={`sitemap-${title}`} className="border-t border-line pt-6">
      <h2 id={`sitemap-${title}`} className="heading text-[18px] text-ink">
        {title}
      </h2>
      <ul className="mt-4 flex flex-col gap-3">
        {items.map((i) => (
          <li key={i.to}>
            <Link to={i.to} className="group flex gap-3">
              <i.icon className="mt-0.5 size-4 shrink-0 text-ink-3 group-hover:text-night" aria-hidden />
              <span>
                <span className="block text-[15px] font-medium text-ink group-hover:underline">{i.name}</span>
                <span className="block text-[13.5px] text-ink-3">{i.summary}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function SitemapPage() {
  usePageMeta('Sitemap', 'Every page on the Daylinka website, grouped by products, solutions, resources, company and legal.')
  const pages = PRODUCTS.length + SOLUTIONS.length + RESOURCES.length + COMPANY.length + LEGAL.length + TOP_LINKS.length
  return (
    <>
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Sitemap' }]}
        title="Every page on this site"
        lead={`${pages} pages about Daylinka’s products, who they’re for, how to get help, the company, and the agreements that cover your data.`}
      />
      <Container className="grid grid-cols-1 gap-x-10 gap-y-12 pb-24 md:grid-cols-2 lg:grid-cols-3">
        {PRODUCT_GROUPS.map((g) => (
          <Group key={g.title} title={g.title} items={PRODUCTS.filter((p) => p.group === g.title)} />
        ))}
        <Group title="Solutions" items={SOLUTIONS} />
        <Group title="Resources" items={RESOURCES} />
        <Group title="Plans" items={TOP_LINKS.filter((t) => t.to !== '/sitemap')} />
        <Group title="Company" items={COMPANY} />
        <Group title="Legal" items={LEGAL} />
      </Container>
    </>
  )
}
