import { forwardRef, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowUp } from 'lucide-react'

interface Props {
  onSend: (text: string) => void
  busy: boolean
}

/** Question box: Enter sends, Shift+Enter adds a line. Grows up to five lines. */
export const Composer = forwardRef<HTMLTextAreaElement, Props>(function Composer({ onSend, busy }, ref) {
  const id = useId()
  const [value, setValue] = useState('')
  const inner = useRef<HTMLTextAreaElement | null>(null)

  useLayoutEffect(() => {
    const el = inner.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`
  }, [value])

  const submit = () => {
    const text = value.trim()
    if (!text || busy) return
    onSend(text)
    setValue('')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="flex items-end gap-2 rounded-[var(--radius-panel)] border border-line bg-surface p-1.5 pl-3 transition-colors focus-within:border-night focus-within:ring-2 focus-within:ring-night/15"
    >
      <label htmlFor={id} className="sr-only">
        Ask the assistant
      </label>
      <textarea
        id={id}
        ref={(el) => {
          inner.current = el
          if (typeof ref === 'function') ref(el)
          else if (ref) ref.current = el
        }}
        rows={1}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Ask about your day, or say what to plan or create"
        className="max-h-[132px] min-h-[36px] flex-1 resize-none bg-transparent py-2 text-[14px] leading-snug text-ink placeholder:text-ink-3/80 focus:outline-none"
      />
      <button
        type="submit"
        aria-label={busy ? 'Waiting for the reply' : 'Send'}
        title={busy ? 'Waiting for the reply' : 'Send'}
        disabled={busy || !value.trim()}
        className="grid size-9 shrink-0 place-items-center rounded-[var(--radius-control)] bg-night-fill text-white transition-colors hover:bg-night-hover disabled:opacity-40"
      >
        <ArrowUp className="size-4" aria-hidden />
      </button>
    </form>
  )
})
