import { useState, type ReactNode } from 'react'
import { useNow } from '@/lib/hooks'
import { cn, fmtClock, minutesOfDay } from '@/lib/utils'

/**
 * The Daylinka day dial: a 24-hour clock with midnight at the bottom and noon at the top.
 * Each ring is one stream of the day (machines, bots, meetings, personal time).
 * Hovering an arc swaps the center readout for that item.
 */

export interface DialRing {
  name: string
  color: string
}

export interface DialItem {
  /** minutes from midnight */
  start: number
  /** minutes from midnight; end >= start + 1440 draws a full ring (always on) */
  end: number
  /** ring index, 0 = outermost */
  ring: number
  label: string
  detail?: string
}

const VB = 400
const C = VB / 2
const HOUR_R = 186
const SKY_R = 170
const RING_START = 150
const RING_STEP = 22
const STROKE = 13

function truncate(text: string, max: number) {
  return text.length > max ? text.slice(0, max - 1).trimEnd() + '…' : text
}

function point(r: number, mins: number) {
  const a = (mins / 1440) * Math.PI * 2 + Math.PI
  return [C + r * Math.sin(a), C - r * Math.cos(a)] as const
}

function arcPath(r: number, start: number, end: number) {
  const span = Math.min(1439.9, Math.max(0.5, end - start))
  const [x1, y1] = point(r, start)
  const [x2, y2] = point(r, start + span)
  return `M${x1},${y1}A${r},${r} 0 ${span > 720 ? 1 : 0} 1 ${x2},${y2}`
}

/** Night (midnight) to dawn (noon) color for each hour of the sky band. */
function skyColor(hour: number) {
  const t = 1 - Math.abs(12 - hour) / 12 // 0 at midnight, 1 at noon
  const from = [27, 42, 107] // night
  const to = [242, 169, 59] // dawn
  const eased = Math.pow(t, 1.6)
  const c = from.map((f, i) => Math.round(f + (to[i]! - f) * eased))
  return `rgb(${c.join(',')})`
}

