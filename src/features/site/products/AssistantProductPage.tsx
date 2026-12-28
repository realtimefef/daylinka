import { AlarmClock, Bot, CalendarClock, CircleDollarSign, ClipboardCheck, FileText, Keyboard, LifeBuoy, ListChecks, Maximize2, MessagesSquare, Sun, UserSearch, Users, Video, CalendarRange, Info } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { CTABand, FAQ, FeatureGrid, PageHero, Section, Spotlight, Tag } from '../blocks'
import { usePageMeta } from '../usePageMeta'
import { AnswersVisual, AssistantHeroVisual, ConfirmVisual, ModesVisual, ShortcutVisual } from './visuals/work/assistant'
import { Connections, HeroActions, MoreProducts, productCrumbs } from './visuals/work/parts'
import { SpotlightStack } from './visuals/work/primitives'

type Kind = 'read' | 'asks' | 'undo'

const KIND_TAG: Record<Kind, { label: string; tone: 'neutral' | 'night' }> = {
  read: { label: 'Read-only', tone: 'neutral' },
  asks: { label: 'Asks first', tone: 'night' },
  undo: { label: 'Can undo', tone: 'neutral' },
}

const abilities: { area: string; items: { what: string; say: string; kinds: Kind[] }[] }[] = [
  {
    area: 'Your day',
    items: [
      { what: 'Summarize a day: agenda, what’s due, bots that need attention and report status', say: 'Summarize my day', kinds: ['read'] },
      { what: 'List what’s overdue, due today or due in the next 7 days', say: 'What’s due this week?', kinds: ['read'] },
      { what: 'Plan a time block in the daily planner and mention anything it overlaps', say: 'Plan a 2-hour focus block this afternoon', kinds: ['undo'] },
      { what: 'Open the focus timer, labelled with what you’re working on', say: 'Start a focus timer for the pricing deck', kinds: [] },
      { what: 'Open any page in the app', say: 'Open analytics', kinds: [] },
    ],
  },
  {
    area: 'Tasks',
    items: [
      { what: 'Add a task to your own list in the Manager', say: 'Add a task to pay rent by Friday', kinds: ['undo'] },
      { what: 'Create a team task and assign it to a teammate', say: 'Assign the release notes to Paige', kinds: ['undo'] },
    ],
  },
  {
    area: 'Team and reports',
    items: [
      { what: 'See who is online, busy or away, with their status', say: 'Who’s online on my team?', kinds: ['read'] },
      { what: 'Send a teammate a direct message', say: 'Tell Dana I’ll be five minutes late', kinds: ['asks', 'undo'] },
      { what: 'Draft today’s daily report from your tasks and planner, with a card to submit it', say: 'Draft my daily report', kinds: [] },
      { what: 'Submit today’s daily report', say: 'Submit my report', kinds: ['asks', 'undo'] },
    ],
  },
  {
    area: 'Meet',
    items: [
      { what: 'Create a meeting, interview or classroom room', say: 'Create an interview room called Backend loop', kinds: ['undo'] },
      { what: 'Schedule a session and invite teammates by name or email', say: 'Schedule a 30-minute call with Dana tomorrow at 10', kinds: ['undo'] },
    ],
  },
  {
    area: 'Bots',
    items: [
      { what: 'Check which bots are running, stopped or failed, and why', say: 'Which bots need attention?', kinds: ['read'] },
      { what: 'Restart a bot by name', say: 'Restart price-watcher', kinds: ['asks'] },
    ],
  },
  {
    area: 'Tracker',
    items: [
      { what: 'Log an expense, guess its category and check it against the budget', say: 'Log 12.50 for lunch', kinds: ['undo'] },
      { what: 'Check off a habit for a day, or uncheck it', say: 'Check off reading for today', kinds: ['undo'] },
    ],
  },
]

