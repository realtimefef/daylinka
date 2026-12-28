import type { ReactNode, ThHTMLAttributes, TdHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

/** Horizontally scrolling table wrapper so wide tables stay usable at 375px. */
export function TableWrap({ children, minWidth = 760, label }: { children: ReactNode; minWidth?: number; label: string }) {
  return (
    <div className="overflow-x-auto" role="region" aria-label={label} tabIndex={0}>
      <table className="w-full border-collapse text-left text-sm" style={{ minWidth }}>
        {children}
      </table>
    </div>
  )
}

export function Th({ className, children, ...rest }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th scope="col" className={cn('whitespace-nowrap px-4 py-2.5 text-[12.5px] font-medium text-ink-3 first:pl-5 last:pr-5', className)} {...rest}>
      {children}
    </th>
  )
}

export function Td({ className, children, ...rest }: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn('px-4 py-3 align-middle first:pl-5 last:pr-5', className)} {...rest}>
      {children}
    </td>
  )
}

export const rowClass = 'border-t border-line-soft transition-colors hover:bg-paper/60'
