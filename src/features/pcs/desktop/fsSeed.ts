import type { CloudPc } from '@/store/compute'
import { OS_INFO } from '../pcMeta'
import type { OsFamily } from './paths'

export interface FsFile {
  type: 'file'
  content: string
  modified: string
}

export interface FsDir {
  type: 'dir'
  children: Record<string, FsNode>
  modified: string
}

export type FsNode = FsFile | FsDir

const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString()

function file(content: string, age = 3): FsFile {
  return { type: 'file', content, modified: daysAgo(age) }
}

function dir(children: Record<string, FsNode> = {}, age = 10): FsDir {
  return { type: 'dir', children, modified: daysAgo(age) }
}

function linuxHome(pc: CloudPc): FsDir {
  const gpu = !!pc.size.gpu
  return dir({
    '.bashrc': file(`# ~/.bashrc\nexport EDITOR=nano\nalias ll='ls -l'\nalias gs='git status'\nexport PATH="$HOME/.local/bin:$PATH"\n`, 40),
    '.profile': file(`# Loaded by login shells\nif [ -f ~/.bashrc ]; then . ~/.bashrc; fi\n`, 40),
    Desktop: dir({
      'todo.txt': file(`- Re-run the overnight render with the new lighting rig\n- Clear old frames from ~/renders\n- Snapshot this machine before the driver update\n`, 1),
    }, 1),
    Documents: dir({
      'notes.md': file(
        `# Working notes\n\nThis machine stays on in ${pc.region}, so long jobs keep running after I close the tab.\n\n## This week\n- Finish the queue script in projects/render-queue\n- Try 2x denoise samples on scene 4\n- Ask the team about the shared asset cache\n`,
        2,
      ),
      'README.md': file(
        `# ${pc.name}\n\nA ${OS_INFO[pc.os].label} cloud PC with ${pc.size.vcpu} vCPU and ${pc.size.ramGb} GB of memory.\n\nTry these in the terminal:\n  sysinfo      overview of this machine\n  top          what is using the CPU\n  ping host    check the network\n  help         every command\n`,
        5,
      ),
    }, 2),
    Downloads: dir({
      'scene-04-assets.txt': file(`asset list for scene 04\nterrain_hi.obj      182 MB\nsky_dome.hdr         64 MB\nrocks_pack.tar       90 MB\n`, 6),
    }, 6),
    Pictures: dir({}, 20),
    projects: dir({
      'render-queue': dir({
        'main.py': file(
          `import time\n\nJOBS = ["scene-01", "scene-02", "scene-04"]\n\nfor job in JOBS:\n    print("Queued " + job)\n\nprint("All jobs queued")\n`,
          1,
        ),
        'config.yaml': file(`workers: ${pc.size.vcpu}\ngpu: ${gpu ? 'true' : 'false'}\noutput: ~/renders\nnotify_on_finish: true\n`, 1),
        'README.md': file(`# render-queue\n\nQueues scenes and renders them one by one.\nRun it with: python3 main.py\n`, 4),
      }, 1),
    }, 1),
    scripts: dir({
      'backup.sh': file(`#!/usr/bin/env bash\nset -euo pipefail\ntar -czf /tmp/home-$(date +%F).tar.gz ~/Documents ~/projects\necho "Backup written to /tmp"\n`, 12),
    }, 12),
  }, 1)
}

function windowsHome(pc: CloudPc): FsDir {
  return dir({
    Desktop: dir({
      'todo.txt': file(`- Export the brand refresh boards for the client review\n- Update fonts on the shared drive\n- Snapshot before installing the new tablet driver\n`, 1),
    }, 1),
    Documents: dir({
      'notes.md': file(
        `# Studio notes\n\nThis PC runs all the time in ${pc.region}. Heavy exports keep going after I close the browser tab.\n\n## Client review\n- Three logo directions, two color systems\n- Send boards by Thursday\n`,
        2,
      ),
      'README.txt': file(
        `${pc.name}\n\n${OS_INFO[pc.os].label}, ${pc.size.vcpu} vCPU, ${pc.size.ramGb} GB memory.\n\nOpen Terminal and try: sysinfo, top, ping, help\n`,
        5,
      ),
    }, 2),
    Downloads: dir({
      'brief.txt': file(`Project: brand refresh\nDeliverables: logo, palette, type scale, social kit\nDue: end of month\n`, 7),
    }, 7),
    Pictures: dir({}, 30),
    Projects: dir({
      'brand-refresh': dir({
        'palette.json': file(`{\n  "primary": "#1b2a6b",\n  "accent": "#f2a93b",\n  "paper": "#f2f4f6"\n}\n`, 3),
        'export.py': file(`print("Exporting 24 boards")\nprint("Done")\n`, 3),
      }, 3),
    }, 3),
    scripts: dir({
      'cleanup.ps1': file(`# Clears temp exports older than 7 days\nGet-ChildItem $env:TEMP -Recurse | Where-Object LastWriteTime -lt (Get-Date).AddDays(-7) | Remove-Item\n`, 14),
    }, 14),
  }, 1)
}

export function seedTree(pc: CloudPc, family: OsFamily, user: string, hostname: string): FsDir {
  if (family === 'windows') {
    return dir({
      Users: dir({ [user]: windowsHome(pc), Public: dir({}, 90) }, 90),
      'Program Files': dir({
        'Daylinka Agent': dir({ 'agent.conf': file(`stream_codec=av1\nmax_fps=60\nclipboard=${pc.access.clipboard}\n`, 30) }, 30),
      }, 90),
      Windows: dir({
        System32: dir({ drivers: dir({ etc: dir({ hosts: file(`127.0.0.1   localhost\n::1         localhost\n`, 90) }) }) }, 90),
      }, 90),
      Temp: dir({}, 1),
    }, 90)
  }
  return dir({
    home: dir({ [user]: linuxHome(pc) }, 90),
    etc: dir({
      hostname: file(`${hostname}\n`, 60),
      'os-release': file(`NAME="${OS_INFO[pc.os].label}"\nPRETTY_NAME="${OS_INFO[pc.os].label}"\n`, 60),
      hosts: file(`127.0.0.1   localhost\n127.0.1.1   ${hostname}\n`, 60),
    }, 60),
    opt: dir({ 'daylinka-agent': dir({ 'agent.conf': file(`stream_codec=av1\nmax_fps=60\n`, 30) }, 30) }, 60),
    tmp: dir({}, 1),
    var: dir({ log: dir({ syslog: file(`${new Date().toDateString()} ${hostname} kairo-agent: session opened\n`, 0) }, 1) }, 60),
  }, 90)
}
