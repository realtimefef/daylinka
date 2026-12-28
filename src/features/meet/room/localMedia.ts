import { useSyncExternalStore } from 'react'

/**
 * Camera, microphone and screen share for this tab. A plain class so async device work never
 * reads stale React state; components read it with `useLocalMedia(media)`.
 */

export type MediaIssue = 'denied' | 'missing' | 'busy' | 'insecure' | 'unsupported' | 'unknown'

export interface DeviceOption {
  id: string
  label: string
}

export interface MediaSnapshot {
  audioTrack: MediaStreamTrack | null
  videoTrack: MediaStreamTrack | null
  screenTrack: MediaStreamTrack | null
  micOn: boolean
  camOn: boolean
  micIssue: MediaIssue | null
  camIssue: MediaIssue | null
  mics: DeviceOption[]
  cams: DeviceOption[]
  micId: string
  camId: string
  starting: boolean
}

const INITIAL: MediaSnapshot = {
  audioTrack: null,
  videoTrack: null,
  screenTrack: null,
  micOn: false,
  camOn: false,
  micIssue: null,
  camIssue: null,
  mics: [],
  cams: [],
  micId: '',
  camId: '',
  starting: true,
}

function issueOf(err: unknown): MediaIssue {
  const name = err instanceof DOMException || err instanceof Error ? err.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError') return 'denied'
  if (name === 'NotFoundError' || name === 'OverconstrainedError' || name === 'DevicesNotFoundError') return 'missing'
  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') return 'busy'
  return 'unknown'
}

function unavailableIssue(): MediaIssue {
  return window.isSecureContext ? 'unsupported' : 'insecure'
}

const audioConstraints = (id: string): MediaTrackConstraints => ({
  ...(id ? { deviceId: { exact: id } } : {}),
  echoCancellation: true,
  noiseSuppression: true,
  autoGainControl: true,
})

const videoConstraints = (id: string): MediaTrackConstraints => ({
  ...(id ? { deviceId: { exact: id } } : { facingMode: 'user' }),
  width: { ideal: 1280 },
  height: { ideal: 720 },
  frameRate: { ideal: 24, max: 30 },
})

export const ISSUE_TEXT: Record<'mic' | 'cam', Record<MediaIssue, string>> = {
  cam: {
    denied: 'Camera access is blocked. Allow it in your browser’s site settings, then try again. You can still join without video.',
    missing: 'No camera found. Connect one and try again, or join without video.',
    busy: 'Your camera is in use by another app. Close that app, then try again.',
    insecure: 'Cameras need a secure connection. Open Daylinka over https or on localhost.',
    unsupported: 'This browser can’t use a camera here. You can still join and use chat.',
    unknown: 'The camera didn’t start. Try again, or pick another camera.',
  },
  mic: {
    denied: 'Microphone access is blocked. Allow it in your browser’s site settings, then try again. You can still join and use chat.',
    missing: 'No microphone found. Connect one and try again, or join muted.',
    busy: 'Your microphone is in use by another app. Close that app, then try again.',
    insecure: 'Microphones need a secure connection. Open Daylinka over https or on localhost.',
    unsupported: 'This browser can’t use a microphone here. You can still join and use chat.',
    unknown: 'The microphone didn’t start. Try again, or pick another microphone.',
  },
}

export class LocalMedia {
  private snap: MediaSnapshot = INITIAL
  private listeners = new Set<() => void>()
  /** Bumped by start() and dispose(); async work from an older generation is discarded */
  private gen = 0
  private onDeviceChange = () => void this.refreshDevices()

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getSnapshot = () => this.snap

  private set(patch: Partial<MediaSnapshot>) {
    this.snap = { ...this.snap, ...patch }
    for (const l of this.listeners) l()
  }

  private get devices() {
    return typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined
  }

  async start() {
    const gen = ++this.gen
    this.set({ starting: true })
    const md = this.devices
    if (!md?.getUserMedia) {
      const issue = unavailableIssue()
      this.set({ micIssue: issue, camIssue: issue, starting: false })
      return
    }
    md.addEventListener('devicechange', this.onDeviceChange)
    let audio: MediaStreamTrack | null = null
    let video: MediaStreamTrack | null = null
    let micIssue: MediaIssue | null = null
    let camIssue: MediaIssue | null = null
    try {
      const stream = await md.getUserMedia({ audio: audioConstraints(this.snap.micId), video: videoConstraints(this.snap.camId) })
      audio = stream.getAudioTracks()[0] ?? null
      video = stream.getVideoTracks()[0] ?? null
    } catch {
      // Ask for each separately so a missing camera doesn't take the microphone down with it
      const [a, v] = await Promise.allSettled([
        md.getUserMedia({ audio: audioConstraints(this.snap.micId) }),
        md.getUserMedia({ video: videoConstraints(this.snap.camId) }),
      ])
      if (a.status === 'fulfilled') audio = a.value.getAudioTracks()[0] ?? null
      else micIssue = issueOf(a.reason)
      if (v.status === 'fulfilled') video = v.value.getVideoTracks()[0] ?? null
      else camIssue = issueOf(v.reason)
    }
    if (gen !== this.gen) {
      audio?.stop()
      video?.stop()
      return
    }
    this.watch(audio, 'audio')
    this.watch(video, 'video')
    this.set({ audioTrack: audio, videoTrack: video, micOn: !!audio, camOn: !!video, micIssue, camIssue, starting: false })
    await this.refreshDevices()
  }

