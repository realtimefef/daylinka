/**
 * Assistant contract shared by the server route (POST /api/assistant) and the web client.
 * The implementation lives here; server/index.ts only mounts it.
 *
 * The server never runs workspace actions. It passes the client's action schemas to the model as
 * tool definitions and returns the model's tool calls; the client runs them against its own stores
 * and sends the results back in a follow-up request (`toolCalls` + `raw` on the assistant message,
 * `toolResults` on the next user message). Plain `{ role, content }` messages keep working.
 */
import Anthropic from '@anthropic-ai/sdk'

export interface AssistantToolCall {
  id: string
  name: string
  input: Record<string, unknown>
}

export interface AssistantToolResult {
  /** The `id` of the tool call this answers */
  toolCallId: string
  /** Short result text produced by the client action */
  content: string
  isError?: boolean
}

export interface AssistantMessage {
  role: 'user' | 'assistant'
  content: string
  /** Follow-up rounds, assistant messages: the tool calls this reply made, in order. */
  toolCalls?: AssistantToolCall[]
  /** Follow-up rounds, assistant messages: the `raw` blocks from that response, sent back unchanged. */
  raw?: unknown[]
  /** Follow-up rounds, user messages: results for the previous assistant message's tool calls. */
  toolResults?: AssistantToolResult[]
}

export interface AssistantRequest {
  messages: AssistantMessage[]
  /** Compact JSON snapshot of the user's workspace, built by the client (today, tasks, bots, team…). */
  context: string
  /** Names of client-side actions the assistant may call (see src/features/assistant/actions.ts). */
  tools: { name: string; description: string; input_schema: Record<string, unknown> }[]
}

export interface AssistantResponse {
  reply: string
  toolCalls: AssistantToolCall[]
  /** Model id that answered, or null when the server has no model configured. */
  model: string | null
  /**
   * Provider content blocks of this reply, present when `toolCalls` is not empty. Send them back
   * unchanged as `raw` on the assistant message of the follow-up request so the model keeps its reasoning.
   */
  raw?: unknown[]
}

/** Thrown by handleAssistant with an HTTP status and a message that can be shown to the user. */
export class AssistantError extends Error {
  status: number
  code: string
  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'AssistantError'
    this.status = status
    this.code = code
  }
}

const DEFAULT_MODEL = 'claude-opus-5-5'
const MAX_TOKENS = 16000
const LIMITS = { messages: 80, chars: 12000, context: 30000, tools: 40 }

/** The configured model id when an API key is present, otherwise null (the client answers locally). */
export function assistantModel(): string | null {
  if (!process.env.ANTHROPIC_API_KEY?.trim()) return null
  return process.env.KAIRO_ASSISTANT_MODEL?.trim() || DEFAULT_MODEL
}

type Effort = 'low' | 'medium' | 'high' | 'xhigh' | 'max'

function effortSetting(): Effort {
  const value = process.env.KAIRO_ASSISTANT_EFFORT?.trim()
  return value === 'low' || value === 'high' || value === 'xhigh' || value === 'max' ? value : 'medium'
}

/** Models that accept output_config.effort. Older ones reject it, so it is only sent where known to work. */
function supportsEffort(model: string) {
  return /^claude-(fable|mythos|opus|sonnet|haiku)-5/.test(model) || /^claude-opus-4-[678]/.test(model) || /^claude-sonnet-4-6/.test(model)
}

/** Models with server-side refusal fallback ("default" picks the recommended substitute per refusal category). */
function supportsFallbacks(model: string) {
  return ['claude-fable-5-1', 'claude-opus-5-5', 'claude-opus-5', 'claude-sonnet-5-5'].includes(model)
}

let client: Anthropic | null = null

function anthropic() {
  // Reads ANTHROPIC_API_KEY from the environment; the key is never logged or returned.
  // The route gives each request 30 seconds, so one attempt stays under that and a quick failure can retry once.
  client ??= new Anthropic({ maxRetries: 1, timeout: 25_000 })
  return client
}

