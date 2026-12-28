import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { realtime } from '@/lib/realtime'
import { useAuth } from '@/store/auth'
import { useMeet, type MeetSession, type Room } from '@/store/meet'
import { InviteOnly, PasswordGate, RoomNotFound, SearchingRoom } from './room/Gates'
import { InRoom } from './room/InRoom'
import { LocalMedia } from './room/localMedia'
import { Lobby } from './room/Lobby'
import { hashPassword, isRoomMessage, roomTopic, type RoomInfo, type RoomMessage } from './room/protocol'

function toInfo(room: Room, sessions: MeetSession[]): RoomInfo {
  const { password, ...rest } = room
  const recent = Date.now() - 24 * 3600000
  const invited = new Set<string>()
  for (const s of sessions) {
    if (s.roomId !== room.id || new Date(s.end).getTime() < recent) continue
    for (const i of s.invitees) if (i.status !== 'declined') invited.add(i.email.toLowerCase())
  }
  return { room: rest, passwordHash: password ? hashPassword(room.id, password) : undefined, invited: Array.from(invited) }
}

/**
 * Room details from this workspace, or, for links shared from another account, from someone
 * already in the room (they answer a `room-info-request` on the room's realtime topic).
 */
function useRoomInfo(roomId: string) {
  const localRoom = useMeet((s) => s.rooms.find((r) => r.id === roomId))
  const sessions = useMeet((s) => s.sessions)
  const local = useMemo(() => (localRoom ? toInfo(localRoom, sessions) : null), [localRoom, sessions])
  const [remote, setRemote] = useState<RoomInfo | null>(null)
  const [missing, setMissing] = useState(false)
  const needRemote = !localRoom

  useEffect(() => {
    if (!needRemote) return
    setMissing(false)
    const topic = roomTopic(roomId)
    let active = true
    let unsubscribed = false
    let retry: ReturnType<typeof setInterval> | undefined
    let timeout: ReturnType<typeof setTimeout> | undefined
    const unsubscribe = realtime.subscribe(
      topic,
      (msg) => {
        if (!active || !isRoomMessage(msg.data) || msg.data.t !== 'room-info' || msg.data.info.room.id !== roomId) return
        setRemote(msg.data.info)
        stop()
      },
      'Waiting in the lobby',
    )
    const stop = () => {
      active = false
      clearInterval(retry)
      clearTimeout(timeout)
      if (!unsubscribed) {
        unsubscribed = true
        unsubscribe()
      }
    }
    const ask = () => realtime.publish<RoomMessage>(topic, { t: 'room-info-request' })
    ask()
    retry = setInterval(ask, 1200)
    timeout = setTimeout(() => {
      if (!active) return
      setMissing(true)
      stop()
    }, 4500)
    return stop
  }, [roomId, needRemote])

  const info = local ?? remote
  const status: 'found' | 'searching' | 'missing' = info ? 'found' : missing ? 'missing' : 'searching'
  return { info, status }
}

export default function RoomPage() {
  const { roomId = '' } = useParams()
  // A fresh lobby, media and connection for every room, even when moving between rooms in place
  return <RoomVisit key={roomId} roomId={roomId} />
}

function RoomVisit({ roomId }: { roomId: string }) {
  const navigate = useNavigate()
  const user = useAuth((s) => s.user)!
  const { info: liveInfo, status } = useRoomInfo(roomId)
  const [media] = useState(() => new LocalMedia())
  const [phase, setPhase] = useState<'lobby' | 'room'>('lobby')
  const [pinned, setPinned] = useState<RoomInfo | null>(null)
  const [name, setName] = useState(user.name)
  const unlockKey = `kairo:room-unlocked:${roomId}`
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem(unlockKey))

  // Once inside, keep the details we joined with even if the room changes elsewhere
  const info = phase === 'room' ? (liveInfo ?? pinned) : liveInfo
  const isOwner = !!info && info.room.ownerName === user.name
  const blocked = !!info && info.room.isPrivate && !isOwner && !info.invited.includes(user.email.toLowerCase())
  const needsPassword = !!info && !!info.passwordHash && !isOwner && unlocked !== info.passwordHash
  const ready = phase === 'room' || (!!info && !blocked && !needsPassword)

  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => void media.start(), 0)
    return () => {
      clearTimeout(t)
      media.dispose()
    }
  }, [ready, media])

  if (!info) return status === 'missing' ? <RoomNotFound /> : <SearchingRoom />
  if (blocked && phase === 'lobby') return <InviteOnly info={info} email={user.email} />
  if (needsPassword && phase === 'lobby') {
    return (
      <PasswordGate
        info={info}
        onUnlock={() => {
          sessionStorage.setItem(unlockKey, info.passwordHash!)
          setUnlocked(info.passwordHash!)
        }}
      />
    )
  }
  if (phase === 'lobby') {
    return (
      <Lobby
        info={info}
        media={media}
        name={name}
        setName={setName}
        onJoin={() => {
          setPinned(info)
          setName((n) => n.trim())
          setPhase('room')
        }}
      />
    )
  }
  return <InRoom info={info} media={media} name={name.trim() || user.name} onLeft={() => navigate('/app/meet')} />
}
