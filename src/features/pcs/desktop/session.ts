import { useCallback, useEffect, useState } from 'react'
import { toast } from '@/components/ui'
import { estimateLatency } from '@/store/compute'
import { useInterval } from '@/lib/hooks'

/** Round trip to the machine, jittering around the region estimate like a live connection. */
export function useLatency(region: string, live: boolean) {
  const base = estimateLatency(region)
  const sample = useCallback(() => Math.max(2, Math.round(base * (0.88 + Math.random() * 0.3) + Math.random() * 3)), [base])
  const [ms, setMs] = useState(sample)
  useInterval(() => setMs(sample()), live ? 2000 : null)
  return ms
}

export function latencyQuality(ms: number) {
  if (ms < 60) return 'Good connection'
  if (ms < 140) return 'Fair connection'
  return 'Slow connection'
}

/** Browser fullscreen for the whole session page. */
export function useFullscreen() {
  const [active, setActive] = useState(() => !!document.fullscreenElement)
  const supported = typeof document.documentElement.requestFullscreen === 'function' && document.fullscreenEnabled !== false

  useEffect(() => {
    const onChange = () => setActive(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  // Leave fullscreen when the session closes
  useEffect(
    () => () => {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
    },
    [],
  )

  const toggle = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      toast('Fullscreen isn’t available', { tone: 'error', description: 'Your browser blocked it. Try again, or use your browser’s own fullscreen key.' })
    }
  }, [])

  return { active, supported, toggle }
}
