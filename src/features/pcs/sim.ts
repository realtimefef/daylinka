import { useEffect } from 'react'
import { create } from 'zustand'
import { useCompute, type CloudPc } from '@/store/compute'
import { toast } from '@/components/ui'
import { clamp } from '@/lib/utils'
import { hash01, isWithinSchedule } from './pcMeta'

/**
 * Live machine metrics, generated in memory (never persisted).
 * One sample every SAMPLE_MS; the newest sample keeps moving between samples
 * so numbers feel live. WINDOW samples = 30 minutes.
 */
export const PC_SAMPLE_MS = 10_000
export const PC_WINDOW = 180
const TICK_MS = 2000

export interface PcSeries {
  cpu: number[]
  ram: number[]
  gpu: number[]
  /** Timestamp (ms) of the newest sample */
  last: number
}

interface PcSimState {
  series: Record<string, PcSeries>
}

export const usePcSim = create<PcSimState>(() => ({ series: {} }))

/** Long-run averages per machine, so each one has its own character. */
export function pcBaseline(pc: CloudPc) {
  const r = hash01(pc.id)
  const gpuHeavy = !!pc.size.gpu
  return {
    cpu: gpuHeavy ? 48 + r * 20 : pc.size.vcpu >= 8 ? 22 + r * 18 : 8 + r * 12,
    ram: gpuHeavy ? 58 + r * 15 : 34 + r * 26,
    gpu: gpuHeavy ? 62 + r * 22 : 0,
  }
}

/** Next value of a mean-reverting random walk. */
function walk(prev: number, target: number, spread: number) {
  return clamp(prev + (target - prev) * 0.22 + (Math.random() - 0.5) * spread, 0.5, 99)
}

/** One live sample for a machine given its previous values. */
export function samplePc(pc: CloudPc, prev: { cpu: number; ram: number; gpu: number }) {
  const base = pcBaseline(pc)
  if (pc.status === 'stopped') return { cpu: 0, ram: 0, gpu: 0 }
  if (pc.status === 'starting') return { cpu: walk(Math.max(prev.cpu, 40), 72, 14), ram: walk(Math.max(prev.ram, 8), base.ram * 0.55, 6), gpu: base.gpu ? 4 : 0 }
  if (pc.status === 'stopping') return { cpu: walk(prev.cpu, 25, 10), ram: walk(prev.ram, base.ram * 0.4, 6), gpu: 0 }
  // Occasional bursts make the line look like real work
  const burst = Math.random() < 0.08 ? 25 + Math.random() * 25 : 0
  return {
    cpu: walk(prev.cpu || base.cpu, base.cpu + burst, 9),
    ram: walk(prev.ram || base.ram, base.ram, 2.5),
    gpu: base.gpu ? walk(prev.gpu || base.gpu, base.gpu + burst * 0.6, 10) : 0,
  }
}

function backfill(pc: CloudPc, now: number): PcSeries {
  const started = pc.startedAt ? new Date(pc.startedAt).getTime() : Infinity
  const out: PcSeries = { cpu: [], ram: [], gpu: [], last: now }
  let prev = { cpu: 0, ram: 0, gpu: 0 }
  const runningLike = pc.status === 'running' || pc.status === 'stopping'
  for (let i = PC_WINDOW - 1; i >= 0; i--) {
    const t = now - i * PC_SAMPLE_MS
    const on = runningLike && t >= started
    prev = on ? samplePc({ ...pc, status: 'running' }, prev) : { cpu: 0, ram: 0, gpu: 0 }
    out.cpu.push(prev.cpu)
    out.ram.push(prev.ram)
    out.gpu.push(prev.gpu)
  }
  return out
}

