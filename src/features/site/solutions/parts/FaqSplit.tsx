import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { FAQ, RelatedLinks, Section } from '../../blocks'
import { SOLUTIONS, type SiteLink } from '../../siteMap'

/** Questions on the right, the heading and where to ask more on the left. */
export function FaqSplit({
  id = 'faq',
  title,
  intro,
  items,
  links,
}: {
  id?: string
  title: string
  intro?: ReactNode
  items: { q: string; a: ReactNode }[]
  links?: { to: string; label: string }[]
}) {
  return (
    <Section id={id}>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
        <div>
          <h2 className="display max-w-[16ch] text-[32px] text-ink sm:text-[40px]">{title}</h2>
          {intro && <p className="mt-4 max-w-[40ch] text-[15.5px] leading-relaxed text-ink-2">{intro}</p>}
          {links && links.length > 0 && (
            <ul className="mt-6 flex flex-col gap-2.5">
              {links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-[14.5px] font-semibold text-night hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <FAQ items={items} />
      </div>
    </Section>
  )
}

/** The other solution pages, plus one page that fits this audience. */
export function MoreSolutions({ current, title, extra }: { current: string; title: string; extra?: SiteLink }) {
  const items = SOLUTIONS.filter((s) => s.to !== current)
  return (
    <Section title={title}>
      <RelatedLinks items={extra ? [...items, extra] : items} />
    </Section>
  )
}
