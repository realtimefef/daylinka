import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowUpRight, Bot as BotIcon, CalendarClock, Check, Clock3, Monitor, Video } from 'lucide-react'
import { DayDial, DIAL_RINGS } from '@/components/DayDial'
import { Button, ButtonLink, EmptyState, PageHeader, Panel, PanelHeader, Progress, StatusPill, type Status } from '@/components/ui'
import { useAuth } from '@/store/auth'
import { useCompute, type Bot, type CloudPc } from '@/store/compute'
import { useMeet } from '@/store/meet'
import { useManager } from '@/store/manager'
import { habitStreak, useTracker } from '@/store/tracker'
import { useDaily } from '@/store/daily'
import { useNow } from '@/lib/hooks'
import { addDays, cn, dateKey, fmtClock, fmtDate, fmtMinutes, fmtMoney, minutesOfDay, parseDateKey, sum } from '@/lib/utils'
import { buildToday } from './dialItems'
import { displayZoneLabel } from '@/lib/timezone'
import { TeamToday } from './TeamToday'

function greeting(d: Date) {
  const h = d.getHours()
  if (h < 5) return 'Working late'
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

function botScheduleText(b: Bot) {
  if (b.schedule.kind === 'always') return 'Always on'
  const times = b.schedule.times.slice(0, 3).map(fmtClock).join(', ')
  return b.schedule.times.length > 3 ? `Runs at ${times} and ${b.schedule.times.length - 3} more` : `Runs at ${times}`
}

function pcPowerText(pc: CloudPc) {
  if (pc.power.mode === 'always') return 'Always on'
  if (pc.power.mode === 'schedule') return `On ${fmtClock(pc.power.start)}–${fmtClock(pc.power.end)}`
  return `Sleeps after ${pc.power.idleMins} min idle`
}

function UpNext({ agenda, now }: { agenda: ReturnType<typeof buildToday>['agenda']; now: Date }) {
  const navigate = useNavigate()
  const nowMins = minutesOfDay(now)
  const items = agenda.filter((a) => a.end > nowMins).slice(0, 7)
  return (
    <Panel className="flex flex-col">
      <PanelHeader title="Up next" description="The rest of today, across rooms, bots and your plan." />
      {items.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="size-5" />}
          title="Nothing else planned today"
          description="Block out time for tomorrow or schedule a session."
          action={<ButtonLink to="/app/daily?new=1" variant="secondary" size="sm">Plan a time block</ButtonLink>}
        />
      ) : (
        <ol className="divide-y divide-line-soft">
          {items.map((a) => {
            const live = a.start <= nowMins && a.end > nowMins
            const soon = !live && a.start - nowMins <= 10
            return (
              <li key={a.id} className="grid grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-3 px-5 py-3">
                <span className={cn('tnum text-[13.5px]', live ? 'font-semibold text-dawn-text' : 'text-ink-3')}>{fmtClock(a.start)}</span>
                <div className="min-w-0">
                  <p className="truncate text-[14px] text-ink">{a.title}</p>
                  <p className="text-[12.5px] text-ink-3">
                    {live ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-dawn-text">
                        <span className="size-1.5 rounded-full bg-dawn" aria-hidden />
                        Happening now, until {fmtClock(a.end)}
                      </span>
                    ) : (
                      `${a.kind}, ${fmtMinutes(a.end - a.start)}`
                    )}
                  </p>
                </div>
                {a.roomId && (live || soon) ? (
                  <Button size="sm" onClick={() => navigate(`/room/${a.roomId}`)} icon={<Video className="size-3.5" />}>
                    Join
                  </Button>
                ) : (
                  <span className="text-[12px] text-ink-3">{a.kind}</span>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </Panel>
  )
}

function Machines() {
  const bots = useCompute((s) => s.bots)
  const pcs = useCompute((s) => s.pcs)
  return (
    <Panel>
      <PanelHeader
        title="Bots and machines"
        actions={
          <Link to="/app/bots" className="flex items-center gap-1 text-[13px] font-medium text-night hover:underline">
            Bot runner <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        }
      />
      <ul className="divide-y divide-line-soft">
        {bots.slice(0, 5).map((b) => (
          <li key={b.id} className="flex items-center gap-3 px-5 py-2.5">
            <BotIcon className="size-4 shrink-0 text-ink-3" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] text-ink">{b.name}</p>
              <p className="truncate text-[12px] text-ink-3">{botScheduleText(b)}</p>
            </div>
            <StatusPill status={b.status as Status} />
          </li>
        ))}
        {pcs.map((pc) => (
          <li key={pc.id} className="flex items-center gap-3 px-5 py-2.5">
            <Monitor className="size-4 shrink-0 text-ink-3" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] text-ink">{pc.name}</p>
              <p className="truncate text-[12px] text-ink-3">{pcPowerText(pc)}</p>
            </div>
            {pc.status === 'running' ? (
              <ButtonLink to={`/desktop/${pc.id}`} size="sm" variant="secondary">
                Connect
              </ButtonLink>
            ) : (
              <StatusPill status={pc.status === 'stopping' ? 'starting' : (pc.status as Status)} label={pc.status === 'stopping' ? 'Stopping' : undefined} />
            )}
          </li>
        ))}
      </ul>
    </Panel>
  )
}

interface DueItem {
  id: string
  title: string
  due: Date
  source: string
  to: string
}

function DueSoon() {
  const persona = useAuth((s) => s.user!.persona)
  const tasks = useManager((s) => s.tasks)
  const bills = useManager((s) => s.bills)
  const assignments = useManager((s) => s.assignments)
  const courses = useManager((s) => s.courses)
  const today = parseDateKey(dateKey())
  const horizon = addDays(today, 4)

  const items: DueItem[] = [
    ...tasks
      .filter((t) => t.persona === persona && t.status !== 'done' && t.due && parseDateKey(t.due) <= horizon)
      .map((t) => ({ id: t.id, title: t.title, due: parseDateKey(t.due!), source: 'Task', to: '/app/manager' })),
    ...(persona === 'personal' || persona === 'business'
      ? bills.filter((b) => !b.paid && parseDateKey(b.due) <= addDays(today, 7)).map((b) => ({ id: b.id, title: `${b.name}, ${fmtMoney(b.amount)}`, due: parseDateKey(b.due), source: 'Bill', to: '/app/manager' }))
      : []),
    ...(persona === 'student'
      ? assignments
          .filter((a) => (a.status === 'not-started' || a.status === 'in-progress') && new Date(a.due) <= addDays(horizon, 3))
          .map((a) => ({ id: a.id, title: a.title, due: parseDateKey(dateKey(new Date(a.due))), source: courses.find((c) => c.id === a.courseId)?.code ?? 'Assignment', to: '/app/manager' }))
      : []),
  ].sort((a, b) => a.due.getTime() - b.due.getTime())

  return (
    <Panel>
      <PanelHeader title="Due soon" description="Overdue and due in the next few days." />
      {items.length === 0 ? (
        <EmptyState icon={<Check className="size-5" />} title="Nothing due soon" description="Add a task with a due date and it shows up here." />
      ) : (
        <ul className="divide-y divide-line-soft">
          {items.slice(0, 7).map((i) => {
            const days = Math.round((i.due.getTime() - today.getTime()) / 86400000)
            const overdue = days < 0
            return (
              <li key={i.id}>
                <Link to={i.to} className="flex items-center gap-3 px-5 py-2.5 hover:bg-paper">
                  {overdue ? <AlertTriangle className="size-4 shrink-0 text-critical-text" aria-hidden /> : <Clock3 className={cn('size-4 shrink-0', days === 0 ? 'text-warn-text' : 'text-ink-3')} aria-hidden />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] text-ink">{i.title}</p>
                    <p className="text-[12px] text-ink-3">{i.source}</p>
                  </div>
                  <span className={cn('shrink-0 text-[12.5px]', overdue ? 'font-medium text-critical-text' : days === 0 ? 'font-medium text-warn-text' : 'text-ink-3')}>
                    {overdue ? `Overdue by ${-days} ${-days === 1 ? 'day' : 'days'}` : days === 0 ? 'Due today' : days === 1 ? 'Tomorrow' : fmtDate(i.due, { weekday: 'short' })}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Panel>
  )
}

function HabitsAndMoney() {
  const habits = useTracker((s) => s.habits)
  const toggleHabit = useTracker((s) => s.toggleHabit)
  const txns = useTracker((s) => s.txns)
  const budgets = useTracker((s) => s.budgets)
  const currency = useTracker((s) => s.currency)
  const key = dateKey()
  const month = key.slice(0, 7)
  const spent = sum(txns.filter((t) => t.kind === 'expense' && t.date.startsWith(month)).map((t) => t.amount))
  const budget = sum(budgets.map((b) => b.limit))
  const active = habits.filter((h) => !h.archived)

  return (
    <Panel>
      <PanelHeader
        title="Habits today"
        actions={
          <Link to="/app/tracker" className="flex items-center gap-1 text-[13px] font-medium text-night hover:underline">
            Tracker <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        }
      />
      <ul className="divide-y divide-line-soft">
        {active.slice(0, 5).map((h) => {
          const done = h.log.includes(key)
          const { current } = habitStreak(h)
          return (
            <li key={h.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={done}
                onClick={() => toggleHabit(h.id, key)}
                className="flex w-full items-center gap-3 px-5 py-2.5 text-left hover:bg-paper"
              >
                <span className={cn('grid size-5 shrink-0 place-items-center rounded-md border-2', done ? 'border-night bg-night-fill text-white' : 'border-line')}>
                  {done && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
                </span>
                <span className={cn('flex-1 truncate text-[14px]', done ? 'text-ink-3 line-through' : 'text-ink')}>{h.name}</span>
                <span className="tnum text-[12.5px] text-ink-3">{current ? `${current}-day streak` : 'No streak yet'}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <div className="border-t border-line-soft px-5 py-4">
        <div className="mb-2 flex items-baseline justify-between text-[13.5px]">
          <span className="text-ink">Spent this month</span>
          <span className="tnum text-ink-2">
            {fmtMoney(spent, currency)}
            {budget > 0 && <span className="text-ink-3"> of {fmtMoney(budget, currency)}</span>}
          </span>
        </div>
        {budget > 0 && <Progress value={(spent / budget) * 100} tone={spent > budget ? 'critical' : 'night'} label="Spending against monthly budget" />}
      </div>
    </Panel>
  )
}

export default function TodayPage() {
  const user = useAuth((s) => s.user)!
  const now = useNow(30000)
  const pcs = useCompute((s) => s.pcs)
  const bots = useCompute((s) => s.bots)
  const sessions = useMeet((s) => s.sessions)
  const rooms = useMeet((s) => s.rooms)
  const blocks = useDaily((s) => s.blocks)
  const focusSessions = useDaily((s) => s.focusSessions)
  const habits = useTracker((s) => s.habits)
  const courses = useManager((s) => s.courses)
  const todayKey = dateKey(now)

  const { dial, agenda } = useMemo(
    () =>
      buildToday(now, {
        pcs,
        bots,
        sessions,
        roomKind: (id) => rooms.find((r) => r.id === id)?.kind,
        blocks,
        habits,
        courses,
        showCourses: user.persona === 'student',
      }),
    // recompute when the day or any source changes, not every tick
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [todayKey, pcs, bots, sessions, rooms, blocks, habits, courses, user.persona],
  )

  const meetingsToday = agenda.filter((a) => a.kind === 'Meeting' || a.kind === 'Interview' || a.kind === 'Class').length
  const focusToday = sum(focusSessions.filter((f) => f.date === todayKey && f.completed).map((f) => f.minutes))
  const botsUp = bots.filter((b) => b.status === 'running').length
  const pcsUp = pcs.filter((p) => p.status === 'running').length
  const attention = bots.filter((b) => b.status === 'failed')

  return (
    <>
      <PageHeader
        title={`${greeting(now)}, ${user.name.split(' ')[0]}`}
        description={
          <>
            {fmtDate(now, { weekday: 'long', month: 'long', day: 'numeric' })}, times in{' '}
            <Link to="/app/settings?tab=profile" className="text-ink-2 underline decoration-line underline-offset-2 hover:text-night" title="Change your time zone">
              {displayZoneLabel()}
            </Link>
          </>
        }
        actions={
          <>
            <ButtonLink to="/app/daily" variant="secondary">
              Open daily planner
            </ButtonLink>
            <ButtonLink to="/app/meet?new=1" icon={<Video className="size-4" />}>
              Create a room
            </ButtonLink>
          </>
        }
      />

      {attention.length > 0 && (
        <div role="status" className="mb-6 flex flex-wrap items-center gap-3 rounded-[var(--radius-panel)] border border-critical/30 bg-critical-soft px-4 py-3">
          <AlertTriangle className="size-4 text-critical-text" aria-hidden />
          <p className="flex-1 text-[14px] text-ink">
            {attention.length === 1 ? `${attention[0]!.name} has stopped after a failure.` : `${attention.length} bots have stopped after failures.`} Check the logs to see why.
          </p>
          <ButtonLink to="/app/bots" size="sm" variant="secondary">
            Review bots
          </ButtonLink>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Panel className="overflow-hidden">
          <div className="grid gap-2 p-5 sm:p-7">
            <DayDial items={dial} rings={DIAL_RINGS} className="mx-auto w-full max-w-[460px]" />
          </div>
          <dl className="grid grid-cols-2 divide-line-soft border-t border-line-soft sm:grid-cols-4 sm:divide-x">
            {[
              { label: 'Rooms and classes', value: meetingsToday },
              { label: 'Focus today', value: fmtMinutes(focusToday) },
              { label: 'Bots running', value: `${botsUp} of ${bots.length}` },
              { label: 'Cloud PCs on', value: `${pcsUp} of ${pcs.length}` },
            ].map((s) => (
              <div key={s.label} className="px-5 py-4">
                <dt className="text-[12.5px] text-ink-3">{s.label}</dt>
                <dd className="tnum mt-1 text-[22px] font-semibold leading-none text-ink stretch-wide">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Panel>
        <UpNext agenda={agenda} now={now} />
      </div>

      {/* Business workspaces lead with the team; students and personal use lead with their own lists */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {user.persona === 'business' ? (
          <>
            <TeamToday />
            <DueSoon />
            <Machines />
            <HabitsAndMoney />
          </>
        ) : (
          <>
            <DueSoon />
            <HabitsAndMoney />
            <TeamToday />
            <Machines />
          </>
        )}
      </div>
    </>
  )
}
