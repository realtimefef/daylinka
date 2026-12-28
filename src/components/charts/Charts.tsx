import { useMemo, useState, type ReactNode } from 'react'
import { useElementWidth } from '@/lib/hooks'
import { addDays, cn, dateKey } from '@/lib/utils'

/**
 * Chart kit. Rules (keep them when extending):
 * - categorical colors come from SERIES in fixed order, never cycled or ranked
 * - 2px lines, bars with 4px rounded data-ends and >= 2px gaps
 * - grid and axes recessive; text in ink tokens, never in series color
 * - every plotted chart has a hover tooltip; >= 2 series get a legend
 */
export const SERIES = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6', '#e34948'] as const

/** Sequential blue ramp, near-zero to max. */
export const RAMP = ['var(--color-line-soft)', '#cde2fb', '#86b6ef', '#3987e5', '#1c5cab', '#0d366b'] as const

function niceMax(max: number) {
  if (max <= 0) return 1
  const exp = Math.pow(10, Math.floor(Math.log10(max)))
  const f = max / exp
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10
  return nice * exp
}

/** Rounded y-range around the data, for measures where zero isn't meaningful (weight, temperature). */
function niceRange(lo: number, hi: number) {
  const span = Math.max(hi - lo, Math.abs(hi) * 0.02, 1e-6)
  const rough = span / 2
  const exp = Math.pow(10, Math.floor(Math.log10(rough)))
  const f = rough / exp
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * exp
  const min = Math.floor(lo / step) * step
  let max = Math.ceil(hi / step) * step
  if (max - min < step * 2) max = min + step * 2
  return { min, max }
}

/** Show every `every`-th label plus the last, skipping one that would crowd the last. */
function showLabel(i: number, n: number, every: number) {
  if (i === n - 1) return true
  return i % every === 0 && n - 1 - i >= Math.max(1, Math.ceil(every * 0.6))
}

function Tooltip({ x, y, children, containerWidth }: { x: number; y: number; children: ReactNode; containerWidth: number }) {
  const flip = x > containerWidth - 170
  return (
    <div
      className="pointer-events-none absolute z-10 min-w-[120px] rounded-lg border border-line bg-surface px-3 py-2 text-[12.5px] shadow-[0_8px_24px_-8px_rgba(14,26,43,0.3)]"
      style={{ left: flip ? undefined : x + 12, right: flip ? containerWidth - x + 12 : undefined, top: Math.max(0, y - 10) }}
    >
      {children}
    </div>
  )
}

export function Legend({ items, className }: { items: { name: string; color: string }[]; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-ink-2', className)}>
      {items.map((i) => (
        <li key={i.name} className="flex items-center gap-1.5">
          <span className="inline-block h-[3px] w-3 rounded-full" style={{ background: i.color }} aria-hidden />
          {i.name}
        </li>
      ))}
    </ul>
  )
}

export interface LineSeries {
  name: string
  values: number[]
  color?: string
}