const modes: { mode: string; text: string; prompts: { text: string; icon: LucideIcon }[] }[] = [
  {
    mode: 'Business workspaces',
    text: 'Running a team, its tasks and its machines.',
    prompts: [
      { text: 'Which bots need attention?', icon: Bot },
      { text: 'Draft my daily report', icon: FileText },
      { text: 'Who’s online on my team?', icon: Users },
      { text: 'Assign the release notes to Paige', icon: ClipboardCheck },
    ],
  },
  {
    mode: 'Student workspaces',
    text: 'Classes, deadlines and study time.',
    prompts: [
      { text: 'What’s due this week?', icon: AlarmClock },
      { text: 'Plan a 2-hour focus block this afternoon', icon: CalendarClock },
      { text: 'Schedule a 30-minute call with Sam tomorrow at 10', icon: Video },
      { text: 'Log 12.50 for lunch', icon: CircleDollarSign },
    ],
  },
  {
    mode: 'Personal workspaces',
    text: 'Bills, habits, money and the rest of life.',
    prompts: [
      { text: 'Summarize my day', icon: Sun },
      { text: 'What’s overdue?', icon: AlarmClock },
      { text: 'Log 12.50 for lunch', icon: CircleDollarSign },
      { text: 'Check off reading for today', icon: ListChecks },
    ],
  },
]

const snapshot = [
  'The current time and your time zone',
  'Your name, workspace mode, organization and title',
  'Today’s agenda: sessions, time blocks and classes, up to 12 items',
  'What’s due in the next 7 days, up to 12 items, with overdue ones marked',
  'Bots: name, status, schedule and why one needs attention, up to 8',
  'Cloud PCs: name, status and plan, up to 6',
  'Teammates: name, title, presence and status text, up to 14',
  'Daily reports: whether one is due today, whether yours is in, and how many are in',
  'Habits: name and whether each is done today, up to 8',
  'This month’s spending against your budget, and today’s focus minutes',
]

const features = [
  { icon: Keyboard, title: 'One shortcut, every page', text: 'Ctrl+J, or ⌘J on a Mac, opens and closes the assistant beside whatever you’re looking at. Esc closes it too.' },
  { icon: Maximize2, title: 'A full page when you need room', text: 'Open the assistant page for a bigger view with every saved conversation down the side. The shortcut jumps to its question box there.' },
  { icon: Sun, title: 'Suggestions that fit', text: 'Starter questions change with your workspace mode and what’s in it, like naming one of your habits or a teammate you work with.' },
  { icon: CalendarRange, title: 'Plain dates and times', text: '“Tomorrow at 10”, “this afternoon” and “Friday” are worked out against your own clock and time zone.' },
  { icon: UserSearch, title: 'Names, not IDs', text: 'Refer to people, bots and habits by name. If a name matches more than one, it asks which one instead of guessing.' },
  { icon: MessagesSquare, title: 'Conversations you can come back to', text: 'Up to 50 conversations are kept and follow you across devices. Delete one and its replies go everywhere at once.' },
  { icon: LifeBuoy, title: 'A fallback that says so', text: 'If the model can’t be reached, the answer comes from your device instead, with a short note explaining why.' },
  { icon: Info, title: 'Every change has a chip', text: 'Each change leaves a line in the reply saying what happened, with Open to jump to it and Undo while you’re still on the page.' },
]

const faqs = [
  {
    q: 'Does the assistant need an AI model to work?',
    a: 'No. Without a model, an engine in your browser reads the request, picks out dates, times, amounts and names, and runs the same actions a model would. It understands the common ways of asking for each action. With a model, it handles looser wording and longer requests.',
  },
  {
    q: 'Which model answers, and where does the API key live?',
    a: 'When the Daylinka server has an Anthropic API key, questions go to a Claude model. The server’s default is Claude Opus 5.5, and the line under the question box says which model answered. The key stays in the server’s environment; it’s never logged or sent to your browser.',
  },
  {
    q: 'Can it change things without asking me?',
    a: 'Questions like “what’s overdue?” only read. Restarting a bot, sending a message and submitting your daily report always wait for you to press confirm. Everything else, like planning a block or assigning a task, runs straight away and shows a chip with Undo and Open.',
  },
  {
    q: 'How long can I undo an action?',
    a: 'Undo is available on the chip until you reload or close the page. After that the change stays like any other edit, and you can change it where it lives: the planner, the task, the room or the tracker.',
  },
  {
    q: 'Does it read my messages or other people’s reports?',
    a: 'No. The snapshot sent with a question lists what’s on your plate today and what’s due, the status of bots and cloud PCs, who on the team is around, and report counts. It doesn’t include message threads, the text of anyone’s daily report, or files.',
  },
  {
    q: 'What happens if the server can’t reach the model?',
    a: 'You still get an answer. Daylinka falls back to the on-device engine and adds a note, for example that the server can’t be reached right now, so you know why the reply reads differently.',
  },
]

