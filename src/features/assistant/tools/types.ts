import { fmtClock } from '@/lib/utils'
import { dayLabel } from '../parse'

/** JSON schema subset the actions use: flat objects of strings, numbers, booleans and string lists. */
export type PropSchema =
  | { type: 'string'; description: string; enum?: readonly string[] }
  | { type: 'number' | 'integer'; description: string; minimum?: number; maximum?: number }
  | { type: 'boolean'; description: string }
  | { type: 'array'; description: string; items: { type: 'string' } }

export interface InputSchema {
  type: 'object'
  properties: Record<string, PropSchema>
  required?: string[]
  additionalProperties: false
}

export type ActionInput = Record<string, unknown>

export interface ActionEnv {
  now: Date
  navigate: (to: string) => void
}

/** Shown as a card with a confirm button before the action runs. */
export interface Confirmation {
  title: string
  detail?: string
  confirmLabel: string
  /** Input to run with once confirmed (names resolved to ids, defaults filled in) */
  input: ActionInput
}

export interface ActionOutcome {
  ok: boolean
  /** Short result: sent to the model and used as the reply on this device */
  result: string
  /** Confirmation chip for changed data */
  chip?: { label: string; link?: string }
  undo?: () => void
  /** A next step to offer as a confirmation card, e.g. submitting a drafted report */
  followUp?: { name: string; confirmation: Confirmation }
}

export interface ActionDef {
  name: string
  description: string
  input_schema: InputSchema
  /** Ask first. Return an error when the target can't be resolved. */
  confirm?: (input: ActionInput, env: ActionEnv) => Confirmation | { error: string }
  run: (input: ActionInput, env: ActionEnv) => ActionOutcome
}

export function schema(properties: Record<string, PropSchema>, required: string[] = []): InputSchema {
  return { type: 'object', properties, required, additionalProperties: false }
}

export function str(input: ActionInput, key: string): string | undefined {
  const v = input[key]
  return typeof v === 'string' && v.trim() ? v.trim() : undefined
}

export function numberOf(input: ActionInput, key: string): number | undefined {
  const v = input[key]
  if (typeof v === 'number' && Number.isFinite(v)) return v
  if (typeof v === 'string' && v.trim() && Number.isFinite(Number(v))) return Number(v)
  return undefined
}

export function bool(input: ActionInput, key: string): boolean | undefined {
  const v = input[key]
  return typeof v === 'boolean' ? v : undefined
}

export function list(input: ActionInput, key: string): string[] {
  const v = input[key]
  if (Array.isArray(v)) return v.filter((x): x is string => typeof x === 'string' && !!x.trim()).map((x) => x.trim())
  if (typeof v === 'string' && v.trim()) return v.split(/,|\band\b/).map((x) => x.trim()).filter(Boolean)
  return []
}

export function fail(result: string): ActionOutcome {
  return { ok: false, result }
}

/** ‘Title’ in curly quotes, shortened for chips. */
export function quoted(title: string, max = 48) {
  const t = title.length > max ? `${title.slice(0, max - 1).trimEnd()}…` : title
  return `‘${t}’`
}

/** "today 14:00–16:00" or "Fri, Oct 30 09:30–10:00" */
export function whenLabel(date: string, start: number, end: number, now: Date) {
  return `${dayLabel(date, now)} ${fmtClock(start)}–${fmtClock(end)}`
}

export const DATE_HINT = 'Date as YYYY-MM-DD. Resolve words like "tomorrow" or "Friday" against now in the snapshot.'
export const TIME_HINT = 'Time as HH:MM, 24-hour.'
