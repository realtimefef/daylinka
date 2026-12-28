import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Cloud, Copy, HardDrive, Link2, RefreshCw, Server, Terminal, Users, X } from 'lucide-react'
import { Avatar, Badge, Button, EmptyState, Field, IconButton, Input, Panel, PanelHeader, Select, StatusPill, toast } from '@/components/ui'
import { ApiError, api, useServer } from '@/lib/api'
import { connectServer, fetchHealth, syncNow, useSyncActivity } from '@/lib/bootstrap'
import { useRealtimeStatus } from '@/lib/realtime'
import { useAuth } from '@/store/auth'
import { fmtDate, relativeTime } from '@/lib/utils'

type Role = 'Owner' | 'Admin' | 'Member' | 'Guest'
type InviteRole = Exclude<Role, 'Owner'>

interface Member {
  id: string
  name: string
  email: string
  username: string
  role: Role
  joinedAt: string
  lastSeenAt: string | null
  online: boolean
}

interface PendingInvite {
  id: string
  email: string
  role: InviteRole
  createdAt: string
  expiresAt: string
  invitedBy: string | null
}

interface WorkspaceInfo {
  workspace: { id: string; name: string; plan: string; createdAt: string; role: Role }
  members: Member[]
  invites?: PendingInvite[]
}

interface AuditEvent {
  id: number
  action: string
  actor: { id: string; name: string } | null
  target: string | null
  detail: Record<string, unknown> | null
  at: string
}

function message(err: unknown) {
  return err instanceof ApiError ? err.message : 'Something went wrong. Try again in a moment.'
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5 first:pt-0 last:pb-0">
      <dt className="text-[13px] text-ink-3">{label}</dt>
      <dd className="min-w-0 text-right text-[13.5px] text-ink">{children}</dd>
    </div>
  )
}

function ConnectionPanel() {
  const online = useServer((s) => s.online)
  const authenticated = useServer((s) => s.authenticated)
  const isServerAccount = useAuth((s) => !!s.user?.workspaceId)
  const realtime = useRealtimeStatus((s) => s.mode)
  const { syncing, lastSyncedAt, error } = useSyncActivity()
  const [health, setHealth] = useState<{ version: string; assistantModel: string | null } | null>(null)
  const [retrying, setRetrying] = useState(false)

  useEffect(() => {
    let cancelled = false
    void fetchHealth().then((h) => !cancelled && setHealth(h))
    return () => {
      cancelled = true
    }
  }, [online])

  const retry = async () => {
    setRetrying(true)
    const ok = await connectServer()
    setRetrying(false)
    if (!ok) toast('The Daylinka server isn’t reachable', { tone: 'warning', description: 'Start it with npm run dev:all, then try again.' })
  }

  const sync = async () => {
    await syncNow()
    const failed = useSyncActivity.getState().error
    if (failed) toast('Sync didn’t finish', { tone: 'error', description: failed })
    else toast('Workspace synced', { tone: 'success', description: 'You have the latest copy from the server.' })
  }

  const canSync = online === true && authenticated && isServerAccount

  return (
    <Panel>
      <PanelHeader
        title="Connection"
        description="The Daylinka server stores accounts and shared workspaces, and relays live updates."
        actions={
          <Button size="sm" variant="secondary" loading={retrying} icon={<RefreshCw className="size-4" aria-hidden />} onClick={retry}>
            Retry connection
          </Button>
        }
      />
      <dl className="divide-y divide-line-soft px-5 py-4">
        <Row label="Server">
          {online === null ? (
            <StatusPill status="starting" label="Checking" />
          ) : online ? (
            <StatusPill status="healthy" label="Connected" />
          ) : (
            <StatusPill status="stopped" label="Not running" />
          )}
        </Row>
        <Row label="Server version">{health?.version ?? 'Not available'}</Row>
        <Row label="Assistant model">{health ? (health.assistantModel ?? 'Not configured') : 'Not available'}</Row>
        <Row label="Live updates">
          <span className="inline-flex items-center gap-1.5">
            {realtime === 'server' ? <Cloud className="size-4 text-good-text" aria-hidden /> : <HardDrive className="size-4 text-ink-3" aria-hidden />}
            {realtime === 'server' ? 'Across devices through the server' : 'Between tabs in this browser'}
          </span>
        </Row>
        <Row label="Last synced">{canSync && lastSyncedAt ? relativeTime(lastSyncedAt) : canSync ? 'Not yet' : 'Saved on this device only'}</Row>
      </dl>
      <div className="flex flex-wrap items-center gap-3 border-t border-line-soft px-5 py-4">
        <Button size="sm" loading={syncing} disabled={!canSync} icon={<RefreshCw className="size-4" aria-hidden />} onClick={sync}>
          Sync now
        </Button>
        <p className="text-[12.5px] text-ink-3">
          {canSync ? 'Pulls the latest copy of every synced area and uploads anything the server doesn’t have.' : 'Sync needs the server and an account stored on it.'}
        </p>
        {error && canSync && (
          <p className="w-full text-[12.5px] text-critical-text" role="alert">
            {error}
          </p>
        )}
      </div>
    </Panel>
  )
}

