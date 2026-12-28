import { useCallback, useState } from 'react'
import { History, RotateCcw, Trash2 } from 'lucide-react'
import { Button, ConfirmDialog, EmptyState, IconButton, toast } from '@/components/ui'
import { useCompute, type CloudPc, type PcSnapshot } from '@/store/compute'
import { fmtDateTime, relativeTime, sum } from '@/lib/utils'
import { SnapshotForm } from './SnapshotDialog'

export function PcSnapshots({ pc }: { pc: CloudPc }) {
  const restoreSnapshot = useCompute((s) => s.restoreSnapshot)
  const deleteSnapshot = useCompute((s) => s.deleteSnapshot)
  const [restoring, setRestoring] = useState<PcSnapshot | null>(null)
  const [removing, setRemoving] = useState<PcSnapshot | null>(null)
  const closeRestore = useCallback(() => setRestoring(null), [])
  const closeRemove = useCallback(() => setRemoving(null), [])
  const busy = pc.status === 'starting' || pc.status === 'stopping'

  return (
    <div className="flex flex-col gap-6">
      <SnapshotForm pc={pc} />

      <section aria-labelledby="pc-snaps">
        <div className="mb-1 flex items-baseline justify-between gap-3">
          <h3 id="pc-snaps" className="heading text-[14.5px] text-ink">
            Saved snapshots
          </h3>
          {pc.snapshots.length > 0 && (
            <p className="tnum text-[12.5px] text-ink-3">{sum(pc.snapshots.map((s) => s.sizeGb))} GB stored</p>
          )}
        </div>
        {pc.snapshots.length === 0 ? (
          <EmptyState
            icon={<History className="size-5" />}
            title="No snapshots yet"
            description="Take one before installing updates or big changes, so you can roll the whole disk back if something breaks."
            className="py-8"
          />
        ) : (
          <ul className="divide-y divide-line-soft">
            {pc.snapshots.map((snap) => (
              <li key={snap.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-ink">{snap.name}</p>
                  <p className="tnum text-[12.5px] text-ink-3">
                    {fmtDateTime(snap.at)}, {relativeTime(snap.at)}
                  </p>
                </div>
                <span className="tnum text-[13px] text-ink-2">{snap.sizeGb} GB</span>
                <Button variant="secondary" size="sm" icon={<RotateCcw className="size-3.5" />} disabled={busy} onClick={() => setRestoring(snap)}>
                  Restore
                </Button>
                <IconButton label={`Delete snapshot ${snap.name}`} size="icon-sm" onClick={() => setRemoving(snap)}>
                  <Trash2 className="size-4" />
                </IconButton>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={!!restoring}
        onClose={closeRestore}
        title={`Restore “${restoring?.name ?? ''}”?`}
        description={`${pc.status === 'running' ? `${pc.name} restarts and its disk is` : `The disk of ${pc.name} is`} replaced with the snapshot from ${
          restoring ? fmtDateTime(restoring.at) : ''
        }. Files saved after that are lost unless you take a new snapshot first.`}
        confirmLabel="Restore snapshot"
        danger
        onConfirm={() => {
          if (!restoring) return
          restoreSnapshot(pc.id, restoring.id)
          toast('Snapshot restored', { description: `${pc.name} is back to “${restoring.name}”.` })
        }}
      />
      <ConfirmDialog
        open={!!removing}
        onClose={closeRemove}
        title={`Delete “${removing?.name ?? ''}”?`}
        description="The snapshot is erased and can’t be restored later. The machine itself isn’t affected."
        confirmLabel="Delete snapshot"
        danger
        onConfirm={() => {
          if (!removing) return
          deleteSnapshot(pc.id, removing.id)
          toast('Snapshot deleted', { description: `“${removing.name}” was removed.` })
        }}
      />
    </div>
  )
}
