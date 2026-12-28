import { Pause, RotateCcw, Settings2, SkipForward } from 'lucide-react'
import { RingProgress } from '@/components/charts/Charts'
import { DEFAULT_FOCUS_SETTINGS } from '../catalog'
import { Card, FakeButton, Mock, Toggle } from '../kit'

const s = DEFAULT_FOCUS_SETTINGS

/** The focus timer mid-round, with the default lengths it starts from. */
export function FocusMock() {
  return (
    <Mock className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <Card className="flex flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[12.5px] font-semibold text-ink">Focus timer</p>
            <p className="text-[10.5px] text-ink-3">3 rounds today, 1h 15m of focus</p>
          </div>
          <Settings2 className="size-4 text-ink-3" />
        </div>
        <div className="mt-4 flex justify-center">
          <RingProgress value={0.25} size={168} stroke={10} color="var(--color-dawn)">
            <span className="flex flex-col items-center">
              <span className="tnum text-[38px] font-semibold leading-none text-ink stretch-cond">18:42</span>
              <span className="mt-1.5 text-[12px] font-medium text-dawn-text">Focus</span>
            </span>
          </RingProgress>
        </div>
        <p className="tnum mt-3 text-center text-[11px] text-ink-3">Round 2 of {s.roundsUntilLong} before a long break</p>
        <p className="mt-3 text-[11px] font-medium text-ink-2">Focusing on</p>
        <p className="mt-1 rounded-[var(--radius-control)] border border-line px-2.5 py-1.5 text-[12px] text-ink">Write tests for checkout</p>
        <div className="mt-3 flex items-center justify-center gap-1.5">
          <FakeButton size="icon">
            <RotateCcw className="size-3.5" />
          </FakeButton>
          <FakeButton variant="primary" icon={Pause} size="md">
            Pause
          </FakeButton>
          <FakeButton size="icon">
            <SkipForward className="size-3.5" />
          </FakeButton>
        </div>
      </Card>
      <Card className="p-4">
        <p className="text-[12.5px] font-semibold text-ink">Timer settings</p>
        <dl className="mt-3 divide-y divide-line-soft text-[12px]">
          {[
            ['Focus length', `${s.focusMins} min`],
            ['Short break', `${s.breakMins} min`],
            ['Long break', `${s.longBreakMins} min`],
            ['Rounds before a long break', `${s.roundsUntilLong}`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 py-2">
              <dt className="text-ink-2">{k}</dt>
              <dd className="tnum font-medium text-ink">{v}</dd>
            </div>
          ))}
          <div className="flex items-center justify-between gap-3 py-2">
            <dt className="text-ink-2">Sound when a phase ends</dt>
            <dd>
              <Toggle on={s.sound} />
            </dd>
          </div>
        </dl>
        <p className="mt-2 text-[10.5px] leading-snug text-ink-3">Each finished round is logged to the day, so focus time adds up in the day’s stats.</p>
      </Card>
    </Mock>
  )
}
