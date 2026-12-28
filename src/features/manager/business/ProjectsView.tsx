import { useState } from 'react'
import { AlertTriangle, FolderKanban, Pencil, Plus } from 'lucide-react'
import { Button, EmptyState, IconButton, Panel, Progress, Segmented } from '@/components/ui'
import { useManager, type Project } from '@/store/manager'
import { useTeam, type TeamMember } from '@/store/team'
import { fmtMoney, sum } from '@/lib/utils'
import { daysFromToday, dueInfo, fmtDayKey } from '../lib'
import { DueFlag } from '../components/DueFlag'
import { StatStrip, Toolbar } from '../components/Toolbar'
import { TableWrap, Td, Th, rowClass } from '../components/Table'
import { AvatarStack, MetaBadge, PROJECT_STATUS } from './businessMeta'
import { ProjectDialog } from './ProjectDialog'

type Filter = 'current' | 'done' | 'all'

function BudgetCell({ project }: { project: Project }) {
  const pct = project.budget ? (project.spent / project.budget) * 100 : 0
  const over = pct > 100
  const high = pct >= 90
  return (
    <div className="w-44">
      <p className="tnum text-[13px] text-ink">
        {fmtMoney(project.spent)} <span className="text-ink-3">of {fmtMoney(project.budget)}</span>
      </p>
      <Progress value={pct} tone={over ? 'critical' : 'night'} className="mt-1.5" label={`${Math.round(pct)}% of budget spent`} />
      {high && (
        <p className={`mt-1 inline-flex items-center gap-1 text-[12px] font-medium ${over ? 'text-critical-text' : 'text-warn-text'}`}>
          <AlertTriangle className="size-3.5" aria-hidden />
          {over ? `Over budget by ${fmtMoney(project.spent - project.budget)}` : `${Math.round(pct)}% of budget used`}
        </p>
      )}
    </div>
  )
}

export function ProjectsView() {
  const projects = useManager((s) => s.projects)
  const clients = useManager((s) => s.clients)
  const members = useTeam((s) => s.members)
  const [filter, setFilter] = useState<Filter>('current')
  const [dialog, setDialog] = useState<{ project?: Project } | null>(null)

  const clientName = new Map(clients.map((c) => [c.id, c.name]))
  const memberById = new Map(members.map((m) => [m.id, m]))
  const current = projects.filter((p) => p.status !== 'done')
  const rows = projects
    .filter((p) => (filter === 'all' ? true : filter === 'done' ? p.status === 'done' : p.status !== 'done'))
    .sort((a, b) => a.due.localeCompare(b.due))
  const atRisk = current.filter((p) => p.budget && p.spent / p.budget >= 0.9).length
  const late = current.filter((p) => daysFromToday(p.due) < 0).length

  return (
    <div>
      <StatStrip
        items={[
          { label: 'Projects in progress', value: current.length, sub: `${projects.filter((p) => p.status === 'done').length} finished` },
          { label: 'Budget in play', value: fmtMoney(sum(current.map((p) => p.budget)), 'USD', true), sub: `${fmtMoney(sum(current.map((p) => p.spent)), 'USD', true)} spent so far` },
          { label: 'Near or over budget', value: <span className={atRisk ? 'text-warn-text' : undefined}>{atRisk}</span>, sub: '90% or more spent' },
          { label: 'Past due', value: <span className={late ? 'text-critical-text' : undefined}>{late}</span>, sub: late ? 'Agree new dates with the client' : 'Everything is on schedule' },
        ]}
      />

      <Toolbar
        actions={
          <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => setDialog({})}>
            New project
          </Button>
        }
      >
        <Segmented<Filter>
          label="Show projects"
          value={filter}
          onChange={setFilter}
          items={[
            { value: 'current', label: 'In progress' },
            { value: 'done', label: 'Done' },
            { value: 'all', label: 'All' },
          ]}
        />
      </Toolbar>

      <Panel>
        {rows.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="size-5" />}
            title={filter === 'done' ? 'No finished projects yet' : 'No projects here'}
            description="Create a project with a budget and due date to track progress and spend."
          />
        ) : (
          <TableWrap label="Projects" minWidth={940}>
            <thead>
              <tr>
                <Th>Project</Th>
                <Th>Status</Th>
                <Th>Progress</Th>
                <Th>Budget</Th>
                <Th>Due</Th>
                <Th>Team</Th>
                <Th>
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const days = daysFromToday(p.due)
                const info = dueInfo(days, 7)
                const team = p.team.map((id) => memberById.get(id)).filter((m): m is TeamMember => !!m)
                return (
                  <tr key={p.id} className={rowClass}>
                    <Td>
                      <p className="font-medium text-ink">{p.name}</p>
                      <p className="text-[12.5px] text-ink-3">{p.clientId ? clientName.get(p.clientId) ?? 'Former client' : 'Internal'}</p>
                    </Td>
                    <Td>
                      <MetaBadge meta={PROJECT_STATUS[p.status]} />
                    </Td>
                    <Td>
                      <div className="flex w-36 items-center gap-2.5">
                        <Progress value={p.progress} tone={p.status === 'done' ? 'good' : 'night'} label={`${p.name} progress`} />
                        <span className="tnum w-9 shrink-0 text-right text-[12.5px] text-ink-2">{p.progress}%</span>
                      </div>
                    </Td>
                    <Td>
                      <BudgetCell project={p} />
                    </Td>
                    <Td>
                      <p className="tnum text-[13px] text-ink-2">{fmtDayKey(p.due, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      {p.status !== 'done' && (info.tone === 'overdue' || info.tone === 'today' || info.tone === 'soon') && <DueFlag tone={info.tone} text={info.text} />}
                    </Td>
                    <Td>
                      <AvatarStack members={team} />
                    </Td>
                    <Td className="text-right">
                      <IconButton label={`Edit ${p.name}`} size="icon-sm" onClick={() => setDialog({ project: p })}>
                        <Pencil className="size-4" />
                      </IconButton>
                    </Td>
                  </tr>
                )
              })}
            </tbody>
          </TableWrap>
        )}
      </Panel>

      <ProjectDialog key={dialog?.project?.id ?? 'new'} open={!!dialog} onClose={() => setDialog(null)} project={dialog?.project} />
    </div>
  )
}
