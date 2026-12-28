import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Field, Select } from '@/components/ui'
import { cn } from '@/lib/utils'
import { Container, PageHero, RelatedLinks, Section, Tag } from '../blocks'
import { PRODUCTS, RESOURCES } from '../siteMap'
import { formatDay, formatMonth } from '../support/format'
import { usePageMeta } from '../usePageMeta'
import { ENTRIES, type ChangeKind, type ChangelogEntry } from './entries'
import { SubscribeBox } from './SubscribeBox'

const ALL = 'All products'

const KIND_TONE: Record<ChangeKind, 'night' | 'dawn' | 'neutral'> = { New: 'night', Improved: 'dawn', Fixed: 'neutral' }

/** Tags in a stable order: products as the site lists them, then platform-wide tags. */
function orderedTags() {
  const used = new Set(ENTRIES.flatMap((e) => e.tags))
  const productOrder = PRODUCTS.map((p) => p.name).filter((n) => used.has(n))
  const rest = [...used].filter((t) => !productOrder.includes(t)).sort()
  return [...productOrder, ...rest]
}

function monthKey(date: string) {
  return date.slice(0, 7)
}

export default function ChangelogPage() {
  usePageMeta('Changelog', 'What shipped in Daylinka, newest first: new features, improvements and fixes across Meet, the team area, bots, cloud PCs, the assistant and the server.')
  const [filter, setFilter] = useState<string>(ALL)
  const tags = useMemo(orderedTags, [])
  const counts = useMemo(() => {
    const map = new Map<string, number>()
    for (const e of ENTRIES) for (const t of e.tags) map.set(t, (map.get(t) ?? 0) + 1)
    return map
  }, [])

  const visible = filter === ALL ? ENTRIES : ENTRIES.filter((e) => e.tags.includes(filter))
  const months = useMemo(() => {
    const groups: { key: string; label: string; entries: ChangelogEntry[] }[] = []
    for (const e of visible) {
      const key = monthKey(e.date)
      const last = groups.at(-1)
      if (last?.key === key) last.entries.push(e)
      else groups.push({ key, label: formatMonth(e.date), entries: [e] })
    }
    return groups
  }, [visible])

  const latest = ENTRIES[0]!
  const resources = RESOURCES.filter((r) => r.to !== '/changelog')

  return (
    <>
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Changelog' }]}
        title="What’s new in Daylinka"
        lead={
          <>
            Every release, newest first: new features, improvements and fixes. The latest shipped on{' '}
            <time dateTime={latest.date} className="tnum">
              {formatDay(latest.date)}
            </time>
            . Filter by product to see only what affects you.
          </>
        }
        visual={
          <SubscribeBox
            storageKey="kairo-changelog-subscription"
            title="Get release notes by email"
            text="One short email when something ships, with what changed and why. Never more than one a week, and no marketing."
            subscribedText="The next release note comes to this address."
            toastTitle="Subscribed to release notes"
            className="lg:ml-auto lg:max-w-[440px]"
          />
        }
      />

      <Container className="grid grid-cols-1 gap-10 pb-20 lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-14">
        <div className="min-w-0">
          <div className="border-y border-line py-4">
            <div className="sm:hidden">
              <Field label="Product">
                {(id) => (
                  <Select id={id} value={filter} onChange={(e) => setFilter(e.target.value)}>
                    <option value={ALL}>
                      {ALL} ({ENTRIES.length})
                    </option>
                    {tags.map((t) => (
                      <option key={t} value={t}>
                        {t} ({counts.get(t)})
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
            <div role="group" aria-label="Filter releases by product" className="hidden flex-wrap gap-2 sm:flex">
              {[ALL, ...tags].map((t) => {
                const active = filter === t
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(t)}
                    className={cn(
                      'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors',
                      active ? 'border-night bg-night-fill text-white' : 'border-line bg-surface text-ink-2 hover:border-ink-3/50 hover:text-ink',
                    )}
                  >
                    {t}
                    <span className={cn('tnum text-[12px]', active ? 'text-white' : 'text-ink-3')}>{t === ALL ? ENTRIES.length : counts.get(t)}</span>
                  </button>
                )
              })}
            </div>
            <p className="tnum mt-3 text-[13.5px] text-ink-3" aria-live="polite">
              {filter === ALL
                ? `Showing all ${ENTRIES.length} releases`
                : `Showing ${visible.length} ${visible.length === 1 ? 'release' : 'releases'} for ${filter}`}
            </p>
          </div>

          {months.map((m) => (
            <section key={m.key} id={`month-${m.key}`} aria-labelledby={`month-${m.key}-title`} className="scroll-mt-24">
              <h2 id={`month-${m.key}-title`} className="display mt-12 text-[28px] text-ink sm:text-[32px]">
                {m.label}
              </h2>
              <div className="mt-4">
                {m.entries.map((e) => (
                  <Release key={e.date} entry={e} onTag={setFilter} />
                ))}
              </div>
            </section>
          ))}

          {visible.length === 0 && (
            <p className="mt-10 text-[15px] text-ink-2">
              Nothing has shipped for {filter} yet.{' '}
              <button type="button" className="font-medium text-night underline underline-offset-2" onClick={() => setFilter(ALL)}>
                Show every release
              </button>
            </p>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav aria-label="Releases by month">
            <p className="text-[13px] font-semibold text-ink">Jump to a month</p>
            <ul className="mt-2 flex flex-col border-l border-line">
              {months.map((m) => (
                <li key={m.key}>
                  <a href={`#month-${m.key}`} className="-ml-px flex justify-between gap-3 border-l-2 border-transparent py-1.5 pl-4 text-[13.5px] text-ink-3 hover:border-night hover:text-ink">
                    <span>{m.label}</span>
                    <span className="tnum">{m.entries.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-8 rounded-[var(--radius-panel)] border border-line bg-surface p-5 text-[14px] leading-relaxed text-ink-2">
            <p className="font-semibold text-ink">Running your own server?</p>
            <p className="mt-1.5">
              API changes are listed here too. The{' '}
              <Link to="/docs" className="font-medium text-night underline underline-offset-2">
                developer docs
              </Link>{' '}
              always describe the current server.
            </p>
          </div>
        </aside>
      </Container>

      <Section tone="surface" title="Keep going" intro="Learn how a feature works, check live health, or ask us about a change.">
        <RelatedLinks items={resources} columns={2} />
      </Section>
    </>
  )
}

function Release({ entry, onTag }: { entry: ChangelogEntry; onTag: (tag: string) => void }) {
  const titleId = `release-${entry.date}-title`
  return (
    <article id={`release-${entry.date}`} aria-labelledby={titleId} className="grid scroll-mt-24 grid-cols-1 gap-3 border-t border-line py-9 md:grid-cols-[150px_minmax(0,1fr)] md:gap-8">
      <div>
        <a href={`#release-${entry.date}`} className="tnum text-[14px] font-medium text-ink-3 hover:text-ink hover:underline">
          <time dateTime={entry.date}>{formatDay(entry.date)}</time>
        </a>
      </div>
      <div className="min-w-0">
        <h3 id={titleId} className="heading text-[22px] text-ink sm:text-[24px]">
          {entry.title}
        </h3>
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Products">
          {entry.tags.map((t) => (
            <li key={t}>
              <button type="button" onClick={() => onTag(t)} className="rounded-md hover:opacity-80" aria-label={`Show releases for ${t}`}>
                <Tag>{t}</Tag>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-[68ch] text-[15.5px] leading-relaxed text-ink-2">{entry.summary}</p>
        <ul className="mt-5 flex flex-col gap-3">
          {entry.changes.map((c, i) => (
            <li key={i} className="grid grid-cols-[84px_minmax(0,1fr)] items-start gap-3 text-[14.5px] leading-relaxed text-ink-2">
              <span className="pt-0.5">
                <Tag tone={KIND_TONE[c.kind]}>{c.kind}</Tag>
              </span>
              <span>{c.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
