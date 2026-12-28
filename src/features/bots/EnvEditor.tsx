import { useState } from 'react'
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react'
import { Button, IconButton, Input } from '@/components/ui'
import type { BotEnvVar } from '@/store/compute'
import { cn } from '@/lib/utils'

/** One message per row, or undefined when the row is fine. */
export function envErrors(vars: BotEnvVar[]): (string | undefined)[] {
  return vars.map((v, i) => {
    const key = v.key.trim()
    if (!key) return 'Enter a name, like API_TOKEN.'
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) return 'Use letters, numbers and underscores, starting with a letter.'
    if (vars.findIndex((o) => o.key.trim() === key) !== i) return `${key} is already set above. Remove one of them.`
    if (!v.value) return `Enter a value for ${key}, or remove it.`
    return undefined
  })
}

export function EnvEditor({
  value,
  onChange,
  errors = [],
  idPrefix,
}: {
  value: BotEnvVar[]
  onChange: (next: BotEnvVar[]) => void
  errors?: (string | undefined)[]
  idPrefix: string
}) {
  const [revealed, setRevealed] = useState<Set<number>>(() => new Set())
  const update = (i: number, patch: Partial<BotEnvVar>) => onChange(value.map((v, j) => (j === i ? { ...v, ...patch } : v)))
  const remove = (i: number) => {
    onChange(value.filter((_, j) => j !== i))
    setRevealed(new Set())
  }
  const toggleReveal = (i: number) =>
    setRevealed((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })

  return (
    <div className="flex flex-col gap-2">
      {value.length > 0 && (
        <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_150px] gap-2 text-[12.5px] text-ink-3 sm:grid" aria-hidden>
          <span>Name</span>
          <span>Value</span>
          <span />
        </div>
      )}
      <ul className="flex flex-col gap-2">
        {value.map((v, i) => {
          const error = errors[i]
          const label = v.key.trim() || `variable ${i + 1}`
          const masked = v.secret && !revealed.has(i)
          return (
            <li key={i} className={cn('rounded-[var(--radius-control)] sm:rounded-none', error && 'sm:pb-0')}>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_150px] sm:items-center">
                <Input
                  id={`${idPrefix}-key-${i}`}
                  value={v.key}
                  onChange={(e) => update(i, { key: e.target.value.toUpperCase().replace(/\s+/g, '_') })}
                  placeholder="API_TOKEN"
                  aria-label={`Name of ${label}`}
                  aria-invalid={!!error}
                  spellCheck={false}
                  autoComplete="off"
                  className="font-mono text-[13px]"
                />
                <div className="relative">
                  <Input
                    value={v.value}
                    type={masked ? 'password' : 'text'}
                    onChange={(e) => update(i, { value: e.target.value })}
                    placeholder={v.secret ? 'Secret value' : 'Value'}
                    aria-label={`Value of ${label}`}
                    aria-invalid={!!error && !v.value}
                    spellCheck={false}
                    autoComplete="off"
                    className={cn('font-mono text-[13px]', v.secret && 'pr-10')}
                  />
                  {v.secret && (
                    <IconButton
                      size="icon-sm"
                      label={masked ? `Show ${label}` : `Hide ${label}`}
                      onClick={() => toggleReveal(i)}
                      className="absolute right-1 top-1/2 -translate-y-1/2"
                    >
                      {masked ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                    </IconButton>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-ink-2">
                    <input
                      type="checkbox"
                      checked={v.secret}
                      onChange={(e) => update(i, { secret: e.target.checked })}
                      className="size-4 rounded border-line accent-[var(--color-night)]"
                    />
                    Secret
                  </label>
                  <IconButton size="icon-sm" label={`Remove ${label}`} onClick={() => remove(i)}>
                    <Trash2 className="size-4" />
                  </IconButton>
                </div>
              </div>
              {error && (
                <p className="mt-1 text-[12.5px] text-critical-text" role="alert">
                  {error}
                </p>
              )}
            </li>
          )
        })}
      </ul>
      <div>
        <Button variant="ghost" size="sm" icon={<Plus className="size-4" />} onClick={() => onChange([...value, { key: '', value: '', secret: false }])}>
          Add variable
        </Button>
      </div>
    </div>
  )
}