const INSTRUCTIONS = `You are the assistant inside Daylinka, a workspace app for video meetings, team tasks and daily reports, a bot runner, cloud PCs, a manager for studies, business or home, a tracker and a daily planner. You help one signed-in person with their own workspace.

How to work:
- Be concise. Answer in a few short sentences or a short list. Use plain words and sentence case. No headings, no tables.
- Use the tools to act. When the person asks for something a tool can do (create a task, plan a time block, schedule a session, log an expense, message a teammate, restart a bot, open a page), call the tool instead of explaining how to do it.
- Resolve relative dates and times ("tomorrow at 10", "this afternoon", "Friday") against "now" in the workspace snapshot. Pass dates as YYYY-MM-DD and times as HH:MM in 24-hour time.
- Refer to people, bots, habits and items by the names in the snapshot. If a name matches nobody or more than one person, ask a short question instead of guessing.
- Restarting a bot, sending a message and submitting a daily report are confirmed by the person in the app. When a tool result says confirmation is pending, say so briefly and don't call the tool again.
- Only state facts that appear in the workspace snapshot or in tool results. If something isn't there, say you don't have that information. Never make up names, numbers or dates.
- After tools run, say what changed in one or two sentences. Don't repeat raw tool output.`

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function todayLine(context: string) {
  try {
    const parsed: unknown = JSON.parse(context)
    if (isRecord(parsed) && typeof parsed.now === 'string') return `Now (the person's local time): ${parsed.now}.`
  } catch {
    // Context is free-form text; fall back to the server date below
  }
  return `Today's date (server, UTC): ${new Date().toISOString().slice(0, 10)}.`
}

const RAW_TYPES = new Set(['text', 'thinking', 'redacted_thinking', 'tool_use', 'fallback'])

/** Blocks the client echoes back from an earlier response. Anything unexpected falls back to a rebuilt turn. */
function echoedBlocks(raw: unknown[] | undefined): Anthropic.Beta.BetaContentBlockParam[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null
  if (!raw.every((b) => isRecord(b) && typeof b.type === 'string' && RAW_TYPES.has(b.type))) return null
  return raw as Anthropic.Beta.BetaContentBlockParam[]
}

function text(value: unknown) {
  return typeof value === 'string' ? value.slice(0, LIMITS.chars) : ''
}

function toParams(messages: AssistantMessage[]): Anthropic.Beta.BetaMessageParam[] {
  const out: Anthropic.Beta.BetaMessageParam[] = []
  for (const m of messages) {
    const content = text(m.content)
    if (m.role === 'assistant') {
      if (!out.length) continue // the conversation has to start with the person
      const calls = Array.isArray(m.toolCalls) ? m.toolCalls.filter((c) => isRecord(c) && typeof c.id === 'string' && typeof c.name === 'string') : []
      if (calls.length) {
        const blocks: Anthropic.Beta.BetaContentBlockParam[] = echoedBlocks(m.raw) ?? [
          ...(content.trim() ? [{ type: 'text' as const, text: content }] : []),
          ...calls.map((c) => ({ type: 'tool_use' as const, id: c.id, name: c.name, input: isRecord(c.input) ? c.input : {} })),
        ]
        out.push({ role: 'assistant', content: blocks })
      } else if (content.trim()) {
        out.push({ role: 'assistant', content })
      }
      continue
    }
    const results = Array.isArray(m.toolResults) ? m.toolResults.filter((r) => isRecord(r) && typeof r.toolCallId === 'string') : []
    if (results.length) {
      if (!out.length) continue // results without the call that asked for them
      const blocks: Anthropic.Beta.BetaContentBlockParam[] = results.map((r) => ({
        type: 'tool_result' as const,
        tool_use_id: r.toolCallId,
        content: text(r.content) || 'Done.',
        ...(r.isError ? { is_error: true } : {}),
      }))
      if (content.trim()) blocks.push({ type: 'text', text: content })
      out.push({ role: 'user', content: blocks })
    } else if (content.trim()) {
      out.push({ role: 'user', content })
    }
  }
  return out
}

const TOOL_NAME = /^[a-zA-Z0-9_-]{1,64}$/

