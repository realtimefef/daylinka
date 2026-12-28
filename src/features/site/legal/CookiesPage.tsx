import { Link } from 'react-router-dom'
import { DocLayout, type TocItem } from '../blocks'
import { CONTACT } from '../contact'
import { usePageMeta } from '../usePageMeta'
import { LastUpdated, LegalAside, LegalTable, MailLink, Summary, legalCrumbs } from './parts'
import { STORAGE_GROUPS, STORAGE_KEY_COUNT, SYNC_LABEL } from './storageKeys'

const TOC: TocItem[] = [
  { id: 'short-version', title: 'The short version' },
  { id: 'cookies', title: 'Cookies' },
  { id: 'browser-storage', title: 'Browser storage instead' },
  { id: 'sign-in', title: 'How sign-in is stored' },
  { id: 'every-key', title: 'Every key Daylinka stores' },
  { id: 'sync', title: 'What syncs to the server' },
  { id: 'tabs', title: 'Messages between tabs' },
  { id: 'third-parties', title: 'Third parties' },
  { id: 'switching', title: 'Signing in to another account' },
  { id: 'choices', title: 'Your choices' },
  { id: 'changes', title: 'Changes to this policy' },
  { id: 'contact', title: 'Contact' },
]

export default function CookiesPage() {
  usePageMeta(
    'Cookie policy',
    'Daylinka sets no advertising or analytics cookies. This page lists every browser storage key the app uses, what it is for, whether it syncs and how to clear it.',
  )

  return (
    <DocLayout
      crumbs={legalCrumbs('Cookie policy')}
      title="Cookie and storage policy"
      lead="Daylinka doesn’t use cookies to track you. It does keep your work in your browser’s storage so the app is fast and works offline. This page lists every item it stores, what each one is for, and how to remove it."
      meta={<LastUpdated />}
      toc={TOC}
      aside={<LegalAside current="/legal/cookies" email={CONTACT.privacyEmail} emailLabel="Questions about storage" />}
    >
      <div className="tnum">
        <h2 id="short-version">The short version</h2>
        <Summary>
          No advertising cookies, no analytics cookies, no third-party trackers. Daylinka stores your work and preferences in your own browser, and you can clear them
          whenever you like.
        </Summary>
        <ul>
          <li>Neither the Daylinka app nor the Daylinka server sets any cookies.</li>
          <li>We don’t load advertising, analytics or social media scripts, so they can’t set cookies either.</li>
          <li>
            The app saves its data in your browser’s local storage and session storage, under keys that start with <code>kairo:</code>. There are{' '}
            {STORAGE_KEY_COUNT} of them, all listed <a href="#every-key">below</a>.
          </li>
          <li>Because none of this is used for tracking or advertising, there is no cookie banner to accept. The storage is needed for the app to work.</li>
        </ul>

        <h2 id="cookies">Cookies</h2>
        <Summary>Daylinka doesn’t set cookies, for signing in or for anything else.</Summary>
        <p>
          Cookies are small files a website asks your browser to keep and send back with every request. Many services use them to keep you signed in, and many also
          use them to follow you across sites. Daylinka does neither: the server never sends a cookie, and the app never creates one.
        </p>
        <p>
          If you look in your browser’s developer tools and see cookies for a Daylinka address, they come from something other than Daylinka itself, such as a browser
          extension or the network you are on. You can delete them without affecting Daylinka.
        </p>

        <h2 id="browser-storage">Browser storage instead</h2>
        <Summary>
          Daylinka keeps a working copy of your data in your browser’s local storage. It stays on your device, isn’t sent with every request, and is only read by Daylinka’s
          own pages.
        </Summary>
        <p>Browsers give each website two places to keep data:</p>
        <ul>
          <li>
            <strong>Local storage</strong> stays on the device until it is deleted by the site, by you, or by your browser’s settings. Daylinka uses it for your
            work and preferences, so the app opens instantly and keeps working without a connection.
          </li>
          <li>
            <strong>Session storage</strong> belongs to a single tab and is deleted when that tab closes. Daylinka uses it for two small, short-lived notes.
          </li>
        </ul>
        <p>
          Unlike cookies, this storage isn’t attached to requests automatically, and other websites can’t read it. Only pages served from the same Daylinka address
          can see it.
        </p>

        <h2 id="sign-in">How sign-in is stored</h2>
        <Summary>
          When you sign in to a server account, your browser keeps a random session token in local storage. The server keeps only a fingerprint of it, and the token
          stops working after 30 days or when you sign out.
        </Summary>
        <p>
          The token is saved under <code>kairo:token</code> and sent in a request header, only to the Daylinka API, to show that you are signed in. It is never synced,
          never put in a cookie and never included in a link. On the server, only a SHA-256 fingerprint of it is stored, so the database can’t be used to recreate
          it.
        </p>
        <ul>
          <li>Signing out removes the token from your browser and ends the session on the server.</li>
          <li>Signing out everywhere ends every session on your account, on every device.</li>
          <li>If the server reports that a session has expired or ended, the app removes the token straight away.</li>
        </ul>
        <p>
          Anyone who can use your browser profile can use what is stored in it, so sign out when you finish on a shared or public computer. The{' '}
          <Link to="/legal/security#sign-in">security overview</Link> explains passwords and sessions in more detail.
        </p>

        <h2 id="every-key">Every key Daylinka stores</h2>
        <Summary>
          These are all {STORAGE_KEY_COUNT} storage keys the app uses, grouped by what they do. Keys ending in <code>&lt;roomId&gt;</code> or{' '}
          <code>&lt;pcId&gt;</code> are created once per room or machine.
        </Summary>
        {STORAGE_GROUPS.map((group) => (
          <section key={group.id} aria-labelledby={group.id}>
            <h3 id={group.id}>{group.title}</h3>
            <p>{group.intro}</p>
            <LegalTable
              caption={`Storage keys: ${group.title.toLowerCase()}`}
              columns={['Key', 'What it is for', 'Stored in', 'Syncs to the server', 'How it is cleared']}
              minWidth={900}
              rows={group.keys.map((k) => [
                <code key={k.key} className="whitespace-nowrap">
                  {k.key}
                </code>,
                k.purpose,
                k.area,
                SYNC_LABEL[k.sync],
                k.clear,
              ])}
            />
          </section>
        ))}
        <p>
          The app may also download files when you ask it to export something, such as a calendar file or a CSV of transactions. Those are ordinary files in your
          downloads folder, not browser storage, and you manage them like any other file.
        </p>

        <h2 id="sync">What syncs to the server</h2>
        <Summary>
          With a server account, your workspace and private data sync to our servers so they reach your other devices and your team. Sign-in details, preferences
          and device helpers never leave the browser.
        </Summary>
        <LegalTable
          caption="How each kind of key is treated by sync"
          columns={['Kind of key', 'With a server account', 'In the demo workspace or without a server']}
          minWidth={640}
          rows={[
            ['Shared workspace data', 'Synced to the workspace and shown to every member.', 'Stays in this browser only.'],
            ['Private data', 'Synced to your account only, so it follows you between devices.', 'Stays in this browser only.'],
            ['Sign-in and preferences', 'Never synced. The server refuses to store the token, the theme or the local profile.', 'Stays in this browser only.'],
            ['Device-only helpers and session storage', 'Never synced.', 'Stays in this browser only.'],
          ]}
        />
        <p>
          The <Link to="/legal/privacy#shared-and-private">privacy policy</Link> explains who can see shared and private data, and how long the server keeps it.
        </p>

        <h2 id="tabs">Messages between tabs</h2>
        <Summary>
          When Daylinka is open in several tabs of the same browser, the tabs talk to each other through a browser channel called <code>kairo-realtime</code>. It
          isn’t storage and nothing is kept.
        </Summary>
        <p>
          Without a server connection, live features such as chat, presence and calls between tabs use a broadcast channel that only tabs of the same browser and
          the same Daylinka address can hear. Messages on it are passed along and forgotten; nothing is written to disk. The app also listens for changes to its own
          storage keys, so a room created in one tab shows up in another straight away.
        </p>

        <h2 id="third-parties">Third parties</h2>
        <Summary>
          No third party sets cookies or stores anything in your browser through Daylinka. The fonts and icons are part of the app, not loaded from another site.
        </Summary>
        <ul>
          <li>Daylinka’s typeface and icons are bundled with the app, so loading a page doesn’t contact a font or icon service.</li>
          <li>There are no embedded videos, social media buttons, chat widgets, ads or analytics tools.</li>
          <li>
            When you join a call, your browser contacts a public connection-setup server to find a route to the other participants. That exchange doesn’t store
            anything in your browser.
          </li>
          <li>Links to other websites take you to those sites, where their own cookie policies apply.</li>
        </ul>

        <h2 id="switching">Signing in to another account</h2>
        <Summary>
          If a different account signs in on the same browser, Daylinka clears the previous account’s copies first, so one account’s data can’t leak into another.
        </Summary>
        <p>
          The <code>kairo:sync-owner</code> key remembers which server account last synced in this browser. When a different account signs in, the app removes
          every <code>kairo:</code> key from local storage except <code>kairo:auth</code>, <code>kairo:theme</code>, <code>kairo:token</code> and{' '}
          <code>kairo:sync-owner</code>, then reloads and pulls the new account’s data from the server. The previous account’s data is still safe on the server
          and comes back when that account signs in again.
        </p>

        <h2 id="choices">Your choices</h2>
        <Summary>
          You can clear Daylinka’s storage at any time from your browser settings. If you use a server account, your data is still on the server and comes back when
          you sign in.
        </Summary>
        <h3>Clear everything</h3>
        <p>
          In your browser’s settings, find the site data for Daylinka’s address and clear it. That removes every key on this page. On a server account, sign out first
          so the session also ends on the server. In the demo workspace, clearing site data deletes the demo for good, because the browser holds the only copy.
        </p>
        <h3>Clear one thing</h3>
        <ul>
          <li>Sign out to remove your session token and empty the local profile.</li>
          <li>Delete a cloud PC to remove its files from this browser.</li>
          <li>Empty a room’s private notes to remove that room’s notes key.</li>
          <li>Change the theme, calendar view or task view to replace the saved choice.</li>
        </ul>
        <h3>Use a private window</h3>
        <p>
          In a private or incognito window, the browser deletes local and session storage when the window closes. Daylinka works the same way there, but you will need
          to sign in each time, and the demo workspace starts fresh.
        </p>
        <h3>Blocking storage</h3>
        <p>
          If you block site storage for Daylinka, the app can’t keep you signed in or save your work, so most of it won’t work. Because Daylinka doesn’t use storage for
          tracking, there is nothing to opt out of beyond that.
        </p>

        <h2 id="changes">Changes to this policy</h2>
        <Summary>
          When Daylinka starts storing something new in your browser, we add it to the list on this page and update the date at the top.
        </Summary>
        <p>
          We keep the list of keys in step with the app. If we ever wanted to add cookies, analytics or anything used for tracking, we would update this policy
          first and ask for your consent where the law requires it.
        </p>

        <h2 id="contact">Contact</h2>
        <Summary>
          Questions about this policy or about the data stored in your browser go to <MailLink email={CONTACT.privacyEmail} />.
        </Summary>
        <p>
          Write to <MailLink email={CONTACT.privacyEmail} /> for questions about storage and privacy, or to <MailLink email={CONTACT.supportEmail} /> if
          something isn’t working after you cleared your data. We reply {CONTACT.supportResponse}.
        </p>
      </div>
    </DocLayout>
  )
}
