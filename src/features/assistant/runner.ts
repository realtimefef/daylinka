import { ApiError, api, useServer } from '@/lib/api'
import { uid } from '@/lib/utils'
import { useAssistant, type ActionRecord, type ChatTurn } from '@/store/assistant'
import type { AssistantMessage, AssistantRequest, AssistantResponse, AssistantToolCall, AssistantToolResult } from './protocol'
import { actionSchemas, prepareAction, runAction, type ActionEnv, type ActionInput, type Confirmation } from './actions'
import { contextString } from './context'
import { planLocal } from './localEngine'

/**
 * Runs one question end to end: with the model when the server has one, otherwise with the
 * on-device engine. Actions always run here, on the client, against the real stores.
 */

const MAX_ROUNDS = 3
const HISTORY_TURNS = 24

/** Undo callbacks for actions run in this session (closures can't be persisted). */
const undoRegistry = new Map<string, () => void>()

export function canUndo(actionId: string) {
  return undoRegistry.has(actionId)
}

export function modelAvailable() {
  const s = useServer.getState()
  return s.online === true && s.authenticated && !!s.assistantModel
}

interface CallResult {
  /** For the model */
  content: string
  isError: boolean
  /** For the reply on this device */
  text: string
  records: ActionRecord[]
}

function pendingRecord(name: string, c: Confirmation): ActionRecord {
  return { id: uid('a_'), name, input: c.input, status: 'pending', label: c.title, detail: c.detail, confirmLabel: c.confirmLabel }
}

function executeCall(name: string, rawInput: unknown, env: ActionEnv): CallResult {
  const prepared = prepareAction(name, rawInput, env)
  if (prepared.kind === 'error') return { content: prepared.message, isError: true, text: prepared.message, records: [] }
  if (prepared.kind === 'confirm') {
    const c = prepared.confirmation
    return {
      content: `Waiting for the person to confirm in the app (${c.title}). Don't call ${name} again for this.`,
      isError: false,
      text: 'Check the details below and confirm to go ahead.',
      records: [pendingRecord(name, c)],
    }
  }
  const outcome = runAction(name, prepared.input, env)
  const records: ActionRecord[] = []
  if (outcome.ok && outcome.chip) {
    const record: ActionRecord = { id: uid('a_'), name, input: prepared.input, status: 'done', label: outcome.chip.label, link: outcome.chip.link }
    if (outcome.undo) undoRegistry.set(record.id, outcome.undo)
    records.push(record)
  }
  let content = outcome.result
  if (outcome.followUp) {
    records.push(pendingRecord(outcome.followUp.name, outcome.followUp.confirmation))
    content += `\nA confirmation card for ${outcome.followUp.name} is shown to the person. Don't call ${outcome.followUp.name} unless they ask for changes.`
  }
  return { content, isError: !outcome.ok, text: outcome.result, records }
}

const STATUS_NOTE: Record<ActionRecord['status'], string> = {
  done: 'done',
  failed: 'failed',
  pending: 'waiting for confirmation',
  cancelled: 'cancelled by the person',
  undone: 'undone by the person',
}

/** Earlier turns as plain text, with what each reply did, so the model has the thread without replaying old tool calls. */
function historyMessages(turns: ChatTurn[]): AssistantMessage[] {
  const recent = turns.slice(-HISTORY_TURNS)
  const firstUser = recent.findIndex((t) => t.role === 'user')
  return recent.slice(Math.max(0, firstUser)).map((t) => {
    if (t.role === 'user') return { role: 'user', content: t.text }
    const actions = t.actions?.length ? `\n\n(Actions: ${t.actions.map((a) => `${a.label} [${STATUS_NOTE[a.status]}]`).join('; ')})` : ''
    return { role: 'assistant', content: `${t.text}${actions}`.trim() || '(no reply)' }
  })
}

function prettyModel(id: string) {
  return id
    .split('-')
    .filter((p) => !/^\d{8}$/.test(p))
    .reduce<string[]>((acc, part) => {
      const prev = acc[acc.length - 1]
      if (/^\d+$/.test(part) && prev && /\d$/.test(prev)) acc[acc.length - 1] = `${prev}.${part}`
      else acc.push(/^\d/.test(part) ? part : part[0]!.toUpperCase() + part.slice(1))
      return acc
    }, [])
    .join(' ')
}

/** "Answered by Claude Opus 5.5" style label for a model id. */
export function modelLabel(id: string) {
  return prettyModel(id)
}

interface Reply {
  text: string
  actions: ActionRecord[]
  source: string
  note?: string
}

function runLocal(question: string, env: ActionEnv): Reply {
  const plan = planLocal(question, env.now)
  if (!plan.calls.length) return { text: plan.reply ?? '', actions: [], source: 'local' }
  const results = plan.calls.map((c) => executeCall(c.name, c.input, env))
  return {
    text: [plan.reply, ...results.map((r) => r.text)].filter(Boolean).join('\n\n'),
    actions: results.flatMap((r) => r.records),
    source: 'local',
  }
}

