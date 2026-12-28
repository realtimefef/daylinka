import { useEffect, useRef, useState } from 'react'

let shared: AudioContext | null = null

/** One AudioContext for every meter in the tab. Resumes it, since browsers start it suspended. */
export function audioContext() {
  if (!shared) shared = new AudioContext()
  if (shared.state === 'suspended') void shared.resume().catch(() => undefined)
  return shared
}

function useAnalyser(track: MediaStreamTrack | null, active: boolean, onLevel: (level: number) => void) {
  const cb = useRef(onLevel)
  useEffect(() => {
    cb.current = onLevel
  }, [onLevel])

  useEffect(() => {
    if (!track || !active || track.readyState === 'ended' || typeof AudioContext === 'undefined') {
      cb.current(0)
      return
    }
    const ctx = audioContext()
    let source: MediaStreamAudioSourceNode
    try {
      source = ctx.createMediaStreamSource(new MediaStream([track]))
    } catch {
      return
    }
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 512
    analyser.smoothingTimeConstant = 0.5
    source.connect(analyser)
    const buf = new Uint8Array(analyser.fftSize)
    let raf = 0
    let last = 0
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick)
      if (t - last < 70) return
      last = t
      analyser.getByteTimeDomainData(buf)
      let sum = 0
      for (let i = 0; i < buf.length; i++) {
        const x = (buf[i]! - 128) / 128
        sum += x * x
      }
      cb.current(Math.min(1, Math.sqrt(sum / buf.length) * 4.5))
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      source.disconnect()
      analyser.disconnect()
    }
  }, [track, active])
}

/** Microphone level from 0 to 1, about 14 times a second. */
export function useAudioLevel(track: MediaStreamTrack | null, active = true) {
  const [level, setLevel] = useState(0)
  useAnalyser(track, active, setLevel)
  return level
}

/** True while someone is talking. Only re-renders when that changes. */
export function useSpeaking(track: MediaStreamTrack | null, active = true) {
  const [speaking, setSpeaking] = useState(false)
  const quietSince = useRef(0)
  useAnalyser(track, active, (level) => {
    const now = performance.now()
    if (level > 0.12) {
      quietSince.current = 0
      setSpeaking(true)
    } else if (!quietSince.current) quietSince.current = now
    else if (now - quietSince.current > 500) setSpeaking(false)
  })
  return speaking
}
