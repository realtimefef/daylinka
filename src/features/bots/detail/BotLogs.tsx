import { useId, useMemo, useState } from 'react'
import { Download, Pause, Play, Search } from 'lucide-react'
import { Button, Input, Segmented, toast } from '@/components/ui'
import type { Bot } from '@/store/compute'
import { dateKey } from '@/lib/utils'
import { slugify } from '../botMeta'
import { LogPane } from '../LogPane'
import { logFileText, type LogLevel } from '../logScript'
import { useBotLogs } from '../sim'

type LevelFilter = 'all' | 'info' | 'warn' | 'error'

const RANK: Record<LogLevel, number> = { debug: 0, info: 1, warn: 2, error: 3 }
const MIN: Record<LevelFilter, number> = { all: 0, info: 1, warn: 2, error: 3 }

/** Live logs: level filter, search, follow or pause, download as a .log file. */
export function BotLogs({ bot }: { bot: Bot }) {
  const entries = useBotLogs(bot.id)
  const [level, setLevel] = useState<LevelFilter>('all')
  const [query, setQuery] = useState('')
  /** seq of the newest line shown while paused; null while following */
  const [pausedAt, setPausedAt] = useState<number | null>(null)
  const searchId = useId()

  const pause = () => setPausedAt(entries[entries.length - 1]?.seq ?? 0)
  const follow = () => setPausedAt(null)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return entries.filter((e) => (pausedAt === null || e.seq <= pausedAt) && RANK[e.level] >= MIN[level] && (!q || e.text.toLowerCase().includes(q)))
  }, [entries, pausedAt, level, query])
  const waiting = pausedAt === null ? 0 : entries.filter((e) => e.seq > pausedAt).length

  const download = () => {
    const url = URL.createObjectURL(new Blob([logFileText(visible)], { type: 'text/plain' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `${slugify(bot.name)}-${dateKey()}.log` })
    a.click()
    URL.revokeObjectURL(url)
    toast('Log downloaded', { description: `${visible.length} ${visible.length === 1 ? 'line' : 'lines'} saved as a .log file.` })
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="max-w-full overflow-x-auto">
          <Segmented<LevelFilter>
            size="sm"
            label="Minimum level"
            value={level}
            onChange={setLevel}
            items={[
              { value: 'all', label: 'All' },
              { value: 'info', label: 'Info and up' },
              { value: 'warn', label: 'Warnings and up' },
              { value: 'error', label: 'Errors' },
            ]}
          />
        </div>
        <div className="relative min-w-0 flex-1 basis-48">
          <label htmlFor={searchId} className="sr-only">
            Search logs
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
          <Input id={searchId} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search logs" className="h-9 pl-9" />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {pausedAt === null ? (
          <Button size="sm" variant="secondary" icon={<Pause className="size-3.5" />} onClick={pause}>
            Pause
          </Button>
        ) : (
          <Button size="sm" icon={<Play className="size-3.5" />} onClick={follow}>
            Follow
          </Button>
        )}
        <p className="tnum text-[12.5px] text-ink-3" aria-live="polite">
          {pausedAt === null ? 'Following new lines' : waiting ? `Paused, ${waiting} new ${waiting === 1 ? 'line' : 'lines'} waiting` : 'Paused'}
        </p>
        <Button size="sm" variant="ghost" icon={<Download className="size-3.5" />} onClick={download} disabled={!visible.length} className="ml-auto">
          Download .log
        </Button>
      </div>
      <LogPane
        entries={visible}
        follow={pausedAt === null}
        onScrollAway={pause}
        label={`Logs for ${bot.name}`}
        className="h-[min(56vh,520px)]"
        empty={entries.length ? 'No lines match this filter.' : 'No output yet. Logs appear here when the bot runs.'}
      />
    </div>
  )
}
