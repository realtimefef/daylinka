import { useMemo } from 'react'
import { useCompute, type Bot, type CloudPc } from '@/store/compute'
import { useDaily, type FocusSession, type TimeBlock } from '@/store/daily'
import { useReports, type DailyReport, type ReportSettings } from '@/store/reports'
import { useTeam, type TeamMember, type TeamTask } from '@/store/team'
import { getMeetSessions, useMeetSessions, type MeetSessionLike } from './meetSource'

/** Everything the analysis reads, gathered from the stores. */
export interface Source {
  members: TeamMember[]
  tasks: TeamTask[]
  reports: DailyReport[]
  settings: ReportSettings
  /** The signed-in person's planner */
  blocks: TimeBlock[]
  focusSessions: FocusSession[]
  sessions: MeetSessionLike[]
  bots: Bot[]
  pcs: CloudPc[]
}

export function useSource(): Source {
  const members = useTeam((s) => s.members)
  const tasks = useTeam((s) => s.tasks)
  const reports = useReports((s) => s.reports)
  const settings = useReports((s) => s.settings)
  const blocks = useDaily((s) => s.blocks)
  const focusSessions = useDaily((s) => s.focusSessions)
  const bots = useCompute((s) => s.bots)
  const pcs = useCompute((s) => s.pcs)
  const sessions = useMeetSessions()
  return useMemo(
    () => ({ members, tasks, reports, settings, blocks, focusSessions, sessions, bots, pcs }),
    [members, tasks, reports, settings, blocks, focusSessions, sessions, bots, pcs],
  )
}

/** Same data outside React, for automations. */
export function readSource(): Source {
  const team = useTeam.getState()
  const rep = useReports.getState()
  const daily = useDaily.getState()
  const compute = useCompute.getState()
  return {
    members: team.members,
    tasks: team.tasks,
    reports: rep.reports,
    settings: rep.settings,
    blocks: daily.blocks,
    focusSessions: daily.focusSessions,
    sessions: getMeetSessions(),
    bots: compute.bots,
    pcs: compute.pcs,
  }
}
