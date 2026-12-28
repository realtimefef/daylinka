import { useId, useState } from 'react'
import { ArrowDown, ArrowUp, Minus, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui'
import type { Course } from '@/store/manager'
import { cn } from '@/lib/utils'
import { gpaOf, letterGrade, seriesColor } from '../lib'

function GradeSlider({ course, value, onChange }: { course: Course; value: number | undefined; onChange: (v: number) => void }) {
  const id = useId()
  const shown = value ?? 85
  const changed = value !== course.grade
  return (
    <li className="py-2.5">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="flex min-w-0 items-center gap-2 text-[13px] font-medium text-ink">
          <span className="size-2 shrink-0 rounded-full" style={{ background: seriesColor(course.color) }} aria-hidden />
          <span className="truncate">{course.code}</span>
        </label>
        <span className={cn('tnum text-[13px]', changed ? 'font-semibold text-night' : 'text-ink-2')}>
          {value === undefined ? 'No grade yet' : `${value}% (${letterGrade(value).letter})`}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={40}
        max={100}
        step={1}
        value={shown}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={value === undefined ? 'No grade yet' : `${value} percent, ${letterGrade(value).letter}`}
        className="h-1.5 w-full cursor-pointer accent-[var(--color-night)]"
      />
    </li>
  )
}

/** Move a grade and see what it does to your GPA. Nothing here is saved. */
export function WhatIfCalculator({ courses, currentGpa }: { courses: Course[]; currentGpa: number | null }) {
  const initial = () => Object.fromEntries(courses.map((c) => [c.id, c.grade])) as Record<string, number | undefined>
  const [grades, setGrades] = useState(initial)
  const whatIf = gpaOf(courses.map((c) => ({ credits: c.credits, grade: grades[c.id] })))
  const delta = whatIf !== null && currentGpa !== null ? Math.round((whatIf - currentGpa) * 100) / 100 : 0
  const dirty = courses.some((c) => grades[c.id] !== c.grade)

  return (
    <div className="px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="heading text-[15px] text-ink">What-if calculator</h3>
          <p className="mt-0.5 text-[13px] text-ink-3">Drag a grade to see your new GPA. Nothing is saved.</p>
        </div>
        {dirty && (
          <Button variant="ghost" size="sm" icon={<RotateCcw className="size-3.5" aria-hidden />} onClick={() => setGrades(initial())}>
            Reset
          </Button>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-3 rounded-[var(--radius-control)] bg-night-soft px-4 py-3" aria-live="polite">
        <span className="text-[13px] text-night">What-if GPA</span>
        <span className="tnum ml-auto text-[24px] font-semibold leading-none text-night stretch-wide">{whatIf === null ? 'None' : whatIf.toFixed(2)}</span>
        <span
          className={cn(
            'tnum inline-flex items-center gap-0.5 text-[12.5px] font-medium',
            delta > 0 ? 'text-good-text' : delta < 0 ? 'text-critical-text' : 'text-ink-3',
          )}
        >
          {delta > 0 ? <ArrowUp className="size-3.5" aria-hidden /> : delta < 0 ? <ArrowDown className="size-3.5" aria-hidden /> : <Minus className="size-3.5" aria-hidden />}
          {delta === 0 ? 'No change' : `${delta > 0 ? '+' : ''}${delta.toFixed(2)}`}
        </span>
      </div>

      <ul className="mt-2 divide-y divide-line-soft">
        {courses.map((c) => (
          <GradeSlider key={c.id} course={c} value={grades[c.id]} onChange={(v) => setGrades((g) => ({ ...g, [c.id]: v }))} />
        ))}
      </ul>
    </div>
  )
}
