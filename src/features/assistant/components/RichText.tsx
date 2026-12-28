import type { ReactNode } from 'react'

/** Inline **bold** and `code`, rendered as elements (never as HTML). */
function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g
  let last = 0
  let i = 0
  for (const m of text.matchAll(re)) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const token = m[0]
    out.push(
      token.startsWith('**') ? (
        <strong key={`${key}-${i++}`} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>
      ) : (
        <code key={`${key}-${i++}`} className="rounded bg-ink/[0.06] px-1 py-0.5 font-mono text-[12.5px]">
          {token.slice(1, -1)}
        </code>
      ),
    )
    last = m.index + token.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

type Block = { kind: 'p'; lines: string[] } | { kind: 'ul' | 'ol'; items: string[] }

function blocks(text: string): Block[] {
  const out: Block[] = []
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = raw.trimEnd()
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/)
    const numbered = line.match(/^\s*\d+[.)]\s+(.*)$/)
    const prev = out[out.length - 1]
    if (bullet || numbered) {
      const kind = bullet ? 'ul' : 'ol'
      const item = (bullet ?? numbered)![1]!
      if (prev && prev.kind === kind) prev.items.push(item)
      else out.push({ kind, items: [item] })
    } else if (!line.trim()) {
      out.push({ kind: 'p', lines: [] })
    } else if (prev && prev.kind === 'p' && prev.lines.length) {
      prev.lines.push(line.replace(/^#+\s*/, ''))
    } else {
      out.push({ kind: 'p', lines: [line.replace(/^#+\s*/, '')] })
    }
  }
  return out.filter((b) => (b.kind === 'p' ? b.lines.length > 0 : b.items.length > 0))
}

/** Plain-text replies with light formatting: paragraphs, lists, bold and code. */
export function RichText({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-2 text-[14px] leading-relaxed text-ink">
      {blocks(text).map((b, bi) => {
        if (b.kind === 'p') {
          return (
            <p key={bi} className="whitespace-pre-line">
              {inline(b.lines.join('\n'), `p${bi}`)}
            </p>
          )
        }
        const List = b.kind === 'ul' ? 'ul' : 'ol'
        return (
          <List key={bi} className={b.kind === 'ul' ? 'flex list-disc flex-col gap-1 pl-5 marker:text-ink-3' : 'flex list-decimal flex-col gap-1 pl-5 marker:text-ink-3'}>
            {b.items.map((item, ii) => (
              <li key={ii}>{inline(item, `l${bi}-${ii}`)}</li>
            ))}
          </List>
        )
      })}
    </div>
  )
}
