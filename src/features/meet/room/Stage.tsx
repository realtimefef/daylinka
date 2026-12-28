import { useEffect, useMemo, useRef, useState } from 'react'
import { useMediaQuery } from '@/lib/hooks'
import { hostId, useLive } from './liveStore'
import { useLocalMedia } from './localMedia'
import { useRoom } from './roomContext'
import { VideoTile, type TileInfo } from './VideoTile'

/** Everyone in the room as tiles: presenters first, then by join order, you last. */
function useTiles(): TileInfo[] {
  const { media } = useRoom()
  const m = useLocalMedia(media)
  const self = useLive((s) => s.self)
  const selfId = useLive((s) => s.selfId)
  const peers = useLive((s) => s.peers)
  const remote = useLive((s) => s.media)
  const host = useLive(hostId)

  return useMemo(() => {
    const others: TileInfo[] = Object.values(peers)
      .sort((a, b) => a.joinedAt - b.joinedAt)
      .map((p) => {
        const r = remote[p.id]
        const showVideo = (p.cam || p.screen) && !!r?.videoLive
        return {
          id: p.id,
          name: p.name,
          isSelf: false,
          isHost: p.id === host,
          mic: p.mic,
          screen: p.screen,
          hand: !!p.hand,
          video: showVideo ? r!.video : null,
          audio: r?.audio ?? null,
          mirror: false,
          connection: r?.connection,
        }
      })
    const ownVideo = m.screenTrack ?? (m.camOn ? m.videoTrack : null)
    const me: TileInfo = {
      id: selfId || 'self',
      name: self.name,
      isSelf: true,
      isHost: selfId === host,
      mic: m.micOn && !!m.audioTrack,
      screen: !!m.screenTrack,
      hand: !!self.hand,
      video: ownVideo,
      audio: m.micOn ? m.audioTrack : null,
      mirror: !m.screenTrack,
    }
    const all = [...others, me]
    return [...all.filter((t) => t.screen), ...all.filter((t) => !t.screen)]
  }, [peers, remote, host, self, selfId, m.audioTrack, m.videoTrack, m.screenTrack, m.camOn, m.micOn])
}

function useBox<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const r = entry!.contentRect
      setBox({ w: Math.floor(r.width), h: Math.floor(r.height) })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, box] as const
}

/** Pick the column count that makes tiles as large as possible at the given aspect ratio. */
function fit(n: number, W: number, H: number, gap: number, aspect: number) {
  let best = { w: 0, h: 0 }
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols)
    const maxW = (W - gap * (cols - 1)) / cols
    const maxH = (H - gap * (rows - 1)) / rows
    let w = maxW
    let h = w / aspect
    if (h > maxH) {
      h = maxH
      w = h * aspect
    }
    if (w > best.w) best = { w: Math.floor(w), h: Math.floor(h) }
  }
  return best
}

export function VideoGrid() {
  const tiles = useTiles()
  const [ref, box] = useBox<HTMLDivElement>()
  const narrow = useMediaQuery('(max-width: 639px)')
  const gap = 8
  const size = fit(tiles.length, box.w, box.h, gap, narrow && tiles.length > 1 ? 4 / 3 : 16 / 9)

  return (
    <div ref={ref} className="relative min-h-0 flex-1">
      <div className="absolute inset-0 flex flex-wrap content-center items-center justify-center" style={{ gap }}>
        {box.w > 0 &&
          tiles.map((t) => (
            <VideoTile key={t.id} tile={t} style={{ width: size.w, height: size.h }} />
          ))}
      </div>
      {tiles.length === 1 && (
        <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-[13px] text-white/55">
          You’re the only one here. Copy the invite link from the top bar to bring people in.
        </p>
      )}
    </div>
  )
}

/** Videos as a scrollable strip above Code or Whiteboard on stage. */
export function VideoStrip() {
  const tiles = useTiles()
  return (
    <div className="scrollbar-none flex shrink-0 gap-2 overflow-x-auto" aria-label="Participants">
      {tiles.map((t) => (
        <VideoTile key={t.id} tile={t} compact className="h-[92px] w-[150px] shrink-0 sm:h-[108px] sm:w-[180px]" />
      ))}
    </div>
  )
}

function RemoteAudio({ track }: { track: MediaStreamTrack }) {
  const ref = useRef<HTMLAudioElement>(null)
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
  return <audio ref={ref} autoPlay />
}

/** Plays everyone's audio, independent of where their video tile is shown. */
export function RemoteAudios() {
  const remote = useLive((s) => s.media)
  return (
    <div hidden>
      {Object.entries(remote).map(([id, r]) => (r.audio ? <RemoteAudio key={`${id}-${r.audio.id}`} track={r.audio} /> : null))}
    </div>
  )
}
