import { useMemo } from 'react'
import { Select } from './Field'
import { gmtLabel, timeZoneOptions } from '@/lib/timezone'

/** Time zone picker: every zone with its GMT offset, sorted west to east, GMT+0 (UTC) first. */
export function TimeZoneSelect({ id, value, onChange, className }: { id?: string; value: string; onChange: (tz: string) => void; className?: string }) {
  const options = useMemo(() => {
    const all = timeZoneOptions()
    // Keep a saved zone selectable even if this browser doesn't list it
    return all.some((o) => o.value === value) ? all : [{ value, offset: 0, label: `(${gmtLabel(value)}) ${value.replace(/_/g, ' ')}` }, ...all]
  }, [value])
  return (
    <Select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={className}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </Select>
  )
}