function tickSeries(pc: CloudPc, s: PcSeries | undefined, now: number): PcSeries {
  if (!s) return backfill(pc, now)
  const prev = { cpu: s.cpu[s.cpu.length - 1] ?? 0, ram: s.ram[s.ram.length - 1] ?? 0, gpu: s.gpu[s.gpu.length - 1] ?? 0 }
  const next = samplePc(pc, prev)
  if (now - s.last >= PC_SAMPLE_MS) {
    return {
      cpu: [...s.cpu.slice(-(PC_WINDOW - 1)), next.cpu],
      ram: [...s.ram.slice(-(PC_WINDOW - 1)), next.ram],
      gpu: [...s.gpu.slice(-(PC_WINDOW - 1)), next.gpu],
      last: now,
    }
  }
  return {
    cpu: [...s.cpu.slice(0, -1), next.cpu],
    ram: [...s.ram.slice(0, -1), next.ram],
    gpu: [...s.gpu.slice(0, -1), next.gpu],
    last: s.last,
  }
}

/* Activity tracking for auto-sleep. The desktop page reports input. */
const lastActivity = new Map<string, number>()

export function markPcActivity(id: string) {
  lastActivity.set(id, Date.now())
}

export function idleMinutes(pc: CloudPc, now = Date.now()) {
  const since = lastActivity.get(pc.id) ?? (pc.startedAt ? new Date(pc.startedAt).getTime() : now)
  return Math.max(0, (now - since) / 60000)
}

let mounted = 0
let timer: ReturnType<typeof setInterval> | null = null
let lastTick = Date.now()

function tick() {
  const now = Date.now()
  const { pcs, startPc, stopPc } = useCompute.getState()

  // Power schedules fire on their boundaries only, so manual starts and stops are respected
  pcs.forEach((pc) => {
    if (pc.power.mode === 'schedule') {
      const was = isWithinSchedule(pc.power, new Date(lastTick))
      const is = isWithinSchedule(pc.power, new Date(now))
      if (!was && is && pc.status === 'stopped') {
        startPc(pc.id)
        toast(`${pc.name} is starting on schedule`)
      }
      if (was && !is && pc.status === 'running') {
        stopPc(pc.id)
        toast(`${pc.name} is shutting down on schedule`)
      }
    }
    if (pc.power.mode === 'autosleep' && pc.status === 'running' && idleMinutes(pc, now) >= pc.power.idleMins) {
      stopPc(pc.id)
      toast(`${pc.name} went to sleep`, { description: `No one used it for ${pc.power.idleMins} minutes.` })
    }
  })
  lastTick = now

  const prev = usePcSim.getState().series
  const next: Record<string, PcSeries> = {}
  pcs.forEach((pc) => {
    next[pc.id] = tickSeries(pc, prev[pc.id], now)
  })
  usePcSim.setState({ series: next })
}

/** Drives live metrics, power schedules and auto-sleep while a compute page is open. */
export function usePcSimulator() {
  useEffect(() => {
    mounted++
    if (mounted === 1) {
      lastTick = Date.now()
      tick()
      timer = setInterval(tick, TICK_MS)
    }
    return () => {
      mounted--
      if (mounted === 0 && timer) {
        clearInterval(timer)
        timer = null
      }
    }
  }, [])
}

const EMPTY: PcSeries = { cpu: [], ram: [], gpu: [], last: 0 }

export function usePcSeries(id: string) {
  return usePcSim((s) => s.series[id]) ?? EMPTY
}

/** Clock labels for a series ending at `last`, one per sample. */
export function seriesLabels(count: number, last: number, stepMs = PC_SAMPLE_MS) {
  return Array.from({ length: count }, (_, i) => {
    const t = new Date(last - (count - 1 - i) * stepMs)
    return `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`
  })
}

/** Keep every nth point (always including the newest) for readable charts. */
export function downsample<T>(values: T[], target = 60): T[] {
  if (values.length <= target) return values
  const step = values.length / target
  const out: T[] = []
  for (let i = 0; i < target - 1; i++) out.push(values[Math.floor(i * step)]!)
  out.push(values[values.length - 1]!)
  return out
}
