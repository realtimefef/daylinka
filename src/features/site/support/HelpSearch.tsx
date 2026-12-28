import { useId, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { readingMinutes } from './articles'
import { highlight, queryTerms, searchArticles, type SearchHit } from './search'

const MAX_RESULTS = 8

function Highlighted({ text, terms }: { text: string; terms: string[] }) {
  return (
    <>
      {highlight(text, terms).map((part, i) =>
        part.match ? (
          <mark key={i} className="rounded-sm bg-dawn-soft px-0.5 text-ink">
            {part.text}
          </mark>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  )
}

/**
 * Search box for help articles with a results list you can use from the keyboard
 * (combobox pattern: arrows move, Enter opens, Escape closes, then clears).
 */
export function HelpSearch({
  size = 'lg',
  tone = 'light',
  initialQuery = '',
  suggestions,
  label = 'Search the help center',
  placeholder = 'Search for answers, like “change time zone” or “invite link”',
  inline = false,
}: {
  size?: 'lg' | 'md'
  tone?: 'light' | 'dark'
  initialQuery?: string
  /** Example searches shown as buttons under the box */
  suggestions?: string[]
  label?: string
  placeholder?: string
  /** Show results in the page flow, open whenever there's a query (for not-found pages) */
  inline?: boolean
}) {
  const navigate = useNavigate()
  const id = useId()
  const listId = `${id}-results`
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState(initialQuery)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  const trimmed = query.trim()
  const hits = useMemo(() => (trimmed ? searchArticles(trimmed, { loose: inline }) : []), [trimmed, inline])
  const terms = useMemo(() => queryTerms(trimmed), [trimmed])
  const shown = hits.slice(0, MAX_RESULTS)
  const expanded = (inline || open) && trimmed.length > 0
  const dark = tone === 'dark'

  function go(hit: SearchHit) {
    setOpen(false)
    navigate(`/support/articles/${hit.article.slug}`)
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((a) => (shown.length ? Math.min(a + 1, shown.length - 1) : -1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter') {
      if (!shown.length) return
      e.preventDefault()
      go(shown[active >= 0 ? active : 0]!)
    } else if (e.key === 'Escape') {
      if (expanded && !inline) setOpen(false)
      else setQuery('')
      setActive(-1)
    }
  }

  function onBlur(e: FocusEvent<HTMLDivElement>) {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false)
  }

  function trySuggestion(text: string) {
    setQuery(text)
    setOpen(true)
    setActive(-1)
    inputRef.current?.focus()
  }

  const big = size === 'lg'

  return (
    <div className="w-full">
      <div className="relative" onBlur={onBlur}>
        <label htmlFor={`${id}-input`} className="sr-only">
          {label}
        </label>
        <Search
          className={cn('pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-3', big ? 'left-5 size-5' : 'left-3.5 size-4')}
          aria-hidden
        />
        <input
          ref={inputRef}
          id={`${id}-input`}
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-activedescendant={expanded && active >= 0 && shown[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          value={query}
          placeholder={placeholder}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
            setActive(-1)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={cn(
            'w-full rounded-[var(--radius-panel)] border border-line bg-surface text-ink shadow-[0_18px_40px_-28px_rgba(14,26,43,0.6)] placeholder:text-ink-3/80 focus:border-night focus:outline-none focus:ring-4 [&::-webkit-search-cancel-button]:appearance-none',
            dark ? 'focus:ring-dawn/40' : 'focus:ring-night/15',
            big ? 'h-16 pl-14 pr-14 text-[16.5px]' : 'h-12 pl-10 pr-11 text-[15px]',
          )}
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery('')
              setActive(-1)
              inputRef.current?.focus()
            }}
            className={cn('absolute top-1/2 grid -translate-y-1/2 place-items-center rounded-md text-ink-3 hover:bg-ink/5 hover:text-ink', big ? 'right-4 size-9' : 'right-2 size-8')}
          >
            <X className="size-4" aria-hidden />
          </button>
        )}

        <div
          className={cn(
            'overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface text-left text-ink',
            inline ? 'mt-3' : 'absolute inset-x-0 top-full z-30 mt-2 shadow-[0_24px_60px_-24px_rgba(14,26,43,0.55)]',
            !expanded && 'hidden',
          )}
        >
          <ul id={listId} role="listbox" aria-label="Matching help articles" className="max-h-[min(460px,60vh)] overflow-y-auto py-1.5">
            {shown.map((hit, i) => (
              <li
                key={hit.article.slug}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => setActive(i)}
                onClick={() => go(hit)}
                className={cn('cursor-pointer px-4 py-3 transition-colors', i === active ? 'bg-night-soft' : 'hover:bg-paper')}
              >
                <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <span className="text-[15px] font-semibold text-ink">
                    <Highlighted text={hit.article.title} terms={terms} />
                  </span>
                  <span className="tnum shrink-0 text-[12.5px] text-ink-3">
                    {hit.category.name}, {readingMinutes(hit.article)} min
                  </span>
                </span>
                <span className="mt-1 line-clamp-2 block text-[13.5px] leading-relaxed text-ink-2">
                  <Highlighted text={hit.snippet} terms={terms} />
                </span>
              </li>
            ))}
          </ul>
          <div className="border-t border-line-soft bg-paper px-4 py-3 text-[13px] text-ink-3">
            {shown.length === 0 ? (
              <p>
                No articles match “{trimmed}”. Try fewer or different words, or{' '}
                <Link to="/support/contact" className="font-medium text-night underline underline-offset-2">
                  ask our support team
                </Link>
                .
              </p>
            ) : (
              <p className="flex flex-wrap items-center justify-between gap-2">
                <span className="tnum">
                  {hits.length > shown.length ? `Showing ${shown.length} of ${hits.length} articles. Add a word to narrow it down.` : `${hits.length} ${hits.length === 1 ? 'article' : 'articles'}`}
                </span>
                <span className="hidden sm:inline">Use the arrow keys and Enter to open one.</span>
              </p>
            )}
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {trimmed ? (hits.length ? `${hits.length} ${hits.length === 1 ? 'article' : 'articles'} found` : 'No articles found') : ''}
      </p>

      {suggestions && suggestions.length > 0 && (
        <div className={cn('mt-4 flex flex-wrap items-center gap-2 text-[13.5px]', dark ? 'text-white/65' : 'text-ink-3')}>
          <span>Popular searches:</span>
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => trySuggestion(s)}
              className={cn(
                'rounded-full border px-3 py-1 transition-colors',
                dark ? 'border-white/20 text-white/85 hover:border-white/50 hover:text-white' : 'border-line bg-surface text-ink-2 hover:border-ink-3/50 hover:text-ink',
              )}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
