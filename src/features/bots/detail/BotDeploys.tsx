import { useId, useState, type FormEvent } from 'react'
import { Rocket, Undo2 } from 'lucide-react'
import { Badge, Button, Input } from '@/components/ui'
import type { Bot, BotDeploy } from '@/store/compute'
import { fmtDateTime, relativeTime } from '@/lib/utils'
import { botActions } from '../botActions'

const STATUS: Record<BotDeploy['status'], { tone: 'good' | 'critical' | 'neutral'; label: string }> = {
  live: { tone: 'good', label: 'Live' },
  failed: { tone: 'critical', label: 'Failed' },
  superseded: { tone: 'neutral', label: 'Previous' },
}

/** Deploy history newest first, a redeploy form and rollback to any earlier good version. */
export function BotDeploys({ bot }: { bot: Bot }) {
  const [message, setMessage] = useState('')
  /** Deploy waiting for a second click to confirm the rollback */
  const [confirming, setConfirming] = useState<string | null>(null)
  const inputId = useId()
  const busy = bot.status === 'starting'

  const redeploy = (e: FormEvent) => {
    e.preventDefault()
    botActions.redeploy(bot, message.trim() || undefined)
    setMessage('')
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={redeploy} className="flex flex-wrap items-end gap-2">
        <div className="flex min-w-0 flex-1 basis-60 flex-col gap-1.5">
          <label htmlFor={inputId} className="text-[13px] font-medium text-ink-2">
            Redeploy {bot.source.kind === 'git' ? `the latest commit on ${bot.source.branch}` : 'the current code'}
          </label>
          <Input id={inputId} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="What changed (optional)" maxLength={80} />
        </div>
        <Button type="submit" icon={<Rocket className="size-4" />} disabled={busy}>
          Redeploy
        </Button>
      </form>

      <ol className="divide-y divide-line-soft border-y border-line-soft">
        {bot.deploys.map((d) => {
          const s = STATUS[d.status]
          return (
            <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
              <span className="tnum w-10 shrink-0 font-mono text-[13px] font-semibold text-ink">{d.version}</span>
              <div className="min-w-0 flex-1 basis-48">
                <p className="text-[13.5px] text-ink">{d.message}</p>
                <p className="tnum text-[12.5px] text-ink-3" title={fmtDateTime(d.at)}>
                  {relativeTime(d.at)}, {fmtDateTime(d.at)}
                </p>
              </div>
              <Badge tone={s.tone}>{s.label}</Badge>
              <span className="flex min-w-28 justify-end gap-1">
                {d.status === 'superseded' &&
                  (confirming === d.id ? (
                    <>
                      <Button variant="ghost" size="sm" onClick={() => setConfirming(null)}>
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        icon={<Undo2 className="size-3.5" />}
                        onClick={() => {
                          setConfirming(null)
                          botActions.rollback(bot, d)
                        }}
                      >
                        Roll back to {d.version}
                      </Button>
                    </>
                  ) : (
                    <Button variant="ghost" size="sm" icon={<Undo2 className="size-3.5" />} disabled={busy} onClick={() => setConfirming(d.id)}>
                      Roll back
                    </Button>
                  ))}
              </span>
              {confirming === d.id && (
                <p className="w-full text-[12.5px] text-ink-3" role="status">
                  {d.version} ships again as a new version and {bot.name} restarts. It takes a few seconds.
                </p>
              )}
            </li>
          )
        })}
      </ol>
      {bot.deploys.length === 0 && <p className="text-sm text-ink-3">No deploys yet. Redeploy to ship the current code.</p>}
    </div>
  )
}
