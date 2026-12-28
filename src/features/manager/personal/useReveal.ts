import { useCallback, useEffect, useRef, useState } from 'react'

/** Ids whose secret is shown. Each one hides itself again after `hideAfterMs`. */
export function useReveal(hideAfterMs = 30_000) {
  const [shown, setShown] = useState<ReadonlySet<string>>(() => new Set())
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())

  const hide = useCallback((id: string) => {
    const timer = timers.current.get(id)
    if (timer) clearTimeout(timer)
    timers.current.delete(id)
    setShown((prev) => {
      if (!prev.has(id)) return prev
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }, [])

  const toggle = useCallback(
    (id: string) => {
      if (timers.current.has(id)) {
        hide(id)
        return
      }
      timers.current.set(
        id,
        setTimeout(() => hide(id), hideAfterMs),
      )
      setShown((prev) => new Set(prev).add(id))
    },
    [hide, hideAfterMs],
  )

  const hideAll = useCallback(() => {
    timers.current.forEach((timer) => clearTimeout(timer))
    timers.current.clear()
    setShown(new Set())
  }, [])

  useEffect(() => {
    const map = timers.current
    return () => map.forEach((timer) => clearTimeout(timer))
  }, [])

  return { shown, toggle, hideAll }
}
