import { useEffect } from 'react'
import { create } from 'zustand'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { uid } from '@/lib/utils'

type ToastTone = 'info' | 'success' | 'warning' | 'error'

interface ToastItem {
  id: string
  title: string
  description?: string
  tone: ToastTone
}

interface ToastState {
  items: ToastItem[]
  push: (t: Omit<ToastItem, 'id' | 'tone'> & { tone?: ToastTone }) => void
  dismiss: (id: string) => void
}

const useToastStore = create<ToastState>((set, get) => ({
  items: [],
  push: (t) => {
    const id = uid('t')
    set({ items: [...get().items.slice(-3), { tone: 'info', ...t, id }] })
    setTimeout(() => get().dismiss(id), 4200)
  },
  dismiss: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
}))

const RELOAD_KEY = 'kairo:toast-after-reload'

/** Queue a toast for the next page load (for changes that reload the app, like the time zone). */
export function toastAfterReload(title: string, description?: string) {
  sessionStorage.setItem(RELOAD_KEY, JSON.stringify({ title, description }))
}

/** Show a toast. Title names what happened ("Room created"); description says what's next. */
export function toast(title: string, opts: { description?: string; tone?: ToastTone } = {}) {
  useToastStore.getState().push({ title, ...opts })
}

const icons = {
  info: <Info className="size-4 text-night" aria-hidden />,
  success: <CheckCircle2 className="size-4 text-good-text" aria-hidden />,
  warning: <AlertTriangle className="size-4 text-warn-text" aria-hidden />,
  error: <XCircle className="size-4 text-critical-text" aria-hidden />,
}

export function Toaster() {
  const { items, dismiss } = useToastStore()
  useEffect(() => {
    const queued = sessionStorage.getItem(RELOAD_KEY)
    if (!queued) return
    sessionStorage.removeItem(RELOAD_KEY)
    try {
      const { title, description } = JSON.parse(queued) as { title: string; description?: string }
      toast(title, { description, tone: 'success' })
    } catch {
      // Ignore a malformed entry
    }
  }, [])
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2">
      {items.map((t) => (
        <div
          key={t.id}
          role={t.tone === 'error' ? 'alert' : 'status'}
          className="pointer-events-auto flex animate-rise items-start gap-3 rounded-[var(--radius-panel)] border border-line bg-surface px-4 py-3 shadow-[0_12px_32px_-12px_rgba(14,26,43,0.35)]"
        >
          <span className="mt-0.5">{icons[t.tone]}</span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-ink">{t.title}</p>
            {t.description && <p className="mt-0.5 text-[13px] text-ink-3">{t.description}</p>}
          </div>
          <button type="button" aria-label="Dismiss" onClick={() => dismiss(t.id)} className="text-ink-3 hover:text-ink">
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
