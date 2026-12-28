import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { Hand, MicOff, MonitorUp } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { cn } from '@/lib/utils'
import { nameColor } from '../meetUtils'
import { useSpeaking } from './useAudioLevel'

function VideoView({ track, mirror, contain }: { track: MediaStreamTrack; mirror: boolean; contain: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const stream = useMemo(() => new MediaStream([track]), [track])
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.srcObject = stream
    void el.play().catch(() => undefined)
    return () => {
      el.srcObject = null
    }
  }, [stream])
  return <video ref={ref} autoPlay playsInline muted className={cn('size-full bg-black/40', contain ? 'object-contain' : 'object-cover', mirror && '-scale-x-100')} />
}

export interface TileInfo {
  id: string
  name: string
  isSelf: boolean
  isHost: boolean
  mic: boolean
  screen: boolean
  hand: boolean
  /** Video to show, or null to show the avatar */
  video: MediaStreamTrack | null
  audio: MediaStreamTrack | null
  mirror: boolean
  connection?: RTCPeerConnectionState
}

/** One person's video (or avatar) with their name, muted state and raised hand. */
export function VideoTile({ tile, compact, style, className }: { tile: TileInfo; compact?: boolean; style?: CSSProperties; className?: string }) {
  const speaking = useSpeaking(tile.audio, tile.mic)
  const connecting = !tile.isSelf && (tile.connection === 'new' || tile.connection === 'connecting') && (tile.mic || !!tile.video)
  const lost = !tile.isSelf && (tile.connection === 'failed' || tile.connection === 'disconnected')
  const label = tile.isSelf ? `${tile.name} (you)` : tile.name

  return (
    <figure
      style={style}
      aria-label={`${label}${tile.mic ? '' : ', muted'}${tile.hand ? ', hand raised' : ''}${tile.screen ? ', presenting' : ''}`}
      className={cn(
        'relative isolate m-0 overflow-hidden rounded-xl bg-white/[0.05] ring-inset transition-shadow',
        speaking ? 'ring-2 ring-white/75' : 'ring-1 ring-white/10',
        className,
      )}
    >
      {tile.video ? (
        <VideoView track={tile.video} mirror={tile.mirror} contain={tile.screen} />
      ) : (
        <div className="grid size-full place-items-center">
          <Avatar name={tile.name || '?'} size={compact ? 40 : 72} color={nameColor(tile.name)} />
        </div>
      )}

      {tile.hand && (
        <span className={cn('absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-dawn font-medium text-ink-fixed', compact ? 'p-1' : 'px-2 py-1 text-[12px]')}>
          <Hand className="size-3.5" aria-hidden />
          {!compact && 'Hand raised'}
        </span>
      )}
      {tile.screen && !compact && (
        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[12px] text-white">
          <MonitorUp className="size-3.5" aria-hidden />
          Presenting
        </span>
      )}
      {(connecting || lost) && (
        <span className="absolute inset-x-0 top-1/2 mx-auto w-max -translate-y-1/2 rounded-md bg-black/60 px-2 py-1 text-[12px] text-white/85" role="status">
          {lost ? 'Reconnecting…' : 'Connecting…'}
        </span>
      )}

      <figcaption className="absolute bottom-2 left-2 flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-md bg-black/55 px-2 py-0.5 text-[12.5px] text-white">
        {!tile.mic && (
          <span className="grid size-4 shrink-0 place-items-center rounded-full bg-critical">
            <MicOff className="size-2.5" aria-hidden />
          </span>
        )}
        <span className="truncate">{label}</span>
        {tile.isHost && !compact && <span className="shrink-0 text-white/60">Host</span>}
      </figcaption>
    </figure>
  )
}
