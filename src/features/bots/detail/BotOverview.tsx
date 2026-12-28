import type { ReactNode } from 'react'
import { MessageSquare } from 'lucide-react'
import { Badge, Button, StatusPill } from '@/components/ui'
import type { Bot } from '@/store/compute'
import { useMe } from '@/store/team'
import { useNow } from '@/lib/hooks'
import { fmtDate, relativeTime } from '@/lib/utils'
import { RUNTIMES, botStatus, describeWhen, fmtCpu, fmtMemory, nextRun, scheduleText, sourceText, statusDetail, uptimePercent } from '../botMeta'
import { LogPane } from '../LogPane'
import { AvatarStack, MemberChip, useMemberMap, useOpenDm } from '../people'
import { useBotLogs } from '../sim'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-0.5 py-2.5 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-3">
      <dt className="text-[13px] text-ink-3">{label}</dt>
      <dd className="min-w-0 text-[13.5px] text-ink">{children}</dd>
    </div>
  )
}

const sub = 'block text-[12.5px] text-ink-3'

export function BotOverview({ bot, onShowLogs }: { bot: Bot; onShowLogs: () => void }) {
  const now = useNow(1000)
  const members = useMemberMap()
  const me = useMe()
  const openDm = useOpenDm()
  const logs = useBotLogs(bot.id)
  const owner = bot.ownerId ? members.get(bot.ownerId) : undefined
  const alerted = bot.alertMemberIds.map((id) => members.get(id)).filter((m) => m !== undefined)
  const st = botStatus(bot, now)
  const up = uptimePercent(bot, now)
  const next = nextRun(bot, now)

  return (
    <div className="flex flex-col gap-7">
      <dl className="divide-y divide-line-soft">
        <Row label="Status">
          <span className="flex flex-wrap items-center gap-2">
            <StatusPill status={st.status} label={st.label} />
            <span className="tnum text-[13px] text-ink-2">{statusDetail(bot, now)}</span>
          </span>
          {bot.lastCrashAt && (
            <span className={sub}>
              Last crash {relativeTime(bot.lastCrashAt)}
              {bot.lastCrashReason ? `: ${bot.lastCrashReason}` : ''}
            </span>
          )}
        </Row>
        <Row label="Uptime this month">
          <span className="tnum">{up === null ? 'Switched off' : `${up.toFixed(2)}%`}</span>
          <span className={sub}>
            {bot.restarts === 0 ? 'No crashes since the last deploy' : `${bot.restarts} ${bot.restarts === 1 ? 'restart' : 'restarts'} after crashes since the last deploy`}
          </span>
        </Row>
        <Row label="Schedule">
          {scheduleText(bot.schedule)}
          {bot.schedule.kind === 'cron' && <span className={`${sub} font-mono`}>{bot.schedule.expression}</span>}
          <span className={sub}>
            {bot.schedule.kind === 'always'
              ? bot.autoRestart
                ? 'Restarts automatically after a crash'
                : 'Stays stopped after a crash'
              : `Runs take about ${bot.schedule.durationMins} minutes`}
          </span>
        </Row>
        {bot.schedule.kind === 'cron' && (
          <Row label="Next run">
            <span className="tnum">{next ? describeWhen(next, now) : bot.status === 'stopped' ? 'None while stopped' : 'No upcoming runs'}</span>
          </Row>
        )}
        <Row label="Code">
          <span className="break-all">{sourceText(bot)}</span>
          <span className={sub}>
            {RUNTIMES[bot.runtime]}, starts with <code className="font-mono text-ink-2">{bot.startCommand}</code>
          </span>
        </Row>
        <Row label="Resources">
          <span className="tnum">
            {fmtMemory(bot.memoryMb)} memory, {fmtCpu(bot.cpuShare)}
          </span>
          <span className={sub}>{bot.region}</span>
        </Row>
        <Row label="Owner">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span className="min-w-0">
              <MemberChip member={owner} meId={me.id} />
              {owner && <span className={sub}>{owner.title}</span>}
            </span>
            {owner && owner.id !== me.id && (
              <Button variant="ghost" size="sm" icon={<MessageSquare className="size-3.5" />} onClick={() => openDm(owner.id)}>
                Message owner
              </Button>
            )}
          </span>
        </Row>
        <Row label="Alerts go to">
          {alerted.length ? (
            <span className="flex items-center gap-2">
              <AvatarStack members={alerted} size={22} />
              <span className="min-w-0 truncate">{alerted.map((m) => (m.id === me.id ? 'You' : m.name)).join(', ')}</span>
            </span>
          ) : (
            <span className="text-ink-3">No one</span>
          )}
          <span className={sub}>{bot.alertChannel ? 'Failures are also posted to #alerts' : 'Not posted to #alerts'}</span>
        </Row>
        {bot.tags.length > 0 && (
          <Row label="Tags">
            <span className="flex flex-wrap gap-1">
              {bot.tags.map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
            </span>
          </Row>
        )}
        <Row label="Created">
          <span className="tnum">{fmtDate(bot.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </Row>
      </dl>

      <section aria-labelledby={`${bot.id}-latest`}>
        <div className="mb-2 flex items-center justify-between gap-3">
          <h3 id={`${bot.id}-latest`} className="heading text-[14.5px] text-ink">
            Latest output
          </h3>
          <Button variant="ghost" size="sm" onClick={onShowLogs}>
            Open logs
          </Button>
        </div>
        <LogPane entries={logs.slice(-6)} label={`Latest output from ${bot.name}`} className="max-h-44" />
      </section>
    </div>
  )
}
