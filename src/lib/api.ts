import { create } from 'zustand'

/**
 * HTTP client for the Daylinka server (`server/`, proxied at /api by Vite).
 * The app works without the server: callers check `useServer.getState().online`
 * and fall back to local-only behaviour when it is offline.
 */

const TOKEN_KEY = 'kairo:token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
  useServer.setState({ authenticated: !!token })
}

export class ApiError extends Error {
  status: number
  code: string
  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
  /** Skip the Authorization header (login, register, health). */
  anonymous?: boolean
  headers?: Record<string, string>
}

export async function api<T>(path: string, { method = 'GET', body, signal, anonymous, headers: extra }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json', ...extra }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getToken()
  if (token && !anonymous) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal })
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err
    useServer.setState({ online: false })
    throw new ApiError(0, 'network', 'Can’t reach the Daylinka server. Changes are saved on this device and sync when it’s back.')
  }

  const text = await res.text()
  const data = text ? (JSON.parse(text) as unknown) : null
  if (!res.ok) {
    const e = (data ?? {}) as { error?: string; message?: string }
    if (res.status === 401 && !anonymous) setToken(null)
    throw new ApiError(res.status, e.error ?? 'error', e.message ?? `Request failed with status ${res.status}`)
  }
  return data as T
}

interface ServerState {
  /** null until the first health check finishes */
  online: boolean | null
  authenticated: boolean
  assistantModel: string | null
  check: () => Promise<boolean>
}

export const useServer = create<ServerState>((set) => ({
  online: null,
  authenticated: !!localStorage.getItem(TOKEN_KEY),
  assistantModel: null,
  check: async () => {
    try {
      const res = await fetch('/api/health', { headers: { Accept: 'application/json' } })
      const type = res.headers.get('content-type') ?? ''
      // Vite serves index.html for unknown paths when the server is down, so check the body type too
      if (!res.ok || !type.includes('application/json')) throw new Error('offline')
      const body = (await res.json()) as { ok: boolean; assistantModel?: string | null }
      set({ online: !!body.ok, assistantModel: body.assistantModel ?? null })
      return !!body.ok
    } catch {
      set({ online: false, assistantModel: null })
      return false
    }
  },
}))
