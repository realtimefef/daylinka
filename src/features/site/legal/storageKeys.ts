/**
 * Every browser storage key the Daylinka app writes, as documented on the cookie policy.
 * Keep this list in step with the code: search the app for `'kairo:` when adding a store.
 */

export type StorageArea = 'Local storage' | 'Session storage'

/** Whether the key's contents are also saved on the server when you use a server account. */
export type SyncScope = 'never' | 'shared' | 'private'

export interface StorageKey {
  key: string
  area: StorageArea
  purpose: string
  sync: SyncScope
  /** How the entry goes away */
  clear: string
}

export interface StorageGroup {
  id: string
  title: string
  intro: string
  keys: StorageKey[]
}

export const SYNC_LABEL: Record<SyncScope, string> = {
  never: 'Never leaves this browser',
  shared: 'Shared with your workspace',
  private: 'Private to your account',
}

const SYNCED_CLEAR = 'Removed from this browser when you clear site data or sign in to a different account. The server copy stays until it is deleted there.'

export const STORAGE_GROUPS: StorageGroup[] = [
  {
    id: 'keys-sign-in',
    title: 'Sign-in and preferences',
    intro: 'These keep you signed in and remember how you like the app to look. None of them is ever stored on the server.',
    keys: [
      {
        key: 'kairo:token',
        area: 'Local storage',
        purpose: 'The session token for a server account. The app sends it only to the Daylinka API, in a request header, to prove you are signed in.',
        sync: 'never',
        clear: 'Removed when you sign out, or as soon as the server reports that the session has ended or expired.',
      },
      {
        key: 'kairo:auth',
        area: 'Local storage',
        purpose: 'Your profile as this device last saw it: name, email, username, role, workspace, persona and time zone, so the app opens quickly and shows times in your zone. In the demo workspace this is the whole account.',
        sync: 'never',
        clear: 'Emptied when you sign out. Clearing site data removes it completely.',
      },
      {
        key: 'kairo:theme',
        area: 'Local storage',
        purpose: 'Whether the app uses the light theme, the dark theme, or follows your system setting.',
        sync: 'never',
        clear: 'Change it with the theme switch, or clear site data to go back to following your system.',
      },
      {
        key: 'kairo:sync-owner',
        area: 'Local storage',
        purpose: 'The id of the server account that last synced on this device, so one account’s local copies are never uploaded into another account.',
        sync: 'never',
        clear: 'Replaced when a different account signs in. Clearing site data removes it.',
      },
    ],
  },
  {
    id: 'keys-shared',
    title: 'Shared workspace data',
    intro: 'Your working copy of what the team shares. With a server account these documents sync to the workspace, so every member sees the same tasks, messages and rooms.',
    keys: [
      { key: 'kairo:team', area: 'Local storage', purpose: 'The people directory, team tasks, projects, comments and workload.', sync: 'shared', clear: SYNCED_CLEAR },
      { key: 'kairo:messages', area: 'Local storage', purpose: 'Channels, direct messages, mentions and reactions.', sync: 'shared', clear: SYNCED_CLEAR },
      { key: 'kairo:reports', area: 'Local storage', purpose: 'Daily reports: what got done, what is next and what is blocked.', sync: 'shared', clear: SYNCED_CLEAR },
      { key: 'kairo:automations', area: 'Local storage', purpose: 'Automation rules and their recent run history.', sync: 'shared', clear: SYNCED_CLEAR },
      { key: 'kairo:meet', area: 'Local storage', purpose: 'Meet rooms, scheduled sessions, invites and the interview question bank.', sync: 'shared', clear: SYNCED_CLEAR },
      { key: 'kairo:compute', area: 'Local storage', purpose: 'Bots and cloud PCs: their settings, owners, alert routing, sharing and schedules.', sync: 'shared', clear: SYNCED_CLEAR },
      {
        key: 'kairo:workspace',
        area: 'Local storage',
        purpose: 'Workspace settings: the member list shown in Settings, notification preferences, the data region setting, API key names with their first few characters (never the full key) and recent settings activity.',
        sync: 'shared',
        clear: SYNCED_CLEAR,
      },
    ],
  },
  {
    id: 'keys-private',
    title: 'Private data',
    intro: 'Your own planning and personal records. With a server account these sync between your devices, but only to your account. Other members of the workspace, including admins, can’t open them in Daylinka.',
    keys: [
      { key: 'kairo:assistant', area: 'Local storage', purpose: 'Your conversations with the assistant and which one is open.', sync: 'private', clear: SYNCED_CLEAR },
      { key: 'kairo:manager', area: 'Local storage', purpose: 'The manager: classes and exams, clients, projects and invoices, or bills, documents and important dates.', sync: 'private', clear: SYNCED_CLEAR },
      { key: 'kairo:tracker', area: 'Local storage', purpose: 'Habits and streaks, money and budgets, health logs and goals.', sync: 'private', clear: SYNCED_CLEAR },
      { key: 'kairo:daily', area: 'Local storage', purpose: 'The daily planner: time blocks, priorities, focus sessions, the focus timer and your journal.', sync: 'private', clear: SYNCED_CLEAR },
      { key: 'kairo:notifications', area: 'Local storage', purpose: 'Your notification list and which items you have read.', sync: 'private', clear: SYNCED_CLEAR },
    ],
  },
  {
    id: 'keys-device',
    title: 'Device-only helpers',
    intro: 'Small pieces of state that only make sense on the browser that created them. They are never uploaded.',
    keys: [
      {
        key: 'kairo:automations:ledger',
        area: 'Local storage',
        purpose: 'A record of which automations have already fired, so two open tabs never send the same reminder twice.',
        sync: 'never',
        clear: 'Entries older than 14 days drop off on their own. Clearing site data removes the rest.',
      },
      { key: 'kairo:calendar', area: 'Local storage', purpose: 'Your calendar view (month, week or day), which sources are hidden and whose events you are looking at.', sync: 'never', clear: 'Clear site data to reset the view.' },
      { key: 'kairo:team-tasks-view', area: 'Local storage', purpose: 'Whether team tasks open as a board, a list or a view by person.', sync: 'never', clear: 'Changes when you pick another view. Clearing site data resets it.' },
      {
        key: 'kairo:meet-notes:<roomId>',
        area: 'Local storage',
        purpose: 'Your private notes in a room’s code panel. One key per room.',
        sync: 'never',
        clear: 'Removed when you empty the notes, or when you clear site data.',
      },
      {
        key: 'kairo:pcfs:<pcId>',
        area: 'Local storage',
        purpose: 'The files you see inside a cloud PC’s desktop, in its Files, Terminal and text editor apps. One key per machine.',
        sync: 'never',
        clear: 'Removed when the machine is deleted or a snapshot is restored, or when you clear site data.',
      },
      { key: 'kairo:pcres:<pcId>', area: 'Local storage', purpose: 'The screen resolution you last picked for a cloud PC’s desktop. One key per machine.', sync: 'never', clear: 'Changes when you pick another resolution. Clearing site data resets it.' },
    ],
  },
  {
    id: 'keys-session',
    title: 'This tab only',
    intro: 'Session storage belongs to one browser tab and is deleted by the browser when that tab closes.',
    keys: [
      {
        key: 'kairo:toast-after-reload',
        area: 'Session storage',
        purpose: 'A short confirmation to show after the app reloads itself, for example after you change your time zone.',
        sync: 'never',
        clear: 'Deleted as soon as the message is shown, and in any case when the tab closes.',
      },
      {
        key: 'kairo:room-unlocked:<roomId>',
        area: 'Session storage',
        purpose: 'Remembers that you already entered a password-protected room’s password in this tab. It holds a fingerprint of the room password, not the password itself.',
        sync: 'never',
        clear: 'Deleted when you close the tab.',
      },
    ],
  },
]

export const STORAGE_KEY_COUNT = STORAGE_GROUPS.reduce((n, g) => n + g.keys.length, 0)
