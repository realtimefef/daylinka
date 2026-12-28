import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CalendarPlus, Plus, Video } from 'lucide-react'
import { Button, ConfirmDialog, PageHeader, Tabs, toast } from '@/components/ui'
import { useAuth } from '@/store/auth'
import { useMeet, type MeetSession, type Room } from '@/store/meet'
import { CreateRoomDialog } from './CreateRoomDialog'
import { InviteDialog } from './InviteDialog'
import { NextUpPanel } from './NextUpPanel'
import { QuestionBank } from './QuestionBank'
import { RoomsTable } from './RoomsTable'
import { ScheduleDialog } from './ScheduleDialog'
import { SessionsAgenda } from './SessionsAgenda'
import { plural } from './meetUtils'

type Tab = 'sessions' | 'questions'

export default function MeetPage() {
  const navigate = useNavigate()
  const user = useAuth((s) => s.user)!
  const createRoom = useMeet((s) => s.createRoom)
  const deleteRoom = useMeet((s) => s.deleteRoom)
  const cancelSession = useMeet((s) => s.cancelSession)
  const sessions = useMeet((s) => s.sessions)
  const questionCount = useMeet((s) => s.questions.length)

  const [params, setParams] = useSearchParams()
  const tab: Tab = params.get('tab') === 'questions' ? 'questions' : 'sessions'
  const creating = params.get('new') === '1'
  const scheduling = params.get('schedule') === '1'

  const [editingRoom, setEditingRoom] = useState<Room | null>(null)
  const [editingSession, setEditingSession] = useState<MeetSession | null>(null)
  const [inviting, setInviting] = useState<{ room: Room; sessionId?: string } | null>(null)
  const [deletingRoom, setDeletingRoom] = useState<Room | null>(null)
  const [cancelling, setCancelling] = useState<MeetSession | null>(null)

  const setParam = (name: string, value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value === null) next.delete(name)
        else next.set(name, value)
        return next
      },
      { replace: true },
    )

  const openCreate = () => setParam('new', '1')
  const openSchedule = () => setParam('schedule', '1')

  const startInstant = () => {
    const first = user.name.split(' ')[0] ?? 'My'
    const room = createRoom({
      name: `${first}’s instant meeting`,
      kind: 'meeting',
      description: 'Started from Meet. Share the link to bring people in.',
      isPrivate: false,
      maxParticipants: 25,
      ownerName: user.name,
    })
    toast('Room created', { description: 'Your instant meeting is ready. Copy the link from the top bar to invite people.', tone: 'success' })
    navigate(`/room/${room.id}`)
  }

  const deletingSessions = deletingRoom ? sessions.filter((s) => s.roomId === deletingRoom.id && new Date(s.end).getTime() > Date.now()).length : 0

  return (
    <>
      <PageHeader
        title="Meet"
        description="Video rooms for meetings, interviews and classes. Schedule sessions, invite people and join when it’s time."
        actions={
          <>
            <Button variant="secondary" icon={<CalendarPlus className="size-4" />} onClick={openSchedule}>
              Schedule session
            </Button>
            <Button variant="secondary" icon={<Plus className="size-4" />} onClick={openCreate}>
              Create room
            </Button>
            <Button icon={<Video className="size-4" />} onClick={startInstant}>
              Start instant meeting
            </Button>
          </>
        }
      >
        <Tabs<Tab>
          value={tab}
          onChange={(t) => setParam('tab', t === 'sessions' ? null : t)}
          items={[
            { value: 'sessions', label: 'Sessions and rooms' },
            { value: 'questions', label: 'Interview question bank', count: questionCount },
          ]}
        />
      </PageHeader>

      {tab === 'sessions' ? (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
            <SessionsAgenda
              onSchedule={openSchedule}
              onEdit={setEditingSession}
              onInvite={(room, sessionId) => setInviting({ room, sessionId })}
              onCancel={setCancelling}
            />
            <div className="order-first xl:sticky xl:top-6 xl:order-none">
              <NextUpPanel onSchedule={openSchedule} />
            </div>
          </div>
          <RoomsTable onCreate={openCreate} onInvite={(room) => setInviting({ room })} onEdit={setEditingRoom} onDelete={setDeletingRoom} />
        </div>
      ) : (
        <QuestionBank />
      )}

      <CreateRoomDialog
        open={creating || !!editingRoom}
        room={editingRoom}
        onClose={() => {
          if (creating) setParam('new', null)
          setEditingRoom(null)
        }}
        onCreated={(room) => setInviting({ room })}
      />
      <ScheduleDialog
        open={scheduling || !!editingSession}
        session={editingSession}
        onClose={() => {
          if (scheduling) setParam('schedule', null)
          setEditingSession(null)
        }}
        onCreateRoom={openCreate}
      />
      <InviteDialog room={inviting?.room ?? null} sessionId={inviting?.sessionId} onClose={() => setInviting(null)} />
      <ConfirmDialog
        open={!!deletingRoom}
        onClose={() => setDeletingRoom(null)}
        onConfirm={() => {
          if (!deletingRoom) return
          deleteRoom(deletingRoom.id)
          toast('Room deleted', { description: `The link to ${deletingRoom.name} no longer works.` })
        }}
        title={`Delete ${deletingRoom?.name ?? 'room'}?`}
        description={`Its link stops working${deletingSessions ? ` and ${plural(deletingSessions, 'upcoming session')} in it ${deletingSessions === 1 ? 'is' : 'are'} cancelled` : ''}. You can’t undo this.`}
        confirmLabel="Delete room"
        danger
      />
      <ConfirmDialog
        open={!!cancelling}
        onClose={() => setCancelling(null)}
        onConfirm={() => {
          if (!cancelling) return
          cancelSession(cancelling.id)
          toast('Session cancelled', { description: cancelling.invitees.length ? `${plural(cancelling.invitees.length, 'invitee')} will see it removed from their calendar.` : undefined })
        }}
        title={`Cancel ${cancelling?.title ?? 'session'}?`}
        description="It’s removed from the schedule and invitees are told it’s off. The room stays available."
        confirmLabel="Cancel session"
        danger
      />
    </>
  )
}
