import { ArticleLink, Keys, Note, TableWrap, To } from './parts'
import type { HelpArticle } from './types'

export const CLOUD_PCS: HelpArticle[] = [
  {
    slug: 'create-a-cloud-pc',
    category: 'cloud-pcs',
    title: 'Create a cloud PC',
    summary: 'Choose an operating system, a size and a region close to you, and decide when the PC should be on.',
    updated: '2026-10-02',
    popular: true,
    keywords: 'cloud pc virtual machine vm computer windows linux ubuntu debian fedora gpu size region power schedule auto-sleep always on create',
    related: ['use-the-cloud-desktop', 'cloud-pc-costs-snapshots-resize', 'create-an-automation'],
    body: (
      <>
        <p>
          <To to="/app/pcs">Cloud PCs</To> are computers that stay on while your laptop sleeps and open in any browser tab.
        </p>
        <Note tone="warn" title="Cloud PCs are a preview in this version.">
          Creating, starting and connecting to a PC works as described here, but the machine runs as a simulation in your browser rather than as a
          real virtual machine, and its usage figures are estimates.
        </Note>

        <h2 id="create">Create a PC</h2>
        <ol>
          <li>
            Select <strong>Create cloud PC</strong>.
          </li>
          <li>
            Enter a <strong>Name</strong> (up to 40 characters, different from your other PCs) and choose an <strong>Owner</strong>, or{' '}
            <strong>No owner</strong>.
          </li>
          <li>
            Choose the <strong>Operating system</strong>: Windows 11 Pro, Ubuntu 24.04 Desktop, Debian 12 or Fedora Workstation 41.
          </li>
          <li>
            Choose a <strong>Size</strong>, a <strong>Region</strong> and the <strong>Power</strong> setting, as described below.
          </li>
          <li>
            Select <strong>Create cloud PC</strong>. Setup takes a few seconds; choose <strong>Continue in background</strong> to keep working, then{' '}
            <strong>Connect</strong> when it says “Your cloud PC is ready”.
          </li>
        </ol>

        <h2 id="sizes">Sizes</h2>
        <TableWrap min={560}>
          <table>
            <thead>
              <tr>
                <th>Size</th>
                <th>Processor and memory</th>
                <th>Disk</th>
                <th>Price when always on</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Starter</td>
                <td>2 vCPU, 4 GB</td>
                <td className="tnum">64 GB</td>
                <td className="tnum">$19 a month</td>
              </tr>
              <tr>
                <td>Standard</td>
                <td>4 vCPU, 16 GB</td>
                <td className="tnum">128 GB</td>
                <td className="tnum">$49 a month</td>
              </tr>
              <tr>
                <td>Pro</td>
                <td>8 vCPU, 32 GB</td>
                <td className="tnum">256 GB</td>
                <td className="tnum">$99 a month</td>
              </tr>
              <tr>
                <td>GPU workstation</td>
                <td>8 vCPU, 32 GB, 24 GB GPU</td>
                <td className="tnum">512 GB</td>
                <td className="tnum">$279 a month</td>
              </tr>
            </tbody>
          </table>
        </TableWrap>
        <p>
          Standard is selected to start with. If you’re not sure, start small: you can resize later.
        </p>

        <h2 id="region">Region</h2>
        <p>
          Regions are US East, US West, Frankfurt, London, Tokyo, Singapore, Sydney and São Paulo. The list is sorted by estimated latency from where
          you are, and the nearest is marked <strong>Closest to you</strong> with a figure like “about 40 ms”. Lower is snappier.
        </p>

        <h2 id="power">Power</h2>
        <ul>
          <li>
            <strong>Always on 24×7</strong>: never sleeps. Best for long jobs and machines other people connect to.
          </li>
          <li>
            <strong>Scheduled hours</strong>: set <strong>Starts at</strong>, <strong>Shuts down at</strong> and the <strong>Days</strong>. The
            default is 08:00 to 20:00, Monday to Friday, in your display time zone.
          </li>
          <li>
            <strong>Auto-sleep</strong>: the PC goes to sleep after 15 or 30 minutes, 1 hour or 2 hours with no activity.
          </li>
        </ul>
        <p>
          Change the power setting any time from the PC’s <strong>Overview</strong> tab with <strong>Change</strong>, then{' '}
          <strong>Save power settings</strong>. Schedules and auto-sleep take effect while Daylinka is open, and a message tells you when a PC starts on
          schedule or goes to sleep.
        </p>

        <h2 id="list">Your machines</h2>
        <p>
          The list shows how many PCs are running now, hours on this month and the estimate for this month. Each row has <strong>Connect</strong> and{' '}
          <strong>Stop</strong> for a running PC, or <strong>Start</strong> for a stopped one. The row menu adds <strong>Open details</strong>,{' '}
          <strong>Restart</strong>, <strong>Take snapshot</strong>, <strong>Resize</strong> and <strong>Delete PC</strong>.
        </p>
      </>
    ),
  },
  {
    slug: 'use-the-cloud-desktop',
    category: 'cloud-pcs',
    title: 'Use the in-browser desktop',
    summary: 'Connect to a cloud PC, change the resolution and clipboard, and use files, the terminal and the text editor.',
    updated: '2026-09-11',
    keywords: 'remote desktop connect browser desktop resolution fullscreen clipboard terminal commands files text editor disconnect windows linux',
    related: ['create-a-cloud-pc', 'cloud-pc-costs-snapshots-resize', 'keyboard-shortcuts'],
    body: (
      <>
        <p>
          Select <strong>Connect</strong> on a running PC. The desktop opens full screen in a new view after a short “Connecting to …” step.
        </p>

        <h2 id="bar">The connection bar</h2>
        <ul>
          <li>The PC’s name and the current latency in milliseconds</li>
          <li>
            <strong>Resolution</strong>: Fit to window, 1280 × 720, 1600 × 900 or 1920 × 1080
          </li>
          <li>
            <strong>Clipboard</strong> on or off, to allow copy and paste between your computer and the PC
          </li>
          <li>
            <strong>Fullscreen</strong> and <strong>Disconnect</strong>
          </li>
        </ul>
        <p>
          Disconnecting leaves the PC running. If you open a PC that’s stopped, you’ll see “This PC is stopped” with a <strong>Start PC</strong>{' '}
          button.
        </p>

        <h2 id="desktop">The desktop</h2>
        <p>
          Windows PCs have a taskbar and Start menu. Linux PCs have a top panel with an <strong>Apps</strong> button, a clock and a system menu, plus
          a dock. Both come with Files, Terminal, Text editor, System monitor and Browser. Double-click a desktop icon or press{' '}
          <Keys keys={['Enter']} /> on it to open an app; double-click a window’s title bar to maximize it.
        </p>

        <h2 id="files">Files and the editor</h2>
        <p>
          In Files, use <strong>New folder</strong>, <strong>New file</strong>, delete and <strong>Up one folder</strong>. Open a text file in the
          editor and press <Keys keys={['Ctrl', 'S']} /> to save. Each PC keeps its own files, stored in this browser.
        </p>

        <h2 id="terminal">The terminal</h2>
        <p>The terminal understands the everyday commands:</p>
        <ul>
          <li>
            Moving around and reading files: <code>ls</code>, <code>cd</code>, <code>pwd</code>, <code>cat</code>
          </li>
          <li>
            Changing files: <code>mkdir</code>, <code>touch</code>, <code>rm</code>, <code>edit</code>, and <code>echo</code> with <code>&gt;</code>{' '}
            or <code>&gt;&gt;</code>
          </li>
          <li>
            About the machine: <code>whoami</code>, <code>uname -a</code>, <code>date</code>, <code>sysinfo</code>, <code>top</code>,{' '}
            <code>ping</code>
          </li>
          <li>
            Housekeeping: <code>history</code>, <code>clear</code>, <code>help</code>, <code>exit</code>
          </li>
        </ul>
        <p>
          Familiar names such as <code>dir</code> and <code>cls</code> work too. Use <Keys keys={['↑']} /> for earlier commands,{' '}
          <Keys keys={['Tab']} /> to complete names, <Keys keys={['Ctrl', 'C']} /> to stop and <Keys keys={['Ctrl', 'L']} /> to clear.
        </p>
        <Note tone="info" title="What the preview can’t do yet.">
          The terminal doesn’t install packages or run programs, and the Browser app shows built-in pages rather than the internet. File transfer,
          audio and multiple monitors can be set in the PC’s settings but don’t change the desktop yet.
        </Note>
      </>
    ),
  },
  {
    slug: 'cloud-pc-costs-snapshots-resize',
    category: 'cloud-pcs',
    title: 'Estimate costs, take snapshots and resize a PC',
    summary: 'How Daylinka estimates a PC’s monthly cost, how snapshots and restores work, and what happens when you change size.',
    updated: '2026-09-28',
    keywords: 'cost price estimate monthly bill hours on compute disk snapshot restore backup resize upgrade downgrade delete pc usage',
    related: ['create-a-cloud-pc', 'use-the-cloud-desktop', 'plans-and-billing'],
    body: (
      <>
        <p>
          A cloud PC’s cost depends on its size and how many hours it’s on. The <strong>Usage and cost</strong> tab shows compute and disk so far,
          the month to date and a projection for the whole month.
        </p>

        <h2 id="estimate">How the estimate works</h2>
        <ul>
          <li>
            <strong>Disk</strong> is 15% of the size’s monthly price and is charged for the whole month, on or off.
          </li>
          <li>
            <strong>Compute</strong> is the other 85%, in proportion to hours on out of a 730-hour month.
          </li>
        </ul>
        <p>Hours on depend on the power setting:</p>
        <ul>
          <li>Always on: 730 hours a month.</li>
          <li>Scheduled hours: hours per day times days per week, times 4.345 weeks.</li>
          <li>Auto-sleep: Daylinka assumes about 6 hours of use a day, plus time waiting to sleep, over 30.4 days.</li>
        </ul>
        <p>
          For example, a Standard PC ($49) on from 08:00 to 20:00 on weekdays is on about 261 hours a month. That’s about $14.87 of compute plus $7.35
          of disk, roughly $22 a month instead of $49.
        </p>

        <h2 id="snapshots">Snapshots</h2>
        <ol>
          <li>
            Choose <strong>Take snapshot</strong> from the PC’s row menu or its <strong>Snapshots</strong> tab before a risky change.
          </li>
          <li>
            To go back, select <strong>Restore</strong> on the snapshot and confirm. The PC restarts.
          </li>
          <li>Delete snapshots you no longer need.</li>
        </ol>
        <Note tone="warn" title="Restoring replaces the PC’s files.">
          In this version, restoring clears the files saved on the PC’s desktop and restarts it.
        </Note>

        <h2 id="resize">Resize</h2>
        <p>
          Choose <strong>Resize</strong>, pick the new size and confirm with <strong>Resize to Pro</strong> (or the size you picked). A running PC
          restarts to apply it. If the new size has a smaller disk, Daylinka warns you first.
        </p>

        <h2 id="settings">Settings and sharing</h2>
        <p>
          The <strong>Settings</strong> tab lets you rename the PC, change its owner and sharing, choose access options and delete it. Deleting a PC
          removes it for everyone in the workspace.
        </p>
        <Note tone="info" title="Estimates, not charges.">
          Daylinka doesn’t charge for cloud PCs in this version. Use the estimates to compare power settings. See{' '}
          <ArticleLink slug="plans-and-billing">Plans, billing and invoices</ArticleLink>.
        </Note>
      </>
    ),
  },
]
