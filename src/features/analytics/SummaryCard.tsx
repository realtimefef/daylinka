import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Copy, Send } from 'lucide-react'
import { Button, IconButton, Panel, PanelHeader, toast } from '@/components/ui'
import { addDays, dateKey, fmtDate, parseDateKey } from '@/lib/utils'
import { useMessages } from '@/store/messages'
import type { TeamMember } from '@/store/team'
import type { Scope } from './metrics'
import type { Source } from './source'
import { dailySummary } from './summary'

/** A day in a few sentences, ready to copy or post. */
export function SummaryCard({ src, scope, me, className }: { src: Source; scope: Scope; me: TeamMember; className?: string }) {
  const sendMessage = useMessages((s) => s.sendMessage)
  const today = dateKey()
  const [date, setDate] = useState(today)
  const summary = useMemo(() => dailySummary(src, date, scope, me), [src, date, scope, me])
  const shift = (n: number) => {
    const next = dateKey(addDays(parseDateKey(date), n))
    if (next <= today) setDate(next)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${summary.title}\n\n${summary.text}`)
      toast('Summary copied', { tone: 'success', description: 'Paste it anywhere.' })
    } catch {
      toast("Couldn't copy the summary", { tone: 'error', description: 'Your browser blocked clipboard access. Select the text and copy it instead.' })
    }
  }

  const post = () => {
    sendMessage('ch-general', me.id, `${summary.title}\n${summary.text}`)
    toast('Summary posted to #general', { tone: 'success' })
  }

  return (
    <Panel className={className}>
      <PanelHeader
        title="Daily summary"
        description={scope === 'team' ? 'The whole team, in plain words.' : 'Your day, in plain words.'}
        actions={
          <div className="flex items-center gap-1 print:hidden">
            <IconButton label="Previous day" size="icon-sm" onClick={() => shift(-1)}>
              <ChevronLeft className="size-4" />
            </IconButton>
            <span className="tnum min-w-[88px] text-center text-[13px] font-medium text-ink">
              {date === today ? 'Today' : fmtDate(parseDateKey(date), { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
            <IconButton label="Next day" size="icon-sm" onClick={() => shift(1)} disabled={date >= today}>
              <ChevronRight className="size-4" />
            </IconButton>
          </div>
        }
      />
      <div className="px-5 py-4">
        <p className="heading text-[15px] text-ink">{summary.title}</p>
        <p className="mt-2 max-w-[70ch] text-[14.5px] leading-relaxed text-ink-2">{summary.text}</p>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-line-soft px-5 py-3 print:hidden">
        <Button size="sm" variant="secondary" icon={<Copy className="size-4" aria-hidden />} onClick={copy}>
          Copy summary
        </Button>
        <Button size="sm" variant="secondary" icon={<Send className="size-4" aria-hidden />} onClick={post}>
          Post to #general
        </Button>
      </div>
    </Panel>
  )
}