class NoModelError extends Error {}

async function runModel(question: string, earlier: ChatTurn[], env: ActionEnv, records: ActionRecord[], results: CallResult[]): Promise<Reply> {
  // One snapshot per question: every round sends the same context so the request prefix stays identical
  const context = contextString(env.now)
  const tools = actionSchemas()
  const messages: AssistantMessage[] = [...historyMessages(earlier), { role: 'user', content: question }]
  let model = ''

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const body: AssistantRequest = { messages, context, tools }
    const res = await api<AssistantResponse>('/assistant', { method: 'POST', body })
    if (!res.model) throw new NoModelError()
    model = res.model
    if (!res.toolCalls.length) {
      const text = res.reply || results.map((r) => r.text).join('\n\n')
      return { text, actions: records, source: model }
    }
    const roundResults = res.toolCalls.map((call: AssistantToolCall) => executeCall(call.name, call.input, env))
    for (const r of roundResults) {
      results.push(r)
      records.push(...r.records)
    }
    if (round === MAX_ROUNDS) {
      return { text: res.reply || roundResults.map((r) => r.text).join('\n\n'), actions: records, source: model }
    }
    const toolResults: AssistantToolResult[] = res.toolCalls.map((call, i) => ({
      toolCallId: call.id,
      content: roundResults[i]!.content,
      ...(roundResults[i]!.isError ? { isError: true } : {}),
    }))
    messages.push({ role: 'assistant', content: res.reply, toolCalls: res.toolCalls, ...(res.raw ? { raw: res.raw } : {}) })
    messages.push({ role: 'user', content: '', toolResults })
  }
  return { text: results.map((r) => r.text).join('\n\n'), actions: records, source: model || 'local' }
}

function fallbackNote(err: unknown) {
  const local = 'This answer comes from your workspace data on this device.'
  if (err instanceof ApiError && err.status === 401) return `Sign in to the Daylinka server again to get answers from the model. ${local}`
  if (err instanceof ApiError && err.status === 0) return `Can’t reach the Daylinka server right now. ${local}`
  // Server errors carry a message written for people (see AssistantError in server/assistant.ts)
  if (err instanceof ApiError && err.message) return `${err.message.replace(/\.?$/, '.')} ${local}`
  return `The assistant model didn’t answer. ${local}`
}

/** Ask the assistant in a conversation. Adds the question and the reply to the store. */
export async function ask(conversationId: string, question: string, env: ActionEnv) {
  const store = useAssistant.getState()
  const conversation = store.conversations.find((c) => c.id === conversationId)
  if (!conversation || !question.trim()) return
  const earlier = conversation.turns
  store.addTurn(conversationId, { role: 'user', text: question.trim() })
  store.setBusy(conversationId)

  let reply: Reply
  try {
    if (!modelAvailable()) reply = runLocal(question, env)
    else {
      const records: ActionRecord[] = []
      const results: CallResult[] = []
      try {
        reply = await runModel(question.trim(), earlier, env, records, results)
      } catch (err) {
        if (err instanceof NoModelError) reply = runLocal(question, env)
        else if (records.length || results.length) {
          // Some actions already ran: report them instead of running the question again on the device
          reply = { text: results.map((r) => r.text).join('\n\n'), actions: records, source: 'local', note: fallbackNote(err) }
        } else reply = { ...runLocal(question, env), note: fallbackNote(err) }
      }
    }
  } catch (err) {
    reply = { text: `Something went wrong: ${err instanceof Error ? err.message : 'unexpected error'}. Try again.`, actions: [], source: 'local' }
  } finally {
    useAssistant.getState().setBusy(null)
  }

  useAssistant.getState().addTurn(conversationId, {
    role: 'assistant',
    text: reply.text || 'Done.',
    actions: reply.actions.length ? reply.actions : undefined,
    source: reply.source,
    note: reply.note,
  })
}

/** Runs a pending action the person confirmed. */
export function confirmAction(conversationId: string, turnId: string, record: ActionRecord, env: ActionEnv) {
  const outcome = runAction(record.name, record.input as ActionInput, env)
  const update = useAssistant.getState().updateAction
  if (!outcome.ok) return update(conversationId, turnId, record.id, { status: 'failed', label: outcome.result, detail: undefined })
  if (outcome.undo) undoRegistry.set(record.id, outcome.undo)
  update(conversationId, turnId, record.id, { status: 'done', label: outcome.chip?.label ?? outcome.result, link: outcome.chip?.link, detail: undefined })
}

export function cancelAction(conversationId: string, turnId: string, record: ActionRecord) {
  useAssistant.getState().updateAction(conversationId, turnId, record.id, { status: 'cancelled' })
}

export function undoAction(conversationId: string, turnId: string, record: ActionRecord) {
  const undo = undoRegistry.get(record.id)
  if (!undo) return
  undo()
  undoRegistry.delete(record.id)
  useAssistant.getState().updateAction(conversationId, turnId, record.id, { status: 'undone' })
}
