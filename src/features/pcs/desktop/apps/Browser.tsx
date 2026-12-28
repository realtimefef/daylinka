import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, House, Library, Lock, Package, RotateCw } from 'lucide-react'
import { IconButton, Progress } from '@/components/ui'
import { useDesktop, type AppWindowProps } from '../context'

const SHORTCUTS = [
  { label: 'Team wiki', url: 'https://wiki.northwind.example', icon: BookOpen },
  { label: 'Team calendar', url: 'https://calendar.northwind.example', icon: CalendarDays },
  { label: 'Design library', url: 'https://library.northwind.example', icon: Library },
  { label: 'Package mirror', url: 'https://mirror.northwind.example', icon: Package },
]

function normalize(input: string) {
  const v = input.trim()
  if (!v) return null
  if (/^https?:\/\//i.test(v)) return v
  if (/^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(v) || v.startsWith('localhost')) return `https://${v}`
  return `https://search.example/?q=${encodeURIComponent(v)}`
}

function hostOf(url: string) {
  try {
    return new URL(url).host
  } catch {
    return url
  }
}

export function BrowserApp(_props: AppWindowProps) {
  const { pc } = useDesktop()
  const [stack, setStack] = useState<(string | null)[]>([null])
  const [index, setIndex] = useState(0)
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inputId = useId()
  const current = stack[index] ?? null

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const load = () => {
    if (timer.current) clearTimeout(timer.current)
    setLoading(true)
    timer.current = setTimeout(() => setLoading(false), 900 + Math.random() * 700)
  }

  const visit = (url: string | null) => {
    const next = [...stack.slice(0, index + 1), url]
    setStack(next)
    setIndex(next.length - 1)
    setAddress(url ?? '')
    if (url) load()
  }

  const step = (dir: -1 | 1) => {
    const i = index + dir
    if (i < 0 || i >= stack.length) return
    setIndex(i)
    setAddress(stack[i] ?? '')
    if (stack[i]) load()
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const url = normalize(address)
    if (url) visit(url)
  }

  return (
    <div className="flex h-full flex-col bg-surface text-ink">
      <form onSubmit={submit} className="flex items-center gap-1 border-b border-line-soft bg-paper/70 px-2 py-1.5">
        <IconButton label="Back" size="icon-sm" disabled={index === 0} onClick={() => step(-1)}>
          <ArrowLeft className="size-4" />
        </IconButton>
        <IconButton label="Forward" size="icon-sm" disabled={index >= stack.length - 1} onClick={() => step(1)}>
          <ArrowRight className="size-4" />
        </IconButton>
        <IconButton label="Reload" size="icon-sm" disabled={!current} onClick={load}>
          <RotateCw className="size-4" />
        </IconButton>
        <IconButton label="Start page" size="icon-sm" disabled={!current} onClick={() => visit(null)}>
          <House className="size-4" />
        </IconButton>
        <label htmlFor={inputId} className="sr-only">
          Address
        </label>
        <div className="relative min-w-0 flex-1">
          <Lock className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-3" aria-hidden />
          <input
            id={inputId}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            onFocus={(e) => e.currentTarget.select()}
            placeholder="Search or enter an address"
            autoComplete="off"
            spellCheck={false}
            className="h-8 w-full rounded-full border border-line bg-surface pl-8 pr-3 text-[13px] focus:border-night focus:outline-none"
          />
        </div>
      </form>

      <div className="relative min-h-0 flex-1 overflow-y-auto">
        {loading && current ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="text-[14px] font-medium">Loading on {pc.name}…</p>
            <Progress value={66} className="max-w-xs" label={`Loading ${hostOf(current)}`} />
            <p className="max-w-sm text-[12.5px] text-ink-3">{hostOf(current)} opens on the cloud PC first, then streams to this tab.</p>
          </div>
        ) : current ? (
          <article className="mx-auto max-w-2xl px-6 py-8">
            <p className="text-[12.5px] text-ink-3">{hostOf(current)}</p>
            <h4 className="heading mt-1 text-[22px]">{hostOf(current)}</h4>
            <p className="mt-3 text-[14px] text-ink-2">
              This page is rendering on {pc.name} in {pc.region} and streaming to this tab. Links, logins and downloads all happen on the cloud PC, so
              files you save land on its disk.
            </p>
            <div className="mt-6 space-y-3" aria-hidden>
              <div className="h-40 rounded-lg bg-paper" />
              <div className="h-3 w-11/12 rounded bg-line-soft" />
              <div className="h-3 w-4/5 rounded bg-line-soft" />
              <div className="h-3 w-3/5 rounded bg-line-soft" />
            </div>
          </article>
        ) : (
          <div className="mx-auto max-w-2xl px-6 py-8">
            <h4 className="heading text-[22px]">Browsing from {pc.name}</h4>
            <p className="mt-2 text-[14px] text-ink-2">
              Pages load on this cloud PC in {pc.region} and stream to this tab. Sites see the PC’s address ({pc.ip}), and downloads go to its disk, not
              this device.
            </p>
            <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SHORTCUTS.map((s) => (
                <li key={s.url}>
                  <button
                    type="button"
                    onClick={() => visit(s.url)}
                    className="flex w-full flex-col items-center gap-2 rounded-lg border border-line px-2 py-3 text-[12.5px] text-ink-2 hover:border-ink-3/40 hover:bg-paper"
                  >
                    <span className="grid size-9 place-items-center rounded-full bg-night-soft text-night">
                      <s.icon className="size-4" aria-hidden />
                    </span>
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
