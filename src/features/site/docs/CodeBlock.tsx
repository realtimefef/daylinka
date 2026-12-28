import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { toast } from '@/components/ui'

/** A code sample for long-form pages: a caption bar with a copy button, then a block that scrolls inside itself. */
export function CodeBlock({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false)
  const text = code.replace(/^\n/, '').replace(/\s+$/, '')

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      toast('Couldn’t copy', { tone: 'warning', description: 'Your browser blocked the clipboard. Select the text and copy it instead.' })
    }
  }

  return (
    <figure className="on-dark mt-5 overflow-hidden rounded-[var(--radius-panel)] bg-chrome">
      <figcaption className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2 text-[12.5px] text-white/60">
        <span className="truncate">{label}</span>
        <button
          type="button"
          onClick={() => void copy()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          aria-label={copied ? `Copied ${label}` : `Copy ${label}`}
        >
          {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </figcaption>
      <pre className="mt-0! rounded-none!" tabIndex={0} aria-label={label}>
        <code>{text}</code>
      </pre>
    </figure>
  )
}
