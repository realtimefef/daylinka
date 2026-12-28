import { SERIES } from '@/components/charts/Charts'
import type { Persona } from '@/store/auth'

export type SourceKey = 'blocks' | 'sessions' | 'tasks' | 'team' | 'classes' | 'coursework' | 'invoices' | 'bills' | 'dates' | 'bots'

export interface SourceMeta {
  key: SourceKey
  label: string
  /** SERIES color; unique within each workspace mode */
  color: string
  modes: Persona[]
  hint?: string
}

const ALL: Persona[] = ['student', 'business', 'personal']

/** Calendar sources in legend order. Colors never repeat inside one mode. */
export const SOURCES: SourceMeta[] = [
  { key: 'sessions', label: 'Meet sessions', color: SERIES[1], modes: ALL },
  { key: 'blocks', label: 'Time blocks', color: SERIES[0], modes: ALL },
  { key: 'classes', label: 'Classes', color: SERIES[6], modes: ['student'] },
  { key: 'coursework', label: 'Assignments and exams', color: SERIES[7], modes: ['student'] },
  { key: 'team', label: 'Team tasks', color: SERIES[6], modes: ['business'] },
  { key: 'tasks', label: 'My tasks', color: SERIES[2], modes: ALL },
  { key: 'invoices', label: 'Invoices due', color: SERIES[5], modes: ['business'] },
  { key: 'bills', label: 'Bills due', color: SERIES[3], modes: ['business', 'personal'] },
  { key: 'dates', label: 'Important dates', color: SERIES[6], modes: ['personal'] },
  { key: 'bots', label: 'Bot runs', color: SERIES[4], modes: ALL, hint: 'Week and day views' },
]

export const SOURCE_BY_KEY = Object.fromEntries(SOURCES.map((s) => [s.key, s])) as Record<SourceKey, SourceMeta>

export function sourcesFor(mode: Persona) {
  return SOURCES.filter((s) => s.modes.includes(mode))
}

/** Tinted fill for an event in either theme. */
export function tint(color: string, amount = 14) {
  return `color-mix(in srgb, ${color} ${amount}%, var(--color-surface))`
}