export default function AssistantProductPage() {
  usePageMeta(
    'Assistant',
    'Press Ctrl+J on any page to ask about your work and let the assistant plan, assign, schedule and report for you, with confirmation for anything that sends or restarts.',
  )

  return (
    <>
      <PageHero
        crumbs={productCrumbs('Assistant')}
        title="Ask about your work and have the next step done"
        lead="Press Ctrl+J on any page and ask what’s overdue, who’s online or which bot failed. The assistant answers from your workspace, then plans the focus block, assigns the task or books the call, with an undo on every change. Anything that sends or restarts something waits for your yes."
        actions={<HeroActions slug="assistant" />}
        visual={<AssistantHeroVisual />}
      />

      <Section id="how" title="Built into the workspace, not bolted on" intro="It sees the same tasks, rooms, reports and bots you do, and it changes the same data the app’s buttons do.">
        <SpotlightStack>
          <Spotlight
            title="Open it from any page with Ctrl+J"
            text="The assistant slides in beside whatever you’re looking at, so you can ask about the calendar while you’re on the calendar. It keeps your current conversation, and the same keys close it again."
            points={['Ctrl+J on Windows and Linux, ⌘J on a Mac', 'A button in the corner for mouse and touch', 'A full page view with every saved conversation']}
            visual={<ShortcutVisual />}
          />
          <Spotlight
            reverse
            title="Answers that come from your own data"
            text="Ask for a summary of the day and you get your actual agenda, what’s due or overdue, which bot failed and why, and whether your report is in. It only states what’s in your workspace; if something isn’t there, it says so."
            points={['Your agenda across Meet, the planner and classes', 'Due and overdue work from tasks, bills and invoices', 'Bot failures with the reason they failed']}
            visual={<AnswersVisual />}
          />
          <Spotlight
            title="It acts, and asks before anything leaves your hands"
            text="Plan a block, assign a task or log an expense and it’s done, with a chip in the reply to open it or undo it. Restarting a bot, messaging a teammate and submitting your report show a card first, with exactly what will happen."
            points={['Three actions always wait for confirm', 'Undo on every change you can take back', 'Cancelled and undone actions stay visible in the thread']}
            visual={<ConfirmVisual />}
          />
          <Spotlight
            reverse
            title="Runs on your device, or with a Claude model"
            text="Out of the box, an engine in your browser understands requests and runs them, with no model at all. When the Daylinka server has an Anthropic API key, the same assistant is answered by a Claude model and copes with looser wording. Either way, the actions run in your browser."
            points={['No model needed to get started', 'The line under the question box says who answered', 'The API key never reaches the browser']}
            visual={<ModesVisual />}
          />
        </SpotlightStack>
      </Section>

      <Section id="abilities" tone="surface" title="Everything it can do today" intro="Seventeen actions across the workspace. Each one changes the same data the app’s own buttons do.">
        <div className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {abilities.map((g) => (
            <div key={g.area}>
              <h3 className="heading border-b border-line pb-3 text-[19px] text-ink">{g.area}</h3>
              <ul className="divide-y divide-line-soft">
                {g.items.map((i) => (
                  <li key={i.what} className="py-3.5">
                    <p className="text-[14.5px] leading-snug text-ink">{i.what}</p>
                    <p className="mt-1 text-[13.5px] text-ink-3">“{i.say}”</p>
                    {i.kinds.length > 0 && (
                      <p className="mt-2 flex flex-wrap gap-1.5">
                        {i.kinds.map((k) => (
                          <Tag key={k} tone={KIND_TAG[k].tone}>
                            {KIND_TAG[k].label}
                          </Tag>
                        ))}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="details" title="The details" intro="Small things that make it quicker to ask than to click.">
        <FeatureGrid items={features} columns={4} />
      </Section>

      <Section id="privacy" tone="dark" title="What it sees, and where that goes" intro="Without a model, nothing leaves your browser to answer a question. With one, the assistant works from a short snapshot of your workspace, rebuilt for each question and kept to a few kilobytes.">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h3 className="heading text-[20px]">The snapshot</h3>
            <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
              {snapshot.map((s) => (
                <li key={s} className="py-3 text-[15px] text-white/80">
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="heading text-[20px]">How it travels</h3>
            <dl className="mt-5 flex flex-col gap-6">
              {[
                ['Without a model', 'The answer is worked out in your browser. Nothing is sent anywhere to produce it, and the actions run against your workspace right there.'],
                ['With a model', 'Your question, up to the last 24 turns of the conversation, the snapshot and the results of any actions go through the Daylinka server to the model. The model replies and names the actions it wants; your browser runs them.'],
                ['The API key', 'It lives in the server’s environment. It isn’t logged, and it isn’t sent to your browser.'],
                ['What it leaves out', 'Message threads, the text of anyone’s daily report, and files are not part of the snapshot.'],
                ['Your conversations', 'Kept, up to 50, and synced to your devices. Deleting one removes it everywhere; anything it created or changed stays as it is.'],
              ].map(([t, d]) => (
                <div key={t}>
                  <dt className="font-semibold text-white">{t}</dt>
                  <dd className="mt-1.5 text-[15px] leading-relaxed text-white/70">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      <Section id="who" tone="surface" title="It changes with your workspace" intro="The same assistant suggests different first questions for a team, a student and a household.">
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {modes.map((m) => (
            <li key={m.mode} className="rounded-[var(--radius-panel)] border border-line bg-paper p-6">
              <h3 className="heading text-[19px] text-ink">{m.mode}</h3>
              <p className="mt-1.5 text-[14.5px] text-ink-2">{m.text}</p>
              <ul className="mt-5 flex flex-col gap-1">
                {m.prompts.map((p) => (
                  <li key={p.text} className="flex items-center gap-2.5 py-1.5 text-[14.5px] text-ink">
                    <p.icon className="size-4 shrink-0 text-night" aria-hidden />
                    {p.text}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="works-with" title="Works with the rest of Daylinka" intro="Every action lands in a product you already use, where you can see it and change it.">
        <Connections
          items={[
            { slug: 'daily-planner', text: 'Plans time blocks on your day, points out anything they overlap, and opens the focus timer with a label.' },
            { slug: 'team-tasks', text: 'Creates team tasks with an owner, due date, priority and project, and reads what’s overdue or due this week.' },
            { slug: 'meet', text: 'Creates rooms and schedules sessions, inviting teammates by name or anyone by email.' },
            { slug: 'daily-reports', text: 'Drafts today’s report from your finished tasks and planner, then submits it once you confirm.' },
            { slug: 'messages', text: 'Sends a teammate a direct message after you check the wording on a confirmation card.' },
            { slug: 'bot-runner', text: 'Tells you which bots are running, stopped or failed, and restarts one when you confirm.' },
            { slug: 'tracker', text: 'Logs expenses against your budget and checks off habits for today or another day.' },
            { slug: 'manager', text: 'Adds tasks to your own list in the Manager, for whichever workspace mode you’re in.' },
          ]}
        />
        <MoreProducts slug="assistant" />
      </Section>

      <Section id="faq" tone="surface" title="Questions about the Assistant" width="narrow">
        <FAQ items={faqs} />
      </Section>

      <CTABand title="Press Ctrl+J and ask what’s next." text="Try it in the demo workspace, where a team, its tasks and a failed bot are already waiting." />
    </>
  )
}
