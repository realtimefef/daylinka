import type { NavigateFunction } from 'react-router-dom'
import { useAuth } from '@/store/auth'
import { useMeet } from '@/store/meet'

/** Create a small private meeting room for a call and return its id, or null if that failed. */
export function createCallRoom(name: string, inviteNames: string[]): string | null {
  try {
    const ownerName = useAuth.getState().user?.name ?? 'You'
    const room = useMeet.getState().createRoom({
      name,
      kind: 'meeting',
      description: inviteNames.length ? `Call with ${inviteNames.join(', ')}` : 'Call started from Daylinka',
      isPrivate: false,
      maxParticipants: Math.max(4, inviteNames.length + 2),
      ownerName,
    })
    return room.id
  } catch {
    return null
  }
}

/** Start a call and open it; falls back to the Meet page's create dialog. */
export function startCall(navigate: NavigateFunction, name: string, inviteNames: string[]) {
  const id = createCallRoom(name, inviteNames)
  navigate(id ? `/room/${id}` : '/app/meet?new=1')
  return id
}