export function DayDial({
  items,
  rings,
  className,
  showLegend = true,
  caption,
  dark = false,
  animate = true,
}: {
  items: DialItem[]
  rings: DialRing[]
  className?: string
  showLegend?: boolean
  caption?: ReactNode
  dark?: boolean
  animate?: boolean
}) {
  const now = useNow(15000)
  const [active, setActive] = useState<DialItem | null>(null)
  const nowMins = minutesOfDay(now)
  const [hx, hy] = point(SKY_R + 2, nowMins)
  const [hx0, hy0] = point(64, nowMins)
  const upcoming = items
    .filter((i) => i.end - i.start < 1440 && i.start > nowMins)
    .sort((a, b) => a.start - b.start)[0]

  const ink = dark ? '#ffffff' : 'var(--color-ink)'
  const muted = dark ? 'rgba(255,255,255,0.6)' : 'var(--color-ink-3)'
  const track = dark ? 'rgba(255,255,255,0.08)' : 'var(--color-line-soft)'

  return (
    <figure className={cn('flex flex-col items-center', className)}>
      <svg viewBox={`0 0 ${VB} ${VB}`} className="w-full max-w-[520px]" role="img" aria-label="24-hour view of today's schedule">
        {/* sky band: one segment per hour, night at the bottom, day at the top */}
        {Array.from({ length: 24 }, (_, h) => (
          <path key={h} d={arcPath(SKY_R, h * 60 + 3, h * 60 + 57)} stroke={skyColor(h + 0.5)} strokeWidth={4} fill="none" strokeLinecap="round" />
        ))}

        {/* hour labels */}
        {Array.from({ length: 24 }, (_, h) => {
          const [x, y] = point(HOUR_R, h * 60)
          const major = h % 6 === 0
          if (h % 3 !== 0) {
            const [tx, ty] = point(HOUR_R, h * 60)
            return <circle key={h} cx={tx} cy={ty} r={1.4} fill={muted} />
          }
          return (
            <text
              key={h}
              x={x}
              y={y}
              dy="0.35em"
              textAnchor="middle"
              className="tnum"
              style={{ fontSize: major ? 13 : 10.5, fontWeight: major ? 650 : 500, fontStretch: '78%' }}
              fill={major ? ink : muted}
            >
              {String(h).padStart(2, '0')}
            </text>
          )
        })}

        {/* ring tracks */}
        {rings.map((ring, i) => (
          <circle key={ring.name} cx={C} cy={C} r={RING_START - i * RING_STEP} fill="none" stroke={track} strokeWidth={STROKE} />
        ))}

        {/* items */}
        {items.map((item, idx) => {
          const ring = rings[item.ring]
          if (!ring) return null
          const r = RING_START - item.ring * RING_STEP
          const full = item.end - item.start >= 1440
          const isActive = active === item
          const dim = active !== null && !isActive
          const common = {
            stroke: ring.color,
            strokeWidth: isActive ? STROKE + 3 : STROKE,
            fill: 'none',
            opacity: dim ? 0.35 : 1,
            onMouseEnter: () => setActive(item),
            onMouseLeave: () => setActive(null),
            onFocus: () => setActive(item),
            onBlur: () => setActive(null),
            tabIndex: 0,
            'aria-label': `${item.label}, ${full ? 'all day' : `${fmtClock(item.start)} to ${fmtClock(item.end)}`}`,
            style: animate ? { animation: `dial-draw 900ms ${120 + item.ring * 140 + idx * 25}ms cubic-bezier(.2,.7,.2,1) both` } : undefined,
            className: 'cursor-pointer outline-none transition-[stroke-width,opacity] duration-150',
            pathLength: 1,
            strokeDasharray: 1,
          }
          return full ? (
            <circle key={idx} cx={C} cy={C} r={r} {...common} transform={`rotate(90 ${C} ${C})`} />
          ) : (
            <path key={idx} d={arcPath(r, item.start, item.end)} strokeLinecap="butt" {...common} />
          )
        })}

        {/* now hand */}
        <line x1={hx0} y1={hy0} x2={hx} y2={hy} stroke="var(--color-dawn)" strokeWidth={2.5} strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={6} fill="var(--color-dawn)" stroke={dark ? 'var(--color-night-deep)' : 'var(--color-surface)'} strokeWidth={2.5} />

        {/* center readout */}
        <g aria-live="polite">
          {active ? (
            <>
              <text x={C} y={C - 12} textAnchor="middle" fill={ink} style={{ fontSize: 14, fontWeight: 650 }}>
                {truncate(active.label, 18)}
              </text>
              <text x={C} y={C + 10} textAnchor="middle" fill={muted} className="tnum" style={{ fontSize: 12.5 }}>
                {active.end - active.start >= 1440 ? 'Always on, 24×7' : `${fmtClock(active.start)}–${fmtClock(active.end)}`}
              </text>
              {active.detail && (
                <text x={C} y={C + 28} textAnchor="middle" fill={muted} style={{ fontSize: 11.5 }}>
                  {truncate(active.detail, 22)}
                </text>
              )}
            </>
          ) : (
            <>
              <text x={C} y={C + 4} textAnchor="middle" fill={ink} className="tnum" style={{ fontSize: 46, fontWeight: 700, fontStretch: '76%', letterSpacing: '-0.02em' }}>
                {fmtClock(nowMins)}
              </text>
              <text x={C} y={C + 26} textAnchor="middle" fill={muted} className="tnum" style={{ fontSize: 11.5 }}>
                {upcoming ? `Next at ${fmtClock(upcoming.start)}` : 'Nothing else today'}
              </text>
              {upcoming && (
                <text x={C} y={C + 42} textAnchor="middle" fill={ink} style={{ fontSize: 11.5, fontWeight: 550 }}>
                  {truncate(upcoming.label, 18)}
                </text>
              )}
            </>
          )}
        </g>
        <style>{`@keyframes dial-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }`}</style>
      </svg>
      {(showLegend || caption) && (
        <figcaption className="mt-4 flex w-full flex-col items-center gap-2">
          {showLegend && (
            <ul className={cn('flex flex-wrap justify-center gap-x-5 gap-y-1.5 text-[13px]', dark ? 'text-white/75' : 'text-ink-2')}>
              {rings.map((r, i) => (
                <li key={r.name} className="flex items-center gap-2">
                  <span className="inline-block h-[10px] w-[10px] rounded-full border-2" style={{ borderColor: r.color }} aria-hidden />
                  <span>
                    {r.name}
                    <span className={cn('ml-1', dark ? 'text-white/65' : 'text-ink-3')}>{['outer ring', '2nd ring', '3rd ring', 'inner ring'][i]}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

/** Standard ring set used across the product. */
export const DIAL_RINGS: DialRing[] = [
  { name: 'Cloud PCs', color: '#6250d6' },
  { name: 'Bot runs', color: '#eb6834' },
  { name: 'Meetings & classes', color: '#2a78d6' },
  { name: 'Focus & habits', color: '#1baf7a' },
]
