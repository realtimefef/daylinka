import { useMemo, useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { Button, PageHeader, Segmented, toast } from '@/components/ui'
import { dateKey, fmtDate, parseDateKey } from '@/lib/utils'
import { useMe } from '@/store/team'
import { downloadFile, toCsv } from '@/features/reports/download'
import { DeliveryPanel } from './DeliveryPanel'
import { InsightsPanel } from './InsightsPanel'
import { buildInsights } from './insights'
import { PERIOD, RANGE_DAYS, RANGE_LABEL, dailyRows, totals, windowDates, type RangeKey, type Scope } from './metrics'
import { PeoplePanel } from './PeoplePanel'
import { useSource } from './source'
import { SummaryCard } from './SummaryCard'
import { SystemsPanel } from './SystemsPanel'
import { TimePanel } from './TimePanel'

const RANGES: RangeKey[] = ['today', '7d', '30d', '90d']

// Print only the analysis, without the app's navigation
const PRINT_CSS = `@media print {
  body * { visibility: hidden !important; }
  #analytics-print, #analytics-print * { visibility: visible !important; }
  #analytics-print { position: absolute; inset: 0 auto auto 0; width: 100%; padding: 0 12px; }
}`

export default function AnalyticsPage() {
  const me = useMe()
  const src = useSource()
  const [range, setRange] = useState<RangeKey>('7d')
  const [scope, setScope] = useState<Scope>('team')
  const days = RANGE_DAYS[range]
  const period = PERIOD[range]

  const data = useMemo(() => {
    const dates = windowDates(days)
    const previous = windowDates(days, 1)
    const rows = dailyRows(src, dates, scope, me)
    const chartDates = days === 1 ? windowDates(7) : dates
    const chartRows = days === 1 ? dailyRows(src, chartDates, scope, me) : rows
    return {
      dates,
      rows,
      chartRows,
      cur: totals(rows),
      prev: totals(dailyRows(src, previous, scope, me)),
      insights: buildInsights(src, range, scope, me),
    }
  }, [src, days, range, scope, me])

  const chartNote = days === 1 ? 'Last 7 days, for context' : undefined
  const first = parseDateKey(data.dates[0]!)
  const rangeText = days === 1 ? fmtDate(first, { weekday: 'long', month: 'long', day: 'numeric' }) : `${fmtDate(first)} to ${fmtDate(new Date())}`

  const exportCsv = () => {
    const rows: (string | number)[][] = [
      ['Date', 'Tasks opened', 'Tasks completed', 'Focus minutes', 'Meeting minutes', 'Time block hours', 'Reports sent', 'Reports expected', 'Average mood', 'Blockers'],
      ...data.rows.map((r) => [
        r.date,
        r.opened,
        r.completed,
        r.focusMinutes,
        Math.round(r.meetingMinutes),
        Math.round((r.blockMinutes / 60) * 10) / 10,
        r.reportsSent,
        r.reportsExpected,
        r.moodCount ? Math.round((r.moodSum / r.moodCount) * 10) / 10 : '',
        r.blockers,
      ]),
    ]
    downloadFile(`daylinka-analytics-${scope}-${range}-${dateKey()}.csv`, toCsv(rows), 'text/csv;charset=utf-8')
    toast('CSV downloaded', { tone: 'success', description: `${data.rows.length} ${data.rows.length === 1 ? 'day' : 'days'} of metrics.` })
  }

  return (
    <div id="analytics-print">
      <style>{PRINT_CSS}</style>
      <PageHeader
        title="Analytics"
        description="How work, time and systems added up. Every number links back to where you can act on it."
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button variant="secondary" icon={<Download className="size-4" aria-hidden />} onClick={exportCsv}>
              Export CSV
            </Button>
            <Button variant="secondary" icon={<Printer className="size-4" aria-hidden />} onClick={() => window.print()}>
              Print
            </Button>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <Segmented<RangeKey> label="Date range" value={range} onChange={setRange} items={RANGES.map((r) => ({ value: r, label: RANGE_LABEL[r] }))} />
          <Segmented<Scope>
            label="Whose activity"
            value={scope}
            onChange={setScope}
            items={[
              { value: 'me', label: 'Me' },
              { value: 'team', label: 'Team' },
            ]}
          />
          <p className="tnum text-[13px] text-ink-3">
            {rangeText}, compared with {period.previous}
          </p>
        </div>
      </PageHeader>

      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <InsightsPanel insights={data.insights} />
          <SummaryCard src={src} scope={scope} me={me} className="self-start" />
        </div>
        <DeliveryPanel src={src} scope={scope} me={me} dates={data.dates} cur={data.cur} prev={data.prev} previousLabel={period.previous} chartRows={data.chartRows} chartNote={chartNote} />
        <TimePanel src={src} scope={scope} me={me} dates={data.dates} cur={data.cur} prev={data.prev} previousLabel={period.previous} chartRows={data.chartRows} chartNote={chartNote} />
        <PeoplePanel src={src} scope={scope} me={me} dates={data.dates} cur={data.cur} chartRows={data.chartRows} chartNote={chartNote} />
        <SystemsPanel src={src} dates={data.dates} />
      </div>
    </div>
  )
}
