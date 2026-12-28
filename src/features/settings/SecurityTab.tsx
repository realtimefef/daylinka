import { useState } from 'react'
import { Copy, KeyRound, Laptop, Plus, ShieldCheck, Smartphone } from 'lucide-react'
import { Badge, Button, Checkbox, ConfirmDialog, Dialog, Field, Input, Panel, PanelHeader, Segmented, Switch, toast } from '@/components/ui'
import { useWorkspace, type ApiKey } from '@/store/workspace'
import { useAuth } from '@/store/auth'
import { fmtDate, relativeTime } from '@/lib/utils'

const SCOPES = [
  { value: 'meet:read', label: 'Read rooms and sessions' },
  { value: 'meet:write', label: 'Create rooms and send invites' },
  { value: 'bots:read', label: 'Read bots and logs' },
  { value: 'bots:deploy', label: 'Deploy and restart bots' },
  { value: 'pcs:power', label: 'Start and stop cloud PCs' },
]

function CreateKeyDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const createKey = useWorkspace((s) => s.createKey)
  const [name, setName] = useState('')
  const [scopes, setScopes] = useState<string[]>(['bots:read'])
  const [secret, setSecret] = useState<string | null>(null)
  const [error, setError] = useState('')
  const close = () => {
    setName('')
    setSecret(null)
    setError('')
    setScopes(['bots:read'])
    onClose()
  }
  return (
    <Dialog
      open={open}
      onClose={close}
      title={secret ? 'Copy your new key' : 'Create API key'}
      description={secret ? 'This is the only time the full key is shown. Store it in your secrets manager.' : 'Keys act on behalf of this workspace with the scopes you pick.'}
      footer={
        secret ? (
          <Button onClick={close}>Done</Button>
        ) : (
          <>
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!name.trim()) return setError('Name the key so you can recognise it later.')
                if (!scopes.length) return setError('Pick at least one scope.')
                setSecret(createKey(name.trim(), scopes))
                toast('API key created', { tone: 'success' })
              }}
            >
              Create key
            </Button>
          </>
        )
      }
    >
      {secret ? (
        <div className="flex items-center gap-2 rounded-[var(--radius-control)] border border-line bg-paper p-3">
          <code className="min-w-0 flex-1 break-all font-mono text-[13px] text-ink">{secret}</code>
          <Button
            size="sm"
            variant="secondary"
            icon={<Copy className="size-3.5" />}
            onClick={() =>
              navigator.clipboard
                .writeText(secret)
                .then(() => toast('Key copied'))
                .catch(() => toast('Copy failed', { tone: 'error', description: 'Select the key and copy it manually.' }))
            }
          >
            Copy
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <Field label="Key name" error={error || undefined}>
            {(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} placeholder="For example, GitHub Actions" />}
          </Field>
          <fieldset>
            <legend className="mb-2 text-[13px] font-medium text-ink-2">Scopes</legend>
            <div className="flex flex-col gap-2">
              {SCOPES.map((s) => (
                <Checkbox
                  key={s.value}
                  checked={scopes.includes(s.value)}
                  onChange={(on) => setScopes(on ? [...scopes, s.value] : scopes.filter((x) => x !== s.value))}
                  label={
                    <span>
                      {s.label} <code className="ml-1 font-mono text-[12px] text-ink-3">{s.value}</code>
                    </span>
                  }
                />
              ))}
            </div>
          </fieldset>
        </div>
      )}
    </Dialog>
  )
}

