import { Link } from 'react-router-dom'
import { version as serverVersion } from '../../../../package.json'
import { DocLayout, type TocItem } from '../blocks'
import { CONTACT } from '../contact'
import { usePageMeta } from '../usePageMeta'
import { Note, TableWrap } from '../support/content/parts'
import { CodeBlock } from './CodeBlock'

const TOC: TocItem[] = [
  { id: 'overview', title: 'Overview' },
  { id: 'endpoints', title: 'Endpoint reference' },
  { id: 'architecture', title: 'Architecture' },
  { id: 'run-locally', title: 'Run locally' },
  { id: 'environment', title: 'Environment variables' },
  { id: 'deploy-render', title: 'Deploy on Render' },
  { id: 'authentication', title: 'Authentication' },
  { id: 'state-sync', title: 'State sync' },
  { id: 'workspace', title: 'Workspaces and invites' },
  { id: 'audit-log', title: 'Audit log' },
  { id: 'assistant', title: 'Assistant' },
  { id: 'realtime', title: 'Realtime WebSocket' },
  { id: 'errors', title: 'Errors' },
  { id: 'rate-limits', title: 'Rate and size limits' },
  { id: 'security', title: 'Security notes' },
]

function Method({ children }: { children: string }) {
  return <code className="font-semibold">{children}</code>
}

