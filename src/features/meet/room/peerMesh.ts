import type { PeerSignal } from './protocol'

/**
 * WebRTC mesh: one RTCPeerConnection per remote participant, using the "perfect negotiation"
 * pattern so either side can add or change tracks at any time without coordinating.
 * The polite side (lower client id) rolls back its own offer when offers collide.
 */

const RTC_CONFIG: RTCConfiguration = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }

export type MediaKind = 'audio' | 'video'

export interface RemoteMedia {
  audio: MediaStreamTrack | null
  video: MediaStreamTrack | null
  /** The video track is delivering frames */
  videoLive: boolean
  connection: RTCPeerConnectionState
}

class PeerLink {
  readonly pc: RTCPeerConnection
  private makingOffer = false
  private ignoreOffer = false
  private answerPending = false
  private queue: Promise<void> = Promise.resolve()
  private senders: Partial<Record<MediaKind, RTCRtpSender>> = {}
  remote: { audio: MediaStreamTrack | null; video: MediaStreamTrack | null } = { audio: null, video: null }

  constructor(
    readonly peerId: string,
    private selfId: () => string,
    private send: (signal: PeerSignal) => void,
    private changed: () => void,
    private outStream: MediaStream,
  ) {
    const pc = new RTCPeerConnection(RTC_CONFIG)
    this.pc = pc
    pc.onnegotiationneeded = async () => {
      try {
        this.makingOffer = true
        await pc.setLocalDescription()
        const d = pc.localDescription
        if (d) this.send({ description: { type: d.type, sdp: d.sdp } })
      } catch (err) {
        console.warn('[meet] could not create an offer', err)
      } finally {
        this.makingOffer = false
      }
    }
    pc.onicecandidate = ({ candidate }) => {
      if (candidate) this.send({ candidate: candidate.toJSON() })
    }
    pc.ontrack = ({ track }) => {
      const kind = track.kind as MediaKind
      const current = this.remote[kind]
      // Prefer a track that is actually delivering media if more than one arrives for a kind
      if (!current || current.muted || current.readyState === 'ended') this.remote = { ...this.remote, [kind]: track }
      track.onunmute = () => {
        this.remote = { ...this.remote, [kind]: track }
        this.changed()
      }
      track.onmute = () => this.changed()
      track.onended = () => this.changed()
      this.changed()
    }
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed') pc.restartIce()
      this.changed()
    }
  }

  setTrack(kind: MediaKind, track: MediaStreamTrack | null) {
    if (this.pc.signalingState === 'closed') return
    const sender = this.senders[kind]
    if (sender) {
      if (sender.track !== track) sender.replaceTrack(track).catch((err) => console.warn('[meet] replaceTrack failed', err))
      return
    }
    if (!track) return
    try {
      this.senders[kind] = this.pc.addTrack(track, this.outStream)
    } catch (err) {
      console.warn('[meet] addTrack failed', err)
    }
  }

  handle(signal: PeerSignal) {
    this.queue = this.queue.then(() => this.process(signal)).catch((err) => console.warn('[meet] signaling error', err))
  }

  private async process({ description, candidate }: PeerSignal) {
    const pc = this.pc
    if (pc.signalingState === 'closed') return
    if (description) {
      const polite = this.selfId() < this.peerId
      const ready = !this.makingOffer && (pc.signalingState === 'stable' || this.answerPending)
      const collision = description.type === 'offer' && !ready
      this.ignoreOffer = !polite && collision
      if (this.ignoreOffer) return
      this.answerPending = description.type === 'answer'
      await pc.setRemoteDescription(description)
      this.answerPending = false
      if (description.type === 'offer') {
        await pc.setLocalDescription()
        const d = pc.localDescription
        if (d) this.send({ description: { type: d.type, sdp: d.sdp } })
      }
    } else if (candidate) {
      try {
        await pc.addIceCandidate(candidate)
      } catch (err) {
        if (!this.ignoreOffer) throw err
      }
    }
  }

  snapshot(): RemoteMedia {
    const video = this.remote.video
    return {
      audio: this.remote.audio,
      video,
      videoLive: !!video && !video.muted && video.readyState === 'live',
      connection: this.pc.connectionState,
    }
  }

  close() {
    this.pc.onnegotiationneeded = null
    this.pc.onicecandidate = null
    this.pc.ontrack = null
    this.pc.onconnectionstatechange = null
    this.pc.close()
  }
}

export class PeerMesh {
  private links = new Map<string, PeerLink>()
  private tracks: Record<MediaKind, MediaStreamTrack | null> = { audio: null, video: null }
  private outStream = new MediaStream()

  constructor(
    private selfId: () => string,
    private sendSignal: (to: string, signal: PeerSignal) => void,
    private onChange: (media: Record<string, RemoteMedia>) => void,
  ) {}

  has(peerId: string) {
    return this.links.has(peerId)
  }

  ensure(peerId: string) {
    let link = this.links.get(peerId)
    if (!link) {
      link = new PeerLink(
        peerId,
        this.selfId,
        (signal) => this.sendSignal(peerId, signal),
        () => this.emit(),
        this.outStream,
      )
      this.links.set(peerId, link)
      link.setTrack('audio', this.tracks.audio)
      link.setTrack('video', this.tracks.video)
      this.emit()
    }
    return link
  }

  handle(from: string, signal: PeerSignal) {
    this.ensure(from).handle(signal)
  }

  remove(peerId: string) {
    const link = this.links.get(peerId)
    if (!link) return
    link.close()
    this.links.delete(peerId)
    this.emit()
  }

  /** Send this track (or nothing) to every peer, now and to peers who connect later. */
  setTrack(kind: MediaKind, track: MediaStreamTrack | null) {
    if (this.tracks[kind] === track) return
    this.tracks[kind] = track
    for (const link of this.links.values()) link.setTrack(kind, track)
  }

  closeAll() {
    for (const link of this.links.values()) link.close()
    this.links.clear()
    this.emit()
  }

  private emit() {
    const media: Record<string, RemoteMedia> = {}
    for (const [id, link] of this.links) media[id] = link.snapshot()
    this.onChange(media)
  }
}
