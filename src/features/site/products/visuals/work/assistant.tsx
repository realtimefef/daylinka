import type { ReactNode } from 'react'
import {
  ArrowUp,
  CheckCircle2,
  CircleSlash,
  Cpu,
  HardDrive,
  KeyRound,
  Laptop,
  Maximize2,
  MessagesSquare,
  RotateCcw,
  Server,
  Sparkles,
  SquarePen,
  X,
} from 'lucide-react'
import { AppFrame } from '@/features/site/blocks'
import { cn } from '@/lib/utils'
import { FloatCard, Key, Layered } from './primitives'

/* ------------------------------------------------------------------ */
/* Conversation pieces, drawn like the app's assistant                 */
/* ------------------------------------------------------------------ */

function AssistantMark({ size = 24 }: { size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full bg-night-soft text-night" style={{ width: size, height: size }}>
      <Sparkles className="size-3.5" />
    </span>
  )
}

function Asked({ children }: { children: ReactNode }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[88%] rounded-[var(--radius-panel)] rounded-br-[4px] bg-night-soft px-3 py-2 text-[12.5px] leading-snug text-ink">{children}</p>
    </div>
  )
}

function Replied({ children, time }: { children: ReactNode; time: string }) {
  return (
    <div className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-2.5">
      <span className="mt-0.5">
        <AssistantMark />
      </span>
      <div className="min-w-0 text-[12.5px] leading-snug text-ink">
        {children}
        <p className="tnum mt-1.5 text-[11px] text-ink-3">{time}</p>
      </div>
    </div>
  )
}

type ChipState = 'done' | 'undone' | 'cancelled'

function ActionChip({ state = 'done', label, undo, open }: { state?: ChipState; label: string; undo?: boolean; open?: boolean }) {
  const muted = state !== 'done'
  return (
    <div className="mt-2 flex min-h-8 flex-wrap items-center gap-x-2 gap-y-1 rounded-[var(--radius-control)] border border-line-soft px-2.5 py-1.5">
      {state === 'done' ? <CheckCircle2 className="size-3.5 shrink-0 text-good-text" /> : state === 'undone' ? <RotateCcw className="size-3.5 shrink-0 text-ink-3" /> : <CircleSlash className="size-3.5 shrink-0 text-ink-3" />}
      <span className={cn('min-w-0 flex-1 text-[12px]', muted ? 'text-ink-3' : 'text-ink')}>
        {state === 'undone' ? 'Undone: ' : state === 'cancelled' ? 'Cancelled: ' : ''}
        {label}
      </span>
      {(undo || open) && (
        <span className="flex items-center gap-1 text-[11.5px] font-medium text-night">
          {undo && <span className="rounded px-1.5 py-0.5 hover:bg-night-soft">Undo</span>}
          {open && <span className="rounded px-1.5 py-0.5 hover:bg-night-soft">Open</span>}
        </span>
      )}
    </div>
  )
}

function ConfirmCard({ title, detail, confirm }: { title: string; detail?: ReactNode; confirm: string }) {
  return (
    <div className="mt-2 rounded-[var(--radius-control)] border border-line bg-paper/60 p-2.5">
      <p className="text-[12.5px] font-medium text-ink">{title}</p>
      {detail && <div className="mt-1 whitespace-pre-line text-[12px] text-ink-2">{detail}</div>}
      <div className="mt-2 flex gap-1.5">
        <span className="inline-flex h-7 items-center rounded-[var(--radius-control)] bg-night-fill px-2.5 text-[11.5px] font-medium text-white">{confirm}</span>
        <span className="inline-flex h-7 items-center rounded-[var(--radius-control)] border border-line bg-surface px-2.5 text-[11.5px] font-medium text-ink">Cancel</span>
      </div>
    </div>
  )
}

function ModeLine({ model }: { model?: boolean }) {
  return (
    <p className="mt-2 flex items-center gap-1.5 px-1 text-[11px] text-ink-3">
      {model ? <Sparkles className="size-3.5 shrink-0" /> : <HardDrive className="size-3.5 shrink-0" />}
      <span className="truncate">{model ? 'Answered by Claude Opus 5.5' : 'Answers come from your workspace data on this device'}</span>
    </p>
  )
}

