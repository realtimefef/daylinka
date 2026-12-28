import { useMemo, useState } from 'react'
import { Panel, PanelHeader } from '@/components/ui'
import { fmtDateTime, relativeTime } from '@/lib/utils'
import type { Automation, AutomationRun } from '@/store/automations'
import { RunStatus } from './RunStatus'

const LIMIT = 40

/** Every automation's recent runs in one timeline, newest first. */
export function RunLog({ automations }: { automations: Automation[] }) {
  const [filter, setFilter] = useState('all')
  const runs = useMemo(() => {
    const out: { run: AutomationRun; a: Automation }[] = []
    for (const a of automations) {
      if (filter !== 'all' && a.id !== filter) continue
      for (const run of a.runs) out.push({ run, a })
    }
    return out.sort((x, y) => (x.run.at < y.run.at ? 1 : -1)).slice(0, LIMIT)
  }, [automations, filter])
  const failedThisWeek = automations.flatMap((a) => a.runs).filter((r) => r.status === 'failed' && Date.now() - new Date(r.at).getTime() < 7 * 86400000).length

  return (
    <Panel>
      <PanelHeader
        title="Run log"
        description={failedThisWeek ? `${failedThisWeek} failed ${failedThisWeek === 1 ? 'run' : 'runs'} in the last 7 days` : 'No failed runs in the last 7 days'}
      />
      <div className="border-b border-line-soft px-5 py-3">
        <label htmlFor="run-filter" className="sr-only">
          Show runs for
        </label>
        <select
          id="run-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-8 w-full rounded-[var(--radius-control)] border border-line bg-surface px-2 text-[13px] text-ink focus:border-night focus:outline-none focus:ring-2 focus:ring-night/15"
        >
          <option value="all">All automations</option>
          {automations.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>
      {runs.length === 0 ? (
        <p className="px-5 py-6 text-[13.5px] text-ink-3">No runs yet. Use Run now on an automation to try it, or wait for its trigger.</p>
      ) : (
        <ol className="max-h-[640px] divide-y divide-line-soft overflow-y-auto">
          {runs.map(({ run, a }) => (
            <li key={run.id} className="px-5 py-3">
              <div className="flex items-center justify-between gap-2">
                <RunStatus status={run.status} />
                <time dateTime={run.at} title={fmtDateTime(run.at)} className="tnum text-[12px] text-ink-3">
                  {relativeTime(run.at)}
                </time>
              </div>
              <p className="mt-1 text-[13.5px] font-medium text-ink">{a.name}</p>
              <p className="text-[13px] text-ink-2">{run.detail}</p>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  )
}