export default function DocsPage() {
  usePageMeta(
    'Developer docs',
    'The Daylinka REST API, realtime WebSocket protocol, state sync, assistant endpoint and a guide to running and deploying your own Daylinka server.',
  )
  return (
    <DocLayout
      crumbs={[{ to: '/', label: 'Home' }, { label: 'Developer docs' }]}
      title="Developer docs"
      lead="Everything the Daylinka server does: accounts, workspaces and invites, state sync, the audit log, the assistant and the realtime relay, plus how to run it on your machine and deploy it on Render."
      meta={
        <span className="tnum">
          Server version {serverVersion}. Every endpoint, field and limit on this page is taken from the server code in <code>server/</code>.
        </span>
      }
      toc={TOC}
    >
      <h2 id="overview">Overview</h2>
      <p>
        Daylinka is a single-page React app with an optional Node server. The app is complete on its own: every area keeps its data in the browser, and
        video rooms and chat connect tabs of the same browser. The server adds what one browser can’t do alone:
      </p>
      <ul>
        <li>Accounts with passwords and session tokens</li>
        <li>Workspaces with roles, invite links and an audit log</li>
        <li>Sync of every store across devices and teammates, with live updates</li>
        <li>A realtime relay for video signaling, chat, typing and presence across devices</li>
        <li>The assistant endpoint, which calls a Claude model when an API key is set</li>
      </ul>
      <p>
        One process serves the JSON API under <code>/api</code>, the WebSocket at <code>/ws</code> and, after <code>npm run build</code>, the web app
        itself from <code>dist/</code>. All request and response bodies are JSON in UTF-8. Timestamps are ISO 8601 strings in UTC, such as{' '}
        <code>2026-10-26T09:14:03.512Z</code>.
      </p>
      <Note tone="info" title="What’s real and what’s simulated.">
        Accounts, workspaces, invites, sync, realtime, camera and screen sharing, peer-to-peer video, the code runner for JavaScript, automations and the
        assistant’s actions are real. Bot builds and logs, cloud PC provisioning and the remote desktop, billing, single sign-on and email delivery are
        simulated in the browser. Each sits behind a store action, so it can be connected to real infrastructure without changing the screens.
      </Note>

      <h2 id="endpoints">Endpoint reference</h2>
      <p>
        “Session” means the request needs <code>Authorization: Bearer &lt;token&gt;</code>. “Admin” means a session whose role is Owner or Admin.
      </p>
      <TableWrap min={640}>
        <table>
          <thead>
            <tr>
              <th>Method</th>
              <th>Path</th>
              <th>Access</th>
              <th>What it does</th>
            </tr>
          </thead>
          <tbody>
            {(
              [
                ['GET', '/api/health', 'Public', 'Server version and assistant model'],
                ['POST', '/api/auth/register', 'Public', 'Create an account and a workspace, or join one with an invite'],
                ['POST', '/api/auth/login', 'Public', 'Sign in with an email or username'],
                ['POST', '/api/auth/logout', 'Session', 'End this session, or every session'],
                ['GET', '/api/auth/me', 'Session', 'The signed-in user'],
                ['PATCH', '/api/auth/me', 'Session', 'Update name, username, phone, time zone or mode'],
                ['GET', '/api/state', 'Session', 'Every synced document you can see'],
                ['GET', '/api/state/:key', 'Session', 'One document with its version'],
                ['PUT', '/api/state/:key', 'Session', 'Save one document'],
                ['GET', '/api/workspace', 'Session', 'The workspace, its members and pending invites'],
                ['PATCH', '/api/workspace', 'Admin', 'Rename the workspace or change its plan'],
                ['POST', '/api/workspace/invites', 'Admin', 'Create an invite link'],
                ['GET', '/api/workspace/invites/:token', 'Public', 'Look up an invite before registering'],
                ['DELETE', '/api/workspace/invites/:id', 'Admin', 'Revoke an invite'],
                ['PATCH', '/api/workspace/members/:userId', 'Admin', 'Change a member’s role'],
                ['GET', '/api/audit', 'Admin', 'Recent audit events'],
                ['POST', '/api/assistant', 'Session', 'Ask the assistant model'],
                ['GET', '/ws?token=…', 'Session', 'Open the realtime WebSocket'],
              ] as const
            ).map(([m, p, a, w]) => (
              <tr key={`${m} ${p}`}>
                <td>
                  <Method>{m}</Method>
                </td>
                <td>
                  <code>{p}</code>
                </td>
                <td>{a}</td>
                <td>{w}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
      <p>
        Any other path under <code>/api</code> returns <code>404</code> with the code <code>not_found</code>. A health check needs no session:
      </p>
      <CodeBlock
        label="GET /api/health, response 200"
        code={`
{
  "ok": true,
  "version": "1.0.0",
  "assistantModel": "claude-opus-5-5"
}`}
      />
      <p>
        <code>version</code> comes from <code>package.json</code>. <code>assistantModel</code> is <code>null</code> when no Anthropic API key is set.
      </p>

      <h2 id="architecture">Architecture</h2>
      <CodeBlock
        label="How the pieces connect"
        code={`
Browser (React 19 app)
  |- localStorage            every store, under kairo:* keys
  |- fetch /api/*        ->  Express 5  ->  SQLite (node:sqlite, WAL)
  |- WebSocket /ws       ->  Realtime hub (in memory)
  '- BroadcastChannel        tab-to-tab fallback when there is no server
`}
      />
      <h3>Web app</h3>
      <p>
        React 19, TypeScript, Vite, Tailwind CSS 4, React Router and Zustand. Each area has one store, persisted in <code>localStorage</code> under a{' '}
        <code>kairo:</code> key. Three modules talk to the server:
      </p>
      <ul>
        <li>
          <code>src/lib/api.ts</code>: <code>api()</code> wraps <code>fetch</code>, adds the bearer token kept under <code>kairo:token</code>, and
          throws <code>ApiError</code> with the server’s status, code and message. <code>useServer</code> runs the health check and holds{' '}
          <code>online</code> and <code>assistantModel</code>. A 401 clears the stored token.
        </li>
        <li>
          <code>src/lib/sync.ts</code>: storage for persisted stores that writes locally and then to <code>PUT /api/state/:key</code>.
        </li>
        <li>
          <code>src/lib/realtime.ts</code>: one pub/sub API over the WebSocket when the server is up, or <code>BroadcastChannel</code> between tabs when
          it isn’t.
        </li>
      </ul>
      <p>
        On start, the app checks <code>/api/health</code>, restores the session with <code>GET /api/auth/me</code> and starts syncing. It checks again
        every 30 seconds, so it connects as soon as the server comes up.
      </p>
      <h3>Server</h3>
      <p>
        Node 24 runs the TypeScript in <code>server/</code> directly, with Express 5, the <code>ws</code> library and the built-in{' '}
        <code>node:sqlite</code> module, so there are no native dependencies. Migrations run on start and are tracked with{' '}
        <code>PRAGMA user_version</code>. The tables are <code>workspaces</code>, <code>users</code>, <code>memberships</code>, <code>invites</code>,{' '}
        <code>sessions</code>, <code>state_docs</code> and <code>audit_events</code>. Expired sessions and audit events older than 180 days are removed
        at start and every hour.
      </p>
      <Note tone="warn" title="Run one instance.">
        Rate limits and realtime presence live in the server’s memory, so a second instance would split them. Keep the instance count at 1.
      </Note>

      <h2 id="run-locally">Run locally</h2>
      <p>
        You need Node 24 or newer (see <code>engines</code> in <code>package.json</code> and <code>.node-version</code>).
      </p>
      <CodeBlock
        label="Terminal"
        code={`
npm install
cp .env.example .env     # optional: add ANTHROPIC_API_KEY for the assistant model
npm run dev:all`}
      />
      <p>
        <code>dev:all</code> starts the web app on <code>http://localhost:5173</code> and the API server on port <code>8787</code> together. Vite
        proxies <code>/api</code> and <code>/ws</code> to the server, so the app and API share one origin. Check the server with:
      </p>
      <CodeBlock label="Terminal" code={`curl -s http://localhost:8787/api/health`} />
      <TableWrap min={560}>
        <table>
          <thead>
            <tr>
              <th>Script</th>
              <th>What it runs</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>npm run dev</code>
              </td>
              <td>The web app only. Everything stays in the browser.</td>
            </tr>
            <tr>
              <td>
                <code>npm run server</code>
              </td>
              <td>
                The API on port 8787, restarting when files change. Loads <code>.env</code> if it exists.
              </td>
            </tr>
            <tr>
              <td>
                <code>npm run dev:all</code>
              </td>
              <td>Both of the above, in one terminal</td>
            </tr>
            <tr>
              <td>
                <code>npm run build</code>
              </td>
              <td>
                Type-checks and builds the web app into <code>dist/</code>
              </td>
            </tr>
            <tr>
              <td>
                <code>npm start</code>
              </td>
              <td>The server in production mode, serving the API, WebSocket and built app on one port</td>
            </tr>
            <tr>
              <td>
                <code>npm run typecheck</code>
              </td>
              <td>Type checks for the web app and the server</td>
            </tr>
          </tbody>
        </table>
      </TableWrap>
      <p>
        If port 8787 is taken, the server stops with a message; set <code>PORT</code> in <code>.env</code> to a free port. Some Node versions warn
        that <code>node:sqlite</code> is experimental; the server hides that warning because it’s expected.
      </p>

      <h2 id="environment">Environment variables</h2>
      <p>
        Copy <code>.env.example</code> to <code>.env</code>. Every variable is optional.
      </p>
      <TableWrap min={620}>
        <table>
          <thead>
            <tr>
              <th>Variable</th>
              <th>Default</th>
              <th>What it does</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>PORT</code>
              </td>
              <td>
                <code>8787</code>
              </td>
              <td>Port for the API, realtime and, after a build, the web app</td>
            </tr>
            <tr>
              <td>
                <code>ANTHROPIC_API_KEY</code>
              </td>
              <td>Not set</td>
              <td>Turns on the assistant model. Without it the app’s built-in engine answers.</td>
            </tr>
            <tr>
              <td>
                <code>KAIRO_ASSISTANT_MODEL</code>
              </td>
              <td>
                <code>claude-opus-5-5</code>
              </td>
              <td>Model id the assistant uses</td>
            </tr>
            <tr>
              <td>
                <code>KAIRO_ASSISTANT_EFFORT</code>
              </td>
              <td>
                <code>medium</code>
              </td>
              <td>
                <code>low</code>, <code>medium</code>, <code>high</code>, <code>xhigh</code> or <code>max</code>. Sent only to models that accept an
                effort setting.
              </td>
            </tr>
            <tr>
              <td>
                <code>KAIRO_DB</code>
              </td>
              <td>
                <code>server/data/kairo.db</code>
              </td>
              <td>
                Path of the SQLite file. <code>:memory:</code> keeps everything in memory, which is handy for tests.
              </td>
            </tr>
            <tr>
              <td>
                <code>KAIRO_PUBLIC_URL</code>
              </td>
              <td>Not set</td>
              <td>
                Public address of the app, such as <code>https://daylinka.com</code>, used in invite links
              </td>
            </tr>
            <tr>
              <td>
                <code>KAIRO_DIST</code>
              </td>
              <td>
                <code>dist</code>
              </td>
              <td>Folder with the production build to serve</td>
            </tr>
            <tr>
              <td>
                <code>KAIRO_TRUST_PROXY</code>
              </td>
              <td>
                <code>1</code> on Render, <code>loopback</code> elsewhere
              </td>
              <td>Which proxies to trust for the client IP used by rate limits and the audit log: a hop count or an Express trust setting</td>
            </tr>
            <tr>
              <td>
                <code>TZ</code>
              </td>
              <td>System zone</td>
              <td>
                Server clock. Set it to <code>UTC</code>. People choose their own display zone in the app.
              </td>
            </tr>
          </tbody>
        </table>
      </TableWrap>
      <p>
        On Render, the platform also sets <code>RENDER</code>, which makes the server trust one proxy hop, and <code>RENDER_EXTERNAL_URL</code>, which
        invite links use when <code>KAIRO_PUBLIC_URL</code> isn’t set.
      </p>

      <h2 id="deploy-render">Deploy on Render</h2>
      <p>
        The repository includes a Render Blueprint, <code>render.yaml</code>: one web service that builds the app and runs the server, which serves
        the API, the WebSocket and the web app on a single port.
      </p>
      <ol>
        <li>
          Push the project to GitHub or GitLab, including <code>package-lock.json</code>, <code>render.yaml</code> and <code>.node-version</code>.
        </li>
        <li>
          In Render, choose New, then Blueprint, and pick the repository. Render reads <code>render.yaml</code> and creates the <code>kairo</code>{' '}
          service.
        </li>
        <li>
          Optional: set <code>ANTHROPIC_API_KEY</code> in the service’s Environment tab. The Blueprint declares it without a value so the key never
          lives in the repository.
        </li>
        <li>
          Deploy. Render checks <code>/api/health</code> before sending traffic, and invite links pick up the service’s public address automatically.
        </li>
      </ol>
      <TableWrap min={600}>
        <table>
          <thead>
            <tr>
              <th>Setting</th>
              <th>Value</th>
              <th>Why</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Build command</td>
              <td>
                <code>npm ci --include=dev &amp;&amp; npm run build</code>
              </td>
              <td>Vite, TypeScript and Tailwind are dev dependencies but are needed to build</td>
            </tr>
            <tr>
              <td>Start command</td>
              <td>
                <code>npm start</code>
              </td>
              <td>
                Runs <code>server/index.ts</code>
              </td>
            </tr>
            <tr>
              <td>
                <code>NODE_VERSION</code>
              </td>
              <td>
                <code>24</code>
              </td>
              <td>Runs TypeScript directly and provides built-in SQLite</td>
            </tr>
            <tr>
              <td>
                <code>TZ</code>
              </td>
              <td>
                <code>UTC</code>
              </td>
              <td>Server clock on GMT+0</td>
            </tr>
            <tr>
              <td>Disk</td>
              <td>
                1 GB at <code>/var/data</code>, with <code>KAIRO_DB=/var/data/kairo.db</code>
              </td>
              <td>Keeps accounts and synced data across deploys</td>
            </tr>
            <tr>
              <td>Plan and region</td>
              <td>
                <code>starter</code> in <code>singapore</code>
              </td>
              <td>Persistent disks need a paid instance. Other regions: oregon, ohio, virginia and frankfurt.</td>
            </tr>
          </tbody>
        </table>
      </TableWrap>
      <Note tone="warn" title="Trying the free plan?">
        Delete the <code>disk</code> block and set <code>plan: free</code>. The app still runs, but the database resets whenever the service redeploys
        or restarts, and free services sleep when idle.
      </Note>

      <h2 id="authentication">Authentication</h2>
      <p>
        The server uses opaque session tokens. A token is 32 random bytes encoded as base64url (43 characters). The server stores only its SHA-256
        hash. Send it on every request that needs a session:
      </p>
      <CodeBlock label="Request header" code={`Authorization: Bearer <token>`} />
      <p>
        A session lasts 30 days from sign-in. Activity doesn’t extend it. Missing tokens return <code>401 unauthorized</code>, and unknown or expired
        ones return <code>401 session_expired</code>.
      </p>

      <h3>Register</h3>
      <CodeBlock
        label="POST /api/auth/register"
        code={`
{
  "name": "Maya Ortiz",
  "email": "maya@example.com",
  "password": "Lantern-harbor-42",
  "persona": "business",
  "org": "Northwind Labs",
  "timezone": "Europe/Berlin"
}`}
      />
      <TableWrap min={560}>
        <table>
          <thead>
            <tr>
              <th>Field</th>
              <th>Rules</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>name</code>
              </td>
              <td>Required. 2 to 80 characters; repeated spaces collapse to one.</td>
            </tr>
            <tr>
              <td>
                <code>email</code>
              </td>
              <td>Required. A valid address up to 254 characters, stored in lowercase.</td>
            </tr>
            <tr>
              <td>
                <code>password</code>
              </td>
              <td>Required. 8 to 128 characters with an uppercase letter, a lowercase letter and a number.</td>
            </tr>
            <tr>
              <td>
                <code>persona</code>
              </td>
              <td>
                <code>student</code>, <code>business</code> or <code>personal</code>. Defaults to <code>business</code>. Sets the new workspace’s plan:
                Free, Business or Personal.
              </td>
            </tr>
            <tr>
              <td>
                <code>org</code>
              </td>
              <td>
                Workspace name, up to 80 characters. Defaults to “My studies”, “Personal” or the first name plus “’s team”.
              </td>
            </tr>
            <tr>
              <td>
                <code>timezone</code>
              </td>
              <td>
                An IANA zone. Missing or unknown zones become <code>UTC</code>.
              </td>
            </tr>
            <tr>
              <td>
                <code>inviteToken</code>
              </td>
              <td>Optional. Joins the invite’s workspace with the invite’s role instead of creating a workspace.</td>
            </tr>
          </tbody>
        </table>
      </TableWrap>
      <CodeBlock
        label="Response 201"
        code={`
{
  "token": "pQ7vX2mN9sR4tW8yB1cD6fH3jK5lZ0aE2gU7iO4qS9w",
  "user": {
    "id": "u_Hk2mT9xQvLp4",
    "name": "Maya Ortiz",
    "email": "maya@example.com",
    "username": "maya",
    "persona": "business",
    "org": "Northwind Labs",
    "role": "Owner",
    "plan": "Business",
    "timezone": "Europe/Berlin",
    "createdAt": "2026-10-26T09:14:03.512Z",
    "workspaceId": "w_P8sLm2QaZ7cR"
  }
}`}
      />
      <p>
        The username is derived from the email’s local part and made unique. <code>phone</code> appears on the user only when it’s set. The new user
        is the workspace’s Owner. Errors: <code>invalid_name</code>, <code>invalid_email</code>, <code>weak_password</code>,{' '}
        <code>invalid_persona</code>, <code>invalid_org</code> and <code>invite_email_mismatch</code> (400), <code>email_taken</code> (409),{' '}
        <code>invite_expired</code> (410) and <code>rate_limited</code> (429).
      </p>

      <h3>Sign in</h3>
      <CodeBlock
        label="POST /api/auth/login"
        code={`
{
  "email": "maya@example.com",
  "password": "Lantern-harbor-42"
}`}
      />
      <p>
        Send <code>username</code> instead of <code>email</code> to sign in by username. An identifier containing <code>@</code> is looked up as an
        email. The response is the same <code>{'{ token, user }'}</code> shape as registering, with status 200. Wrong credentials return{' '}
        <code>401 invalid_credentials</code> without saying which part was wrong, and unknown emails take as long to check as real ones.
      </p>

      <h3>Sign out</h3>
      <CodeBlock
        label="POST /api/auth/logout"
        code={`
{ "all": true }`}
      />
      <p>
        The body is optional. Without it, only the current session ends; with <code>"all": true</code>, every session of the user ends. The response
        is <code>{'{ "ok": true }'}</code>, and realtime connections opened with an ended session close with code <code>4001</code>.
      </p>

      <h3>The signed-in user</h3>
      <p>
        <Method>GET</Method> <code>/api/auth/me</code> returns <code>{'{ "user": { … } }'}</code>. <Method>PATCH</Method> <code>/api/auth/me</code>{' '}
        updates any of these fields and returns the updated user:
      </p>
      <CodeBlock
        label="PATCH /api/auth/me"
        code={`
{
  "name": "Maya Ortiz",
  "username": "maya.o",
  "phone": "+49 30 1234 5678",
  "timezone": "Europe/Berlin",
  "persona": "personal"
}`}
      />
      <ul>
        <li>
          <code>username</code>: 2 to 32 lowercase letters, numbers, dots or underscores. Taken names return <code>409 username_taken</code>.
        </li>
        <li>
          <code>phone</code>: digits, spaces and <code>+ ( ) . -</code>, up to 32 characters. Send <code>null</code> or an empty string to remove it.
        </li>
        <li>
          <code>timezone</code>: an IANA zone, or <code>400 invalid_timezone</code>.
        </li>
        <li>Fields you leave out stay as they are.</li>
      </ul>

      <h2 id="state-sync">State sync</h2>
      <p>
        Each store in the app is one JSON document under a key like <code>kairo:team</code>. Keys match <code>^kairo:[a-z-]+$</code> and are at most
        64 characters. The server decides who a document belongs to:
      </p>
      <TableWrap min={560}>
        <table>
          <thead>
            <tr>
              <th>Scope</th>
              <th>Keys</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Shared with the workspace</td>
              <td>
                <code>kairo:team</code>, <code>kairo:messages</code>, <code>kairo:reports</code>, <code>kairo:automations</code>,{' '}
                <code>kairo:meet</code>, <code>kairo:compute</code>, <code>kairo:workspace</code>
              </td>
            </tr>
            <tr>
              <td>Private to the user</td>
              <td>
                Every other key, including <code>kairo:manager</code>, <code>kairo:tracker</code>, <code>kairo:daily</code>,{' '}
                <code>kairo:assistant</code>, <code>kairo:notifications</code> and keys the server doesn’t know yet
              </td>
            </tr>
            <tr>
              <td>Never stored</td>
              <td>
                <code>kairo:auth</code>, <code>kairo:theme</code>, <code>kairo:token</code> return <code>400 key_not_synced</code>
              </td>
            </tr>
          </tbody>
        </table>
      </TableWrap>

      <h3>Read everything</h3>
      <CodeBlock
        label="GET /api/state, response 200"
        code={`
{
  "states": {
    "kairo:team": { "state": { "members": [] }, "version": 3 },
    "kairo:daily": { "state": { "blocks": [] }, "version": 2 }
  }
}`}
      />
      <p>
        Values are whatever the client stored, here the persisted Zustand state with its version. The response holds the workspace’s shared documents
        and your private ones.
      </p>

      <h3>Read one document</h3>
      <CodeBlock
        label="GET /api/state/kairo:team, response 200"
        code={`
{
  "value": { "state": { "members": [] }, "version": 3 },
  "version": 42,
  "updatedAt": "2026-10-26T09:20:11.004Z",
  "updatedBy": "u_Hk2mT9xQvLp4"
}`}
      />
      <p>
        <code>version</code> counts writes, starting at 1. A key with nothing stored returns <code>404 not_found</code>.
      </p>

      <h3>Write a document</h3>
      <CodeBlock
        label="PUT /api/state/kairo:team"
        code={`
curl -s -X PUT http://localhost:8787/api/state/kairo:team \\
  -H "Authorization: Bearer $KAIRO_TOKEN" \\
  -H "Content-Type: application/json" \\
  -H "X-Kairo-Client: c_9f2a61b3c4d5" \\
  -d '{ "value": { "state": { "members": [] }, "version": 3 } }'

# 200
{ "ok": true, "key": "kairo:team", "version": 43, "updatedAt": "2026-10-26T09:21:40.118Z" }`}
      />
      <ul>
        <li>
          The body must be <code>{'{ "value": … }'}</code>, or the server returns <code>400 missing_value</code>. The serialized value can be up to 2
          MB; larger ones return <code>413 payload_too_large</code>.
        </li>
        <li>
          <strong>Last write wins.</strong> There are no preconditions: each write replaces the whole document and bumps the version.
        </li>
        <li>
          Guests can read shared documents but writing one returns <code>403 forbidden</code>. Their private documents work normally.
        </li>
      </ul>

      <h3>Live updates and X-Kairo-Client</h3>
      <p>
        After a write, the server publishes a message on the workspace’s <code>state</code> topic with <code>from: "server"</code> and{' '}
        <code>{'{ "key": "kairo:team", "by": "u_…" }'}</code> as data. Clients that receive it fetch the key again.
      </p>
      <ul>
        <li>
          Send your realtime client id, from the <code>welcome</code> frame, in <code>X-Kairo-Client</code> (up to 64 characters). The server then
          skips only that connection, so your other tabs and devices update too.
        </li>
        <li>Without the header, the server skips every connection of the writing user.</li>
        <li>
          For private documents, the message goes only to your own other connections, and only when the header is present.
        </li>
      </ul>
      <p>
        The web app writes to <code>localStorage</code> first, sends changes about 800 ms after the last one, keeps failed writes queued, pulls
        everything on sign-in and pushes local documents the server doesn’t have yet.
      </p>

      <h2 id="workspace">Workspaces and invites</h2>
      <p>
        Every account belongs to exactly one workspace. Roles are <code>Owner</code>, <code>Admin</code>, <code>Member</code> and <code>Guest</code>.
      </p>
      <h3>Read the workspace</h3>
      <CodeBlock
        label="GET /api/workspace, response 200"
        code={`
{
  "workspace": {
    "id": "w_P8sLm2QaZ7cR",
    "name": "Northwind Labs",
    "plan": "Business",
    "persona": "business",
    "createdAt": "2026-10-26T09:14:03.512Z",
    "role": "Owner"
  },
  "members": [
    {
      "id": "u_Hk2mT9xQvLp4",
      "name": "Maya Ortiz",
      "email": "maya@example.com",
      "username": "maya",
      "role": "Owner",
      "joinedAt": "2026-10-26T09:14:03.512Z",
      "lastSeenAt": "2026-10-26T09:31:52.660Z",
      "online": true
    }
  ],
  "invites": [
    {
      "id": "i_3RkQe8VbN1sT",
      "email": "daniel@example.com",
      "role": "Member",
      "createdAt": "2026-10-26T09:25:00.000Z",
      "expiresAt": "2026-11-02T09:25:00.000Z",
      "invitedBy": "Maya Ortiz"
    }
  ]
}`}
      />
      <p>
        <code>workspace.role</code> is your own role. <code>online</code> is true when the member has an open realtime connection. Members are sorted
        by role, then name. <code>invites</code> lists pending invites and is only included for owners and admins.
      </p>
      <h3>Update the workspace</h3>
      <p>
        <Method>PATCH</Method> <code>/api/workspace</code> (admin) accepts <code>name</code> (1 to 80 characters) and <code>plan</code> (
        <code>Free</code>, <code>Personal</code>, <code>Business</code> or <code>Enterprise</code>), and returns{' '}
        <code>{'{ workspace, user }'}</code>. Changes are audited and announced on the <code>workspace</code> topic as{' '}
        <code>{'{ "type": "updated", "by": "u_…" }'}</code>.
      </p>
      <h3>Create an invite</h3>
      <CodeBlock
        label="POST /api/workspace/invites"
        code={`
{ "email": "daniel@example.com", "role": "Member" }

# 201
{
  "invite": {
    "id": "i_3RkQe8VbN1sT",
    "token": "Zt5nB8wQ2xL7cV4mK9sD1fG6hJ3pR0yA5eU8iO2qW7k",
    "url": "https://daylinka.com/register?invite=Zt5nB8wQ2xL7cV4mK9sD1fG6hJ3pR0yA5eU8iO2qW7k",
    "email": "daniel@example.com",
    "role": "Member",
    "expiresAt": "2026-11-02T09:25:00.000Z"
  }
}`}
      />
      <ul>
        <li>
          <code>role</code> is <code>Admin</code>, <code>Member</code> (the default) or <code>Guest</code>. Only the owner can invite admins.
        </li>
        <li>Invites last 7 days. Creating a new invite for an address revokes earlier pending ones, so only the newest link works.</li>
        <li>
          Existing members return <code>409 already_member</code>.
        </li>
        <li>
          The link’s base is <code>KAIRO_PUBLIC_URL</code>, then <code>RENDER_EXTERNAL_URL</code>, then the request’s <code>Origin</code>, then its
          host.
        </li>
        <li>The token is shown once; the server stores only its hash.</li>
      </ul>
      <h3>Look up, accept and revoke</h3>
      <ul>
        <li>
          <Method>GET</Method> <code>/api/workspace/invites/:token</code> needs no session and returns{' '}
          <code>{'{ invite: { email, role, workspace: { name }, invitedBy, expiresAt } }'}</code>, or <code>404 invite_not_found</code> when it’s
          expired, used or replaced. It allows 60 lookups a minute per IP.
        </li>
        <li>
          To accept, register with <code>inviteToken</code>. The email must match the invite. Invites only create new accounts.
        </li>
        <li>
          <Method>DELETE</Method> <code>/api/workspace/invites/:id</code> (admin) revokes a pending invite and returns{' '}
          <code>{'{ "ok": true }'}</code>.
        </li>
      </ul>
      <h3>Change a role</h3>
      <CodeBlock
        label="PATCH /api/workspace/members/u_7xWq2LmZp9Rt"
        code={`
{ "role": "Guest" }

# 200
{ "ok": true, "role": "Guest" }`}
      />
      <p>
        Nobody can change their own role (<code>400 own_role</code>), the owner’s role is fixed, and only the owner can make or change admins (
        <code>403 forbidden</code>). Changes are audited and announced on the <code>workspace</code> topic as{' '}
        <code>{'{ "type": "members", "by": "u_…" }'}</code>. There’s no endpoint to remove a member or transfer ownership in this version.
      </p>

      <h2 id="audit-log">Audit log</h2>
      <p>
        <Method>GET</Method> <code>/api/audit?limit=50</code> (admin) returns the newest events first. <code>limit</code> is 1 to 200 and defaults to
        50. Events are kept for 180 days.
      </p>
      <CodeBlock
        label="GET /api/audit?limit=2, response 200"
        code={`
{
  "events": [
    {
      "id": 118,
      "action": "member.role_changed",
      "actor": { "id": "u_Hk2mT9xQvLp4", "name": "Maya Ortiz" },
      "target": "daniel@example.com",
      "detail": { "from": "Member", "to": "Guest" },
      "ip": "203.0.113.24",
      "at": "2026-10-26T10:02:17.448Z"
    },
    {
      "id": 117,
      "action": "auth.sign_in_failed",
      "actor": { "id": "u_7xWq2LmZp9Rt", "name": "Daniel Reyes" },
      "target": "daniel@example.com",
      "detail": null,
      "ip": "198.51.100.7",
      "at": "2026-10-26T09:58:03.120Z"
    }
  ]
}`}
      />
      <TableWrap min={520}>
        <table>
          <thead>
            <tr>
              <th>Action</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>workspace.created</code>
              </td>
              <td>
                <code>{'{ persona }'}</code>
              </td>
            </tr>
            <tr>
              <td>
                <code>member.joined</code>
              </td>
              <td>
                <code>{'{ role, via: "invite" }'}</code>
              </td>
            </tr>
            <tr>
              <td>
                <code>auth.sign_in</code>
              </td>
              <td>
                <code>{'{ method: "password" | "register" }'}</code>
              </td>
            </tr>
            <tr>
              <td>
                <code>auth.sign_in_failed</code>, <code>auth.sign_out</code>, <code>auth.sign_out_everywhere</code>, <code>invite.revoked</code>
              </td>
              <td>None</td>
            </tr>
            <tr>
              <td>
                <code>invite.created</code>
              </td>
              <td>
                <code>{'{ role }'}</code>
              </td>
            </tr>
            <tr>
              <td>
                <code>member.role_changed</code>
              </td>
              <td>
                <code>{'{ from, to }'}</code>
              </td>
            </tr>
            <tr>
              <td>
                <code>workspace.updated</code>
              </td>
              <td>The changed fields</td>
            </tr>
          </tbody>
        </table>
      </TableWrap>

      <h2 id="assistant">Assistant</h2>
      <p>
        <Method>POST</Method> <code>/api/assistant</code> passes a conversation to a Claude model with the client’s actions as tools. The server never
        runs workspace actions itself: it returns the model’s tool calls, the client runs them against its own stores, and sends the results back in a
        follow-up request.
      </p>
      <CodeBlock
        label="POST /api/assistant"
        code={`
{
  "messages": [
    { "role": "user", "content": "Plan a 2-hour focus block this afternoon" }
  ],
  "context": "{\\"now\\":\\"2026-10-26T13:05\\",\\"today\\":{ … }}",
  "tools": [
    {
      "name": "plan_time_block",
      "description": "Add a block to the daily planner",
      "input_schema": {
        "type": "object",
        "properties": {
          "title": { "type": "string" },
          "date": { "type": "string" },
          "start": { "type": "string" },
          "end": { "type": "string" }
        },
        "required": ["title", "start", "end"]
      }
    }
  ]
}`}
      />
      <CodeBlock
        label="Response 200"
        code={`
{
  "reply": "I’ll block 14:00 to 16:00 for focus.",
  "toolCalls": [
    {
      "id": "toolu_01AbC",
      "name": "plan_time_block",
      "input": { "title": "Focus", "date": "2026-10-26", "start": "14:00", "end": "16:00" }
    }
  ],
  "model": "claude-opus-5-5",
  "raw": [ … ]
}`}
      />
      <p>To finish the turn, run the tool calls, then send the conversation again with the reply and the results:</p>
      <CodeBlock
        label="Follow-up request, messages only"
        code={`
"messages": [
  { "role": "user", "content": "Plan a 2-hour focus block this afternoon" },
  {
    "role": "assistant",
    "content": "I’ll block 14:00 to 16:00 for focus.",
    "toolCalls": [ { "id": "toolu_01AbC", "name": "plan_time_block", "input": { … } } ],
    "raw": [ … ]
  },
  {
    "role": "user",
    "content": "",
    "toolResults": [ { "toolCallId": "toolu_01AbC", "content": "Planned Focus, 14:00 to 16:00." } ]
  }
]`}
      />
      <ul>
        <li>
          Send <code>raw</code> back unchanged on the assistant message so the model keeps its reasoning. Set <code>isError: true</code> on a result
          when an action failed.
        </li>
        <li>
          Send the same <code>context</code> on every round of one question. It’s a JSON snapshot of the workspace built by the client; a{' '}
          <code>now</code> field in it tells the model the person’s local time.
        </li>
        <li>
          When no API key is set, the endpoint returns <code>{'{ "reply": "", "toolCalls": [], "model": null }'}</code> and the client answers with its
          built-in engine.
        </li>
        <li>
          A refusal returns a short reply with no tool calls. An answer cut off at the output limit (16,000 tokens) also returns no tool calls.
        </li>
      </ul>
      <TableWrap min={520}>
        <table>
          <thead>
            <tr>
              <th>Limit</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Messages per request</td>
              <td className="tnum">80, or 400 conversation_too_long</td>
            </tr>
            <tr>
              <td>Characters per message</td>
              <td className="tnum">12,000; longer content is cut</td>
            </tr>
            <tr>
              <td>Context</td>
              <td className="tnum">30,000 characters, or 400 invalid_context</td>
            </tr>
            <tr>
              <td>Tools</td>
              <td className="tnum">
                40; names must match <code>^[a-zA-Z0-9_-]{'{1,64}'}$</code>
              </td>
            </tr>
            <tr>
              <td>Request body</td>
              <td className="tnum">1 MB</td>
            </tr>
            <tr>
              <td>Time to answer</td>
              <td className="tnum">30 seconds, then 502 assistant_failed</td>
            </tr>
            <tr>
              <td>Requests</td>
              <td className="tnum">20 a minute per user</td>
            </tr>
          </tbody>
        </table>
      </TableWrap>
      <p>
        Choose the model with <code>KAIRO_ASSISTANT_MODEL</code> and how much it thinks with <code>KAIRO_ASSISTANT_EFFORT</code>. Model errors map to{' '}
        <code>503 assistant_unavailable</code> (the API key was rejected), <code>429 assistant_busy</code>, <code>400 assistant_bad_request</code>,{' '}
        <code>503 assistant_unreachable</code> and <code>502 assistant_error</code>. Every message is written for the person using the app.
      </p>

      <h2 id="realtime">Realtime WebSocket</h2>
      <p>
        Connect to <code>/ws</code> with the session token in the query string. Clients outside a browser can send an{' '}
        <code>Authorization: Bearer</code> header instead.
      </p>
      <CodeBlock
        label="JavaScript"
        code={`
const proto = location.protocol === 'https:' ? 'wss' : 'ws'
const ws = new WebSocket(\`\${proto}://\${location.host}/ws?token=\${encodeURIComponent(token)}\`)`}
      />
      <p>
        A missing or invalid token gets <code>401</code> on the upgrade, and any other path gets <code>404</code>. Frames are JSON text; binary frames
        return an <code>invalid_frame</code> error.
      </p>
      <h3>Frames you send</h3>
      <CodeBlock
        label="Client to server"
        code={`
{ "type": "subscribe", "topic": "room:r_42", "meta": { "name": "Maya" } }
{ "type": "unsubscribe", "topic": "room:r_42" }
{ "type": "publish", "topic": "room:r_42", "data": { "t": "hello" } }
{ "type": "publish", "topic": "room:r_42", "data": { "t": "offer", "sdp": "…" }, "to": "c_5be0d1a29f3c" }
{ "type": "ping" }`}
      />
      <h3>Frames you receive</h3>
      <CodeBlock
        label="Server to client"
        code={`
{ "type": "welcome", "clientId": "c_9f2a61b3c4d5" }
{ "type": "message", "topic": "room:r_42", "from": "c_5be0d1a29f3c", "data": { "t": "hello" }, "at": 1793013845123 }
{ "type": "presence", "topic": "room:r_42", "peers": [ { "clientId": "c_9f2a61b3c4d5", "name": "Maya" }, { "clientId": "c_5be0d1a29f3c", "name": "Daniel" } ] }
{ "type": "error", "code": "invalid_topic", "message": "Topics are 1 to 200 characters." }
{ "type": "pong", "at": 1793013846001 }`}
      />
      <ul>
        <li>
          <strong>Topics</strong> are any string of 1 to 200 characters without control characters. The server namespaces them per workspace, so two
          workspaces using <code>chat</code> never see each other.
        </li>
        <li>
          <strong>Publishing</strong> reaches every other subscriber of the topic. You never receive your own messages. With <code>to</code>, only
          that client gets it. Messages the server sends have <code>from: "server"</code>; <code>at</code> is in milliseconds since 1970.
        </li>
        <li>
          <strong>Presence</strong> goes to everyone on a topic when someone subscribes, unsubscribes or disconnects. The list includes the receiver;
          names come from <code>meta.name</code> (up to 80 characters) or the account name.
        </li>
        <li>
          <strong>Topics the app uses:</strong> <code>state</code> and <code>workspace</code> (published by the server), <code>chat</code>,{' '}
          <code>typing:&lt;channelId&gt;</code>, <code>team:notify</code> and <code>room:&lt;roomId&gt;</code> for Meet signaling, code and the
          whiteboard.
        </li>
      </ul>
      <h3>Limits and heartbeat</h3>
      <TableWrap min={520}>
        <table>
          <thead>
            <tr>
              <th>Limit</th>
              <th>What happens</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="tnum">256 KB per frame</td>
              <td>
                Larger frames close the connection with code <code>1009</code>
              </td>
            </tr>
            <tr>
              <td className="tnum">200 topics per connection</td>
              <td>
                Further subscriptions return <code>too_many_topics</code>
              </td>
            </tr>
            <tr>
              <td className="tnum">400 frames per 10 seconds</td>
              <td>
                Extra frames are dropped with one <code>rate_limited</code> error; past 1,200 the connection closes with <code>1008</code>
              </td>
            </tr>
            <tr>
              <td className="tnum">8 MB waiting to be sent</td>
              <td>A slow connection skips frames until it catches up</td>
            </tr>
            <tr>
              <td className="tnum">Ping every 30 seconds</td>
              <td>A connection that didn’t answer the previous ping, or whose session expired, is closed</td>
            </tr>
          </tbody>
        </table>
      </TableWrap>
      <p>
        Signing out closes that session’s connections with code <code>4001</code>. The web app reconnects after a drop, waiting 1 second and doubling
        up to 30 seconds, and subscribes to its topics again.
      </p>

      <h2 id="errors">Errors</h2>
      <p>Every error has the same shape: a stable code you can match on, and a message written for the person using the app.</p>
      <CodeBlock
        label="Response 409"
        code={`
{
  "error": "email_taken",
  "message": "An account with this email already exists. Sign in, or use a different email."
}`}
      />
      <TableWrap min={620}>
        <table>
          <thead>
            <tr>
              <th>Status</th>
              <th>Codes</th>
              <th>Meaning</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="tnum">400</td>
              <td>
                <code>invalid_json</code>, <code>bad_request</code>, <code>invalid_name</code>, <code>invalid_email</code>, <code>weak_password</code>,{' '}
                <code>invalid_persona</code>, <code>invalid_org</code>, <code>invite_email_mismatch</code>, <code>missing_credentials</code>,{' '}
                <code>invalid_username</code>, <code>invalid_phone</code>, <code>invalid_timezone</code>, <code>invalid_key</code>,{' '}
                <code>key_not_synced</code>, <code>missing_value</code>, <code>invalid_plan</code>, <code>invalid_role</code>, <code>own_role</code>,{' '}
                <code>invalid_request</code>, <code>conversation_too_long</code>, <code>invalid_context</code>, <code>assistant_bad_request</code>
              </td>
              <td>The request is malformed or a field is invalid. The message says which and how to fix it.</td>
            </tr>
            <tr>
              <td className="tnum">401</td>
              <td>
                <code>unauthorized</code>, <code>session_expired</code>, <code>invalid_credentials</code>
              </td>
              <td>No token, an expired or unknown token, or a wrong email and password</td>
            </tr>
            <tr>
              <td className="tnum">403</td>
              <td>
                <code>forbidden</code>
              </td>
              <td>Your role can’t do this: an admin-only route, an owner-only change, or a guest writing shared data</td>
            </tr>
            <tr>
              <td className="tnum">404</td>
              <td>
                <code>not_found</code>, <code>workspace_not_found</code>, <code>invite_not_found</code>, <code>member_not_found</code>
              </td>
              <td>No such route, document, invite or member</td>
            </tr>
            <tr>
              <td className="tnum">409</td>
              <td>
                <code>email_taken</code>, <code>username_taken</code>, <code>already_member</code>
              </td>
              <td>The value is already in use</td>
            </tr>
            <tr>
              <td className="tnum">410</td>
              <td>
                <code>invite_expired</code>
              </td>
              <td>The invite expired or was used while you registered</td>
            </tr>
            <tr>
              <td className="tnum">413</td>
              <td>
                <code>payload_too_large</code>
              </td>
              <td>The body is over the route’s size limit</td>
            </tr>
            <tr>
              <td className="tnum">415</td>
              <td>
                <code>unsupported_encoding</code>
              </td>
              <td>Send the body as UTF-8 JSON</td>
            </tr>
            <tr>
              <td className="tnum">429</td>
              <td>
                <code>rate_limited</code>, <code>assistant_busy</code>
              </td>
              <td>
                Too many requests. <code>rate_limited</code> responses include a <code>Retry-After</code> header in seconds.
              </td>
            </tr>
            <tr>
              <td className="tnum">500</td>
              <td>
                <code>server_error</code>, <code>assistant_error</code>
              </td>
              <td>Something failed on the server. Details go to the server log, not the response.</td>
            </tr>
            <tr>
              <td className="tnum">502, 503</td>
              <td>
                <code>assistant_error</code>, <code>assistant_failed</code>, <code>assistant_unavailable</code>, <code>assistant_unreachable</code>
              </td>
              <td>The assistant model failed, timed out, rejected the key or couldn’t be reached</td>
            </tr>
          </tbody>
        </table>
      </TableWrap>

      <h2 id="rate-limits">Rate and size limits</h2>
      <p>Limits use fixed windows kept in memory, keyed by the client IP that the trusted proxy setting resolves.</p>
      <TableWrap min={560}>
        <table>
          <thead>
            <tr>
              <th>What</th>
              <th>Limit</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>POST /api/auth/register</code>
              </td>
              <td className="tnum">10 accounts an hour per IP</td>
            </tr>
            <tr>
              <td>
                <code>POST /api/auth/login</code>, failed attempts
              </td>
              <td className="tnum">5 per IP and account in 15 minutes; a success resets the count</td>
            </tr>
            <tr>
              <td>
                <code>POST /api/auth/login</code>, all attempts
              </td>
              <td className="tnum">40 per IP in 15 minutes</td>
            </tr>
            <tr>
              <td>
                <code>GET /api/workspace/invites/:token</code>
              </td>
              <td className="tnum">60 a minute per IP</td>
            </tr>
            <tr>
              <td>
                <code>POST /api/assistant</code>
              </td>
              <td className="tnum">20 a minute per user</td>
            </tr>
            <tr>
              <td>WebSocket frames</td>
              <td className="tnum">400 per 10 seconds per connection</td>
            </tr>
            <tr>
              <td>Auth and workspace request bodies</td>
              <td className="tnum">32 KB</td>
            </tr>
            <tr>
              <td>State documents</td>
              <td className="tnum">2 MB each</td>
            </tr>
            <tr>
              <td>Assistant request body</td>
              <td className="tnum">1 MB</td>
            </tr>
          </tbody>
        </table>
      </TableWrap>

      <h2 id="security">Security notes</h2>
      <ul>
        <li>
          <strong>Passwords</strong> are hashed with scrypt (N 16384, r 8, p 1, 64-byte key) and a 16-byte random salt per user, after Unicode NFKC
          normalization, and compared in constant time.
        </li>
        <li>
          <strong>Tokens</strong> for sessions and invites are random and stored only as SHA-256 hashes, so a copy of the database can’t be used to
          sign in.
        </li>
        <li>
          <strong>Headers</strong> on every response: <code>X-Content-Type-Options: nosniff</code>, <code>X-Frame-Options: DENY</code>,{' '}
          <code>Referrer-Policy: strict-origin-when-cross-origin</code>, <code>Cross-Origin-Opener-Policy</code> and{' '}
          <code>Cross-Origin-Resource-Policy</code> set to <code>same-origin</code>, and a <code>Permissions-Policy</code> that allows camera,
          microphone and screen capture only for the app. API responses add <code>Cache-Control: no-store</code> and a{' '}
          <code>default-src 'none'</code> content security policy. HTTPS requests get <code>Strict-Transport-Security</code>.
        </li>
        <li>
          <strong>Same origin.</strong> The API sends no CORS headers, so browsers only allow the app served from the same origin to call it. Serve the
          app and API together, as <code>npm start</code> and the Render Blueprint do.
        </li>
        <li>
          <strong>Client storage.</strong> The web app keeps the session token in <code>localStorage</code> under <code>kairo:token</code>. Treat
          anything that could inject script into the page as a way to read it.
        </li>
        <li>
          <strong>Not in this version:</strong> password reset, email verification, enforced two-step verification, single sign-on and removing
          members through the API.
        </li>
      </ul>
      <p>
        Found a vulnerability? Write to <a href={`mailto:${CONTACT.securityEmail}`}>{CONTACT.securityEmail}</a>. Read our{' '}
        <Link to="/legal/security">security overview</Link>, follow the <Link to="/changelog">changelog</Link> for API changes, and check the{' '}
        <Link to="/status">status page</Link> for live health.
      </p>
    </DocLayout>
  )
}
