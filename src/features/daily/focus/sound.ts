/**
 * Short chime made with WebAudio, so no audio file ships with the app.
 * Browsers only allow sound after a user gesture, so call `unlockAudio` from a click.
 */
let ctx: AudioContext | null = null

function context() {
  if (ctx) return ctx
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  try {
    ctx = new Ctor()
  } catch {
    ctx = null
  }
  return ctx
}

export function unlockAudio() {
  const c = context()
  if (c && c.state === 'suspended') void c.resume().catch(() => undefined)
}

/** Rising two-note chime when focus ends, falling when a break ends. */
export function beep(kind: 'focus' | 'break' = 'focus') {
  const c = context()
  if (!c) return
  try {
    if (c.state === 'suspended') void c.resume().catch(() => undefined)
    const notes = kind === 'focus' ? [784, 1046.5] : [880, 659.3]
    notes.forEach((freq, i) => {
      const osc = c.createOscillator()
      const gain = c.createGain()
      const t = c.currentTime + i * 0.2
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32)
      osc.connect(gain)
      gain.connect(c.destination)
      osc.start(t)
      osc.stop(t + 0.34)
    })
  } catch {
    // Sound is a nicety; the toast still tells the user the phase ended
  }
}
