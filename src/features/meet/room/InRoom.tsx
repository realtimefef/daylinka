import { useEffect, useMemo, useState } from 'react'
import { ConfirmDialog, toast } from '@/components/ui'
import { useAuth } from '@/store/auth'
import { isCodeLanguage } from '../meetUtils'
import { CodePanel } from './code/CodePanel'
import { Whiteboard } from './board/Whiteboard'
import { ControlBar } from './ControlBar'
import { RoomController } from './controller'
import { useLive } from './liveStore'
import { useLocalMedia, type LocalMedia } from './localMedia'
import type { RoomInfo } from './protocol'
import { Reactions } from './Reactions'
import { RoomContext, type PanelTab, type RoomContextValue, type StageMode } from './roomContext'
import { SidePanel } from './SidePanel'
import { RemoteAudios, VideoGrid, VideoStrip } from './Stage'
import { TopBar } from './TopBar'

/** The live room: video stage, side panel and controls. Always dark, in both themes. */
export function InRoom({ info, media, name, onLeft }: { info: RoomInfo; media: LocalMedia; name: string; onLeft: () => void }) {
  const user = useAuth((s) => s.user)!
  const room = info.room
  const m = useLocalMedia(media)
  const [controller, setController] = useState<RoomController | null>(null)
  const [panel, setPanelState] = useState<PanelTab | null>(room.kind === 'interview' ? 'code' : room.kind === 'classroom' ? 'board' : null)
  const [stage, setStageState] = useState<StageMode>('videos')
  const [confirmLeave, setConfirmLeave] = useState(false)

  // Join once. The timeout keeps React's development double-mount from joining twice.
  useEffect(() => {
    const snap = media.getSnapshot()
    const ctl = new RoomController(
      info,
      {
        name,
        mic: snap.micOn && !!snap.audioTrack,
        cam: snap.camOn && !!snap.videoTrack,
        screen: false,
        hand: null,
        joinedAt: Date.now(),
        owner: room.ownerName === user.name,
        page: 'page-1',
      },
      isCodeLanguage(room.language) ? room.language : 'javascript',
    )
    const t = setTimeout(() => {
      ctl.join()
      setController(ctl)
    }, 0)
    return () => {
      clearTimeout(t)
      ctl.leave()
    }
    // The controller lives for the whole visit; room details are updated below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    controller?.updateInfo(info)
  }, [controller, info])

  // Send our camera, mic and screen to everyone
  const outgoingVideo = m.screenTrack ?? (m.camOn ? m.videoTrack : null)
  useEffect(() => {
    controller?.setLocalTracks(m.audioTrack, outgoingVideo)
  }, [controller, m.audioTrack, outgoingVideo])
  useEffect(() => {
    controller?.updateSelf({ mic: m.micOn && !!m.audioTrack, cam: m.camOn && !!m.videoTrack, screen: !!m.screenTrack })
  }, [controller, m.micOn, m.camOn, m.audioTrack, m.videoTrack, m.screenTrack])

  // Host commands and room-wide controls, applied to this person
  useEffect(() => {
    if (!controller) return
    controller.events = {
      onCommand: (command) => {
        if (command === 'mute-all') {
          void media.setMicOn(false)
          toast('The host muted everyone', { description: 'Unmute when you want to speak.' })
        } else if (command === 'cams-off') {
          void media.setCamOn(false)
          toast('The host turned off student cameras', { description: 'You can turn yours back on.' })
        } else if (command === 'lower-hands') toast('The host lowered all hands')
        else if (command === 'lower-hand') toast('The host lowered your hand')
      },
      onControlsChanged: (prev, next) => {
        if (prev.blockScreenShare !== next.blockScreenShare) {
          if (next.blockScreenShare) {
            const wasSharing = !!media.getSnapshot().screenTrack
            if (wasSharing) media.stopShare()
            toast('Screen sharing is off for students', { description: wasSharing ? 'Your screen share was stopped. Only the host can present now.' : 'Only the host can present now.' })
          } else toast('You can share your screen again')
        }
        if (prev.boardLocked !== next.boardLocked) {
          toast(next.boardLocked ? 'The whiteboard is view-only' : 'You can draw on the whiteboard again', {
            description: next.boardLocked ? 'The host turned off drawing for students.' : undefined,
          })
        }
      },
    }
  }, [controller, media])

  useEffect(() => {
    controller?.setChatOpen(panel === 'chat')
  }, [controller, panel])

  useEffect(() => {
    const previous = document.title
    document.title = `${room.name} | Daylinka`
    return () => {
      document.title = previous
    }
  }, [room.name])

  const leave = () => {
    controller?.leave()
    media.dispose()
    useLive.setState({ peers: {}, media: {} })
    toast('You left the session', { description: `You can rejoin ${room.name} from Meet.` })
    onLeft()
  }

  const ctx = useMemo<RoomContextValue | null>(
    () =>
      controller
        ? {
            controller,
            media,
            room,
            panel,
            setPanel: setPanelState,
            stage,
            setStage: (next) => {
              setStageState(next)
              if (next !== 'videos') setPanelState((p) => (p === next ? null : p))
            },
          }
        : null,
    [controller, media, room, panel, stage],
  )

  if (!ctx) {
    return (
      <div className="on-dark grid min-h-screen place-items-center bg-chrome text-sm text-white/70" aria-busy="true">
        Joining {room.name}…
      </div>
    )
  }

  return (
    <RoomContext.Provider value={ctx}>
      <div className="on-dark fixed inset-0 flex flex-col bg-chrome text-white [color-scheme:dark]">
        <TopBar />
        <div className="relative flex min-h-0 flex-1">
          <main className="relative flex min-w-0 flex-1 flex-col gap-2 p-2 sm:p-3" aria-label="Stage">
            {stage === 'videos' ? (
              <VideoGrid />
            ) : (
              <>
                <VideoStrip />
                <div className="min-h-0 flex-1 overflow-hidden rounded-xl border border-white/10">{stage === 'code' ? <CodePanel /> : <Whiteboard />}</div>
              </>
            )}
            <Reactions />
          </main>
          <SidePanel />
        </div>
        <ControlBar onLeave={() => setConfirmLeave(true)} />
        <RemoteAudios />
      </div>
      <ConfirmDialog
        open={confirmLeave}
        onClose={() => setConfirmLeave(false)}
        onConfirm={leave}
        title="Leave this session?"
        description="Your camera and microphone turn off and others see that you left. You can rejoin from Meet while the room is open."
        confirmLabel="Leave session"
        danger
      />
    </RoomContext.Provider>
  )
}