export function LineChart({
  labels,
  series,
  height = 200,
  area = false,
  formatValue = (n) => String(Math.round(n)),
  yMax,
  yMin = 0,
  className,
  ariaLabel,
}: {
  labels: string[]
  series: LineSeries[]
  height?: number
  area?: boolean
  formatValue?: (n: number) => string
  yMax?: number
  /** Bottom of the scale. 'auto' fits the data range instead of starting at zero. */
  yMin?: number | 'auto'
  className?: string
  ariaLabel: string
}) {
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const pad = { top: 10, right: 8, bottom: 24, left: 40 }
  const innerW = Math.max(0, width - pad.left - pad.right)
  const innerH = height - pad.top - pad.bottom
  const all = series.flatMap((s) => s.values)
  const fitted = yMin === 'auto' && all.length ? niceRange(Math.min(...all), Math.max(...all)) : null
  const min = fitted ? fitted.min : typeof yMin === 'number' ? yMin : 0
  const max = yMax ?? (fitted ? fitted.max : niceMax(Math.max(1, ...all)))
  const n = labels.length
  const x = (i: number) => pad.left + (n <= 1 ? innerW / 2 : (i / (n - 1)) * innerW)
  const y = (v: number) => pad.top + innerH - ((v - min) / (max - min || 1)) * innerH
  const ticks = [0, 0.5, 1].map((t) => min + t * (max - min))
  const labelEvery = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(innerW / 64))))
  const colored = series.map((s, i) => ({ ...s, color: s.color ?? SERIES[i % SERIES.length]! }))

  return (
    <div className={cn('w-full', className)}>
      {colored.length > 1 && <Legend className="mb-3" items={colored} />}
      <div ref={ref} className="relative w-full" style={{ height }}>
        {width > 0 && (
          <svg width={width} height={height} role="img" aria-label={ariaLabel} className="block overflow-visible">
            {ticks.map((t) => (
              <g key={t}>
                <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} stroke="var(--color-line-soft)" />
                <text x={pad.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="tnum fill-ink-3 text-[11px]">
                  {formatValue(t)}
                </text>
              </g>
            ))}
            {labels.map((l, i) =>
              showLabel(i, n, labelEvery) ? (
                <text key={i} x={x(i)} y={height - 6} textAnchor="middle" className="fill-ink-3 text-[11px]">
                  {l}
                </text>
              ) : null,
            )}
            {colored.map((s) => {
              const d = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join('')
              return (
                <g key={s.name}>
                  {area && colored.length === 1 && (
                    <path d={`${d}L${x(n - 1)},${y(min)}L${x(0)},${y(min)}Z`} fill={s.color} opacity={0.1} />
                  )}
                  <path d={d} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                </g>
              )
            })}
            {hover !== null && (
              <g>
                <line x1={x(hover)} x2={x(hover)} y1={pad.top} y2={pad.top + innerH} stroke="var(--color-ink-3)" strokeDasharray="3 3" />
                {colored.map((s) => (
                  <circle key={s.name} cx={x(hover)} cy={y(s.values[hover] ?? 0)} r={4.5} fill={s.color} stroke="var(--color-surface)" strokeWidth={2} />
                ))}
              </g>
            )}
            <rect
              x={pad.left}
              y={pad.top}
              width={innerW}
              height={innerH}
              fill="transparent"
              onMouseMove={(e) => {
                const rect = (e.currentTarget as SVGRectElement).getBoundingClientRect()
                const rel = (e.clientX - rect.left) / Math.max(1, rect.width)
                setHover(Math.round(rel * (n - 1)))
              }}
              onMouseLeave={() => setHover(null)}
            />
          </svg>
        )}
        {hover !== null && (
          <Tooltip x={x(hover)} y={pad.top} containerWidth={width}>
            <p className="mb-1 font-medium text-ink">{labels[hover]}</p>
            {colored.map((s) => (
              <p key={s.name} className="flex items-center justify-between gap-4 text-ink-2">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-[3px] w-2.5 rounded-full" style={{ background: s.color }} />
                  {s.name}
                </span>
                <span className="tnum font-medium text-ink">{formatValue(s.values[hover] ?? 0)}</span>
              </p>
            ))}
          </Tooltip>
        )}
      </div>
    </div>
  )
}

export interface BarDatum {
  label: string
  value: number
  color?: string
  /** Optional longer text for the tooltip */
  detail?: string
}

