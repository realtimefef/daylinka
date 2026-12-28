import { HardDrive, Sparkles } from 'lucide-react'
import { useServer } from '@/lib/api'
import { cn } from '@/lib/utils'
import { modelLabel } from '../runner'

/** Says plainly where answers come from right now. */
export function ModeNote({ className }: { className?: string }) {
  const online = useServer((s) => s.online)
  const authenticated = useServer((s) => s.authenticated)
  const model = useServer((s) => s.assistantModel)
  const withModel = online === true && authenticated && !!model
  return (
    <p className={cn('flex items-center gap-1.5 text-[12px] text-ink-3', className)}>
      {withModel ? <Sparkles className="size-3.5 shrink-0" aria-hidden /> : <HardDrive className="size-3.5 shrink-0" aria-hidden />}
      <span>{withModel ? `Answered by ${modelLabel(model)}` : 'Answers come from your workspace data on this device'}</span>
    </p>
  )
}
