import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { GitFork, List, UserPlus } from 'lucide-react'
import { Button, ConfirmDialog, PageHeader, Tabs, toast } from '@/components/ui'
import { useNow } from '@/lib/hooks'
import { useMe, useTeam } from '@/store/team'
import { isOpen, workloadMap } from './lib/workload'
import { Directory } from './people/Directory'
import { MemberDrawer } from './people/MemberDrawer'
import { MemberFormDialog } from './people/MemberFormDialog'
import { MyStatusPanel } from './people/MyStatusPanel'
import { OrgTree } from './people/OrgTree'
import { WorkloadPanel } from './people/WorkloadPanel'
import { TaskDialog } from './tasks/TaskDialog'

type View = 'directory' | 'org'

export default function PeoplePage() {
  const me = useMe()
  const members = useTeam((s) => s.members)
  const tasks = useTeam((s) => s.tasks)
  const removeMember = useTeam((s) => s.removeMember)
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState<View>('directory')
  const [adding, setAdding] = useState(0)
  const [editing, setEditing] = useState<string | null>(null)
  const [removing, setRemoving] = useState<string | null>(null)
  const [assigning, setAssigning] = useState<{ assigneeId: string; key: number } | null>(null)
  const now = useNow(60000)
  const loads = useMemo(() => workloadMap(members, tasks, now), [members, tasks, now])

  // ?person=<id> keeps the open profile linkable
  const selectedId = params.get('person')
  const selected = selectedId ? members.find((m) => m.id === selectedId) : undefined
  const setSelected = useCallback(
    (id: string | null) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (id) next.set('person', id)
          else next.delete('person')
          return next
        },
        { replace: true },
      ),
    [setParams],
  )
  // Stable handlers: dialogs re-run their focus setup when onClose changes
  const closeDrawer = useCallback(() => setSelected(null), [setSelected])
  const closeAdd = useCallback(() => setAdding(0), [])
  const closeEdit = useCallback(() => setEditing(null), [])
  const closeAssign = useCallback(() => setAssigning(null), [])
  const closeRemove = useCallback(() => setRemoving(null), [])

  const editMember = members.find((m) => m.id === editing)
  const removeTarget = members.find((m) => m.id === removing)
  const removeOpen = removeTarget ? tasks.filter((t) => t.assigneeId === removeTarget.id && isOpen(t)).length : 0

  return (
    <>
      <PageHeader
        title="People"
        description="Who's on the team, when they're around and how much is on their plate this week."
        actions={
          <Button icon={<UserPlus className="size-4" />} onClick={() => setAdding((n) => n + 1)}>
            Add person
          </Button>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <MyStatusPanel key={`${me.id}:${me.statusText ?? ''}`} />
        <WorkloadPanel members={members} loads={loads} onOpen={setSelected} />
      </div>

      <Tabs<View>
        className="mb-4"
        value={view}
        onChange={setView}
        items={[
          { value: 'directory', label: <><List className="size-4" aria-hidden />Directory</>, count: members.length },
          { value: 'org', label: <><GitFork className="size-4" aria-hidden />Reporting lines</> },
        ]}
      />

      {view === 'directory' ? <Directory members={members} loads={loads} meId={me.id} onOpen={setSelected} /> : <OrgTree members={members} onOpen={setSelected} />}

      {selected && (
        <MemberDrawer
          key={selected.id}
          member={selected}
          onClose={closeDrawer}
          onOpen={setSelected}
          onEdit={() => setEditing(selected.id)}
          onRemove={() => setRemoving(selected.id)}
          onAssign={() => setAssigning({ assigneeId: selected.id, key: Date.now() })}
        />
      )}

      {adding > 0 && <MemberFormDialog key={`add-${adding}`} open onClose={closeAdd} />}
      {editMember && <MemberFormDialog key={`edit-${editMember.id}`} open member={editMember} onClose={closeEdit} />}
      {assigning && <TaskDialog key={assigning.key} open defaults={{ assigneeId: assigning.assigneeId }} onClose={closeAssign} />}

      <ConfirmDialog
        open={!!removeTarget}
        onClose={closeRemove}
        danger
        title={`Remove ${removeTarget?.name ?? 'this person'} from the team?`}
        description={
          removeTarget
            ? `They leave the directory and reporting lines.${removeOpen ? ` Their ${removeOpen === 1 ? 'open task becomes' : `${removeOpen} open tasks become`} unassigned.` : ''} Past messages and reports stay.`
            : ''
        }
        confirmLabel="Remove person"
        onConfirm={() => {
          if (!removeTarget) return
          if (selectedId === removeTarget.id) setSelected(null)
          removeMember(removeTarget.id)
          toast('Person removed', { description: `${removeTarget.name} is no longer in the directory.` })
        }}
      />
    </>
  )
}