function roundedTopBar(x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h)
  if (h <= 0) return ''
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`
}

export function BarChart({
  data,
  height = 200,
  formatValue = (n) => String(Math.round(n)),
  color = SERIES[0],
  className,
  ariaLabel,
  yMax,
}: {
  data: BarDatum[]
  height?: number
  formatValue?: (n: number) => string
  color?: string
  className?: string
  ariaLabel: string
  yMax?: number
}) {
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const pad = { top: 10, right: 4, bottom: 24, left: 40 }
  const innerW = Math.max(0, width - pad.left - pad.right)
  const innerH = height - pad.top - pad.bottom
  const max = yMax ?? niceMax(Math.max(1, ...data.map((d) => d.value)))
  const band = data.length ? innerW / data.length : 0
  const barW = Math.max(2, Math.min(40, band * 0.62))
  const y = (v: number) => pad.top + innerH - (v / max) * innerH
  const labelEvery = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(innerW / 44))))

  return (
    <div ref={ref} className={cn('relative w-full', className)} style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={ariaLabel} className="block">
          {[0, 0.5, 1].map((t) => (
            <g key={t}>
              <line x1={pad.left} x2={width - pad.right} y1={y(t * max)} y2={y(t * max)} stroke="var(--color-line-soft)" />
              <text x={pad.left - 8} y={y(t * max)} dy="0.32em" textAnchor="end" className="tnum fill-ink-3 text-[11px]">
                {formatValue(t * max)}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const cx = pad.left + band * i + band / 2
            const h = Math.max(0, innerH - (y(d.value) - pad.top))
            return (
              <g key={d.label + i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                <rect x={pad.left + band * i} y={pad.top} width={band} height={innerH} fill={hover === i ? 'color-mix(in oklab, var(--color-ink) 5%, transparent)' : 'transparent'} />
                <path d={roundedTopBar(cx - barW / 2, y(d.value), barW, h, 4)} fill={d.color ?? color} />
                {showLabel(i, data.length, labelEvery) && (
                  <text x={cx} y={height - 6} textAnchor="middle" className="fill-ink-3 text-[11px]">
                    {d.label}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      )}
      {hover !== null && data[hover] && (
        <Tooltip x={pad.left + band * hover + band / 2} y={y(data[hover]!.value) - 10} containerWidth={width}>
          <p className="font-medium text-ink">{data[hover]!.detail ?? data[hover]!.label}</p>
          <p className="tnum text-ink-2">{formatValue(data[hover]!.value)}</p>
        </Tooltip>
      )}
    </div>
  )
}

/** Tiny trend line for tables and tiles. Decorative trend only: pair with the number it summarizes. */
export function Sparkline({ values, color = SERIES[0], height = 28, className }: { values: number[]; color?: string; height?: number; className?: string }) {
  const max = Math.max(1, ...values)
  const min = Math.min(0, ...values)
  const n = values.length
  const pts = values.map((v, i) => `${n <= 1 ? 50 : (i / (n - 1)) * 100},${100 - ((v - min) / (max - min || 1)) * 92 - 4}`).join(' ')
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={cn('block w-full', className)} style={{ height }} aria-hidden>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

/** Single-value progress ring. */
export function RingProgress({
  value,
  size = 64,
  stroke = 6,
  color = 'var(--color-night)',
  track = 'var(--color-line-soft)',
  children,
  label,
}: {
  value: number
  size?: number
  stroke?: number
  color?: string
  track?: string
  children?: ReactNode
  label?: string
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const v = Math.max(0, Math.min(1, value))
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={label ?? `${Math.round(v * 100)}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      {children && <div className="absolute inset-0 grid place-items-center">{children}</div>}
    </div>
  )
}

/**
 * GitHub-style calendar grid: one cell per day, sequential blue ramp.
 * `values` maps dateKey -> number. `max` sets the top of the ramp.
 */
export function CalendarHeatmap({
  values,
  weeks = 16,
  max,
  cell = 13,
  formatValue = (n) => `${n}`,
  ariaLabel,
}: {
  values: Record<string, number>
  weeks?: number
  max?: number
  cell?: number
  formatValue?: (n: number) => string
  ariaLabel: string
}) {
  const [hover, setHover] = useState<{ key: string; x: number; y: number } | null>(null)
  const today = new Date()
  const start = addDays(today, -(weeks * 7 - 1) - today.getDay())
  const top = max ?? Math.max(1, ...Object.values(values))
  const days = useMemo(() => {
    const out: { key: string; date: Date; col: number; row: number }[] = []
    for (let i = 0; i < weeks * 7 + today.getDay() + 1; i++) {
      const d = addDays(start, i)
      if (d > today) break
      out.push({ key: dateKey(d), date: d, col: Math.floor(i / 7), row: d.getDay() })
    }
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weeks, dateKey(today)])
  const gap = 3
  const cols = Math.max(...days.map((d) => d.col)) + 1
  const w = cols * (cell + gap)
  const h = 7 * (cell + gap)
  const step = (v: number) => (v <= 0 ? 0 : Math.min(RAMP.length - 1, 1 + Math.floor((v / top) * (RAMP.length - 2) + 0.0001)))

  return (
    <div className="relative">
      <div className="overflow-x-auto pb-1">
        <svg width={w} height={h} role="img" aria-label={ariaLabel}>
          {days.map((d) => {
            const v = values[d.key] ?? 0
            return (
              <rect
                key={d.key}
                x={d.col * (cell + gap)}
                y={d.row * (cell + gap)}
                width={cell}
                height={cell}
                rx={3}
                fill={RAMP[step(v)]}
                onMouseEnter={() => setHover({ key: d.key, x: d.col * (cell + gap), y: d.row * (cell + gap) })}
                onMouseLeave={() => setHover(null)}
              />
            )
          })}
        </svg>
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-[11.5px] text-ink-3">
        Less
        {RAMP.map((c) => (
          <span key={c} className="inline-block size-2.5 rounded-[2px]" style={{ background: c }} />
        ))}
        More
      </div>
      {hover && (
        <Tooltip x={hover.x} y={hover.y - 28} containerWidth={w}>
          <p className="font-medium text-ink">{new Date(hover.key + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
          <p className="tnum text-ink-2">{formatValue(values[hover.key] ?? 0)}</p>
        </Tooltip>
      )}
    </div>
  )
}
