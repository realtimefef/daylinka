import { Droplets, Footprints, Moon, Plus } from 'lucide-react'
import { Button, Panel, Progress, toast } from '@/components/ui'
import { DAILY_TARGETS, useTracker } from '@/store/tracker'
import { addDays, dateKey, fmtNumber } from '@/lib/utils'

/** Last night's sleep and today's steps and water, side by side in one band. */
export function HealthStrip({ onOpen }: { onOpen: () => void }) {
  const today = dateKey()
  const log = useTracker((s) => s.health[today])
  const yesterday = useTracker((s) => s.health[dateKey(addDays(new Date(), -1))])
  const addWater = useTracker((s) => s.addWater)
  const sleep = log?.sleepHours
  const steps = log?.steps ?? 0
  const water = log?.waterMl ?? 0
  const sleepDelta = sleep !== undefined && yesterday?.sleepHours !== undefined ? sleep - yesterday.sleepHours : null

  return (
    <Panel className="grid grid-cols-1 divide-y divide-line-soft md:grid-cols-[1fr_1fr_1.2fr] md:divide-x md:divide-y-0">
      <div className="px-5 py-4">
        <p className="flex items-center gap-2 text-[13px] text-ink-3">
          <Moon className="size-4 text-s7" aria-hidden />
          Sleep last night
        </p>
        <p className="tnum mt-1.5 text-[26px] font-semibold leading-none text-ink stretch-wide">
          {sleep !== undefined ? (
            <>
              {fmtNumber(sleep, 2)} <span className="text-[14px] font-medium text-ink-3">hours</span>
            </>
          ) : (
            <span className="text-[17px] font-medium text-ink-3">Not logged</span>
          )}
        </p>
        <p className="tnum mt-1.5 text-[12.5px] text-ink-3">
          {sleep === undefined ? (
            <button type="button" onClick={onOpen} className="font-medium text-night hover:underline">
              Log sleep
            </button>
          ) : sleepDelta === null || sleepDelta === 0 ? (
            `Target is ${DAILY_TARGETS.sleepHours} hours`
          ) : (
            `${fmtNumber(Math.abs(sleepDelta), 2)} hours ${sleepDelta > 0 ? 'more' : 'less'} than the night before`
          )}
        </p>
      </div>

      <div className="px-5 py-4">
        <p className="flex items-center gap-2 text-[13px] text-ink-3">
          <Footprints className="size-4 text-s3" aria-hidden />
          Steps today
        </p>
        <p className="tnum mt-1.5 text-[26px] font-semibold leading-none text-ink stretch-wide">{fmtNumber(steps)}</p>
        <Progress className="mt-3" value={(steps / DAILY_TARGETS.steps) * 100} label="Steps against daily target" />
        <p className="tnum mt-1.5 text-[12.5px] text-ink-3">
          {steps >= DAILY_TARGETS.steps ? 'Daily target reached' : `${fmtNumber(DAILY_TARGETS.steps - steps)} to go for ${fmtNumber(DAILY_TARGETS.steps)}`}
        </p>
      </div>

      <div className="flex items-start gap-4 px-5 py-4">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[13px] text-ink-3">
            <Droplets className="size-4 text-s1" aria-hidden />
            Water today
          </p>
          <p className="tnum mt-1.5 text-[26px] font-semibold leading-none text-ink stretch-wide">
            {fmtNumber(water)} <span className="text-[14px] font-medium text-ink-3">ml</span>
          </p>
          <Progress className="mt-3" value={(water / DAILY_TARGETS.waterMl) * 100} label="Water against daily target" />
          <p className="tnum mt-1.5 text-[12.5px] text-ink-3">of {fmtNumber(DAILY_TARGETS.waterMl)} ml</p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<Plus className="size-4" />}
          onClick={() => {
            addWater(today, 250)
            toast('Added 250 ml of water', { tone: 'success', description: `${fmtNumber(water + 250)} ml logged today.` })
          }}
        >
          Add 250 ml
        </Button>
      </div>
    </Panel>
  )
}
