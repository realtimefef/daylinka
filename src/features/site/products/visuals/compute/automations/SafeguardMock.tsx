import { cn } from '@/lib/utils'
import { Card, Mock } from '../kit'
import { RunState } from './RunState'

/** Minutes into the window when the automation fired; after six, the rest wait. */
const ran = [0.6, 1.4, 2.1, 3.3, 4.2, 5.0]
const held = [5.7, 6.6, 7.8]
const ticks = [0, 2, 4, 6, 8, 10]

function Marker({ at, kind }: { at: number; kind: 'ran' | 'held' }) {
  return (
    <span
      className={cn('absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full', kind === 'ran' ? 'bg-night-fill' : 'border-2 border-dashed border-warn-text bg-surface')}
      style={{ left: `${(at / 10) * 100}%` }}
    />
  )
}

/** A noisy trigger meeting the rate limit: six runs, then held back. */
export function SafeguardMock() {
  return (
    <Mock>
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="heading text-[14px] text-ink">Bot failure alerts</p>
          <p className="tnum text-[12px] text-ink-3">Last 10 minutes</p>
        </div>
        <div className="mt-5 px-2">
          <div className="relative h-8">
            <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
            <span className="absolute inset-y-0 rounded-md bg-warn-soft" style={{ left: '53%', right: '0%' }} />
            {ran.map((t) => (
              <Marker key={t} at={t} kind="ran" />
            ))}
            {held.map((t) => (
              <Marker key={t} at={t} kind="held" />
            ))}
          </div>
          <div className="relative mt-1 h-4 text-[11px] text-ink-3">
            {ticks.map((t) => (
              <span key={t} className="tnum absolute -translate-x-1/2" style={{ left: `${(t / 10) * 100}%` }}>
                {t === 10 ? 'now' : `${t}m`}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-ink-2">
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-full bg-night-fill" />
            Ran, 6 times
          </span>
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-full border-2 border-dashed border-warn-text" />
            Waited for the window to clear
          </span>
        </div>
        <div className="mt-4 rounded-[var(--radius-control)] border border-line-soft bg-paper px-3.5 py-3">
          <div className="flex items-center justify-between gap-2">
            <RunState state="skipped" />
            <span className="tnum text-[11px] text-ink-3">Just now</span>
          </div>
          <p className="mt-1 text-[12.5px] text-ink-2">Held back for a few minutes: it already ran 6 times in 10 minutes</p>
        </div>
      </Card>
    </Mock>
  )
}
