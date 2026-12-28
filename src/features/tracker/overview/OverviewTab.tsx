import type { TrackerTab } from '../lib'
import { ClosestGoal } from './ClosestGoal'
import { HabitsToday } from './HabitsToday'
import { HealthStrip } from './HealthStrip'
import { MonthSpending } from './MonthSpending'

export function OverviewTab({ onTab, onLogTxn }: { onTab: (t: TrackerTab) => void; onLogTxn: () => void }) {
  return (
    <div className="flex flex-col gap-6">
      <HealthStrip onOpen={() => onTab('health')} />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <HabitsToday onOpen={() => onTab('habits')} />
        <div className="flex flex-col gap-6">
          <MonthSpending onOpen={() => onTab('money')} onLogTxn={onLogTxn} />
          <ClosestGoal onOpen={() => onTab('goals')} />
        </div>
      </div>
    </div>
  )
}
