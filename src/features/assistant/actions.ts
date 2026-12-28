import { COMPUTE_ACTIONS } from './tools/compute'
import { DAY_ACTIONS } from './tools/day'
import { MEET_ACTIONS } from './tools/meet'
import { TASK_ACTIONS } from './tools/tasks'
import { TEAM_ACTIONS } from './tools/team'
import { TRACKER_ACTIONS } from './tools/tracker'
import type { ActionDef, ActionEnv, ActionInput, ActionOutcome, Confirmation, InputSchema, PropSchema } from './tools/types'

export type { ActionDef, ActionEnv, ActionInput, ActionOutcome, Confirmation }

/**
 * Everything the assistant can do. Each action has a name, a description, a JSON schema for its
 * input and a run() that works against the real stores and returns a short result.
 * The same registry backs the model (as tool definitions) and the on-device engine.
 */
export const ACTIONS: ActionDef[] = [...DAY_ACTIONS, ...TASK_ACTIONS, ...TEAM_ACTIONS, ...MEET_ACTIONS, ...COMPUTE_ACTIONS, ...TRACKER_ACTIONS]

const byName = new Map(ACTIONS.map((a) => [a.name, a]))

export function getAction(name: string) {
  return byName.get(name)
}

/** Tool definitions sent with every model request. */
export function actionSchemas(): { name: string; description: string; input_schema: Record<string, unknown> }[] {
  return ACTIONS.map((a) => ({ name: a.name, description: a.description, input_schema: a.input_schema as unknown as Record<string, unknown> }))
}

function coerce(value: unknown, prop: PropSchema): { ok: true; value: unknown } | { ok: false } {
  switch (prop.type) {
    case 'string': {
      const s = typeof value === 'number' ? String(value) : value
      if (typeof s !== 'string') return { ok: false }
      if (prop.enum && !prop.enum.includes(s)) {
        const hit = prop.enum.find((e) => e.toLowerCase() === s.toLowerCase())
        return hit ? { ok: true, value: hit } : { ok: false }
      }
      return { ok: true, value: s }
    }
    case 'number':
    case 'integer': {
      const n = typeof value === 'string' ? Number(value) : value
      if (typeof n !== 'number' || !Number.isFinite(n)) return { ok: false }
      const v = prop.type === 'integer' ? Math.round(n) : n
      if ((prop.minimum !== undefined && v < prop.minimum) || (prop.maximum !== undefined && v > prop.maximum)) return { ok: false }
      return { ok: true, value: v }
    }
    case 'boolean':
      if (typeof value === 'boolean') return { ok: true, value }
      if (value === 'true' || value === 'false') return { ok: true, value: value === 'true' }
      return { ok: false }
    case 'array':
      if (typeof value === 'string') return { ok: true, value: value.split(',').map((s) => s.trim()).filter(Boolean) }
      if (!Array.isArray(value)) return { ok: false }
      return { ok: true, value: value.filter((v): v is string => typeof v === 'string') }
  }
}

/** Keeps known properties of the right type; reports missing or invalid required ones. */
export function validateInput(schema: InputSchema, raw: unknown): { input: ActionInput } | { error: string } {
  const source = typeof raw === 'object' && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {}
  const input: ActionInput = {}
  const problems: string[] = []
  for (const [key, prop] of Object.entries(schema.properties)) {
    const value = source[key]
    if (value === undefined || value === null || value === '') continue
    const result = coerce(value, prop)
    if (result.ok) input[key] = result.value
    else problems.push(`${key} is not valid`)
  }
  for (const key of schema.required ?? []) {
    if (input[key] === undefined && !problems.some((p) => p.startsWith(key))) problems.push(`${key} is missing`)
  }
  return problems.length ? { error: `Invalid input: ${problems.join(', ')}.` } : { input }
}

export type Prepared =
  | { kind: 'error'; message: string }
  | { kind: 'confirm'; confirmation: Confirmation }
  | { kind: 'run'; input: ActionInput }

/** Validates input and decides whether the action can run now or needs the person to confirm first. */
export function prepareAction(name: string, rawInput: unknown, env: ActionEnv): Prepared {
  const action = getAction(name)
  if (!action) return { kind: 'error', message: `There is no action called ${name}.` }
  const checked = validateInput(action.input_schema, rawInput)
  if ('error' in checked) return { kind: 'error', message: checked.error }
  if (!action.confirm) return { kind: 'run', input: checked.input }
  const confirmation = action.confirm(checked.input, env)
  if ('error' in confirmation) return { kind: 'error', message: confirmation.error }
  return { kind: 'confirm', confirmation }
}

/** Runs an action with already prepared (or confirmed) input. Never throws. */
export function runAction(name: string, input: ActionInput, env: ActionEnv): ActionOutcome {
  const action = getAction(name)
  if (!action) return { ok: false, result: `There is no action called ${name}.` }
  try {
    return action.run(input, env)
  } catch (err) {
    return { ok: false, result: `Couldn't finish that: ${err instanceof Error ? err.message : 'unexpected error'}.` }
  }
}
