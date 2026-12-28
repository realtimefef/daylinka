import { Hand, Mic, MonitorUp, PhoneOff, Video } from 'lucide-react'
import { MoreLinks } from './MoreLinks'

const features = [
  { title: 'Interview rooms', text: 'A shared editor in JavaScript, TypeScript, Python, Java, C++, Go and Rust, a question bank, and private notes only the interviewer sees.' },
  { title: 'Classroom controls', text: 'Mute students, turn off their cameras, block screen sharing and lower raised hands from one panel.' },
  { title: 'A whiteboard with pages', text: 'Pens, shapes, arrows and text across as many pages as the lesson needs. Export a page as an image or the whole board as a PDF.' },
  { title: 'Scheduling and invites', text: 'Pick a room and a time, add emails, and Daylinka sends the invite and tracks who accepted.' },
  { title: 'Private rooms', text: 'Require a password or limit a room to invited people. Links never expose who else is inside.' },
  { title: 'Nothing to install', text: 'Rooms open in the browser with peer-to-peer video, screen sharing, chat and reactions.' },
]

const code = [
  [{ t: 'function ', c: '#9db4ff' }, { t: 'mergeIntervals', c: '#f5c983' }, { t: '(items) {', c: '#d7dcef' }],
  [{ t: '  const ', c: '#9db4ff' }, { t: 'sorted = [...items].', c: '#d7dcef' }, { t: 'sort', c: '#f5c983' }, { t: '((a, b) => a[0] - b[0])', c: '#d7dcef' }],
  [{ t: '  const ', c: '#9db4ff' }, { t: 'out = []', c: '#d7dcef' }],
  [{ t: '  for ', c: '#9db4ff' }, { t: '(const [start, end] of sorted) {', c: '#d7dcef' }],
  [{ t: '    const ', c: '#9db4ff' }, { t: 'last = out.', c: '#d7dcef' }, { t: 'at', c: '#f5c983' }, { t: '(-1)', c: '#d7dcef' }],
  [{ t: '    if ', c: '#9db4ff' }, { t: '(last && start <= last[1]) last[1] = Math.', c: '#d7dcef' }, { t: 'max', c: '#f5c983' }, { t: '(last[1], end)', c: '#d7dcef' }],
  [{ t: '    else ', c: '#9db4ff' }, { t: 'out.', c: '#d7dcef' }, { t: 'push', c: '#f5c983' }, { t: '([start, end])', c: '#d7dcef' }],
  [{ t: '  }', c: '#d7dcef' }],
  [{ t: '  return ', c: '#9db4ff' }, { t: 'out', c: '#d7dcef' }],
  [{ t: '}', c: '#d7dcef' }],
]

function Tile({ name, tone, speaking }: { name: string; tone: string; speaking?: boolean }) {
  return (
    <div className="relative grid aspect-video place-items-center overflow-hidden rounded-xl" style={{ background: tone }}>
      <span className="grid size-14 place-items-center rounded-full bg-white/15 text-[18px] font-semibold text-white">
        {name
          .split(' ')
          .map((p) => p[0])
          .join('')}
      </span>
      <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/35 px-2 py-0.5 text-[11.5px] text-white">
        {speaking && <span className="size-1.5 rounded-full bg-dawn" aria-hidden />}
        {name}
      </span>
      {speaking && <span className="absolute inset-0 rounded-xl ring-2 ring-inset ring-dawn" aria-hidden />}
    </div>
  )
}

function RoomMock() {
  return (
    <div className="rounded-[var(--radius-showcase)] bg-night-deep p-3 text-white shadow-[0_40px_80px_-40px_rgba(17,28,77,0.6)]" aria-hidden>
      <div className="flex items-center gap-3 px-2 pb-3 pt-1 text-[12.5px]">
        <span className="font-medium">Frontend interview, round 2</span>
        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[11px] text-white/80">Interview</span>
        <span className="tnum ml-auto text-white/60">00:24:13</span>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[0.8fr_1.2fr]">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-1">
          <Tile name="Paige Sullivan" tone="linear-gradient(135deg,#2b3f8f,#1b2a6b)" speaking />
          <Tile name="Sam Oliver" tone="linear-gradient(135deg,#3b2f6b,#1d2550)" />
        </div>
        <div className="flex min-h-0 flex-col overflow-hidden rounded-xl bg-[#0b1440]">
          <div className="flex items-center gap-1 border-b border-white/10 px-3 text-[12px]">
            {['Code', 'Whiteboard', 'Chat', 'People'].map((t, i) => (
              <span key={t} className={i === 0 ? 'border-b-2 border-dawn px-2 py-2 text-white' : 'px-2 py-2 text-white/50'}>
                {t}
              </span>
            ))}
            <span className="ml-auto rounded bg-white/10 px-2 py-0.5 text-[11px] text-white/70">JavaScript</span>
          </div>
          <pre className="flex-1 overflow-hidden px-3 py-3 font-mono text-[11.5px] leading-[1.7] sm:text-[12px]">
            {code.map((line, i) => (
              <div key={i} className="flex">
                <span className="tnum mr-4 w-4 shrink-0 text-right text-white/25">{i + 1}</span>
                <span className="whitespace-pre">
                  {line.map((tok, j) => (
                    <span key={j} style={{ color: tok.c }}>
                      {tok.t}
                    </span>
                  ))}
                </span>
              </div>
            ))}
          </pre>
          <div className="border-t border-white/10 px-3 py-2 font-mono text-[11.5px] text-[#9fe3c4]">[[1, 6], [8, 10], [15, 18]]</div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-center gap-2">
        {[Mic, Video, MonitorUp, Hand].map((Icon, i) => (
          <span key={i} className="grid size-10 place-items-center rounded-full bg-white/10">
            <Icon className="size-4" />
          </span>
        ))}
        <span className="grid h-10 w-14 place-items-center rounded-full bg-critical">
          <PhoneOff className="size-4" />
        </span>
      </div>
    </div>
  )
}

export function MeetSection() {
  return (
    <section id="meet" className="scroll-mt-20">
      <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <div>
            <h2 className="display text-[36px] text-ink sm:text-[46px]">Interview, teach and meet in the same room.</h2>
            <p className="mt-5 max-w-[48ch] text-[16.5px] leading-relaxed text-ink-2">
              Every room comes with video, chat, a code editor and a whiteboard. Pick the room type and Daylinka opens the tools that fit: code first for interviews,
              the board first for classes.
            </p>
            <MoreLinks
              className="mt-6"
              links={[
                { to: '/product/meet', label: 'Explore Meet' },
                { to: '/solutions/hiring', label: 'For interviews' },
                { to: '/solutions/education', label: 'For teaching' },
              ]}
            />
          </div>
          <RoomMock />
        </div>
        <dl className="mt-16 grid grid-cols-1 gap-x-10 gap-y-8 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title}>
              <dt className="heading text-[16px] text-ink">{f.title}</dt>
              <dd className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{f.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
