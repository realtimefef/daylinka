import type { ReactNode } from 'react'
import { fitScreen, useElementSize, type ResolutionId, type Size } from './resolution'

/**
 * The streamed screen. Lays the desktop out at its logical resolution and scales it
 * to the space available, centered with letterboxing.
 */
export function Screen({ resolution, children }: { resolution: ResolutionId; children: (size: Size, scale: number) => ReactNode }) {
  const [ref, box] = useElementSize<HTMLDivElement>()
  const fit = fitScreen(resolution, box)
  const shownW = fit.w * fit.scale
  const shownH = fit.h * fit.scale

  return (
    <div ref={ref} className="relative min-h-0 flex-1 overflow-hidden bg-chrome">
      {box.w > 0 && box.h > 0 && (
        <div
          className="absolute overflow-hidden"
          style={{ left: Math.max(0, (box.w - shownW) / 2), top: Math.max(0, (box.h - shownH) / 2), width: shownW, height: shownH }}
        >
          <div
            className="relative"
            style={{ width: fit.w, height: fit.h, transform: fit.scale === 1 ? undefined : `scale(${fit.scale})`, transformOrigin: '0 0' }}
          >
            {children({ w: fit.w, h: fit.h }, fit.scale)}
          </div>
        </div>
      )}
    </div>
  )
}
