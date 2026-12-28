import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, Settings2, SkipForward } from 'lucide-react'
import { RingProgress } from '@/components/charts/Charts'
import { Button, IconButton, Input, Panel, PanelHeader, toast } from '@/components/ui'
import { PHASE_LABELS, phaseDurationMs, timerRemainingMs, useDaily } from '@/store/daily'
import { useInterval } from '@/lib/hooks'
import { dateKey, fmtMinutes, sum } from '@/lib/utils'
import { fmtTimer } from '../lib'
import { FocusSettingsDialog } from './FocusSettingsDialog'
import { beep, unlockAudio } from './sound'

export const FOCUS_TIMER_ID = 'focus-timer'

/**
 * Pomodoro timer. Time is kept as an end timestamp in the store, so it survives reloads;
 * this component ticks the display, finishes phases, chimes and mirrors the time in the tab title.
 */
export function FocusTimer() {
  const timer = useDaily((s) => s.timer)
  const settings = useDaily((s) => s.focusSettings)
  const sessions = useDaily((s) => s.focusSessions)
  const startTimer = useDaily((s) => s.startTimer)
  const pauseTimer = useDaily((s) => s.pauseTimer)
  const resetTimer = useDaily((s) => s.resetTimer)
  const skipPhase = useDaily((s) => s.skipPhase)
  const completePhase = useDaily((s) => s.completePhase)
  const setTimerLabel = useDaily((s) => s.setTimerLabel)
  const [now, setNow] = useState(() => Date.now())
  const [settingsOpen, setSettingsOpen] = useState(false)
  const labelId = useId()
  const closeSettings = useCallback(() => setSettingsOpen(false), [])
  const running = timer.status === 'running'

  useInterval(() => {
    const t = useDaily.getState().timer
    if (t.status === 'running' && timerRemainingMs(t) <= 0) {
      const label = t.label.trim()
      const ended = completePhase()
      const s = useDaily.getState().focusSettings
      if (s.sound) beep(ended === 'focus' ? 'focus' : 'break')
      if (ended === 'focus') {
        toast('Focus round logged', {
          tone: 'success',
          description: `${s.focusMins} minutes${label ? ` on ${label}` : ''}. Start your break when you're ready.`,
        })
      } else {
        toast('Break is over', { description: 'Start the next focus round when you are ready.' })
      }
    }
    setNow(Date.now())
  }, running ? 250 : null)

  const remaining = timerRemainingMs(timer, running ? now : undefined)
  const total = phaseDurationMs(timer.phase, settings)
  const progress = 1 - remaining / total
  const clock = fmtTimer(remaining)

  // Remaining time in the tab title while running, then put the old title back
  const savedTitle = useRef<string | null>(null)
  useEffect(() => {
    if (running) {
      if (savedTitle.current === null) savedTitle.current = document.title
      document.title = `${clock} ${PHASE_LABELS[timer.phase].toLowerCase()} left`
    } else if (savedTitle.current !== null) {
      document.title = savedTitle.current
      savedTitle.current = null
    }
  }, [running, clock, timer.phase])
  useEffect(
    () => () => {
      if (savedTitle.current !== null) document.title = savedTitle.current
    },
    [],
  )

  const today = dateKey()
  const todays = sessions.filter((f) => f.date === today)
  const todayMins = sum(todays.map((f) => f.minutes))
  const rounds = todays.filter((f) => f.completed).length
  const isFocus = timer.phase === 'focus'
  const roundOfCycle = Math.min(timer.round + (isFocus ? 1 : 0), settings.roundsUntilLong)

  const start = () => {
    unlockAudio()
    startTimer()
  }

  const primary = running ? (
    <Button variant="secondary" icon={<Pause className="size-4" />} onClick={pauseTimer} className="flex-1">
      Pause
    </Button>
  ) : (
    <Button icon={<Play className="size-4" />} onClick={start} className="flex-1">
      {timer.status === 'paused' ? 'Resume' : isFocus ? 'Start focus' : `Start ${PHASE_LABELS[timer.phase].toLowerCase()}`}
    </Button>
  )

  return (
    <Panel id={FOCUS_TIMER_ID} className="scroll-mt-24">
      <PanelHeader
        title="Focus timer"
        description={rounds ? `${rounds} ${rounds === 1 ? 'round' : 'rounds'} today, ${fmtMinutes(todayMins)} of focus` : 'No focus rounds yet today'}
        actions={
          <IconButton size="icon-sm" label="Timer settings" onClick={() => setSettingsOpen(true)}>
            <Settings2 className="size-4" />
          </IconButton>
        }
      />
      <div className="flex flex-col items-center gap-4 px-5 py-5">
        <RingProgress
          value={progress}
          size={176}
          stroke={10}
          color={running ? 'var(--color-dawn)' : 'var(--color-night)'}
          label={`${PHASE_LABELS[timer.phase]}, ${clock} left`}
        >
          <div className="flex flex-col items-center">
            <span className="tnum text-[40px] font-semibold leading-none text-ink stretch-cond">
              {clock}
            </span>
            <span className={running ? 'mt-1.5 text-[13px] font-medium text-dawn-text' : 'mt-1.5 text-[13px] text-ink-3'}>
              {PHASE_LABELS[timer.phase]}
              {timer.status === 'paused' && ', paused'}
            </span>
          </div>
        </RingProgress>
        <p className="tnum text-[12.5px] text-ink-3">
          {isFocus
            ? `Round ${roundOfCycle} of ${settings.roundsUntilLong} before a long break`
            : timer.phase === 'longBreak'
              ? 'Long break. The next round starts a new cycle.'
              : timer.round > 0
                ? `Break after round ${timer.round} of ${settings.roundsUntilLong}`
                : 'Short break before the next round'}
        </p>

        <div className="w-full">
          <label htmlFor={labelId} className="mb-1.5 block text-[13px] font-medium text-ink-2">
            Working on
          </label>
          <Input id={labelId} value={timer.label} maxLength={60} placeholder="What are you focusing on?" onChange={(e) => setTimerLabel(e.target.value)} />
        </div>

        <div className="flex w-full items-center gap-2">
          {primary}
          <IconButton variant="secondary" label="Reset timer" onClick={resetTimer} disabled={timer.status === 'idle' && remaining === total}>
            <RotateCcw className="size-4" />
          </IconButton>
          <IconButton variant="secondary" label={isFocus ? 'Skip to break' : 'Skip to focus'} onClick={skipPhase}>
            <SkipForward className="size-4" />
          </IconButton>
        </div>
      </div>
      <FocusSettingsDialog open={settingsOpen} onClose={closeSettings} />
    </Panel>
  )
}
