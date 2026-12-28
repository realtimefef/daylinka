import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Loader2, RefreshCw, WifiOff } from 'lucide-react'
import { version as appVersion } from '../../../../package.json'
import { Button } from '@/components/ui'
import { useRealtimeStatus } from '@/lib/realtime'
import { displayTimeZone, gmtLabel } from '@/lib/timezone'
import { cn } from '@/lib/utils'
import { Breadcrumbs, Container, Section } from '../blocks'
import { SubscribeBox } from '../changelog/SubscribeBox'
import { formatDay } from '../support/format'
import { TableWrap } from '../support/content/parts'
import { usePageMeta } from '../usePageMeta'
import { COMPONENTS, INCIDENTS, REGIONS, formatUptime, history, lastDays, uptimePercent, type ComponentId, type Impact, type Incident } from './data'
import { BAR_CLASS, StatusBadge, type LiveState } from './StatusBadge'
import { UptimeBars } from './UptimeBars'

const HISTORY_DAYS = 90
const TIMEOUT_MS = 6000

type ApiCheck =
  | { state: 'checking' }
  | { state: 'up'; version: string; assistantModel: string | null; ms: number }
  | { state: 'down'; reason: 'network' | 'timeout' | 'not-json' | 'status'; status?: number }

async function checkHealth(): Promise<ApiCheck> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  const started = performance.now()
  try {
    const res = await fetch('/api/health', { headers: { Accept: 'application/json' }, cache: 'no-store', signal: controller.signal })
    const ms = Math.round(performance.now() - started)
    const type = res.headers.get('content-type') ?? ''
    // The dev server answers unknown paths with the app's HTML when the API isn't running
    if (!type.includes('application/json')) return { state: 'down', reason: 'not-json', status: res.status }
    if (!res.ok) return { state: 'down', reason: 'status', status: res.status }
    const body = (await res.json()) as { ok?: boolean; version?: string; assistantModel?: string | null }
    if (!body.ok) return { state: 'down', reason: 'status', status: res.status }
    return { state: 'up', version: body.version ?? 'unknown', assistantModel: body.assistantModel ?? null, ms }
  } catch (err) {
    return { state: 'down', reason: (err as Error).name === 'AbortError' ? 'timeout' : 'network' }
  } finally {
    clearTimeout(timer)
  }
}

function useHealth() {
  const [check, setCheck] = useState<ApiCheck>({ state: 'checking' })
  const [checkedAt, setCheckedAt] = useState<number | null>(null)
  const [running, setRunning] = useState(false)
  const alive = useRef(true)
  const busy = useRef(false)

  const run = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    setRunning(true)
    const result = await checkHealth()
    busy.current = false
    if (!alive.current) return
    setCheck(result)
    setCheckedAt(Date.now())
    setRunning(false)
  }, [])

  useEffect(() => {
    alive.current = true
    void run()
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') void run()
    }, 60_000)
    return () => {
      alive.current = false
      clearInterval(t)
    }
  }, [run])

  return { check, checkedAt, running, run }
}

const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
const utcTime = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC' })

function duration(start: string, end: string) {
  const mins = Math.round((Date.parse(end) - Date.parse(start)) / 60_000)
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h ? `${h} h ${m} min` : `${m} min`
}

const IMPACT_STATE: Record<Impact, LiveState> = { degraded: 'degraded', partial: 'partial', major: 'major', maintenance: 'maintenance' }

function apiDownText(check: Extract<ApiCheck, { state: 'down' }>) {
  if (check.reason === 'timeout') return `The API didn’t answer within ${TIMEOUT_MS / 1000} seconds.`
  if (check.reason === 'status') return `The API answered with status ${check.status ?? 'unknown'} instead of a healthy reply.`
  return 'There’s no API server answering at this address.'
}

