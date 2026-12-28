import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Mic, MicOff, TriangleAlert, Video, VideoOff } from 'lucide-react'
import { Avatar, Button, ButtonLink, Field, Input, Select } from '@/components/ui'
import { useNow } from '@/lib/hooks'
import { useRealtimeStatus } from '@/lib/realtime'
import { cn } from '@/lib/utils'
import { useMeet } from '@/store/meet'
import { KIND_META, fmtTime, nameColor, sessionTiming } from '../meetUtils'
import { LiveMarker } from '../SessionsAgenda'
import { ISSUE_TEXT, useLocalMedia, type LocalMedia, type MediaIssue } from './localMedia'
import type { RoomInfo } from './protocol'
import { audioContext, useAudioLevel } from './useAudioLevel'
import { Screen } from './Gates'

function Preview({ track }: { track: MediaStreamTrack }) {
  const ref = useRef<HTMLVideoElement>(null)
  const stream = useMemo(() => new MediaStream([track]), [track])
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.srcObject = stream
    void el.play().catch(() => undefined)
  }, [stream])
  return <video ref={ref} autoPlay playsInline muted className="size-full -scale-x-100 object-cover" aria-label="Your camera preview" />
}

function MicMeter({ level, active }: { level: number; active: boolean }) {
  const bars = 14
  const lit = active ? Math.round(level * bars) : 0
  return (
    <div className="flex items-center gap-2.5">
      <Mic className="size-4 shrink-0 text-ink-3" aria-hidden />
      <div role="meter" aria-label="Microphone level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level * 100)} className="flex h-3 flex-1 items-end gap-[3px]">
        {Array.from({ length: bars }, (_, i) => (
          <span key={i} className={cn('h-full flex-1 rounded-sm transition-colors duration-75', i < lit ? 'bg-dawn' : 'bg-line')} />
        ))}
      </div>
      <span className="w-24 shrink-0 text-right text-[12.5px] text-ink-3">{active ? (level > 0.08 ? 'We hear you' : 'Say something') : 'Mic is off'}</span>
    </div>
  )
}

