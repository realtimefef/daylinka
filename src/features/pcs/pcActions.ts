import { toast } from '@/components/ui'
import { useCompute, type CloudPc } from '@/store/compute'

/** Power actions with the toast that echoes each button. */
export const pcActions = {
  start(pc: CloudPc) {
    useCompute.getState().startPc(pc.id)
    toast(`Starting ${pc.name}`, { description: 'You can connect in a few seconds.' })
  },
  stop(pc: CloudPc) {
    useCompute.getState().stopPc(pc.id)
    toast(`Stopping ${pc.name}`, { description: 'Your files stay on the disk. Compute billing pauses until you start it again.' })
  },
  restart(pc: CloudPc) {
    useCompute.getState().restartPc(pc.id)
    toast(`Restarting ${pc.name}`, { description: 'Open sessions reconnect when it is back up.' })
  },
  remove(pc: CloudPc) {
    useCompute.getState().deletePc(pc.id)
    toast('PC deleted', { description: `${pc.name} and its snapshots were removed.` })
  },
}
