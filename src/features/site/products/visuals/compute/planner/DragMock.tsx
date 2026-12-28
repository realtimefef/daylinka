import { Move } from 'lucide-react'
import { BLOCK_CATEGORIES, BLOCK_COLORS, BLOCK_LABELS } from '../catalog'
import { Card, Mock, Swatch } from '../kit'
import { BlockCard, Timeline, clock, h, type MockBlock } from './timeline'

const blocks: MockBlock[] = [
  { start: h(13), end: h(14), title: 'Review pull requests', category: 'focus', done: true },
  { start: h(16), end: h(16, 30), title: 'Client review: Fernhill', category: 'meeting' },
]

const dragged: MockBlock = { start: h(14, 15), end: h(15, 45), title: 'Write tests for checkout', category: 'focus' }

/** A block mid-drag on a 15-minute grid, with the empty slot below offering a new block. */
export function DragMock() {
  return (
    <Mock className="flex flex-col gap-3">
      <Card className="px-2 py-3">
        <Timeline from={h(13)} to={h(17)} row={58} blocks={blocks} quarterLines>
          {(y) => (
            <>
              <span className="absolute left-1 right-1 rounded-[6px] border-2 border-dashed border-line" style={{ top: y(h(14)), height: y(h(15, 30)) - y(h(14)) }} />
              <BlockCard b={dragged} top={y(dragged.start)} height={y(dragged.end) - y(dragged.start)} className="z-10 translate-x-1.5 shadow-[0_18px_36px_-14px_rgba(14,26,43,0.5)] ring-1 ring-night/30">
                <span className="absolute inset-x-0 bottom-0 flex h-2.5 cursor-ns-resize items-center justify-center">
                  <span className="h-1 w-8 rounded-full bg-night/50" />
                </span>
              </BlockCard>
              <span
                className="tnum absolute right-3 z-20 flex items-center gap-1 rounded-md bg-chrome px-2 py-1 text-[10.5px] font-medium text-white"
                style={{ top: y(dragged.start) - 12 }}
              >
                <Move className="size-3" />
                {clock(dragged.start)} to {clock(dragged.end)}
              </span>
              <span
                className="tnum absolute left-1 right-1 flex items-center rounded-md border border-dashed border-night/50 bg-night-soft/40 px-2 text-[10.5px] text-night"
                style={{ top: y(h(16, 30)) + 2, height: y(h(17)) - y(h(16, 30)) - 4 }}
              >
                Plan a block at 16:30
              </span>
            </>
          )}
        </Timeline>
      </Card>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 px-1 text-[11.5px] text-ink-2">
        {BLOCK_CATEGORIES.map((c) => (
          <li key={c} className="flex items-center gap-1.5">
            <Swatch color={BLOCK_COLORS[c]} />
            {BLOCK_LABELS[c]}
          </li>
        ))}
      </ul>
    </Mock>
  )
}