export default function StatusPage() {
  usePageMeta('System status', 'Live health of the Daylinka API, realtime and assistant, 90 days of uptime history for every component, and recent incident reports.')
  const { check, checkedAt, running, run } = useHealth()
  const realtimeMode = useRealtimeStatus((s) => s.mode)
  const days = useMemo(() => lastDays(HISTORY_DAYS), [])
  const rows = useMemo(() => COMPONENTS.map((c) => ({ component: c, days: history(c, days) })).map((r) => ({ ...r, uptime: uptimePercent(r.component, r.days) })), [days])
  const recentIncidents = INCIDENTS.filter((i) => i.end.slice(0, 10) >= days[0]!)

  function live(id: ComponentId): { state: LiveState; detail: ReactNode } {
    if (id === 'web') return { state: 'operational', detail: <>You’re using it now. Version <span className="tnum">{appVersion}</span>.</> }
    if (id === 'bots' || id === 'pcs') return { state: 'operational', detail: 'No known issues. Not checked live from your browser.' }
    if (check.state === 'checking') return { state: 'checking', detail: 'Asking the API how it’s doing.' }
    if (id === 'api') {
      return check.state === 'up'
        ? { state: 'operational', detail: <>Version <span className="tnum">{check.version}</span>, answered in <span className="tnum">{check.ms} ms</span>.</> }
        : {
            state: 'unreachable',
            detail: (
              <>
                {apiDownText(check)} The server is optional: if you’re running Daylinka yourself with <code>npm run dev</code>, start the API with{' '}
                <code>npm run dev:all</code> or <code>npm run server</code>. Until then, the app keeps working and saves your changes on this device.
              </>
            ),
          }
    }
    if (id === 'realtime') {
      if (check.state !== 'up') return { state: 'unreachable', detail: 'Video rooms and chat fall back to connecting tabs in this browser.' }
      return {
        state: 'operational',
        detail: realtimeMode === 'server' ? 'Connected from this browser.' : 'Runs with the API. Your browser connects to it after you sign in.',
      }
    }
    // assistant
    if (check.state !== 'up') return { state: 'unreachable', detail: 'The assistant answers with its built-in engine on your device.' }
    return check.assistantModel
      ? { state: 'operational', detail: <>Answering with <code>{check.assistantModel}</code>.</> }
      : { state: 'builtin', detail: 'This server has no model key, so the assistant answers with its built-in engine on each device.' }
  }

  const overall =
    check.state === 'checking'
      ? { icon: <Loader2 className="size-7 animate-spin text-night" aria-hidden />, title: 'Checking systems', text: 'Asking the API how it’s doing.', box: 'border-line bg-surface' }
      : check.state === 'up'
        ? {
            icon: <CheckCircle2 className="size-7 text-good-text" aria-hidden />,
            title: 'All systems operational',
            text: `Every live check passed. The API answered in ${check.ms} ms.`,
            box: 'border-good/30 bg-good-soft',
          }
        : {
            icon: <WifiOff className="size-7 text-ink-2" aria-hidden />,
            title: 'The web app is working',
            text: 'We couldn’t reach the API from this browser, so the API, realtime and assistant can’t be checked from here. The API row below explains what that usually means.',
            box: 'border-line bg-surface',
          }

  const checkedText = checkedAt ? `${clock.format(new Date(checkedAt))} ${gmtLabel(displayTimeZone())}` : null
  const announcement =
    checkedText && !running ? `Checked at ${checkedText}. ${check.state === 'up' ? 'All systems operational.' : check.state === 'down' ? 'The API is not reachable from this browser.' : ''}` : ''

  return (
    <>
      <section className="border-b border-line bg-surface">
        <Container className="pb-12 pt-10 lg:pt-14">
          <Breadcrumbs items={[{ to: '/', label: 'Home' }, { label: 'System status' }]} />
          <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="display text-[38px] text-ink sm:text-[50px]">System status</h1>
              <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-ink-2">
                Live checks of the Daylinka API, realtime and assistant from your browser, with 90 days of history for every part of Daylinka.
              </p>
            </div>
          </div>

          <div className={cn('mt-8 flex flex-col gap-5 rounded-[var(--radius-showcase)] border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6', overall.box)}>
            <div className="flex items-start gap-4">
              <span className="mt-0.5 shrink-0">{overall.icon}</span>
              <div>
                <h2 className="heading text-[22px] text-ink sm:text-[26px]">{overall.title}</h2>
                <p className="mt-1.5 max-w-[64ch] text-[15px] leading-relaxed text-ink-2">{overall.text}</p>
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
              <Button
                variant="secondary"
                onClick={() => void run()}
                aria-busy={running}
                icon={running ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <RefreshCw className="size-4" aria-hidden />}
              >
                {running ? 'Checking' : 'Check now'}
              </Button>
              <p className="tnum text-[13px] text-ink-3">{checkedText ? `Last checked ${checkedText}` : 'Not checked yet'}</p>
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            {announcement}
          </p>
        </Container>
      </section>

      <Section id="components" title="Components" intro="Current state of each part of Daylinka, and how it did over the last 90 days. Hover over or tab to a day for details.">
        <ul className="divide-y divide-line overflow-visible rounded-[var(--radius-panel)] border border-line bg-surface">
          {rows.map(({ component, days: record, uptime }) => {
            const now = live(component.id)
            return (
              <li key={component.id} className="p-5 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="text-[17px] font-semibold text-ink">{component.name}</h3>
                    <p className="mt-0.5 text-[14px] text-ink-3">{component.description}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-3 sm:flex-col sm:items-end sm:gap-1.5">
                    <StatusBadge state={now.state} />
                    <span className="tnum text-[13px] text-ink-3">{formatUptime(uptime)}</span>
                  </div>
                </div>
                <p className="mt-2 max-w-[80ch] text-[14px] leading-relaxed text-ink-2">{now.detail}</p>
                <div className="mt-5">
                  <UptimeBars name={component.name} days={record} />
                </div>
              </li>
            )
          })}
        </ul>

        <div className="mt-8">
          <h3 className="text-[15px] font-semibold text-ink">Reading the bars</h3>
          <ul className="mt-3 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                ['operational', 'Everything worked all day.'],
                ['degraded', 'Slower than usual or some requests failed.'],
                ['partial', 'Down for some people or some of the time.'],
                ['major', 'Down for most people.'],
                ['maintenance', 'Planned work, announced ahead of time.'],
                ['nodata', 'Before this part of Daylinka launched.'],
              ] as const
            ).map(([state, text]) => (
              <li key={state} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-3 shrink-0 flex-col items-center gap-[3px]" aria-hidden>
                  <span className={cn('w-full flex-1 rounded-[2px]', BAR_CLASS[state])} />
                  {state !== 'operational' && state !== 'nodata' && <span className="size-[5px] rounded-full bg-ink-2" />}
                </span>
                <span>
                  <StatusBadge state={state} />
                  <span className="mt-1 block text-[13.5px] text-ink-2">{text}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[13.5px] text-ink-3">A dot under a bar marks a day with an incident or maintenance. Each day is a calendar day in UTC.</p>
        </div>
      </Section>

      <Section id="incidents" tone="surface" title="Recent incidents" intro="What went wrong in the last 90 days, what we did about it and when it was fixed. All times are in UTC.">
        {recentIncidents.length === 0 ? (
          <p className="text-[15px] text-ink-2">No incidents in the last 90 days.</p>
        ) : (
          <ol className="flex flex-col gap-6">
            {recentIncidents.map((i) => (
              <IncidentCard key={i.id} incident={i} />
            ))}
          </ol>
        )}
      </Section>

      <Section id="regions" title="Regions" intro="Where each part of Daylinka runs. The app, API, realtime relay and assistant run together in one region; cloud PCs run in the region you choose for each PC.">
        <TableWrap min={600}>
          <table className="w-full border-collapse text-left text-[14.5px]">
            <caption className="sr-only">Regions and their current status</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="py-3 pr-4 font-semibold text-ink">
                  Region
                </th>
                <th scope="col" className="py-3 pr-4 font-semibold text-ink">
                  Code
                </th>
                <th scope="col" className="py-3 pr-4 font-semibold text-ink">
                  What runs there
                </th>
                <th scope="col" className="py-3 font-semibold text-ink">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {REGIONS.map((r) => {
                const state: LiveState = r.kind === 'pcs' ? 'operational' : check.state === 'up' ? 'operational' : check.state === 'checking' ? 'checking' : 'unreachable'
                return (
                  <tr key={`${r.kind}-${r.code}`} className="border-b border-line-soft last:border-0">
                    <th scope="row" className="py-3 pr-4 font-medium text-ink">
                      {r.name}
                    </th>
                    <td className="py-3 pr-4">
                      <code className="text-[13px] text-ink-2">{r.code}</code>
                    </td>
                    <td className="py-3 pr-4 text-ink-2">{r.runs}</td>
                    <td className="py-3">
                      <StatusBadge state={state} label={state === 'unreachable' ? 'Not reachable from here' : undefined} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </TableWrap>
      </Section>

      <section className="border-t border-line bg-surface">
        <Container className="grid grid-cols-1 gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
          <SubscribeBox
            storageKey="kairo-status-subscription"
            title="Subscribe to updates"
            text="Get an email when we open, update or resolve an incident, and two days before scheduled maintenance."
            subscribedText="Incident and maintenance updates come to this address."
            toastTitle="Subscribed to status updates"
          />
          <div>
            <h2 className="heading text-[21px] text-ink">About these checks</h2>
            <div className="mt-3 flex flex-col gap-3 text-[14.5px] leading-relaxed text-ink-2">
              <p>
                When you open this page, and every minute while it’s open, your browser calls <code className="text-[13px]">GET /api/health</code> on
                this site. The realtime and assistant rows are worked out from that answer, because they run in the same server process. The bot runner
                and cloud PCs aren’t checked live.
              </p>
              <p>
                The 90-day history and incident reports are written by our team after each incident. In this preview they’re sample data; the live
                checks at the top are real.
              </p>
              <p>
                Something wrong that isn’t listed here?{' '}
                <Link to="/support/contact" className="font-medium text-night underline underline-offset-2">
                  Contact support
                </Link>
                . Running your own server? The{' '}
                <Link to="/docs#endpoints" className="font-medium text-night underline underline-offset-2">
                  developer docs
                </Link>{' '}
                describe the health endpoint.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}

function IncidentCard({ incident }: { incident: Incident }) {
  const affected = incident.components.map((id) => COMPONENTS.find((c) => c.id === id)?.name ?? id).join(', ')
  const titleId = `incident-${incident.id}`
  return (
    <li>
      <article aria-labelledby={titleId} className="rounded-[var(--radius-panel)] border border-line bg-paper p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 id={titleId} className="heading text-[19px] text-ink">
              {incident.title}
            </h3>
            <p className="tnum mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] text-ink-3">
              <time dateTime={incident.start}>{formatDay(incident.start)}</time>
              <span>Affected: {affected}</span>
              <span>Lasted {duration(incident.start, incident.end)}</span>
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <StatusBadge state={IMPACT_STATE[incident.impact]} />
            <StatusBadge state="operational" label={incident.impact === 'maintenance' ? 'Completed' : 'Resolved'} />
          </div>
        </div>
        <ol className="mt-5 flex flex-col border-l border-line">
          {incident.updates.map((u) => (
            <li key={u.at + u.label} className="relative pb-5 pl-5 last:pb-0">
              <span className="absolute -left-[5px] top-1.5 size-[9px] rounded-full border-2 border-surface bg-ink-3" aria-hidden />
              <p className="text-[14px]">
                <span className="font-semibold text-ink">{u.label}</span>
                <span className="tnum ml-2 text-ink-3">
                  {u.at.slice(0, 10) !== incident.start.slice(0, 10) ? `${formatDay(u.at)}, ` : ''}
                  <time dateTime={u.at}>{utcTime.format(new Date(u.at))} UTC</time>
                </span>
              </p>
              <p className="mt-1 max-w-[72ch] text-[14.5px] leading-relaxed text-ink-2">{u.text}</p>
            </li>
          ))}
        </ol>
      </article>
    </li>
  )
}