  private watch(track: MediaStreamTrack | null, kind: 'audio' | 'video') {
    if (!track) return
    track.addEventListener('ended', () => {
      if (kind === 'audio' && this.snap.audioTrack === track) this.set({ audioTrack: null, micOn: false, micIssue: 'missing' })
      if (kind === 'video' && this.snap.videoTrack === track) this.set({ videoTrack: null, camOn: false, camIssue: 'missing' })
    })
  }

  async refreshDevices() {
    const md = this.devices
    if (!md?.enumerateDevices) return
    try {
      const list = await md.enumerateDevices()
      const pick = (kind: MediaDeviceKind, fallback: string) =>
        list
          .filter((d) => d.kind === kind && d.deviceId)
          .map((d, i) => ({ id: d.deviceId, label: d.label || `${fallback} ${i + 1}` }))
      const mics = pick('audioinput', 'Microphone')
      const cams = pick('videoinput', 'Camera')
      const micId = this.snap.audioTrack?.getSettings().deviceId ?? this.snap.micId
      const camId = this.snap.videoTrack?.getSettings().deviceId ?? this.snap.camId
      this.set({ mics, cams, micId: micId ?? '', camId: camId ?? '' })
    } catch {
      // Device labels are a nicety; the pickers fall back to defaults
    }
  }

  private async acquire(kind: 'audio' | 'video', deviceId: string): Promise<{ track: MediaStreamTrack | null; issue: MediaIssue | null }> {
    const md = this.devices
    if (!md?.getUserMedia) return { track: null, issue: unavailableIssue() }
    try {
      const stream = await md.getUserMedia(kind === 'audio' ? { audio: audioConstraints(deviceId) } : { video: videoConstraints(deviceId) })
      const track = (kind === 'audio' ? stream.getAudioTracks() : stream.getVideoTracks())[0] ?? null
      this.watch(track, kind)
      return { track, issue: null }
    } catch (err) {
      return { track: null, issue: issueOf(err) }
    }
  }

  /** Returns the problem when the microphone couldn't be turned on. */
  async setMicOn(on: boolean): Promise<MediaIssue | null> {
    const track = this.snap.audioTrack
    if (track) {
      track.enabled = on
      this.set({ micOn: on })
      return null
    }
    if (!on) {
      this.set({ micOn: false })
      return null
    }
    const gen = this.gen
    const { track: next, issue } = await this.acquire('audio', this.snap.micId)
    if (gen !== this.gen) {
      next?.stop()
      return null
    }
    this.set({ audioTrack: next, micOn: !!next, micIssue: issue })
    if (next) void this.refreshDevices()
    return issue
  }

  /** Turning the camera off releases it, so the camera light goes out. */
  async setCamOn(on: boolean): Promise<MediaIssue | null> {
    if (!on) {
      this.snap.videoTrack?.stop()
      this.set({ videoTrack: null, camOn: false })
      return null
    }
    if (this.snap.videoTrack) {
      this.set({ camOn: true })
      return null
    }
    const gen = this.gen
    const { track, issue } = await this.acquire('video', this.snap.camId)
    if (gen !== this.gen) {
      track?.stop()
      return null
    }
    this.set({ videoTrack: track, camOn: !!track, camIssue: issue })
    if (track) void this.refreshDevices()
    return issue
  }

  async selectMic(id: string) {
    this.set({ micId: id })
    if (!this.snap.audioTrack && !this.snap.micOn) return null
    const gen = this.gen
    const { track, issue } = await this.acquire('audio', id)
    if (gen !== this.gen) {
      track?.stop()
      return null
    }
    if (track) {
      track.enabled = this.snap.micOn
      this.snap.audioTrack?.stop()
      this.set({ audioTrack: track, micIssue: null })
    } else this.set({ micIssue: issue })
    return issue
  }

  async selectCam(id: string) {
    this.set({ camId: id })
    if (!this.snap.camOn) return null
    const gen = this.gen
    const { track, issue } = await this.acquire('video', id)
    if (gen !== this.gen) {
      track?.stop()
      return null
    }
    if (track) {
      this.snap.videoTrack?.stop()
      this.set({ videoTrack: track, camIssue: null })
    } else this.set({ camIssue: issue })
    return issue
  }

  /** Returns 'started', 'cancelled' (the person closed the picker) or 'failed'. */
  async startShare(): Promise<'started' | 'cancelled' | 'failed'> {
    const md = this.devices
    if (!md?.getDisplayMedia) return 'failed'
    try {
      const stream = await md.getDisplayMedia({ video: { frameRate: { ideal: 15, max: 30 } }, audio: false })
      const track = stream.getVideoTracks()[0]
      if (!track) return 'failed'
      if ('contentHint' in track) track.contentHint = 'detail'
      track.addEventListener('ended', () => {
        if (this.snap.screenTrack === track) this.set({ screenTrack: null })
      })
      this.snap.screenTrack?.stop()
      this.set({ screenTrack: track })
      return 'started'
    } catch (err) {
      return issueOf(err) === 'denied' ? 'cancelled' : 'failed'
    }
  }

  stopShare() {
    this.snap.screenTrack?.stop()
    this.set({ screenTrack: null })
  }

  dispose() {
    this.gen++
    this.devices?.removeEventListener('devicechange', this.onDeviceChange)
    this.snap.audioTrack?.stop()
    this.snap.videoTrack?.stop()
    this.snap.screenTrack?.stop()
    this.snap = { ...INITIAL, micId: this.snap.micId, camId: this.snap.camId }
    for (const l of this.listeners) l()
  }
}

export function useLocalMedia(media: LocalMedia) {
  return useSyncExternalStore(media.subscribe, media.getSnapshot)
}
