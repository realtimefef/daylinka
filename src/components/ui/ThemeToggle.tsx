import { Check, Laptop, Moon, Sun } from 'lucide-react'
import { MenuItem, Popover } from './Popover'
import { useResolvedTheme, useTheme, type ThemeMode } from '@/store/theme'
import { cn } from '@/lib/utils'

const options: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'Match system', icon: Laptop },
]

/** Theme picker: light, dark or follow the operating system. */
export function ThemeToggle({ className }: { className?: string }) {
  const mode = useTheme((s) => s.mode)
  const setMode = useTheme((s) => s.setMode)
  const resolved = useResolvedTheme()
  const Icon = resolved === 'dark' ? Moon : Sun
  return (
    <Popover
      className="min-w-[200px]"
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-label={`Theme: ${options.find((o) => o.value === mode)?.label}`}
          title="Change theme"
          className={cn('grid size-10 place-items-center rounded-[var(--radius-control)] text-ink-2 hover:bg-ink/5 hover:text-ink', className)}
        >
          <Icon className="size-[18px]" />
        </button>
      )}
    >
      {(close) =>
        options.map((o) => (
          <MenuItem
            key={o.value}
            icon={<o.icon className="size-4" />}
            hint={mode === o.value ? <Check className="size-4 text-night" aria-label="Selected" /> : undefined}
            onClick={() => {
              setMode(o.value)
              close()
            }}
          >
            {o.label}
          </MenuItem>
        ))
      }
    </Popover>
  )
}