function AccountPanel() {
  const user = useAuth((s) => s.user)!
  const signOut = useAuth((s) => s.signOut)
  const online = useServer((s) => s.online)
  const authenticated = useServer((s) => s.authenticated)
  const navigate = useNavigate()
  const isServerAccount = !!user.workspaceId

  return (
    <Panel>
      <PanelHeader title="Account and workspace" description={isServerAccount ? 'Stored on the Daylinka server.' : 'Stored only in this browser.'} />
      <dl className="divide-y divide-line-soft px-5 py-4">
        <Row label="Signed in as">
          <span className="block truncate">{user.name}</span>
          <span className="block truncate text-[12.5px] text-ink-3">{user.email}</span>
        </Row>
        <Row label="Account stored">
          <span className="inline-flex items-center gap-1.5">
            {isServerAccount ? <Server className="size-4 text-ink-3" aria-hidden /> : <HardDrive className="size-4 text-ink-3" aria-hidden />}
            {isServerAccount ? 'On the Daylinka server' : 'On this device'}
          </span>
        </Row>
        {isServerAccount && !authenticated && (
          <Row label="Session">
            <span className="text-warn-text">Ended. Sign out and sign in again to sync.</span>
          </Row>
        )}
        <Row label="Workspace">{user.org}</Row>
        <Row label="Your role">{user.role}</Row>
        {isServerAccount && (
          <Row label="Workspace ID">
            <code className="font-mono text-[12.5px] text-ink-2">{user.workspaceId}</code>
          </Row>
        )}
      </dl>
      {!isServerAccount && online && (
        <div className="border-t border-line-soft px-5 py-4">
          <p className="text-[13px] text-ink-3">
            The server is running. Create an account on it to sync across devices and share a workspace. What you have in this browser is uploaded to the new account.
          </p>
          <Button
            size="sm"
            variant="secondary"
            className="mt-3"
            onClick={() => {
              signOut()
              navigate('/register')
            }}
          >
            Create a server account
          </Button>
        </div>
      )}
    </Panel>
  )
}

const ROLE_HELP: Record<InviteRole, string> = {
  Admin: 'Manages members, invites and workspace settings.',
  Member: 'Works with everything shared in the workspace.',
  Guest: 'Can see shared data but can’t change it.',
}

