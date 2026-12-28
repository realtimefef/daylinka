import { useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { Maximize2, SquarePen, Sparkles, X } from 'lucide-react'
import { IconButton, Kbd } from '@/components/ui'
import { activeConversation, useAssistant } from '@/store/assistant'
import { ConversationView } from './components/ConversationView'

const isMac = typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent)

/** Floating entry point and slide-over panel, mounted once in the app shell. Ctrl+J or Cmd+J toggles it. */
export function AssistantLauncher() {
  const location = useLocation()
  const navigate = useNavigate()
  const open = useAssistant((s) => s.panelOpen)
  const setOpen = useAssistant((s) => s.setPanelOpen)
  const title = useAssistant((s) => activeConversation(s)?.title)
  const hasTurns = useAssistant((s) => (activeConversation(s)?.turns.length ?? 0) > 0)
  const onPage = location.pathname.startsWith('/app/assistant')
  const button = useRef<HTMLButtonElement>(null)
  const composer = useRef<HTMLTextAreaElement>(null)

  const close = useCallback(() => {
    setOpen(false)
    requestAnimationFrame(() => button.current?.focus())
  }, [setOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.key.toLowerCase() !== 'j') return
      if (onPage) return // the full page focuses its own composer
      e.preventDefault()
      if (useAssistant.getState().panelOpen) close()
      else setOpen(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onPage, close, setOpen])

  // The full page replaces the panel
  useEffect(() => {
    if (onPage && open) setOpen(false)
  }, [onPage, open, setOpen])

  useEffect(() => {
    if (!open) return
    const id = requestAnimationFrame(() => composer.current?.focus())
    return () => cancelAnimationFrame(id)
  }, [open])

  if (onPage) return null

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="assistant-panel"
        aria-keyshortcuts={isMac ? 'Meta+J' : 'Control+J'}
        className="fixed bottom-4 right-4 z-40 flex size-12 items-center justify-center gap-2 rounded-full bg-night-fill text-white shadow-[0_10px_30px_-12px_rgba(14,26,43,0.6)] transition-colors hover:bg-night-hover sm:bottom-5 sm:right-5 sm:h-11 sm:w-auto sm:px-4"
      >
        <Sparkles className="size-[18px]" aria-hidden />
        <span className="sr-only sm:not-sr-only sm:text-[14px] sm:font-medium">Assistant</span>
        <span className="hidden items-center gap-0.5 opacity-80 md:flex [&_kbd]:border-white/25 [&_kbd]:bg-white/10 [&_kbd]:text-white" aria-hidden>
          <Kbd>{isMac ? '⌘' : 'Ctrl'}</Kbd>
          <Kbd>J</Kbd>
        </span>
      </button>

      {open &&
        createPortal(
          <div
            id="assistant-panel"
            role="dialog"
            aria-modal="false"
            aria-label="Assistant"
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation()
                close()
              }
            }}
            className="fixed inset-y-0 right-0 z-50 flex w-full animate-slide-in flex-col border-l border-line bg-surface shadow-[-24px_0_60px_-30px_rgba(14,26,43,0.5)] sm:w-[440px]"
          >
            <header className="flex items-center gap-2 border-b border-line-soft py-3 pl-4 pr-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-night-soft text-night" aria-hidden>
                <Sparkles className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="heading text-[15px] text-ink">Assistant</h2>
                <p className="truncate text-[12.5px] text-ink-3">{hasTurns && title ? title : 'New conversation'}</p>
              </div>
              <IconButton label="New conversation" size="icon-sm" onClick={() => (useAssistant.getState().newConversation(), composer.current?.focus())}>
                <SquarePen className="size-4" />
              </IconButton>
              <IconButton
                label="Open full page"
                size="icon-sm"
                onClick={() => {
                  setOpen(false)
                  navigate('/app/assistant')
                }}
              >
                <Maximize2 className="size-4" />
              </IconButton>
              <IconButton label="Close assistant" size="icon-sm" onClick={close}>
                <X className="size-4" />
              </IconButton>
            </header>
            <ConversationView ref={composer} compact onNavigate={() => setOpen(false)} className="flex-1" />
          </div>,
          document.body,
        )}
    </>
  )
}