export function SecurityTab() {
  const plan = useAuth((s) => s.user!.plan)
  const { sso, updateSso, twoFactor, setTwoFactor, sessions, endSession, apiKeys, revokeKey } = useWorkspace()
  const [ssoDraft, setSsoDraft] = useState(sso)
  const [creating, setCreating] = useState(false)
  const [revoking, setRevoking] = useState<ApiKey | null>(null)
  const ssoAllowed = plan === 'Enterprise' || plan === 'Business'

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <Panel>
        <PanelHeader
          title="Single sign-on"
          description="Let people sign in through your identity provider."
          actions={!ssoAllowed ? <Badge tone="dawn">Business and Enterprise</Badge> : sso.enabled ? <Badge tone="good">Connected</Badge> : <Badge>Not set up</Badge>}
        />
        <div className="flex flex-col gap-4 p-5">
          <Segmented<'saml' | 'oidc'>
            label="Protocol"
            value={ssoDraft.protocol}
            onChange={(v) => setSsoDraft({ ...ssoDraft, protocol: v })}
            items={[
              { value: 'saml', label: 'SAML 2.0' },
              { value: 'oidc', label: 'OpenID Connect' },
            ]}
          />
          <Field label="Email domain" hint="People with this domain are sent to your identity provider.">
            {(id) => <Input id={id} value={ssoDraft.domain} onChange={(e) => setSsoDraft({ ...ssoDraft, domain: e.target.value })} disabled={!ssoAllowed} />}
          </Field>
          <Field label={ssoDraft.protocol === 'saml' ? 'Metadata URL' : 'Issuer URL'}>
            {(id) => <Input id={id} value={ssoDraft.metadataUrl} onChange={(e) => setSsoDraft({ ...ssoDraft, metadataUrl: e.target.value })} disabled={!ssoAllowed} />}
          </Field>
          <Switch
            label="Require SSO for everyone"
            description="Password sign-in is turned off for members with your domain. Guests can still use passwords."
            checked={ssoDraft.enforced}
            onChange={(v) => setSsoDraft({ ...ssoDraft, enforced: v })}
            disabled={!ssoAllowed}
          />
          <div className="flex justify-end border-t border-line-soft pt-4">
            <Button
              disabled={!ssoAllowed}
              onClick={() => {
                if (!/^https:\/\/\S+$/.test(ssoDraft.metadataUrl)) return toast('Check the URL', { tone: 'error', description: 'It must start with https://.' })
                updateSso({ ...ssoDraft, enabled: true })
                toast('Single sign-on saved', { tone: 'success', description: 'Test it from a private window before requiring it.' })
              }}
            >
              Save single sign-on
            </Button>
          </div>
        </div>
      </Panel>

      <div className="flex flex-col gap-6">
        <Panel>
          <PanelHeader title="Two-step verification" description="Ask for a code from an authenticator app at sign-in." />
          <div className="flex items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-3">
              <ShieldCheck className={twoFactor ? 'size-5 text-good-text' : 'size-5 text-ink-3'} aria-hidden />
              <p className="text-sm text-ink">{twoFactor ? 'On for your account' : 'Off for your account'}</p>
            </div>
            <Switch
              checked={twoFactor}
              onChange={(v) => {
                setTwoFactor(v)
                toast(v ? 'Two-step verification turned on' : 'Two-step verification turned off', { tone: v ? 'success' : 'warning' })
              }}
            />
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Where you’re signed in" />
          <ul className="divide-y divide-line-soft">
            {sessions.map((s) => (
              <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                {s.device.includes('iPhone') ? <Smartphone className="size-5 text-ink-3" aria-hidden /> : <Laptop className="size-5 text-ink-3" aria-hidden />}
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-ink">
                    {s.device}
                    {s.current && <Badge tone="good" className="ml-2">This device</Badge>}
                  </p>
                  <p className="text-[12.5px] text-ink-3">
                    {s.location}, {s.ip}, {s.current ? 'active now' : `last seen ${relativeTime(s.lastSeen)}`}
                  </p>
                </div>
                {!s.current && (
                  <Button size="sm" variant="secondary" onClick={() => (endSession(s.id), toast('Signed out', { description: s.device }))}>
                    Sign out
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel className="xl:col-span-2">
        <PanelHeader
          title="API keys"
          description="Automate deploys, room creation and machine power from your own tools."
          actions={
            <Button size="sm" icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>
              Create API key
            </Button>
          }
        />
        {apiKeys.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-ink-3">No keys yet. Create one to call the Daylinka API from CI or scripts.</p>
        ) : (
          <ul className="divide-y divide-line-soft">
            {apiKeys.map((k) => (
              <li key={k.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3">
                <KeyRound className="size-4 text-ink-3" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">{k.name}</p>
                  <p className="text-[12.5px] text-ink-3">
                    <code className="font-mono">{k.prefix}…</code> created {fmtDate(k.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}, {k.lastUsed ? `last used ${relativeTime(k.lastUsed)}` : 'never used'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {k.scopes.map((s) => (
                    <Badge key={s}>{s}</Badge>
                  ))}
                </div>
                <Button size="sm" variant="ghost" className="text-critical-text" onClick={() => setRevoking(k)}>
                  Revoke
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <CreateKeyDialog open={creating} onClose={() => setCreating(false)} />
      <ConfirmDialog
        open={!!revoking}
        onClose={() => setRevoking(null)}
        onConfirm={() => {
          if (!revoking) return
          revokeKey(revoking.id)
          toast('API key revoked', { description: `Requests using “${revoking.name}” now fail.` })
        }}
        title={`Revoke “${revoking?.name ?? ''}”?`}
        description="Anything using this key stops working immediately. This can’t be undone."
        confirmLabel="Revoke key"
        danger
      />
    </div>
  )
}
