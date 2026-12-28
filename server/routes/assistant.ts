import express from 'express'
import { AssistantError, handleAssistant, type AssistantRequest } from '../assistant.ts'
import { auth, requireAuth } from '../auth.ts'
import { LIMITS } from '../config.ts'
import { HttpError, RateLimiter, bodyOf, fail, tooMany, waitText } from '../http.ts'

const json = express.json({ limit: '1mb' })
const perUser = new RateLimiter(20, 60_000)

class TimeoutError extends Error {}

function withTimeout<T>(promise: Promise<T>, ms: number) {
  let timer: NodeJS.Timeout | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new TimeoutError('timeout')), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

/** A message for the person using the app; details stay in the server log. */
function friendly(err: unknown) {
  if (err instanceof TimeoutError) return `The assistant took longer than ${LIMITS.assistantTimeoutMs / 1000} seconds to answer. Try again, or ask a shorter question.`
  const status = (err as { status?: unknown }).status
  if (status === 401 || status === 403) return 'The server’s Anthropic API key was rejected. Check ANTHROPIC_API_KEY in .env and restart the server.'
  if (status === 429) return 'The assistant is getting too many requests right now. Wait a minute, then try again.'
  if (typeof status === 'number' && status >= 500) return 'The assistant service is busy or unavailable. Try again in a moment.'
  return 'The assistant couldn’t answer right now. Try again in a moment.'
}

export function assistantRouter() {
  const router = express.Router()

  router.post('/assistant', requireAuth, json, async (req, res) => {
    const { user } = auth(req)
    const wait = perUser.hit(user.id)
    if (wait) tooMany(wait, `You’ve sent a lot of requests to the assistant. Try again in ${waitText(wait)}.`)

    const body = bodyOf(req)
    if (!Array.isArray(body.messages) || body.messages.length === 0) fail(400, 'invalid_request', 'Send at least one message to the assistant.')
    const valid = (body.messages as unknown[]).every((m) => {
      const msg = m as { role?: unknown; content?: unknown } | null
      return (msg?.role === 'user' || msg?.role === 'assistant') && (typeof msg.content === 'string' || Array.isArray(msg.content))
    })
    if (!valid) fail(400, 'invalid_request', 'Each message needs a role of user or assistant and some content.')
    // Pass the body through so fields added to the contract later still arrive
    const request = {
      ...body,
      context: typeof body.context === 'string' ? body.context : '',
      tools: Array.isArray(body.tools) ? body.tools : [],
    } as unknown as AssistantRequest

    try {
      res.json(await withTimeout(handleAssistant(request, { id: user.id, name: user.name }), LIMITS.assistantTimeoutMs))
    } catch (err) {
      if (err instanceof HttpError) throw err
      // The assistant module already wrote a message meant for the person using the app
      if (err instanceof AssistantError) throw new HttpError(err.status, err.code, err.message)
      console.error('[kairo] assistant request failed:', err)
      throw new HttpError(502, 'assistant_failed', friendly(err))
    }
  })

  return router
}