function toTools(tools: AssistantRequest['tools']): Anthropic.Beta.BetaTool[] {
  if (!Array.isArray(tools)) return []
  return tools
    .filter((t) => isRecord(t) && typeof t.name === 'string' && TOOL_NAME.test(t.name) && isRecord(t.input_schema))
    .slice(0, LIMITS.tools)
    .map((t) => ({
      name: t.name,
      description: text(t.description),
      input_schema: { ...t.input_schema, type: 'object' as const },
    }))
}

function validate(req: AssistantRequest) {
  if (!isRecord(req) || !Array.isArray(req.messages) || !req.messages.length) {
    throw new AssistantError(400, 'invalid_request', 'Send at least one message.')
  }
  if (req.messages.length > LIMITS.messages) {
    throw new AssistantError(400, 'conversation_too_long', 'This conversation is too long. Start a new conversation to keep going.')
  }
  if (typeof req.context !== 'string' || req.context.length > LIMITS.context) {
    throw new AssistantError(400, 'invalid_context', 'The workspace snapshot is missing or too large.')
  }
}

function fromSdkError(err: unknown): AssistantError {
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
    return new AssistantError(503, 'assistant_unavailable', 'The assistant model rejected the server’s API key. Check ANTHROPIC_API_KEY on the server.')
  }
  if (err instanceof Anthropic.RateLimitError) {
    return new AssistantError(429, 'assistant_busy', 'The assistant model is handling too many requests. Try again in a minute.')
  }
  if (err instanceof Anthropic.BadRequestError) {
    return new AssistantError(400, 'assistant_bad_request', 'The assistant model couldn’t read this conversation. Start a new conversation and try again.')
  }
  if (err instanceof Anthropic.APIConnectionError) {
    return new AssistantError(503, 'assistant_unreachable', 'The server can’t reach the assistant model right now. Try again shortly.')
  }
  if (err instanceof Anthropic.APIError) {
    return new AssistantError(502, 'assistant_error', 'The assistant model returned an error. Try again shortly.')
  }
  return new AssistantError(500, 'assistant_error', 'Something went wrong while asking the assistant. Try again.')
}

export async function handleAssistant(req: AssistantRequest, user: { id: string; name: string }): Promise<AssistantResponse> {
  const model = assistantModel()
  if (!model) return { reply: '', toolCalls: [], model: null }
  validate(req)

  const messages = toParams(req.messages)
  if (!messages.length) throw new AssistantError(400, 'invalid_request', 'Send at least one message.')

  // Stable instructions first so tools + instructions stay cached; the per-turn snapshot follows.
  // The client sends the same snapshot for every follow-up round of one question, so the prefix stays byte-identical.
  const system: Anthropic.Beta.BetaTextBlockParam[] = [
    { type: 'text', text: INSTRUCTIONS, cache_control: { type: 'ephemeral' } },
    { type: 'text', text: `${todayLine(req.context)}\nSigned-in person: ${text(user.name) || 'unknown'}.\nWorkspace snapshot (JSON):\n${req.context}` },
  ]

  let response: Anthropic.Beta.BetaMessage
  try {
    response = await anthropic().beta.messages.create({
      model,
      max_tokens: MAX_TOKENS,
      system,
      messages,
      tools: toTools(req.tools),
      ...(supportsEffort(model) ? { output_config: { effort: effortSetting() } } : {}),
      ...(supportsFallbacks(model) ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
    })
  } catch (err) {
    throw fromSdkError(err)
  }

  if (response.stop_reason === 'refusal') {
    return { reply: 'I can’t help with that request. Try asking about your workspace in a different way.', toolCalls: [], model: response.model }
  }

  const reply = response.content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
    .map((b) => b.text)
    .join('\n\n')
    .trim()

  // A tool call cut off at max_tokens can parse as a partial object, so never hand it to the client
  if (response.stop_reason === 'max_tokens') {
    return { reply: reply || 'The answer was cut off. Ask a narrower question and try again.', toolCalls: [], model: response.model }
  }

  const toolCalls: AssistantToolCall[] = response.content
    .filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === 'tool_use')
    .map((b) => ({ id: b.id, name: b.name, input: isRecord(b.input) ? b.input : {} }))

  return {
    reply,
    toolCalls,
    model: response.model,
    ...(toolCalls.length ? { raw: response.content as unknown[] } : {}),
  }
}
