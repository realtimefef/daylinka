import { useEffect, useState } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemeMode = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

interface ThemeState {
  mode: ThemeMode
  setMode: (mode: ThemeMode) => void
}

const media = () => window.matchMedia('(prefers-color-scheme: dark)')

export function resolveTheme(mode: ThemeMode): ResolvedTheme {
  return mode === 'system' ? (media().matches ? 'dark' : 'light') : mode
}

export function applyTheme(mode: ThemeMode) {
  const resolved = resolveTheme(mode)
  document.documentElement.dataset.theme = resolved
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#0b1324' : '#1b2a6b')
}

export const useTheme = create<ThemeState>()(
  persist(
    (set) => ({
      mode: 'system',
      setMode: (mode) => {
        set({ mode })
        applyTheme(mode)
      },
    }),
    { name: 'kairo:theme' },
  ),
)

/** Call once at startup: applies the saved theme and follows OS changes in "system" mode. */
export function initTheme() {
  applyTheme(useTheme.getState().mode)
  media().addEventListener('change', () => {
    if (useTheme.getState().mode === 'system') applyTheme('system')
  })
}

/** The theme actually on screen, for components that need it in JS (code editor, canvas). */
export function useResolvedTheme(): ResolvedTheme {
  const mode = useTheme((s) => s.mode)
  const [resolved, setResolved] = useState<ResolvedTheme>(() => resolveTheme(mode))
  useEffect(() => {
    setResolved(resolveTheme(mode))
    const mq = media()
    const onChange = () => setResolved(resolveTheme(useTheme.getState().mode))
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [mode])
  return resolved
}
