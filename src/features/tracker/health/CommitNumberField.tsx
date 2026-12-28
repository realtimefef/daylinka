import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { Field, Input } from '@/components/ui'
import { parseNumber } from '../lib'

/**
 * Number input that saves when you leave it or press Enter. Empty clears the value.
 * Shows a short "Saved" note so the save is never silent.
 */
export function CommitNumberField({
  label,
  value,
  onCommit,
  min,
  max,
  step = 1,
  unit,
  placeholder,
  invalidMessage,
}: {
  label: string
  value: number | undefined
  onCommit: (next: number | undefined) => void
  min: number
  max: number
  step?: number
  unit?: string
  placeholder?: string
  invalidMessage: string
}) {
  const [draft, setDraft] = useState(value === undefined ? '' : String(value))
  const [error, setError] = useState<string>()
  const [saved, setSaved] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    setDraft(value === undefined ? '' : String(value))
    setError(undefined)
  }, [value])
  useEffect(() => () => clearTimeout(timer.current), [])

  const commit = () => {
    const n = parseNumber(draft)
    if (!draft.trim()) {
      if (value !== undefined) flash(undefined)
      setError(undefined)
      return
    }
    if (n === null || n < min || n > max) return setError(invalidMessage)
    setError(undefined)
    const rounded = Math.round(n / step) * step
    const clean = Number(rounded.toFixed(2))
    if (clean !== value) flash(clean)
    else setDraft(String(clean))
  }

  const flash = (next: number | undefined) => {
    onCommit(next)
    setSaved(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSaved(false), 1800)
  }

  return (
    <Field
      label={unit ? `${label} (${unit})` : label}
      error={error}
      hint={
        saved ? (
          <span className="flex items-center gap-1 text-good-text" role="status">
            <Check className="size-3.5" aria-hidden />
            Saved
          </span>
        ) : undefined
      }
    >
      {(id) => (
        <Input
          id={id}
          inputMode="decimal"
          className="tnum"
          placeholder={placeholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              commit()
            }
          }}
          aria-invalid={!!error}
        />
      )}
    </Field>
  )
}
