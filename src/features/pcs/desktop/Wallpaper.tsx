import { useId } from 'react'
import type { PcOs } from '@/store/compute'
import { OS_INFO } from '../pcMeta'

/** Dusk ribbons: sweeping light bands over a deep night sky. */
function Ribbons() {
  const id = useId().replace(/:/g, '')
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#081033" />
          <stop offset="0.55" stopColor="#1b2a6b" />
          <stop offset="1" stopColor="#3b2b9a" />
        </linearGradient>
        <linearGradient id={`${id}-warm`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f2a93b" stopOpacity="0" />
          <stop offset="0.45" stopColor="#f2a93b" stopOpacity="0.85" />
          <stop offset="1" stopColor="#e87ba4" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={`${id}-cool`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#86b6ef" stopOpacity="0.05" />
          <stop offset="0.6" stopColor="#86b6ef" stopOpacity="0.55" />
          <stop offset="1" stopColor="#6250d6" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.68" cy="0.62" r="0.5">
          <stop offset="0" stopColor="#f2a93b" stopOpacity="0.35" />
          <stop offset="1" stopColor="#f2a93b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}-sky)`} />
      <rect width="1600" height="900" fill={`url(#${id}-glow)`} />
      <path d="M-100 640 C 300 520, 620 760, 980 560 S 1500 420, 1750 520 L 1750 600 C 1500 520, 1260 640, 980 650 S 380 640, -100 720 Z" fill={`url(#${id}-warm)`} />
      <path d="M-100 560 C 260 420, 700 640, 1040 470 S 1480 330, 1750 400 L 1750 430 C 1460 380, 1240 500, 1040 520 S 300 520, -100 610 Z" fill={`url(#${id}-cool)`} />
      <path d="M-100 760 C 360 660, 760 860, 1120 720 S 1560 640, 1750 690 L 1750 720 C 1520 690, 1260 780, 1100 790 S 420 760, -100 800 Z" fill={`url(#${id}-cool)`} opacity="0.6" />
      {Array.from({ length: 40 }, (_, i) => (
        <circle key={i} cx={(i * 397) % 1600} cy={(i * 211) % 380} r={i % 5 === 0 ? 1.6 : 1} fill="white" opacity={0.15 + (i % 4) * 0.1} />
      ))}
    </svg>
  )
}

/** Ridge lines: layered hills and contour lines, tinted per distribution. */
function Ridges({ tint }: { tint: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0e1a2b" />
          <stop offset="0.7" stopColor={tint} stopOpacity="0.85" />
          <stop offset="1" stopColor={tint} />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="#0e1a2b" />
      <rect width="1600" height="900" fill={`url(#${id}-sky)`} />
      <circle cx="1180" cy="300" r="120" fill="#fdf1dc" opacity="0.14" />
      <circle cx="1180" cy="300" r="70" fill="#fdf1dc" opacity="0.22" />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={`c${i}`}
          d={`M-50 ${170 + i * 34} C 300 ${120 + i * 36}, 600 ${230 + i * 30}, 900 ${160 + i * 34} S 1400 ${110 + i * 38}, 1700 ${180 + i * 30}`}
          fill="none"
          stroke="white"
          strokeOpacity={0.05 + i * 0.008}
          strokeWidth="1.2"
        />
      ))}
      <path d="M0 640 L180 520 L320 590 L520 430 L700 560 L860 470 L1040 600 L1240 450 L1420 560 L1600 480 L1600 900 L0 900 Z" fill="#0e1a2b" opacity="0.35" />
      <path d="M0 720 L220 600 L420 690 L640 560 L840 680 L1060 590 L1280 700 L1460 620 L1600 680 L1600 900 L0 900 Z" fill="#0e1a2b" opacity="0.55" />
      <path d="M0 810 L260 720 L520 790 L780 700 L1040 800 L1300 730 L1600 790 L1600 900 L0 900 Z" fill="#0e1a2b" opacity="0.8" />
    </svg>
  )
}

export function Wallpaper({ os }: { os: PcOs }) {
  const info = OS_INFO[os]
  return info.family === 'windows' ? <Ribbons /> : <Ridges tint={info.tint} />
}
