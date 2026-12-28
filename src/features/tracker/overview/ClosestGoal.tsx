import { Target } from 'lucide-react'
import { RingProgress } from '@/components/charts/Charts'
import { Button, EmptyState, Panel, PanelHeader } from '@/components/ui'
import { useTracker, type Goal } from '@/store/tracker'
import { fmtGoalValue, goalRatio, isGoalDone } from '../lib'
import { GoalStatus } from '../goals/GoalStatus'

/** The open goal with the nearest deadline, or the one closest to done when none have deadlines. */
function pickClosest(goals: Goal[]) {
  const open = goals.filter((g) => !isGoalDone(g))
  const dated = open.filter((g) => g.deadline).sort((a, b) => a.deadline!.localeCompare(b.deadline!))
  return dated[0] ?? [...open].sort((a, b) => goalRatio(b) - goalRatio(a))[0] ?? null
}

export function ClosestGoal({ onOpen }: { onOpen: () => void }) {
  const goals = useTracker((s) => s.goals)
  const goal = pickClosest(goals)
  const next = goal?.milestones.find((m) => !m.done)

  return (
    <Panel>
      <PanelHeader
        title="Closest goal"
        actions={
          <Button variant="ghost" size="sm" onClick={onOpen}>
            See all goals
          </Button>
        }
      />
      {!goal ? (
        <EmptyState
          icon={<Target className="size-5" />}
          title={goals.length ? 'Every goal is reached' : 'No goals yet'}
          description={goals.length ? 'Set a new goal to keep the momentum going.' : 'Add a goal with a number to reach, like 24 books this year.'}
          action={
            <Button size="sm" variant="secondary" onClick={onOpen}>
              Go to goals
            </Button>
          }
        />
      ) : (
        <div className="flex items-center gap-5 px-5 py-4">
          <RingProgress value={goalRatio(goal)} size={84} stroke={8} label={`${Math.round(goalRatio(goal) * 100)}% of ${goal.title}`}>
            <span className="tnum text-[16px] font-semibold text-ink">{Math.round(goalRatio(goal) * 100)}%</span>
          </RingProgress>
          <div className="min-w-0 flex-1">
            <p className="heading truncate text-[16px] text-ink">{goal.title}</p>
            <p className="tnum mt-0.5 text-[13px] text-ink-2">
              {fmtGoalValue(goal.current, goal.unit)} <span className="text-ink-3">of {fmtGoalValue(goal.target, goal.unit)}</span>
            </p>
            <GoalStatus goal={goal} className="mt-1" />
            {next && <p className="mt-2 truncate text-[12.5px] text-ink-3">Next milestone: {next.title}</p>}
          </div>
        </div>
      )}
    </Panel>
  )
}
