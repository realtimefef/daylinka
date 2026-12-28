/** Release notes, newest first. Tags are product names from the site map, plus Platform and Settings. */

export type ChangeKind = 'New' | 'Improved' | 'Fixed'

export interface ChangelogEntry {
  /** "2026-10-22"; also the entry's anchor */
  date: string
  title: string
  tags: string[]
  summary: string
  changes: { kind: ChangeKind; text: string }[]
}

export const ENTRIES: ChangelogEntry[] = [
  {
    date: '2026-10-22',
    title: 'Every time shows in one display zone, starting at GMT+0',
    tags: ['Settings', 'Calendar', 'Daily planner', 'Bot runner'],
    summary:
      'Daylinka now shows every time, from the day dial to bot schedules and report deadlines, in one time zone each person chooses. Teams spread across countries, and a server running on UTC, finally agree on what 09:00 means.',
    changes: [
      { kind: 'New', text: 'The time zone picker in Settings lists every zone with its GMT offset, sorted from west to east, with UTC first.' },
      { kind: 'Improved', text: 'New accounts start on GMT+0 (UTC) instead of whatever zone the browser reported.' },
      { kind: 'Improved', text: 'Saving a new zone reloads the app once and confirms the new offset, so no screen ever mixes two zones.' },
      { kind: 'Fixed', text: 'Accounts that picked up the browser’s zone by accident move to GMT+0. If you’re not on UTC, choose your zone again in Settings.' },
      { kind: 'Fixed', text: 'Times typed without an offset, such as a session at 09:30, are read in your display zone on every device.' },
    ],
  },
  {
    date: '2026-10-15',
    title: 'Deploy your own Daylinka on Render',
    tags: ['Platform'],
    summary:
      'A Render Blueprint now ships with Daylinka. One web service builds the app and runs the server, which serves the API, the realtime WebSocket and the web app on a single port.',
    changes: [
      { kind: 'New', text: 'render.yaml sets up Node 24, a UTC server clock, a health check on /api/health and the build and start commands.' },
      { kind: 'New', text: 'A 1 GB persistent disk at /var/data keeps the SQLite database across deploys and restarts.' },
      { kind: 'Improved', text: 'Invite links use the service’s public address automatically, with no extra setting.' },
      { kind: 'Improved', text: 'Behind Render’s proxy, rate limits and the audit log record the visitor’s real IP address. KAIRO_TRUST_PROXY overrides it elsewhere.' },
      { kind: 'Fixed', text: 'When port 8787 is already taken, the server explains how to pick another port instead of exiting with a stack trace.' },
    ],
  },
  {
    date: '2026-10-08',
    title: 'The assistant can answer with a Claude model',
    tags: ['Assistant'],
    summary:
      'When the Daylinka server has an Anthropic API key, a Claude model answers in the assistant and uses the same actions as the built-in engine: planning time, creating tasks, messaging teammates and more.',
    changes: [
      { kind: 'New', text: 'Replies from the model note which model answered. Without a key, the built-in engine keeps answering on your device.' },
      { kind: 'New', text: 'Sending a message, submitting your daily report and restarting a bot now show a confirmation card before anything happens.' },
      { kind: 'Improved', text: 'Server owners choose the model with KAIRO_ASSISTANT_MODEL and how hard it thinks with KAIRO_ASSISTANT_EFFORT.' },
      { kind: 'Improved', text: 'If the model is busy or unreachable, the built-in engine answers instead and says so in a short note.' },
      { kind: 'Fixed', text: 'An answer cut off before it finished no longer runs a half-formed action.' },
    ],
  },
  {
    date: '2026-09-30',
    title: 'Dark mode',
    tags: ['Settings'],
    summary: 'Daylinka now comes in light and dark, or follows your device. Switch from the top bar or in Settings, under Profile and notifications.',
    changes: [
      { kind: 'New', text: 'Choose Light, Dark or Match system. Match system switches when your device does.' },
      { kind: 'Improved', text: 'Charts, status colors and the day dial use colors re-stepped for the dark palette, so states stay easy to tell apart.' },
      { kind: 'Improved', text: 'The theme is saved per device, so your phone can go dark at night while your desktop stays light.' },
    ],
  },
  {
    date: '2026-09-17',
    title: 'Automations',
    tags: ['Automations', 'Daily reports', 'Bot runner'],
    summary: 'Rules that do routine team work for you: remind people, post summaries, open follow-up tasks and restart bots.',
    changes: [
      { kind: 'New', text: 'Run at a set time, or when a bot fails, reports are missing, a task goes overdue or is marked done, a cloud PC stops, or a session is about to start.' },
      { kind: 'New', text: 'Six templates, including Daily report reminder and Bot failure alerts, and a builder with up to five steps and a plain-words preview.' },
      { kind: 'New', text: 'A run log that shows each run as succeeded, failed or skipped, and Run now for testing.' },
      { kind: 'Improved', text: 'Each automation runs at most six times in ten minutes, and open tabs coordinate so a rule fires only once.' },
    ],
  },
  {
    date: '2026-09-02',
    title: 'Analytics with plain-language insights',
    tags: ['Analytics'],
    summary: 'A daily read on delivery, focus, meetings and team health, worked out from what already happens in Daylinka.',
    changes: [
      { kind: 'New', text: 'Delivery, time, people and systems panels for today, 7, 30 or 90 days, each compared with the period before.' },
      { kind: 'New', text: 'Insights that say what needs attention and what’s going well, with a link to where you can act.' },
      { kind: 'New', text: 'Export a CSV with one row per day, or print a clean copy for a review meeting.' },
    ],
  },
  {
    date: '2026-08-12',
    title: 'Classroom controls in Meet',
    tags: ['Meet'],
    summary: 'Classroom rooms for up to 300 people, with the whiteboard on stage and controls for the host.',
    changes: [
      { kind: 'New', text: 'Host controls: mute all students, turn off student cameras and lower all hands.' },
      { kind: 'New', text: 'Choose whether students can share their screen or draw on the whiteboard.' },
      { kind: 'Improved', text: 'Raised hands are listed in the order they went up, and the host can lower each one.' },
      { kind: 'Fixed', text: 'Students follow the host to a new whiteboard page straight away instead of after the next stroke.' },
    ],
  },
  {
    date: '2026-07-29',
    title: 'Invite links, roles and a server audit log',
    tags: ['Platform', 'Settings', 'People'],
    summary:
      'Bring your team into a workspace on the Daylinka server with a link, decide who can change what, and see who signed in and when.',
    changes: [
      { kind: 'New', text: 'Owners and admins create invite links in Settings, under Server and sync. Links work for 7 days, and only the newest link for an address stays valid.' },
      { kind: 'New', text: 'Owner, admin, member and guest roles. Guests can see shared work but can’t change it.' },
      { kind: 'New', text: 'Recent server activity lists sign-ins, failed sign-ins, invites and role changes for owners and admins.' },
      { kind: 'Improved', text: 'Only the owner can make someone an admin, and nobody can change their own role.' },
    ],
  },
  {
    date: '2026-07-15',
    title: 'Whiteboard pages and PDF export',
    tags: ['Meet'],
    summary: 'The whiteboard grew pages, so a whole lesson or design review fits on one board.',
    changes: [
      { kind: 'New', text: 'Add, rename, clear and delete pages. Double-click a page tab to rename it.' },
      { kind: 'New', text: 'Export the current page as a PNG, or print every page or save them all as a PDF.' },
      { kind: 'Improved', text: 'Undo and redo with Ctrl+Z, and Ctrl+Y or Ctrl+Shift+Z.' },
    ],
  },
  {
    date: '2026-07-01',
    title: 'Accounts and sync with the Daylinka server',
    tags: ['Platform', 'Messages', 'Team tasks'],
    summary:
      'Run the optional Daylinka server and sign in once on every device. Every part of Daylinka still saves on your device first, then syncs, so your other devices and your teammates see changes live.',
    changes: [
      { kind: 'New', text: 'Server accounts with scrypt-hashed passwords and 30-day sessions. The server stores only a hash of each session token.' },
      { kind: 'New', text: 'Team areas sync with the whole workspace; your manager, tracker, planner and assistant conversations stay private to you.' },
      { kind: 'New', text: 'The sync indicator shows Synced, Syncing or Saved on this device, with Retry connection close at hand.' },
      { kind: 'New', text: 'Video rooms, chat and typing work across devices through the server’s realtime relay, not just between tabs.' },
      { kind: 'Improved', text: 'After five failed sign-ins for one account from one network, sign-in pauses for 15 minutes.' },
      { kind: 'Fixed', text: 'Changes made while the server was unreachable go up with the next sync instead of waiting for a reload.' },
    ],
  },
  {
    date: '2026-06-24',
    title: 'The team area: People, Team tasks and Daily reports',
    tags: ['People', 'Team tasks', 'Daily reports'],
    summary: 'Everything a team needs to know who’s doing what: a directory, shared tasks and two-minute daily check-ins.',
    changes: [
      { kind: 'New', text: 'People: a directory with local time, availability, reporting lines and workload against weekly capacity.' },
      { kind: 'New', text: 'Team tasks: board, list and by-person views, with task keys like KAI-142, priorities, labels and comments.' },
      { kind: 'New', text: 'Daily reports: draft from your own activity, turn blockers into tasks and remind people who haven’t reported.' },
      { kind: 'Improved', text: 'Messages turn task keys into links and offer @mentions for everyone in the directory.' },
    ],
  },
  {
    date: '2026-06-17',
    title: 'Focus timer settings',
    tags: ['Daily planner'],
    summary: 'The focus timer in the daily planner now fits the way you work, not just 25 and 5.',
    changes: [
      { kind: 'New', text: 'Set focus, short break and long break lengths, and how many rounds come before a long break.' },
      { kind: 'New', text: 'An optional chime when a round ends.' },
      { kind: 'Fixed', text: 'Dragging a time block and pressing Escape now puts it back where it was.' },
    ],
  },
  {
    date: '2026-06-10',
    title: 'Interview rooms and the question bank',
    tags: ['Meet'],
    summary: 'Interview rooms open with a shared code editor, so you can talk through a problem while you both see the same code.',
    changes: [
      { kind: 'New', text: 'Syntax highlighting for JavaScript, TypeScript, Python, Java, C++, Go and Rust.' },
      { kind: 'New', text: 'Run JavaScript in the browser, stopped after 3 seconds and capped at 400 lines of output.' },
      { kind: 'New', text: 'A question bank with difficulty and tags, and private notes for the interviewer that never leave their device.' },
    ],
  },
  {
    date: '2026-06-03',
    title: 'Cloud PC power schedules and cost estimates',
    tags: ['Cloud PCs'],
    summary: 'Keep a cloud PC on only when you need it, and see what that does to the monthly estimate.',
    changes: [
      { kind: 'New', text: 'Scheduled hours and auto-sleep, alongside always on.' },
      { kind: 'New', text: 'A Usage and cost tab with compute and disk so far, month to date and a projection for the month.' },
      { kind: 'Improved', text: 'Regions are sorted by estimated latency, with the closest one marked.' },
    ],
  },
  {
    date: '2026-05-20',
    title: 'Cron schedules and rollbacks for bots',
    tags: ['Bot runner', 'Calendar'],
    summary: 'Scheduled jobs can now run on daily times, intervals or any five-field cron expression.',
    changes: [
      { kind: 'New', text: 'Daily at set times, every few hours, or custom cron, with a preview of the next run in your time zone.' },
      { kind: 'New', text: 'Roll back to any earlier version from a bot’s Deploys tab.' },
      { kind: 'Improved', text: 'Scheduled runs appear in the calendar’s week and day views.' },
      { kind: 'Fixed', text: 'Cron expressions that could never run, such as the 31st of February, are caught before you deploy.' },
    ],
  },
  {
    date: '2026-05-13',
    title: 'Calendar export',
    tags: ['Calendar'],
    summary: 'Take your Daylinka calendar into the calendar app you already use.',
    changes: [
      { kind: 'New', text: 'Export the events you can see to an .ics file you can import into most calendar apps.' },
      { kind: 'New', text: 'Show on calendar adds classes, assignments, invoices, bills and important dates, depending on your workspace mode.' },
    ],
  },
  {
    date: '2026-05-06',
    title: 'A what-if GPA calculator',
    tags: ['Manager'],
    summary: 'Students can see how a grade change would move their GPA before the term ends.',
    changes: [
      { kind: 'New', text: 'Drag any course’s grade to see your new GPA. Nothing is saved until you change the course itself.' },
      { kind: 'Improved', text: 'Invoices in business mode number themselves from INV-1001 and show as overdue automatically.' },
    ],
  },
  {
    date: '2026-04-29',
    title: 'Budgets in nine currencies',
    tags: ['Tracker'],
    summary: 'Set monthly budgets per category in the currency you spend in.',
    changes: [
      { kind: 'New', text: 'USD, EUR, GBP, JPY, CAD, AUD, SGD and CHF.' },
      { kind: 'New', text: 'Export a month of transactions as a CSV file.' },
      { kind: 'Fixed', text: 'Habit streaks no longer drop in the morning before you’ve had a chance to check today off.' },
    ],
  },
]
