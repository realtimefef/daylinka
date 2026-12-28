import { Columns2, Hand, LayoutGrid, MessageSquare, Mic, MicOff, MonitorUp, PenLine, PhoneOff, Smile, SquareCode, Users, Video, VideoOff } from 'lucide-react'
import { toast } from '@/components/ui'
import { useIsHost, useLive } from './liveStore'
import { ISSUE_TEXT, useLocalMedia } from './localMedia'
import { useRoom, type PanelTab, type StageMode } from './roomContext'
import { ControlButton, DarkMenuItem, DarkPopover } from './ui'

export const REACTIONS = [
  { emoji: '👍', name: 'Thumbs up' },
  { emoji: '👏', name: 'Applause' },
  { emoji: '🎉', name: 'Celebrate' },
  { emoji: '😂', name: 'Laugh' },
  { emoji: '❤️', name: 'Heart' },
  { emoji: '🤔', name: 'Thinking' },
  { emoji: '🙌', name: 'Raised hands' },
  { emoji: '👋', name: 'Wave' },
]

export function ControlBar({ onLeave }: { onLeave: () => void }) {
  const { controller, media, panel, setPanel, stage, setStage } = useRoom()
  const m = useLocalMedia(media)
  const hand = useLive((s) => !!s.self.hand)
  const unread = useLive((s) => s.unread)
  const count = useLive((s) => Object.keys(s.peers).length + 1)
  const blocked = useLive((s) => s.controls.blockScreenShare)
  const isHost = useIsHost()
  const shareBlocked = blocked && !isHost
  const canShare = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getDisplayMedia

  const micOn = m.micOn && !!m.audioTrack
  const camOn = m.camOn && !!m.videoTrack
  const sharing = !!m.screenTrack

  const toggleMic = async () => {
    const issue = await media.setMicOn(!micOn)
    if (issue) toast('Microphone didn’t turn on', { description: ISSUE_TEXT.mic[issue], tone: 'error' })
  }
  const toggleCam = async () => {
    const issue = await media.setCamOn(!camOn)
    if (issue) toast('Camera didn’t turn on', { description: ISSUE_TEXT.cam[issue], tone: 'error' })
  }
  const toggleShare = async () => {
    if (sharing) {
      media.stopShare()
      toast('You stopped presenting')
      return
    }
    const result = await media.startShare()
    if (result === 'started') toast('You’re presenting', { description: 'Everyone sees your screen in place of your camera.' })
    if (result === 'failed') toast('Screen sharing didn’t start', { description: 'Your browser or system blocked it. Check screen recording permission and try again.', tone: 'error' })
  }
  const togglePanel = (tab: PanelTab) => setPanel(panel === tab ? null : tab)
  const layoutItems: { value: StageMode; label: string; icon: typeof LayoutGrid }[] = [
    { value: 'videos', label: 'Videos in a grid', icon: LayoutGrid },
    { value: 'code', label: 'Code on stage, videos in a strip', icon: SquareCode },
    { value: 'board', label: 'Whiteboard on stage, videos in a strip', icon: PenLine },
  ]

  return (
    <footer className="flex h-[76px] shrink-0 items-center gap-2 border-t border-white/10 px-2 sm:px-4">
      <div className="scrollbar-none min-w-0 flex-1 overflow-x-auto">
        <div className="mx-auto flex w-max items-center gap-1 sm:gap-1.5">
        <ControlButton
          label={micOn ? 'Mute microphone' : 'Unmute microphone'}
          caption={micOn ? 'Mute' : 'Unmute'}
          tone={micOn ? 'default' : 'off'}
          icon={micOn ? <Mic className="size-5" /> : <MicOff className="size-5" />}
          onClick={() => void toggleMic()}
        />
        <ControlButton
          label={camOn ? 'Turn camera off' : 'Turn camera on'}
          caption={camOn ? 'Stop video' : 'Start video'}
          tone={camOn ? 'default' : 'off'}
          icon={camOn ? <Video className="size-5" /> : <VideoOff className="size-5" />}
          onClick={() => void toggleCam()}
        />
        <ControlButton
          label={sharing ? 'Stop sharing your screen' : shareBlocked ? 'The host turned off screen sharing for students' : canShare ? 'Share your screen' : 'This browser can’t share its screen'}
          caption={sharing ? 'Stop share' : 'Share'}
          tone={sharing ? 'active' : 'default'}
          pressed={sharing}
          disabled={!sharing && (shareBlocked || !canShare)}
          icon={<MonitorUp className="size-5" />}
          onClick={() => void toggleShare()}
        />
        <ControlButton
          label={hand ? 'Lower your hand' : 'Raise your hand'}
          caption={hand ? 'Lower hand' : 'Raise hand'}
          tone={hand ? 'active' : 'default'}
          pressed={hand}
          icon={<Hand className="size-5" />}
          onClick={() => controller.setHand(!hand)}
        />
        <DarkPopover
          label="Send a reaction"
          trigger={({ toggle, open }) => <ControlButton label="Send a reaction" caption="React" aria-expanded={open} icon={<Smile className="size-5" />} onClick={toggle} />}
        >
          {(close) => (
            <div className="grid grid-cols-4 gap-1">
              {REACTIONS.map((r) => (
                <button
                  key={r.emoji}
                  type="button"
                  aria-label={r.name}
                  title={r.name}
                  onClick={() => {
                    controller.react(r.emoji)
                    close()
                  }}
                  className="grid size-11 place-items-center rounded-lg text-[22px] hover:bg-white/10"
                >
                  {r.emoji}
                </button>
              ))}
            </div>
          )}
        </DarkPopover>

        <span className="mx-1.5 hidden h-8 w-px shrink-0 bg-white/15 sm:block" aria-hidden />

        <ControlButton label="Chat" caption="Chat" pressed={panel === 'chat'} tone={panel === 'chat' ? 'active' : 'default'} badge={unread} icon={<MessageSquare className="size-5" />} onClick={() => togglePanel('chat')} />
        <ControlButton
          label={`People, ${count} in the room`}
          caption="People"
          pressed={panel === 'people'}
          tone={panel === 'people' ? 'active' : 'default'}
          icon={<Users className="size-5" />}
          onClick={() => togglePanel('people')}
        />
        {stage !== 'code' && (
          <ControlButton label="Code editor" caption="Code" pressed={panel === 'code'} tone={panel === 'code' ? 'active' : 'default'} icon={<SquareCode className="size-5" />} onClick={() => togglePanel('code')} />
        )}
        {stage !== 'board' && (
          <ControlButton label="Whiteboard" caption="Board" pressed={panel === 'board'} tone={panel === 'board' ? 'active' : 'default'} icon={<PenLine className="size-5" />} onClick={() => togglePanel('board')} />
        )}
        <DarkPopover
          label="Layout"
          trigger={({ toggle, open }) => <ControlButton label="Change layout" caption="Layout" aria-expanded={open} icon={<Columns2 className="size-5" />} onClick={toggle} />}
        >
          {(close) => (
            <div className="flex min-w-[260px] flex-col">
              {layoutItems.map((item) => (
                <DarkMenuItem
                  key={item.value}
                  checked={stage === item.value}
                  icon={<item.icon className="size-4" />}
                  onClick={() => {
                    setStage(item.value)
                    close()
                  }}
                >
                  {item.label}
                </DarkMenuItem>
              ))}
            </div>
          )}
        </DarkPopover>
        </div>
      </div>

      <button
        type="button"
        onClick={onLeave}
        className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-critical px-4 text-sm font-medium text-white transition-colors hover:bg-critical/85"
      >
        <PhoneOff className="size-[18px]" aria-hidden />
        <span className="hidden sm:inline">Leave</span>
        <span className="sr-only sm:hidden">Leave the room</span>
      </button>
    </footer>
  )
}
