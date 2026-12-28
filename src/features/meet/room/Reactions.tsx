import { REACTIONS } from './ControlBar'
import { useLive } from './liveStore'

const KEYFRAMES = `
@keyframes kairo-reaction-float {
  0% { transform: translateY(16px) scale(0.85); opacity: 0; }
  12% { transform: translateY(0) scale(1); opacity: 1; }
  75% { opacity: 1; }
  100% { transform: translateY(-180px); opacity: 0; }
}
`

/** Reactions float up from the bottom of the stage for a few seconds. Static when motion is reduced. */
export function Reactions() {
  const reactions = useLive((s) => s.reactions)
  return (
    <div className="pointer-events-none absolute bottom-3 left-3 z-20 flex flex-col-reverse items-start gap-1.5" aria-live="polite">
      <style>{KEYFRAMES}</style>
      {reactions.map((r, i) => (
        <div
          key={r.id}
          className="flex items-center gap-2 rounded-full bg-black/55 py-1 pl-1.5 pr-3 motion-safe:animate-[kairo-reaction-float_2.8s_ease-out_forwards]"
          style={{ marginLeft: (i % 3) * 18 }}
        >
          <span className="text-[26px] leading-none" role="img" aria-label={REACTIONS.find((x) => x.emoji === r.emoji)?.name ?? 'Reaction'}>
            {r.emoji}
          </span>
          <span className="text-[12.5px] text-white">{r.name}</span>
        </div>
      ))}
    </div>
  )
}
