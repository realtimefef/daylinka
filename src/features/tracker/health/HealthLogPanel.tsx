import { useId } from 'react'
import { Droplets, Minus, Plus } from 'lucide-react'
import { Button, Input, Panel, PanelHeader, Progress, toast } from '@/components/ui'
import { DAILY_TARGETS, MOOD_LABELS, useTracker, type HealthLog } from '@/store/tracker'
import { dateKey, fmtDate, fmtNumber, parseDateKey } from '@/lib/utils'
import { ScalePicker } from '../components/ScalePicker'
import { CommitNumberField } from './CommitNumberField'

const GLASS_ML = 250

export function HealthLogPanel({ date, onDateChange }: { date: string; onDateChange: (date: string) => void }) {
  const log: HealthLog = useTracker((s) => s.health[date]) ?? { date }
  const logHealth = useTracker((s) => s.logHealth)
  const addWater = useTracker((s) => s.addWater)
  const dateId = useId()
  const today = dateKey()
  const isToday = date === today
  const water = log.waterMl ?? 0

  return (
    <Panel>
      <PanelHeader
        title={isToday ? "Today's log" : `Log for ${fmtDate(parseDateKey(date), { weekday: 'long', month: 'short', day: 'numeric' })}`}
        description="Changes save as you go."
        actions={
          <div className="flex items-center gap-2">
            <label htmlFor={dateId} className="sr-only">
              Day to log
            </label>
            <div className="w-[10rem]">
              <Input
                id={dateId}
                type="date"
                max={today}
                value={date}
                onChange={(e) => e.target.value && onDateChange(e.target.value)}
                className="h-8! text-[13px]!"
              />
            </div>
            {!isToday && (
              <Button variant="ghost" size="sm" onClick={() => onDateChange(today)}>
                Today
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:divide-x md:divide-line-soft">
        <section aria-label="Water" className="border-b border-line-soft p-5 md:border-b-0">
          <div className="flex items-center gap-2 text-[13px] text-ink-3">
            <Droplets className="size-4 text-s1" aria-hidden />
            Water
          </div>
          <p className="tnum mt-2 text-[30px] font-semibold leading-none text-ink stretch-wide">
            {fmtNumber(water)} <span className="text-[15px] font-medium text-ink-3">ml</span>
          </p>
          <p className="tnum mt-1.5 text-[13px] text-ink-3">
            {water >= DAILY_TARGETS.waterMl
              ? `Daily target of ${fmtNumber(DAILY_TARGETS.waterMl)} ml reached`
              : `${fmtNumber(DAILY_TARGETS.waterMl - water)} ml to go for ${fmtNumber(DAILY_TARGETS.waterMl)} ml`}
          </p>
          <Progress className="mt-3" value={(water / DAILY_TARGETS.waterMl) * 100} label="Water against daily target" />
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              icon={<Plus className="size-4" />}
              onClick={() => {
                addWater(date, GLASS_ML)
                toast(`Added ${GLASS_ML} ml of water`, { tone: 'success', description: `${fmtNumber(water + GLASS_ML)} ml logged ${isToday ? 'today' : 'that day'}.` })
              }}
            >
              Add {GLASS_ML} ml
            </Button>
            <Button variant="secondary" icon={<Minus className="size-4" />} disabled={water <= 0} onClick={() => addWater(date, -GLASS_ML)}>
              Remove {GLASS_ML} ml
            </Button>
          </div>
        </section>

        <section aria-label="Body and mood" className="flex flex-col gap-4 p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <CommitNumberField
              label={isToday ? 'Sleep last night' : 'Sleep'}
              unit="hours"
              value={log.sleepHours}
              min={0}
              max={20}
              step={0.25}
              placeholder="7.5"
              invalidMessage="Enter hours between 0 and 20, like 7.5."
              onCommit={(v) => logHealth(date, { sleepHours: v })}
            />
            <CommitNumberField
              label="Steps"
              value={log.steps}
              min={0}
              max={100000}
              placeholder="8000"
              invalidMessage="Enter a step count between 0 and 100,000."
              onCommit={(v) => logHealth(date, { steps: v })}
            />
            <CommitNumberField
              label="Weight"
              unit="kg"
              value={log.weightKg}
              min={20}
              max={400}
              step={0.1}
              placeholder="72.5"
              invalidMessage="Enter a weight in kg between 20 and 400."
              onCommit={(v) => logHealth(date, { weightKg: v })}
            />
          </div>
          <ScalePicker label="Mood" value={log.mood} labels={MOOD_LABELS} onChange={(mood) => logHealth(date, { mood })} />
        </section>
      </div>
    </Panel>
  )
}
