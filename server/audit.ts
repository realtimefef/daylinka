import { all, now, run } from './db.ts'

export interface AuditInput {
  workspaceId: string | null
  actor: { id: string; name: string } | null
  action: string
  target?: string | null
  detail?: Record<string, unknown>
  ip?: string | null
}

/** Record something an admin may want to review later (sign-ins, invites, role changes). */
export function audit({ workspaceId, actor, action, target, detail, ip }: AuditInput) {
  run(
    'INSERT INTO audit_events (workspace_id, actor_id, actor_name, action, target, detail, ip, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    workspaceId,
    actor?.id ?? null,
    actor?.name ?? null,
    action,
    target ?? null,
    detail ? JSON.stringify(detail) : null,
    ip ?? null,
    now(),
  )
}

interface AuditRow {
  id: number
  actor_id: string | null
  actor_name: string | null
  action: string
  target: string | null
  detail: string | null
  ip: string | null
  created_at: string
}

export function listAudit(workspaceId: string, limit: number) {
  return all<AuditRow>(
    'SELECT id, actor_id, actor_name, action, target, detail, ip, created_at FROM audit_events WHERE workspace_id = ? ORDER BY id DESC LIMIT ?',
    workspaceId,
    limit,
  ).map((row) => ({
    id: row.id,
    action: row.action,
    actor: row.actor_id ? { id: row.actor_id, name: row.actor_name ?? '' } : null,
    target: row.target,
    detail: row.detail ? (JSON.parse(row.detail) as Record<string, unknown>) : null,
    ip: row.ip,
    at: row.created_at,
  }))
}