function Issue({ kind, issue, onRetry }: { kind: 'mic' | 'cam'; issue: MediaIssue; onRetry: () => void }) {
  const retryable = issue !== 'insecure' && issue !== 'unsupported'
  return (
    <div role="alert" className="flex items-start gap-3 rounded-[var(--radius-control)] border border-warn/40 bg-warn-soft px-3.5 py-3 text-[13.5px] text-ink">
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warn-text" aria-hidden />
      <p className="flex-1">{ISSUE_TEXT[kind][issue]}</p>
      {retryable && (
        <Button size="sm" variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

/** Check camera and mic, pick devices and a display name before joining. */
export function Lobby({ info, media, name, setName, onJoin }: { info: RoomInfo; media: LocalMedia; name: string; setName: (v: string) => void; onJoin: () => void }) {
  const m = useLocalMedia(media)
  const level = useAudioLevel(m.audioTrack, m.micOn)
  const now = useNow(30000)
  const sessions = useMeet((s) => s.sessions)
  const mode = useRealtimeStatus((s) => s.mode)
  const [error, setError] = useState('')
  const room = info.room
  const meta = KIND_META[room.kind]
  const micOn = m.micOn && !!m.audioTrack
  const camOn = m.camOn && !!m.videoTrack

  const current = sessions
    .filter((s) => s.roomId === room.id)
    .map((s) => ({ s, t: sessionTiming(s, now) }))
    .find(({ t }) => t === 'live' || t === 'soon')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    audioContext()
    if (!name.trim()) return setError('Enter the name others will see on your video.')
    onJoin()
  }

  return (
    <Screen wide>
      <div className="grid grid-cols-1 w-full gap-8 py-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center" onPointerDown={() => audioContext()}>
        <div className="flex flex-col gap-3">
          <div className="on-dark relative aspect-video overflow-hidden rounded-[var(--radius-showcase)] bg-chrome text-white">
            {camOn && m.videoTrack ? (
              <Preview track={m.videoTrack} />
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-3 px-6 text-center">
                <Avatar name={name || '?'} size={72} color={nameColor(name)} />
                <p className="text-[13.5px] text-white/65">{m.starting ? 'Starting your camera…' : m.camIssue ? 'Camera unavailable' : 'Your camera is off'}</p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-3 p-4">
              <button
                type="button"
                onClick={() => void media.setMicOn(!micOn)}
                aria-pressed={!micOn}
                aria-label={micOn ? 'Turn microphone off' : 'Turn microphone on'}
                title={micOn ? 'Turn microphone off' : 'Turn microphone on'}
                className={cn('grid size-12 place-items-center rounded-full transition-colors', micOn ? 'bg-white/15 hover:bg-white/25' : 'bg-critical hover:bg-critical/85')}
              >
                {micOn ? <Mic className="size-5" /> : <MicOff className="size-5" />}
              </button>
              <button
                type="button"
                onClick={() => void media.setCamOn(!camOn)}
                aria-pressed={!camOn}
                aria-label={camOn ? 'Turn camera off' : 'Turn camera on'}
                title={camOn ? 'Turn camera off' : 'Turn camera on'}
                className={cn('grid size-12 place-items-center rounded-full transition-colors', camOn ? 'bg-white/15 hover:bg-white/25' : 'bg-critical hover:bg-critical/85')}
              >
                {camOn ? <Video className="size-5" /> : <VideoOff className="size-5" />}
              </button>
            </div>
          </div>
          <MicMeter level={level} active={micOn} />
        </div>

        <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
          <div>
            <h1 className="heading text-[28px] text-ink sm:text-[32px]">{room.name}</h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-[13.5px] text-ink-3">
              <meta.icon className="size-4" aria-hidden />
              {meta.label} room, hosted by {room.ownerName}
            </p>
            {room.description && <p className="mt-2 text-[14.5px] text-ink-2">{room.description}</p>}
            {current && (
              <p className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-l-2 border-dawn pl-3 text-[13.5px] text-ink-2">
                {current.t === 'live' ? <LiveMarker /> : <span className="font-medium text-ink">Starting soon</span>}
                <span className="tnum">
                  {current.s.title}, {fmtTime(current.s.start)} to {fmtTime(current.s.end)}
                </span>
              </p>
            )}
          </div>

          <Field label="Your name" hint="Shown on your video and next to your messages." error={error || undefined}>
            {(id) => (
              <Input
                id={id}
                value={name}
                maxLength={60}
                onChange={(e) => {
                  setName(e.target.value)
                  if (error) setError('')
                }}
                aria-invalid={!!error}
                autoComplete="name"
              />
            )}
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Microphone">
              {(id) => (
                <Select id={id} value={m.micId} onChange={(e) => void media.selectMic(e.target.value)} disabled={!m.mics.length}>
                  {m.mics.length === 0 && <option value="">{m.micIssue ? 'No microphone available' : 'Default microphone'}</option>}
                  {m.mics.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Camera">
              {(id) => (
                <Select id={id} value={m.camId} onChange={(e) => void media.selectCam(e.target.value)} disabled={!m.cams.length}>
                  {m.cams.length === 0 && <option value="">{m.camIssue ? 'No camera available' : 'Default camera'}</option>}
                  {m.cams.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>

          {m.camIssue && <Issue kind="cam" issue={m.camIssue} onRetry={() => void media.setCamOn(true)} />}
          {m.micIssue && <Issue kind="mic" issue={m.micIssue} onRetry={() => void media.setMicOn(true)} />}

          <div className="flex flex-col gap-2">
            <Button type="submit" size="lg" disabled={m.starting} loading={m.starting}>
              {micOn || camOn ? 'Join room' : 'Join without camera and mic'}
            </Button>
            <p className="text-[12.5px] text-ink-3">
              {mode === 'local'
                ? 'You can meet with people in other tabs of this browser. Start the Daylinka server to meet across devices.'
                : 'Connected through the Daylinka server, so people on other devices can join.'}
            </p>
          </div>
          <ButtonLink to="/app/meet" variant="ghost" className="self-start">
            Back to Meet
          </ButtonLink>
        </form>
      </div>
    </Screen>
  )
}
