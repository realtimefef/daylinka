import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Button, ConfirmDialog, PageHeader } from '@/components/ui'
import { useCompute } from '@/store/compute'
import { CreatePcDialog } from './CreatePcDialog'
import { PcDrawer } from './PcDrawer'
import { PcList } from './PcList'
import type { RowHandlers } from './PcRow'
import { ResizeDialog } from './ResizePanel'
import { SnapshotDialog } from './SnapshotDialog'
import { pcActions } from './pcActions'
import { usePcSimulator } from './sim'

export default function PcsPage() {
  usePcSimulator()
  const pcs = useCompute((s) => s.pcs)
  const [params, setParams] = useSearchParams()
  const [creating, setCreating] = useState(false)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [snapshotId, setSnapshotId] = useState<string | null>(null)
  const [resizeId, setResizeId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  // Quick actions link here with ?new=1, possibly while this page is already open
  useEffect(() => {
    if (params.get('new') !== '1') return
    setCreating(true)
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('new')
        return next
      },
      { replace: true },
    )
  }, [params, setParams])

  const openCreate = useCallback(() => setCreating(true), [])
  const closeCreate = useCallback(() => setCreating(false), [])
  const closeDetail = useCallback(() => setDetailId(null), [])
  const closeSnapshot = useCallback(() => setSnapshotId(null), [])
  const closeResize = useCallback(() => setResizeId(null), [])
  const closeDelete = useCallback(() => setDeleteId(null), [])

  const handlers = useMemo<RowHandlers>(
    () => ({ onOpen: setDetailId, onSnapshot: setSnapshotId, onResize: setResizeId, onDelete: setDeleteId }),
    [],
  )

  const find = (id: string | null) => (id ? pcs.find((p) => p.id === id) ?? null : null)
  const detail = find(detailId)
  const toDelete = find(deleteId)

  return (
    <>
      <PageHeader
        title="Cloud PCs"
        description="Computers that stay on 24×7 and open in any browser. Start, size and snapshot them from here."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={openCreate}>
            Create cloud PC
          </Button>
        }
      />

      <PcList pcs={pcs} handlers={handlers} onCreate={openCreate} />

      <CreatePcDialog open={creating} onClose={closeCreate} />
      {detail && <PcDrawer key={detail.id} pc={detail} onClose={closeDetail} onDelete={setDeleteId} />}
      <SnapshotDialog pc={find(snapshotId)} onClose={closeSnapshot} />
      <ResizeDialog pc={find(resizeId)} onClose={closeResize} />
      <ConfirmDialog
        open={!!toDelete}
        onClose={closeDelete}
        title={`Delete ${toDelete?.name ?? 'this PC'}?`}
        description={
          toDelete
            ? `This erases the machine, its ${toDelete.size.storageGb} GB disk${
                toDelete.snapshots.length ? ` and ${toDelete.snapshots.length} ${toDelete.snapshots.length === 1 ? 'snapshot' : 'snapshots'}` : ''
              }. It can’t be undone.`
            : ''
        }
        confirmLabel="Delete PC"
        danger
        onConfirm={() => {
          if (!toDelete) return
          if (detailId === toDelete.id) setDetailId(null)
          pcActions.remove(toDelete)
        }}
      />
    </>
  )
}