function ComposerMock({ model }: { model?: boolean }) {
  return (
    <div className="border-t border-line-soft px-3 pb-3 pt-3">
      <div className="flex items-end gap-2 rounded-[var(--radius-panel)] border border-line bg-surface p-1.5 pl-3">
        <span className="min-w-0 flex-1 truncate py-1.5 text-[12.5px] text-ink-3">Ask about your day, or say what to plan or create</span>
        <span className="grid size-8 shrink-0 place-items-center rounded-[var(--radius-control)] bg-night-fill text-white opacity-40">
          <ArrowUp className="size-4" />
        </span>
      </div>
      <ModeLine model={model} />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Hero: the slide-over open on top of team tasks                      */
/* ------------------------------------------------------------------ */

const BOARD: { col: string; cards: { key: string; title: string }[] }[] = [
  { col: 'To do', cards: [{ key: 'KAI-113', title: 'Quarterly pricing review deck' }, { key: 'KAI-104', title: 'Regression suite for checkout release 4.2' }, { key: 'KAI-119', title: 'Release notes for 4.2' }] },
  { col: 'In progress', cards: [{ key: 'KAI-101', title: 'Checkout: add saved cards to payment step' }, { key: 'KAI-105', title: 'Renewal proposal for Harbor & Pine' }] },
  { col: 'In review', cards: [{ key: 'KAI-103', title: 'Usability test: new onboarding flow' }] },
]

export function AssistantHeroVisual() {
  return (
    <AppFrame path="/app/tasks">
      <div className="relative grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,300px)] xl:grid-cols-[minmax(0,1fr)_minmax(0,330px)]">
        <div className="hidden min-w-0 p-4 sm:block">
          <p className="heading text-[15px] text-ink">Team tasks</p>
          <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-1 xl:grid-cols-2">
            {BOARD.map((c, ci) => (
              <div key={c.col} className={cn('min-w-0 rounded-[10px] bg-paper p-2', ci === 1 && 'lg:hidden xl:block', ci === 2 && 'hidden md:block lg:hidden')}>
                <p className="px-1 text-[11px] font-medium text-ink-2">{c.col}</p>
                <div className="mt-1.5 flex flex-col gap-1.5">
                  {c.cards.map((t) => (
                    <div key={t.key} className="rounded-md border border-line bg-surface px-2 py-1.5">
                      <p className="tnum text-[10px] text-ink-3">{t.key}</p>
                      <p className="line-clamp-2 text-[11px] leading-snug text-ink">{t.title}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex min-w-0 flex-col border-line bg-surface sm:border-l sm:shadow-[-24px_0_48px_-32px_rgba(14,26,43,0.45)]">
          <div className="flex items-center gap-2 border-b border-line-soft py-2.5 pl-3 pr-2">
            <AssistantMark size={28} />
            <div className="min-w-0 flex-1">
              <p className="heading text-[13.5px] text-ink">Assistant</p>
              <p className="truncate text-[11px] text-ink-3">Block two hours for the pricing deck…</p>
            </div>
            <span className="flex gap-0.5 text-ink-3">
              <SquarePen className="size-4 p-px" />
              <Maximize2 className="size-4 p-px" />
              <X className="size-4" />
            </span>
          </div>
          <div className="flex flex-col gap-4 px-3 py-3.5">
            <Asked>Block two hours for the pricing deck after lunch and tell Dana I’ll have it by Friday</Asked>
            <Replied time="12:41">
              <p>Planned ‘Focus: pricing deck’ today 13:30–15:30 (2h). Check the message to Dana below and confirm to send it.</p>
              <ActionChip label="Planned ‘Focus: pricing deck’ today 13:30–15:30" undo open />
              <ConfirmCard title="Send this message to Dana Whitfield?" detail="I’ll have the pricing deck ready by Friday." confirm="Send message" />
            </Replied>
          </div>
          <ComposerMock model />
        </div>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Ctrl+J from any page                                                */
/* ------------------------------------------------------------------ */

const DAYS = ['Mon 26', 'Tue 27', 'Wed 28', 'Thu 29', 'Fri 30']
const EVENTS: { day: number; start: number; end: number; title: string; slot: number }[] = [
  { day: 0, start: 9.5, end: 9.75, title: 'Product standup', slot: 1 },
  { day: 0, start: 13.5, end: 15.5, title: 'Focus: pricing deck', slot: 3 },
  { day: 1, start: 9.5, end: 9.75, title: 'Product standup', slot: 1 },
  { day: 1, start: 11, end: 12, title: 'Pricing review with sales', slot: 1 },
  { day: 2, start: 10, end: 12, title: 'Focus: roadmap', slot: 3 },
  { day: 2, start: 14, end: 15, title: 'Frontend interview', slot: 7 },
  { day: 3, start: 9.5, end: 9.75, title: 'Product standup', slot: 1 },
  { day: 3, start: 15, end: 16, title: 'Design critique', slot: 5 },
  { day: 4, start: 13, end: 14, title: 'Quarterly planning', slot: 1 },
]
const START = 9
const END = 17

export function ShortcutVisual() {
  const span = END - START
  return (
    <Layered
      base={
        <AppFrame path="/app/calendar">
          <div className="relative p-3.5 sm:p-4">
            <p className="heading text-[15px] text-ink">This week</p>
            <div className="mt-3 grid grid-cols-[28px_repeat(5,minmax(0,1fr))] gap-x-1 text-[10.5px]">
              <span />
              {DAYS.map((d, i) => (
                <span key={d} className={cn('truncate pb-1.5 text-center', i === 0 ? 'font-semibold text-ink' : 'text-ink-3')}>
                  {d}
                </span>
              ))}
              <div className="relative" style={{ height: 230 }}>
                {Array.from({ length: span / 2 + 1 }, (_, i) => (
                  <span key={i} className="tnum absolute right-1 -translate-y-1/2 text-ink-3" style={{ top: `${((i * 2) / span) * 100}%` }}>
                    {String(START + i * 2).padStart(2, '0')}
                  </span>
                ))}
              </div>
              {DAYS.map((d, di) => (
                <div key={d} className="relative rounded-md bg-paper" style={{ height: 230 }}>
                  {EVENTS.filter((e) => e.day === di).map((e) => (
                    <span
                      key={e.title + e.start}
                      className="absolute inset-x-0.5 overflow-hidden rounded-[4px] border-l-2 px-1 py-0.5 text-[9.5px] leading-tight text-ink"
                      style={{
                        top: `${((e.start - START) / span) * 100}%`,
                        height: `${Math.max(7, ((e.end - e.start) / span) * 100)}%`,
                        borderColor: `var(--color-s${e.slot})`,
                        background: `color-mix(in oklab, var(--color-s${e.slot}) 16%, var(--color-surface))`,
                      }}
                    >
                      <span className="line-clamp-2">{e.title}</span>
                    </span>
                  ))}
                  {di === 0 && (
                    <span className="absolute inset-x-0 h-0.5 bg-dawn" style={{ top: `${((11.3 - START) / span) * 100}%` }}>
                      <span className="absolute -left-1 -top-[3px] size-2 rounded-full bg-dawn" />
                    </span>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-end">
              <span className="inline-flex h-9 items-center gap-2 rounded-full bg-night-fill px-3.5 text-[12.5px] font-medium text-white ring-4 ring-night/20">
                <Sparkles className="size-4" />
                Assistant
                <span className="hidden items-center gap-0.5 sm:flex">
                  <Key onDark>Ctrl</Key>
                  <Key onDark>J</Key>
                </span>
              </span>
            </div>
          </div>
        </AppFrame>
      }
      float={
        <FloatCard className="p-4">
          <div className="flex items-center gap-2">
            <span className="grid h-11 min-w-14 place-items-center rounded-lg border border-line border-b-[3px] bg-surface px-2.5 text-[15px] font-semibold text-ink">Ctrl</span>
            <span className="text-[15px] text-ink-3">+</span>
            <span className="grid size-11 place-items-center rounded-lg border border-line border-b-[3px] bg-surface text-[15px] font-semibold text-ink">J</span>
          </div>
          <p className="mt-3 text-[12.5px] leading-snug text-ink-2">Opens the assistant over whatever page you’re on. Press it again or Esc to close. On a Mac it’s ⌘ J.</p>
        </FloatCard>
      }
    />
  )
}

/* ------------------------------------------------------------------ */
/* Answers from workspace data                                         */
/* ------------------------------------------------------------------ */

const PAST = ['Summarize my day', 'Which bots need attention?', 'Plan a 2-hour focus block this afternoon', 'Who’s online on my team?', 'What’s overdue?']

export function AnswersVisual() {
  return (
    <AppFrame path="/app/assistant">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,170px)_minmax(0,1fr)]">
        <div className="hidden border-r border-line-soft p-3 md:block">
          <p className="px-1.5 text-[11.5px] font-semibold text-ink">Conversations</p>
          <p className="px-1.5 text-[10.5px] text-ink-3">12 saved</p>
          <ul className="mt-2 flex flex-col gap-0.5">
            {PAST.map((t, i) => (
              <li key={t} className={cn('flex items-center gap-1.5 truncate rounded-md px-1.5 py-1.5 text-[11.5px]', i === 0 ? 'bg-night-soft font-medium text-ink' : 'text-ink-2')}>
                <MessagesSquare className="size-3 shrink-0 text-ink-3" />
                <span className="truncate">{t}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-col gap-4 px-3.5 py-4 sm:px-4">
            <Asked>Summarize my day</Asked>
            <Replied time="11:20">
              <p>Monday, October 26: 3 of 5 items still ahead.</p>
              <ul className="mt-1 list-disc pl-4 text-ink-2 marker:text-ink-3">
                <li>
                  <span className="tnum">10:00–12:00</span> Focus: roadmap draft (focus block)
                </li>
                <li>
                  <span className="tnum">14:00–15:00</span> Frontend interview: Maya Carter (interview)
                </li>
                <li>
                  <span className="tnum">16:00–16:30</span> Pricing review with sales (meeting)
                </li>
              </ul>
              <p className="mt-2">Due: 1 today, 1 overdue.</p>
              <ul className="mt-1 list-disc pl-4 text-ink-2 marker:text-ink-3">
                <li>Team task: KAI-204 Pricing page copy review, overdue since Fri, Oct 23</li>
                <li>Task: Send the board update, due today</li>
              </ul>
              <p className="mt-2">Bots: Report builder failed: SMTP authentication failed.</p>
              <p className="mt-1">Your daily report isn’t submitted yet (6 of 9 are in).</p>
            </Replied>
          </div>
          <ComposerMock />
        </div>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Confirmation and undo                                               */
/* ------------------------------------------------------------------ */

export function ConfirmVisual() {
  return (
    <AppFrame path="/app/assistant">
      <div className="flex flex-col gap-4 px-3.5 py-4 sm:px-5 sm:py-5">
        <Asked>Restart the report builder</Asked>
        <Replied time="09:04">
          <p>Check the details below and confirm to go ahead.</p>
          <ConfirmCard title="Restart Report builder?" detail="It failed (SMTP authentication failed) and isn’t running. Restarting starts the live version again." confirm="Restart bot" />
        </Replied>
        <Asked>Assign the release notes to Paige, due Thursday</Asked>
        <Replied time="09:06">
          <p>Created KAI-214 ‘Release notes for 4.2’ and assigned it to Paige Sullivan, due Thu, Oct 29.</p>
          <ActionChip label="Assigned ‘Release notes for 4.2’ to Paige Sullivan, due Thu, Oct 29" undo open />
          <ActionChip state="undone" label="Planned ‘Focus’ tomorrow 09:00–10:00" />
          <ActionChip state="cancelled" label="Send this message to Lena Fischer" />
        </Replied>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* On this device, or through the server to a model                    */
/* ------------------------------------------------------------------ */

function FlowNode({ icon, title, text, emphasis }: { icon: ReactNode; title: string; text: string; emphasis?: boolean }) {
  return (
    <div className={cn('min-w-0 rounded-[10px] border px-3 py-2.5', emphasis ? 'border-night/40 bg-night-soft' : 'border-line bg-surface')}>
      <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-night">
        {icon}
        {title}
      </p>
      <p className="mt-1 text-[11.5px] leading-snug text-ink-2">{text}</p>
    </div>
  )
}

function Connector({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 py-1 pl-4 text-[10.5px] text-ink-3">
      <span className="h-4 w-px bg-ink-3/50" />
      {label}
    </div>
  )
}

export function ModesVisual() {
  return (
    <div className="rounded-[var(--radius-showcase)] border border-line bg-paper p-4 sm:p-5" aria-hidden>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-5">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[12px] font-medium text-ink-2">
            <HardDrive className="size-3.5" />
            Without a model
          </p>
          <div className="mt-2 flex flex-col">
            <FlowNode icon={<Laptop />} title="Your browser" text="Reads the request, finds the dates, names and amounts, and picks the actions." emphasis />
            <Connector label="runs the actions" />
            <FlowNode icon={<CheckCircle2 />} title="Your workspace" text="Tasks, planner, rooms, bots and tracker change right away, each with a chip." />
          </div>
          <p className="mt-3 text-[11.5px] leading-snug text-ink-3">Answers come from your workspace data on this device.</p>
        </div>
        <div className="min-w-0 border-t border-line pt-5 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          <p className="flex items-center gap-1.5 text-[12px] font-medium text-ink-2">
            <Sparkles className="size-3.5" />
            With a Claude model
          </p>
          <div className="mt-2 flex flex-col">
            <FlowNode icon={<Laptop />} title="Your browser" text="Sends the question, recent turns and a short workspace snapshot." />
            <Connector label="question" />
            <FlowNode icon={<Server />} title="Daylinka server" text="Holds the API key and passes the request on." />
            <Connector label="reply and tool calls" />
            <FlowNode icon={<Cpu />} title="Claude model" text="Writes the reply and names the actions it wants." emphasis />
          </div>
        </div>
      </div>
      <p className="mt-5 flex items-start gap-1.5 border-t border-line pt-4 text-[11.5px] leading-snug text-ink-2">
        <KeyRound className="mt-px size-3.5 shrink-0 text-ink-3" />
        Either way, the actions run in your browser against your workspace. The key never leaves the server.
      </p>
    </div>
  )
}