function InviteForm({ isOwner, onCreated }: { isOwner: boolean; onCreated: () => void }) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<InviteRole>('Member')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [link, setLink] = useState<{ url: string; email: string } | null>(null)
  const [copied, setCopied] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address, like name@company.com.')
    setError('')
    setLoading(true)
    try {
      const { invite } = await api<{ invite: { token: string; email: string } }>('/workspace/invites', { method: 'POST', body: { email: email.trim(), role } })
      setLink({ url: `${window.location.origin}/register?invite=${encodeURIComponent(invite.token)}`, email: invite.email })
      setCopied(false)
      setEmail('')
      onCreated()
    } catch (err) {
      setError(message(err))
    } finally {
      setLoading(false)
    }
  }

  const copy = async () => {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link.url)
      setCopied(true)
      toast('Invite link copied', { tone: 'success', description: `Send it to ${link.email}. It works for 7 days.` })
    } catch {
      toast('Couldn’t copy the link', { tone: 'warning', description: 'Select the link and copy it with Ctrl+C.' })
    }
  }

  return (
    <div className="border-t border-line-soft px-5 py-4">
      <form onSubmit={submit} className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_140px_auto] sm:items-start" noValidate>
        <Field label="Email address" error={error || undefined}>
          {(id) => <Input id={id} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" aria-invalid={!!error} />}
        </Field>
        <Field label="Role">
          {(id) => (
            <Select id={id} value={role} onChange={(e) => setRole(e.target.value as InviteRole)}>
              {(isOwner ? ['Admin', 'Member', 'Guest'] : ['Member', 'Guest']).map((r) => (
                <option key={r}>{r}</option>
              ))}
            </Select>
          )}
        </Field>
        <Button type="submit" loading={loading} icon={<Link2 className="size-4" aria-hidden />} className="sm:mt-[26px]">
          Create invite link
        </Button>
      </form>
      <p className="mt-2 text-[12.5px] text-ink-3">{ROLE_HELP[role]} Daylinka doesn’t send email: share the link yourself.</p>
      {link && (
        <div className="mt-4 rounded-[var(--radius-control)] border border-line bg-paper p-3">
          <p className="text-[13px] text-ink-2">Invite link for {link.email}</p>
          <div className="mt-2 flex gap-2">
            <Input readOnly value={link.url} onFocus={(e) => e.currentTarget.select()} aria-label={`Invite link for ${link.email}`} className="font-mono text-[12.5px]" />
            <Button variant="secondary" icon={copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />} onClick={copy}>
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function MembersPanel() {
  const me = useAuth((s) => s.user)!
  const online = useServer((s) => s.online)
  const [data, setData] = useState<WorkspaceInfo | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      setData(await api<WorkspaceInfo>('/workspace'))
      setError('')
    } catch (err) {
      setError(message(err))
    }
  }, [])

  useEffect(() => {
    if (online) void load()
  }, [online, load])

  const role = data?.workspace.role ?? me.role
  const isAdmin = role === 'Owner' || role === 'Admin'

  const changeRole = async (member: Member, next: InviteRole) => {
    try {
      await api(`/workspace/members/${encodeURIComponent(member.id)}`, { method: 'PATCH', body: { role: next } })
      toast('Role changed', { tone: 'success', description: `${member.name} is now ${next === 'Admin' ? 'an admin' : next === 'Guest' ? 'a guest' : 'a member'}.` })
      void load()
    } catch (err) {
      toast('Role not changed', { tone: 'error', description: message(err) })
    }
  }

  const revoke = async (invite: PendingInvite) => {
    try {
      await api(`/workspace/invites/${encodeURIComponent(invite.id)}`, { method: 'DELETE' })
      toast('Invite revoked', { description: `The link for ${invite.email} no longer works.` })
      void load()
    } catch (err) {
      toast('Invite not revoked', { tone: 'error', description: message(err) })
    }
  }

  if (!online) {
    return (
      <Panel>
        <PanelHeader title="Members" />
        <EmptyState icon={<Users className="size-5" aria-hidden />} title="Members need the server" description="Start the Daylinka server to see who’s in this workspace and invite people." />
      </Panel>
    )
  }

  return (
    <Panel>
      <PanelHeader
        title="Members"
        description={data ? `${data.members.length} ${data.members.length === 1 ? 'person' : 'people'} in ${data.workspace.name}` : 'People in this workspace'}
        actions={
          <IconButton label="Refresh members" size="icon-sm" onClick={() => void load()}>
            <RefreshCw className="size-4" aria-hidden />
          </IconButton>
        }
      />
      {error && (
        <p className="px-5 pt-4 text-[13px] text-critical-text" role="alert">
          {error}
        </p>
      )}
      <ul className="divide-y divide-line-soft">
        {data?.members.map((m) => {
          const locked = m.id === me.id || m.role === 'Owner' || (role !== 'Owner' && m.role === 'Admin')
          return (
            <li key={m.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
              <Avatar name={m.name} size={32} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">
                  {m.name}
                  {m.id === me.id && <span className="font-normal text-ink-3"> (you)</span>}
                </p>
                <p className="truncate text-[12.5px] text-ink-3">
                  {m.email}
                  {m.online ? ', online now' : m.lastSeenAt ? `, active ${relativeTime(m.lastSeenAt)}` : ''}
                </p>
              </div>
              {m.online && <StatusPill status="running" label="Online" />}
              {isAdmin && !locked ? (
                <Select
                  aria-label={`Role for ${m.name}`}
                  value={m.role}
                  onChange={(e) => void changeRole(m, e.target.value as InviteRole)}
                  className="w-[120px]"
                >
                  {(role === 'Owner' ? ['Admin', 'Member', 'Guest'] : ['Member', 'Guest']).map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </Select>
              ) : (
                <Badge tone={m.role === 'Owner' ? 'night' : 'neutral'}>{m.role}</Badge>
              )}
            </li>
          )
        })}
      </ul>
      {isAdmin && data?.invites && data.invites.length > 0 && (
        <div className="border-t border-line-soft px-5 py-4">
          <p className="text-[13px] font-medium text-ink-2">Pending invites</p>
          <ul className="mt-2 flex flex-col gap-2">
            {data.invites.map((i) => (
              <li key={i.id} className="flex items-center gap-3 text-[13px]">
                <span className="min-w-0 flex-1 truncate text-ink">{i.email}</span>
                <Badge>{i.role}</Badge>
                <span className="hidden text-ink-3 sm:inline">Expires {fmtDate(i.expiresAt)}</span>
                <IconButton label={`Revoke the invite for ${i.email}`} size="icon-sm" onClick={() => void revoke(i)}>
                  <X className="size-4" aria-hidden />
                </IconButton>
              </li>
            ))}
          </ul>
        </div>
      )}
      {isAdmin && <InviteForm isOwner={role === 'Owner'} onCreated={() => void load()} />}
    </Panel>
  )
}

const ACTIONS: Record<string, (e: AuditEvent) => string> = {
  'auth.sign_in': () => 'signed in',
  'auth.sign_in_failed': () => 'had a failed sign-in attempt',
  'auth.sign_out': () => 'signed out',
  'auth.sign_out_everywhere': () => 'signed out on every device',
  'workspace.created': () => 'created the workspace',
  'workspace.updated': () => 'updated the workspace settings',
  'invite.created': (e) => `invited ${e.target ?? 'someone'} as ${String(e.detail?.role ?? 'a member')}`,
  'invite.revoked': (e) => `revoked the invite for ${e.target ?? 'someone'}`,
  'member.joined': (e) => `joined as ${String(e.detail?.role ?? 'a member')}`,
  'member.role_changed': (e) => `changed ${e.target ?? 'a member'} from ${String(e.detail?.from)} to ${String(e.detail?.to)}`,
}

function ActivityPanel() {
  const [events, setEvents] = useState<AuditEvent[] | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    api<{ events: AuditEvent[] }>('/audit?limit=12')
      .then((res) => setEvents(res.events))
      .catch((err: unknown) => setError(message(err)))
  }, [])

  return (
    <Panel>
      <PanelHeader title="Recent server activity" description="Sign-ins, invites and role changes recorded by the server." />
      {error ? (
        <p className="px-5 py-4 text-[13px] text-critical-text" role="alert">
          {error}
        </p>
      ) : (
        <ul className="divide-y divide-line-soft">
          {events?.map((e) => (
            <li key={e.id} className="flex items-baseline justify-between gap-3 px-5 py-2.5 text-[13px]">
              <span className="min-w-0 text-ink">
                <span className="font-medium">{e.actor?.name ?? 'Someone'}</span> {(ACTIONS[e.action] ?? (() => e.action))(e)}
              </span>
              <span className="shrink-0 text-[12px] text-ink-3">{relativeTime(e.at)}</span>
            </li>
          ))}
          {events?.length === 0 && <li className="px-5 py-4 text-[13px] text-ink-3">Nothing recorded yet.</li>}
        </ul>
      )}
    </Panel>
  )
}

