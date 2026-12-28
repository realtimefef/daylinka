import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { CornerDownLeft, Plus, Search } from 'lucide-react'
import { RESOURCES, TOP_LINKS } from '@/features/site/siteMap'
import { NAV, QUICK_ACTIONS } from './nav'
import { cn } from '@/lib/utils'

interface Entry {
  id: string
  label: string
  hint: string
  to: string
  kind: 'Go to' | 'Create' | 'Help'
  icon: React.ReactNode
  haystack: string
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const entries = useMemo<Entry[]>(
    () => [
      ...NAV.map((n) => ({
        id: n.to,
        label: n.label,
        hint: n.description,
        to: n.to,
        kind: 'Go to' as const,
        icon: <n.icon className="size-4" aria-hidden />,
        haystack: `${n.label} ${n.description}`.toLowerCase(),
      })),
      ...QUICK_ACTIONS.map((a) => ({
        id: a.to,
        label: a.label,
        hint: '',
        to: a.to,
        kind: 'Create' as const,
        icon: <Plus className="size-4" aria-hidden />,
        haystack: `${a.label} ${a.keywords}`.toLowerCase(),
      })),
      ...[...RESOURCES, ...TOP_LINKS.filter((t) => t.to !== '/sitemap')].map((r) => ({
        id: r.to,
        label: r.name,
        hint: r.summary,
        to: r.to,
        kind: 'Help' as const,
        icon: <r.icon className="size-4" aria-hidden />,
        haystack: `${r.name} ${r.summary} help support docs`.toLowerCase(),
      })),
    ],
    [],
  )

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return entries
    const words = q.split(/\s+/)
    return entries.filter((e) => words.every((w) => e.haystack.includes(w)))
  }, [entries, query])

  useEffect(() => {
    if (open) {
      setQuery('')
      setIndex(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])
  useEffect(() => setIndex(0), [query])

  if (!open) return null

  const go = (e: Entry | undefined) => {
    if (!e) return
    onClose()
    navigate(e.to)
  }

  return createPortal(
    <div className="fixed inset-0 z-[55] flex items-start justify-center px-4 pt-[12vh]">
      <div className="absolute inset-0 animate-fade-in bg-scrim" onClick={onClose} aria-hidden />
      <div role="dialog" aria-modal="true" aria-label="Command palette" className="relative w-full max-w-xl animate-rise overflow-hidden rounded-[var(--radius-panel)] bg-surface shadow-[0_24px_60px_-20px_rgba(14,26,43,0.5)]">
        <div className="flex items-center gap-3 border-b border-line-soft px-4">
          <Search className="size-4 text-ink-3" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setIndex((i) => Math.min(results.length - 1, i + 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setIndex((i) => Math.max(0, i - 1))
              } else if (e.key === 'Enter') {
                go(results[index])
              } else if (e.key === 'Escape') {
                onClose()
              }
            }}
            placeholder="Search pages and actions"
            aria-label="Search pages and actions"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            className="h-14 flex-1 bg-transparent text-[15px] text-ink placeholder:text-ink-3 focus:outline-none"
          />
        </div>
        <ul id="palette-results" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-ink-3">No pages or actions match “{query}”.</li>}
          {results.map((r, i) => (
            <li key={r.kind + r.id} role="option" aria-selected={i === index}>
              <button
                type="button"
                onMouseEnter={() => setIndex(i)}
                onClick={() => go(r)}
                className={cn('flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left', i === index ? 'bg-night-soft' : '')}
              >
                <span className={cn('grid size-8 place-items-center rounded-md', i === index ? 'bg-night-fill text-white' : 'bg-ink/[0.05] text-ink-2')}>{r.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink">{r.label}</span>
                  {r.hint && <span className="block truncate text-[12.5px] text-ink-3">{r.hint}</span>}
                </span>
                <span className="text-[12px] text-ink-3">{r.kind}</span>
                {i === index && <CornerDownLeft className="size-3.5 text-ink-3" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>,
    document.body,
  )
}
