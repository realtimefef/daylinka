/**
 * Wire format of POST /api/assistant. Mirrors the exported types in server/assistant.ts, which
 * can't be imported here because it depends on Node and the model SDK. Keep the two in step.
 */

export interface AssistantToolCall {
  id: string
  name: string
  input: Record<string, unknown>
}

export interface AssistantToolResult {
  toolCallId: string
  content: string
  isError?: boolean
}

export interface AssistantMessage {
  role: 'user' | 'assistant'
  content: string
  toolCalls?: AssistantToolCall[]
  /** Blocks from the response that made `toolCalls`, sent back unchanged */
  raw?: unknown[]
  toolResults?: AssistantToolResult[]
}

export interface AssistantRequest {
  messages: AssistantMessage[]
  context: string
  tools: { name: string; description: string; input_schema: Record<string, unknown> }[]
}

export interface AssistantResponse {
  reply: string
  toolCalls: AssistantToolCall[]
  model: string | null
  raw?: unknown[]
}
