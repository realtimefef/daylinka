import type { CloudPc } from '@/store/compute'
import { fmtUptime } from '@/lib/utils'
import { OS_INFO } from '../pcMeta'
import { pcBaseline, samplePc, usePcSim } from '../sim'
import type { OsFamily } from './paths'
import { processTable } from './processes'

export type Tone = 'muted' | 'error' | 'accent' | 'good' | 'warn' | 'bold'
export interface Segment {
  text: string
  tone?: Tone
}
export type ShellLine = Segment[]

export const line = (text: string, tone?: Tone): ShellLine => [{ text, tone }]

/** Current whole-machine CPU and memory percentages, from the live simulator when it has data. */
export function currentLoad(pc: CloudPc) {
  const s = usePcSim.getState().series[pc.id]
  const cpu = s?.cpu[s.cpu.length - 1]
  const ram = s?.ram[s.ram.length - 1]
  if (cpu !== undefined && ram !== undefined && cpu > 0) return { cpu, ram }
  const base = pcBaseline(pc)
  const sample = samplePc({ ...pc, status: 'running' }, base)
  return { cpu: sample.cpu, ram: sample.ram }
}

export function uptimeSeconds(pc: CloudPc) {
  return pc.startedAt ? (Date.now() - new Date(pc.startedAt).getTime()) / 1000 : 0
}

export function pythonVersion(pc: CloudPc) {
  return { windows11: 'Python 3.13.1', ubuntu2404: 'Python 3.12.3', debian12: 'Python 3.11.2', fedora41: 'Python 3.13.0' }[pc.os]
}

const pad2 = (n: number) => String(n).padStart(2, '0')

export function shellDate(family: OsFamily, d = new Date()) {
  if (family === 'windows') {
    return new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeStyle: 'medium' }).format(d)
  }
  const wd = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(d)
  const mo = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(d)
  const tz =
    new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(d).find((p) => p.type === 'timeZoneName')?.value ?? 'UTC'
  return `${wd} ${mo} ${String(d.getDate()).padStart(2, ' ')} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())} ${tz} ${d.getFullYear()}`
}

export function unameLine(pc: CloudPc, family: OsFamily, hostname: string, flag?: string) {
  const info = OS_INFO[pc.os]
  if (flag === '-r') return info.kernel
  if (flag !== '-a') return family === 'windows' ? 'Windows_NT' : 'Linux'
  if (family === 'windows') return `Windows_NT ${hostname} ${info.kernel} x86_64`
  return `Linux ${hostname} ${info.kernel} #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux`
}

const ART = [
  '  .------------------.  ',
  '  |  .------------.  |  ',
  '  |  |  >_        |  |  ',
  '  |  |            |  |  ',
  '  |  |   kairo    |  |  ',
  '  |  \'------------\'  |  ',
  '  \'--------..--------\'  ',
  '       .---\'\'---.       ',
  '      \'----------\'      ',
  '                        ',
  '                        ',
  '                        ',
  '                        ',
]

export function sysinfoLines(pc: CloudPc, user: string, hostname: string, resolution: string): ShellLine[] {
  const info = OS_INFO[pc.os]
  const load = currentLoad(pc)
  const usedRam = (load.ram / 100) * pc.size.ramGb
  const disk = pc.snapshots[0]?.sizeGb ?? Math.round(pc.size.storageGb * 0.32)
  const title = `${user}@${hostname}`
  const rows: [string, string][] = [
    ['OS', `${info.label} x86_64`],
    ['Kernel', info.kernel],
    ['Uptime', fmtUptime(uptimeSeconds(pc))],
    ['Shell', info.shell],
    ['Resolution', resolution],
    ['CPU', `${pc.size.vcpu} vCPU (cloud, 3.1 GHz)`],
    ['GPU', pc.size.gpu ?? 'Virtual display adapter'],
    ['Memory', `${usedRam.toFixed(1)} GB / ${pc.size.ramGb} GB`],
    ['Disk', `${disk} GB / ${pc.size.storageGb} GB`],
    ['Region', pc.region],
    ['Address', pc.ip],
  ]
  const right: ShellLine[] = [
    [{ text: title, tone: 'accent' }],
    line('-'.repeat(title.length), 'muted'),
    ...rows.map(([k, v]): ShellLine => [{ text: `${k}: `, tone: 'accent' }, { text: v }]),
  ]
  return ART.map((art, i): ShellLine => [{ text: art, tone: 'accent' }, ...(right[i] ?? [])])
}

export function topLines(pc: CloudPc, family: OsFamily, user: string): ShellLine[] {
  const load = currentLoad(pc)
  const up = uptimeSeconds(pc)
  const days = Math.floor(up / 86400)
  const hh = Math.floor((up % 86400) / 3600)
  const mm = Math.floor((up % 3600) / 60)
  const now = new Date()
  const clock = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`
  const la = (load.cpu / 100) * pc.size.vcpu
  const totalMb = pc.size.ramGb * 1024
  const usedMb = (load.ram / 100) * totalMb
  const procs = processTable(pc, family, user, load.cpu, load.ram)
  return [
    line(
      `top - ${clock} up ${days ? `${days} days, ` : ''}${hh}:${pad2(mm)},  1 user,  load average: ${la.toFixed(2)}, ${(la * 0.9).toFixed(2)}, ${(la * 0.82).toFixed(2)}`,
    ),
    line(`Tasks: ${180 + procs.length * 3} total,   1 running, ${179 + procs.length * 3} sleeping`),
    line(`%Cpu(s): ${load.cpu.toFixed(1)} us,  ${(load.cpu * 0.08).toFixed(1)} sy, ${(100 - load.cpu * 1.08).toFixed(1)} id`),
    line(`MiB Mem : ${totalMb.toFixed(1)} total, ${usedMb.toFixed(1)} used, ${(totalMb - usedMb).toFixed(1)} free`),
    line(''),
    line('    PID USER         %CPU   MEM MiB  COMMAND', 'bold'),
    ...procs.map((p) =>
      line(`${String(p.pid).padStart(7)} ${p.user.padEnd(12).slice(0, 12)} ${p.cpu.toFixed(1).padStart(5)} ${p.memMb.toFixed(0).padStart(9)}  ${p.name}`),
    ),
    line(''),
    line(`Snapshot at ${clock}. Run top again to refresh.`, 'muted'),
  ]
}