const COMMANDS: { command: string; text: string }[] = [
  { command: 'npm run dev:all', text: 'Runs the web app and the server together while you develop.' },
  { command: 'npm run server', text: 'Runs only the server, on port 8787, and restarts it when its files change.' },
  { command: 'npm run build && npm start', text: 'Builds the app and serves everything from one port.' },
]

function RunPanel() {
  return (
    <Panel>
      <PanelHeader title="Run the server" description="Daylinka works without it. With it, accounts, shared workspaces and live updates work across devices." />
      <ul className="flex flex-col gap-3 px-5 py-4">
        {COMMANDS.map((c) => (
          <li key={c.command}>
            <code className="inline-flex items-center gap-2 rounded-md bg-paper px-2.5 py-1.5 font-mono text-[12.5px] text-ink">
              <Terminal className="size-3.5 text-ink-3" aria-hidden />
              {c.command}
            </code>
            <p className="mt-1 text-[12.5px] text-ink-3">{c.text}</p>
          </li>
        ))}
      </ul>
      <p className="border-t border-line-soft px-5 py-4 text-[12.5px] text-ink-3">
        Settings go in a <code className="font-mono text-ink-2">.env</code> file (see <code className="font-mono text-ink-2">.env.example</code>): <code className="font-mono text-ink-2">PORT</code>,{' '}
        <code className="font-mono text-ink-2">ANTHROPIC_API_KEY</code> for the assistant and <code className="font-mono text-ink-2">KAIRO_ASSISTANT_MODEL</code>. Data is stored in{' '}
        <code className="font-mono text-ink-2">server/data/kairo.db</code>.
      </p>
    </Panel>
  )
}

export function ServerTab() {
  const user = useAuth((s) => s.user)!
  const online = useServer((s) => s.online)
  const isServerAccount = !!user.workspaceId
  const isAdmin = user.role === 'Owner' || user.role === 'Admin'

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-6">
        <ConnectionPanel />
        <AccountPanel />
        <RunPanel />
      </div>
      <div className="flex flex-col gap-6">
        {isServerAccount ? (
          <MembersPanel />
        ) : (
          <Panel>
            <PanelHeader title="Members" />
            <EmptyState
              icon={<Users className="size-5" aria-hidden />}
              title="Members need a server account"
              description="Accounts on this device can’t share a workspace. Sign in with an account on the Daylinka server to see members and invite people."
            />
          </Panel>
        )}
        {isServerAccount && isAdmin && online && <ActivityPanel />}
      </div>
    </div>
  )
}
