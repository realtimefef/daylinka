import type { InterviewQuestion } from '@/store/meet'
import { cn } from '@/lib/utils'

type Difficulty = InterviewQuestion['difficulty']

const LABEL: Record<Difficulty, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }
export const LEVEL: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3 }

/** Difficulty as a three-step meter plus its name. Not a status color: difficulty isn't a state. */
export function DifficultyMeter({ difficulty, onDark, className }: { difficulty: Difficulty; onDark?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[12.5px]', onDark ? 'text-white/70' : 'text-ink-2', className)}>
      <span className="flex items-end gap-[2px]" aria-hidden>
        {[1, 2, 3].map((n) => (
          <span key={n} className={cn('w-[3px] rounded-sm bg-current', n > LEVEL[difficulty] && 'opacity-25')} style={{ height: 4 + n * 3 }} />
        ))}
      </span>
      {LABEL[difficulty]}
    </span>
  )
}
