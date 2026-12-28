import { useState } from 'react'
import { CalendarHeart, Pencil, Plus } from 'lucide-react'
import { Badge, Button, EmptyState, IconButton, Panel, PanelHeader, Segmented } from '@/components/ui'
import { useManager, type ImportantDate, type ImportantDateKind } from '@/store/manager'
import { useNow } from '@/lib/hooks'
import { cn, fmtDate } from '@/lib/utils'
import { daysFromToday, inDays, nextOccurrence, plural } from '../lib'
import { Toolbar } from '../components/Toolbar'
import { DateDialog } from './DateDialog'
import { DATE_KIND, DATE_KINDS } from './personalMeta'
import { YearAtGlance } from './YearAtGlance'

type Filter = 'all' | ImportantDateKind

interface Upcoming {
  date: ImportantDate
  next: Date
  days: number
}

function Countdown({ days }: { days: number }) {
  if (days === 0) {
    return (
      <Badge tone="dawn">
        <span className="size-1.5 rounded-full bg-dawn" aria-hidden />
        Today
      </Badge>
    )
  }
  return <span className={cn('tnum whitespace-nowrap text-[13px]', days <= 7 ? 'font-medium text-ink' : 'text-ink-3')}>{inDays(days)}</span>
}

function DateRow({ item, onEdit }: { item: Upcoming; onEdit: () => void }) {
  const { date, next, days } = item
  const { Icon, label } = DATE_KIND[date.kind]
  return (
    <li className={cn('flex items-start gap-4 px-5 py-3.5', days === 0 && 'bg-dawn-soft/50')}>
      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-paper text-ink-2" aria-hidden>
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h4 className="font-medium text-ink">{date.name}</h4>
          <Countdown days={days} />
        </div>
        <p className="tnum text-[12.5px] text-ink-3">
          {label}, {fmtDate(next, { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        {date.notes && <p className="mt-1 text-[13px] text-ink-2">{date.notes}</p>}
      </div>
      <IconButton label={`Edit ${date.name}`} size="icon-sm" onClick={onEdit}>
        <Pencil className="size-4" />
      </IconButton>
    </li>
  )
}

export function DatesView() {
  const dates = useManager((s) => s.dates)
  const now = useNow(60_000)
  const [filter, setFilter] = useState<Filter>('all')
  const [dialog, setDialog] = useState<{ date?: ImportantDate } | null>(null)

  const upcoming: Upcoming[] = dates
    .filter((d) => filter === 'all' || d.kind === filter)
    .map((date) => {
      const next = nextOccurrence(date.month, date.day, now)
      return { date, next, days: daysFromToday(next, now) }
    })
    .sort((a, b) => a.days - b.days || a.date.name.localeCompare(b.date.name))
  const soon = upcoming.filter((u) => u.days <= 30)
  const later = upcoming.filter((u) => u.days > 30)
  const today = soon.filter((u) => u.days === 0).length

  const addButton = (
    <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => setDialog({})}>
      Add date
    </Button>
  )

  const sections = [
    { key: 'soon', title: 'Next 30 days', items: soon },
    { key: 'later', title: 'Later', items: later },
  ].filter((s) => s.items.length > 0)

  return (
    <div>
      <Toolbar actions={addButton}>
        <Segmented<Filter>
          label="Show dates"
          value={filter}
          onChange={setFilter}
          items={[{ value: 'all', label: 'All' }, ...DATE_KINDS.map((k) => ({ value: k, label: DATE_KIND[k].plural }))]}
          className="max-w-full overflow-x-auto [&>button]:shrink-0"
        />
      </Toolbar>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Panel>
          <PanelHeader
            title="Coming up"
            description={
              upcoming.length
                ? today
                  ? `${plural(today, 'date')} today, ${soon.length - today} more in the next 30 days`
                  : `${plural(soon.length, 'date')} in the next 30 days`
                : undefined
            }
          />
          {dates.length === 0 ? (
            <EmptyState
              icon={<CalendarHeart className="size-5" />}
              title="No dates yet"
              description="Add birthdays, anniversaries and renewals once. They repeat every year with a countdown."
            />
          ) : upcoming.length === 0 ? (
            <EmptyState title="Nothing of this kind yet" description="Pick All to see every date, or add one of this kind." />
          ) : (
            sections.map((s, i) => (
              <section key={s.key} aria-labelledby={`dates-${s.key}`}>
                <h3
                  id={`dates-${s.key}`}
                  className={cn('border-b border-line-soft bg-paper/60 px-5 py-2 text-[12.5px] font-medium text-ink-3', i > 0 && 'border-t')}
                >
                  {s.title} <span className="tnum">({s.items.length})</span>
                </h3>
                <ol className="divide-y divide-line-soft">
                  {s.items.map((item) => (
                    <DateRow key={item.date.id} item={item} onEdit={() => setDialog({ date: item.date })} />
                  ))}
                </ol>
              </section>
            ))
          )}
        </Panel>

        <YearAtGlance dates={dates} now={now} onPick={(date) => setDialog({ date })} />
      </div>

      <DateDialog key={dialog?.date?.id ?? 'new'} open={!!dialog} onClose={() => setDialog(null)} date={dialog?.date} />
    </div>
  )
}
