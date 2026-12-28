import { StatusPill, type Status } from '@/components/ui'
import { PC_PROVISION_MS, type CloudPc } from '@/store/compute'
import { fmtUptime } from '@/lib/utils'
import { describeWhen, nextScheduledStart } from './pcMeta'

/** True while a freshly created machine is still being set up. */
export function isProvisioning(pc: CloudPc, now = Date.now()) {
  return pc.status === 'starting' && now - new Date(pc.createdAt).getTime() < PC_PROVISION_MS + 5000
}

export function pcStatusInfo(pc: CloudPc, now = Date.now()): { status: Status; label?: string } {
  switch (pc.status) {
    case 'running':
      return { status: 'running' }
    case 'stopped':
      return { status: 'stopped' }
    case 'stopping':
      return { status: 'starting', label: 'Stopping' }
    case 'starting':
      return { status: 'starting', label: isProvisioning(pc, now) ? 'Provisioning' : 'Starting' }
  }
}

export function PcStatusPill({ pc, className }: { pc: CloudPc; className?: string }) {
  const info = pcStatusInfo(pc)
  return <StatusPill status={info.status} label={info.label} className={className} />
}

/** What the uptime column says: live uptime while running, otherwise what happens next. */
export function uptimeText(pc: CloudPc, now: Date) {
  if (pc.status === 'running' && pc.startedAt) return { text: fmtUptime((now.getTime() - new Date(pc.startedAt).getTime()) / 1000), live: true }
  if (pc.status === 'starting') return { text: isProvisioning(pc, now.getTime()) ? 'Setting up' : 'Booting', live: false }
  if (pc.status === 'stopping') return { text: 'Shutting down', live: false }
  if (pc.power.mode === 'schedule') {
    const next = nextScheduledStart(pc.power, now)
    if (next) return { text: `Starts ${describeWhen(next, now)}`, live: false }
  }
  if (pc.power.mode === 'autosleep') return { text: 'Asleep', live: false }
  return { text: 'Off', live: false }
}
