import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui'

/**
 * Delete control for dialog footers. Asks for a second click in place instead of
 * stacking a confirmation modal on top of the open dialog.
 */
export function ConfirmInline({ label, confirmLabel, onConfirm }: { label: string; confirmLabel: string; onConfirm: () => void }) {
  const [armed, setArmed] = useState(false)
  if (!armed) {
    return (
      <Button variant="ghost" className="mr-auto text-critical-text hover:bg-critical-soft hover:text-critical-text" icon={<Trash2 className="size-4" aria-hidden />} onClick={() => setArmed(true)}>
        {label}
      </Button>
    )
  }
  return (
    <div className="mr-auto flex items-center gap-2" role="group" aria-label={confirmLabel}>
      <Button variant="danger" onClick={onConfirm} autoFocus>
        {confirmLabel}
      </Button>
      <Button variant="ghost" onClick={() => setArmed(false)}>
        Keep it
      </Button>
    </div>
  )
}
