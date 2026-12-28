import type { CloudPc } from '@/store/compute'
import { hash01 } from '../pcMeta'
import type { OsFamily } from './paths'

export interface Proc {
  pid: number
  user: string
  name: string
  cpu: number
  memMb: number
}

interface ProcDef {
  name: string
  system?: boolean
  cpu: number
  mem: number
  gpuOnly?: boolean
}

const LINUX: ProcDef[] = [
  { name: 'render-worker', cpu: 9, mem: 10, gpuOnly: true },
  { name: 'desktop-shell', cpu: 3, mem: 6 },
  { name: 'web-browser', cpu: 4, mem: 9 },
  { name: 'daylinka-agent', cpu: 3, mem: 2, system: true },
  { name: 'python3', cpu: 2.5, mem: 3 },
  { name: 'compositor', cpu: 2, mem: 3 },
  { name: 'pipewire', cpu: 0.6, mem: 0.5 },
  { name: 'node', cpu: 1.2, mem: 2.5 },
  { name: 'sshd', cpu: 0.1, mem: 0.2, system: true },
  { name: 'systemd', cpu: 0.1, mem: 0.4, system: true },
  { name: 'journald', cpu: 0.2, mem: 0.3, system: true },
]

const WINDOWS: ProcDef[] = [
  { name: 'design-suite.exe', cpu: 7, mem: 12 },
  { name: 'explorer.exe', cpu: 1.5, mem: 3 },
  { name: 'web-browser.exe', cpu: 4, mem: 9 },
  { name: 'KairoAgent.exe', cpu: 3, mem: 2, system: true },
  { name: 'dwm.exe', cpu: 2.5, mem: 3 },
  { name: 'pwsh.exe', cpu: 0.8, mem: 1.5 },
  { name: 'SearchHost.exe', cpu: 0.4, mem: 2 },
  { name: 'svchost.exe', cpu: 0.6, mem: 1.2, system: true },
  { name: 'RuntimeBroker.exe', cpu: 0.7, mem: 2.2 },
  { name: 'System', cpu: 0.3, mem: 0.2, system: true },
]

/**
 * Plausible process table that adds up to the machine's current CPU and memory.
 * `cpuPct` and `ramPct` are whole-machine percentages.
 */
export function processTable(pc: CloudPc, family: OsFamily, user: string, cpuPct: number, ramPct: number): Proc[] {
  const defs = (family === 'windows' ? WINDOWS : LINUX).filter((d) => !d.gpuOnly || pc.size.gpu)
  const cpuWeight = defs.reduce((s, d) => s + d.cpu, 0)
  const memWeight = defs.reduce((s, d) => s + d.mem, 0)
  const usedMb = (ramPct / 100) * pc.size.ramGb * 1024
  return defs
    .map((d, i) => {
      const jitter = 0.7 + Math.random() * 0.6
      return {
        pid: 300 + Math.floor(hash01(pc.id + d.name) * 9000) + i,
        user: d.system ? (family === 'windows' ? 'SYSTEM' : 'root') : user,
        name: d.name,
        cpu: Math.max(0, (cpuPct * d.cpu * jitter) / cpuWeight),
        memMb: Math.max(4, (usedMb * d.mem) / memWeight),
      }
    })
    .sort((a, b) => b.cpu - a.cpu)
}
