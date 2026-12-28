import { CheckCircle2, CircleSlash, RotateCcw, XCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import type { ActionRecord } from '@/store/assistant'

interface Props {
  actions: ActionRecord[]
  canUndo: (id: string) => boolean
  onConfirm: (record: ActionRecord) => void
  onCancel: (record: ActionRecord) => void
  onUndo: (record: ActionRecord) => void
  onOpen?: () => void
}

function ConfirmCard({ record, onConfirm, onCancel }: { record: ActionRecord; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="rounded-[var(--radius-control)] border border-line bg-paper/60 p-3" role="group" aria-label={record.label}>
      <p className="text-[13.5px] font-medium text-ink">{record.label}</p>
      {record.detail && <p className="mt-1.5 whitespace-pre-line border-l-2 border-line pl-3 text-[13px] leading-relaxed text-ink-2">{record.detail}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={onConfirm}>
          {record.confirmLabel ?? 'Confirm'}
        </Button>
        <Button size="sm" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  )
}

/** Confirmation chips for what a reply did, and cards for anything waiting on the person. */
export function ActionList({ actions, canUndo, onConfirm, onCancel, onUndo, onOpen }: Props) {
  const navigate = useNavigate()
  if (!actions.length) return null
  return (
    <ul className="mt-3 flex flex-col gap-2" aria-label="Actions">
      {actions.map((a) => {
        if (a.status === 'pending') {
          return (
            <li key={a.id}>
              <ConfirmCard record={a} onConfirm={() => onConfirm(a)} onCancel={() => onCancel(a)} />
            </li>
          )
        }
        const muted = a.status === 'cancelled' || a.status === 'undone'
        const icon =
          a.status === 'done' ? (
            <CheckCircle2 className="size-4 shrink-0 text-good-text" aria-hidden />
          ) : a.status === 'failed' ? (
            <XCircle className="size-4 shrink-0 text-critical-text" aria-hidden />
          ) : a.status === 'undone' ? (
            <RotateCcw className="size-4 shrink-0 text-ink-3" aria-hidden />
          ) : (
            <CircleSlash className="size-4 shrink-0 text-ink-3" aria-hidden />
          )
        const prefix = a.status === 'undone' ? 'Undone: ' : a.status === 'cancelled' ? 'Cancelled: ' : a.status === 'failed' ? 'Couldn’t finish: ' : ''
        const label = a.status === 'cancelled' ? a.label.replace(/\?$/, '') : a.label
        return (
          <li key={a.id} className="flex min-h-9 flex-wrap items-center gap-x-2 gap-y-1 rounded-[var(--radius-control)] border border-line-soft px-2.5 py-1.5">
            {icon}
            <span className={muted ? 'min-w-0 flex-1 text-[13px] text-ink-3' : 'min-w-0 flex-1 text-[13px] text-ink'}>
              {prefix}
              {label}
            </span>
            <span className="flex items-center gap-1">
              {a.status === 'done' && canUndo(a.id) && (
                <button type="button" onClick={() => onUndo(a)} className="rounded px-1.5 py-0.5 text-[12.5px] font-medium text-night hover:bg-night-soft">
                  Undo
                </button>
              )}
              {a.status === 'done' && a.link && (
                <button
                  type="button"
                  onClick={() => {
                    onOpen?.()
                    navigate(a.link!)
                  }}
                  className="rounded px-1.5 py-0.5 text-[12.5px] font-medium text-night hover:bg-night-soft"
                >
                  Open
                </button>
              )}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
