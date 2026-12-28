import { Download, EyeOff, Globe2, KeyRound, Lock, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ButtonLink } from '@/components/ui'
import { CTABand, Checklist, FeatureGrid, OpenInAppButton, PageHero, Section, Spotlight, Steps } from '../blocks'
import { PRODUCTS } from '../siteMap'
import { usePageMeta } from '../usePageMeta'
import { DialDay } from './parts/DialDay'
import { FaqSplit, MoreSolutions } from './parts/FaqSplit'
import { PlanPointer } from './parts/PlanPointer'
import { ProductMap } from './parts/ProductMap'
import {
  BillsMock,
  DatesMock,
  DocumentsMock,
  JournalMock,
  PERSONAL_DAY,
  PERSONAL_RINGS,
  PersonalAssistantMock,
  TrackerMock,
  VaultMock,
  YearGlanceMock,
} from './parts/personal'

const drawers = [
  {
    title: 'Money',
    text: 'Recurring bills with their amount and due day. Mark one as paid and the next due date appears. Bills your bank already pays stay on the list without nagging you.',
    mock: <BillsMock />,
  },
  {
    title: 'Paperwork',
    text: 'Passports, licenses, insurance policies and warranties, each with its expiry date. Numbers stay hidden until you choose to show them.',
    mock: <DocumentsMock />,
  },
  {
    title: 'Dates',
    text: 'Birthdays, anniversaries and renewals, entered once. They repeat every year with a countdown, so the card gets bought before the day.',
    mock: <DatesMock />,
  },
]

const privacy = [
  { icon: EyeOff, title: 'Numbers stay hidden', text: 'Document numbers show as dots in every list. Reveal one and it hides itself again after 30 seconds.' },
  { icon: UserRound, title: 'A workspace of your own', text: 'Your Personal workspace is separate from any team workspace you join. Nobody at work can open it.' },
  { icon: Lock, title: 'Encrypted, in transit and at rest', text: 'TLS 1.3 on the way in, AES-256 on disk. Add two-step verification with an authenticator app.' },
  { icon: Globe2, title: 'Stored where you choose', text: 'Pick the region for your data when you sign up, from eight around the world.' },
  { icon: Download, title: 'Leave with everything', text: 'Export bills, documents, dates, habits and journal entries whenever you like.' },
  { icon: KeyRound, title: 'No bank logins', text: 'Daylinka never asks for your bank credentials. You log spending yourself, or tell the assistant.' },
]

const faqs = [
  {
    q: 'Is it safe to keep document numbers in Daylinka?',
    a: 'They’re encrypted in transit and at rest, kept in the region you choose, and hidden on screen until you reveal them. We’d still suggest keeping passwords in a password manager rather than in notes.',
  },
  {
    q: 'Can Daylinka pay my bills for me?',
    a: 'No. It reminds you before each due date and keeps the payment history. If your bank pays a bill automatically, mark it that way and it stays on the list without reminders.',
  },
  {
    q: 'Does it connect to my bank?',
    a: 'No. You add spending by hand or by telling the assistant, which keeps your bank details out of Daylinka entirely. Budgets work the same either way.',
  },
  {
    q: 'What would I use three always-on bots for?',
    a: 'People run fare and price watchers, a nightly photo backup, a small Telegram bot that reminds the family about bins and birthdays, or a script that checks appointment slots. Each one restarts itself if it crashes.',
  },
  {
    q: 'What does the 14-day trial include?',
    a: 'Every Personal feature, including the documents vault and the three bots. We ask for payment details only if you decide to stay.',
  },
  {
    q: 'What happens if I stop paying?',
    a: 'Your workspace becomes read-only for 30 days so you can export anything you added. After that it’s deleted. Cloud PCs stop at the end of the billing month.',
  },
]

export default function PersonalPage() {
  usePageMeta(
    'Daylinka for your personal life',
    'Bills, documents, birthdays, budgets, habits and a daily plan in one private place, with reminders before anything is due. $8 a month.',
  )

  return (
    <>
      <PageHero
        align="center"
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Solutions' }, { label: 'Personal life' }]}
        title="The admin of a life, kept quietly in order."
        lead="Bills, documents, birthdays, budgets and habits in one private place. Daylinka reminds you before things are due, so you can stop carrying them around in your head."
        actions={
          <>
            <ButtonLink to="/register" size="lg">
              Start a 14-day trial
            </ButtonLink>
            <OpenInAppButton appPath="/app/manager" label="Try the demo" variant="secondary" />
          </>
        }
        visual={<YearGlanceMock />}
      />

      <Section
        id="drawers"
        title="Money, paperwork and dates, each in its place"
        intro="The personal manager has a view for each. Whatever needs you this week also shows up on Today, next to your plan for the day."
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-8">
          {drawers.map((d) => (
            <div key={d.title} className="flex flex-col">
              <h3 className="heading text-[21px] text-ink">{d.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2 lg:min-h-[7.5rem]">{d.text}</p>
              <div className="mt-5 flex-1">{d.mock}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="habits"
        tone="surface"
        title="Habits, money and the shape of each day"
        intro="The tracker and the daily planner sit next to the paperwork, so the small daily things get the same quiet attention."
      >
        <div className="flex flex-col gap-20 lg:gap-24">
          <Spotlight
            title="Budgets and habits you can read at a glance"
            text="Set a monthly limit for the categories you care about and leave the rest alone. Habits get a streak and an eight-week view, so a missed day reads as one gap rather than a failure."
            points={['Limits per category, only where you want them', 'Streaks, sleep, mood and weight in one tracker', 'Goals with milestones, like 21 km by June']}
            visual={<TrackerMock />}
            link={{ to: '/product/tracker', label: 'More about the tracker' }}
          />
          <Spotlight
            reverse
            title="A plan for the day, and a short review at the end of it"
            text="Lay out the day in time blocks around the fixed parts, like work and school runs. At night, write what you’re grateful for, how the day felt and the notes tomorrow needs."
            points={['Time blocks you can drag when the day changes', 'Mood and energy, so patterns show up over weeks', 'Notes for tomorrow, saved with the day']}
            visual={<JournalMock />}
            link={{ to: '/product/daily-planner', label: 'More about the daily planner' }}
          />
        </div>
      </Section>

      <Section
        id="day"
        title="A Monday for Rosa"
        intro="Rosa Delgado works clinic shifts, has two kids and runs the household paperwork. Here’s her Monday on the Daylinka dial, with a bot keeping watch on the outer edge of the night."
      >
        <DialDay
          items={PERSONAL_DAY}
          rings={PERSONAL_RINGS}
          caption="Hover or tab through the arcs to see each part of the day."
          moments={[
            {
              time: '06:50',
              title: 'Stretch, then one look at Today',
              text: 'Electricity is due today, the car insurance renews in 12 days and her mum’s birthday is in 27. Nothing else needs her yet.',
              product: 'manager',
            },
            {
              time: '12:30',
              title: 'A bill paid between appointments',
              text: 'She pays it from her bank app and taps it as paid in Daylinka. The next due date moves to November.',
              product: 'manager',
            },
            {
              time: '17:50',
              title: 'Groceries logged from the car park',
              text: 'One sentence to the assistant. The groceries budget shows $412 of $550 with five days left in the month.',
              product: 'assistant',
            },
            {
              time: '21:00',
              title: 'The renewal she would have missed',
              text: 'The policy number is in the vault, hidden until she taps to show it. Two quotes compared, a decision for tomorrow.',
              product: 'manager',
            },
            {
              time: '22:30',
              title: 'Three lines and tomorrow’s first note',
              text: 'What she’s grateful for, mood and energy, and a note to call two insurers before lunch. Tomorrow’s first block is already on the planner.',
              product: 'daily-planner',
            },
            {
              time: '03:10',
              title: 'A fare drops while she sleeps',
              text: 'Her fare watcher, one of three always-on bots on the Personal plan, sends a notification: summer flights to Lisbon fell under $420.',
              product: 'bot-runner',
            },
          ]}
        />
      </Section>

      <Section id="privacy" tone="dark">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:gap-16">
          <div>
            <h2 className="display max-w-[18ch] text-[32px] sm:text-[42px]">Private by default.</h2>
            <p className="mt-5 max-w-[56ch] text-[16px] leading-relaxed text-white/70">
              This is the part of Daylinka that holds your passport number and your spending. It’s built to show as little as possible and to let you leave whenever you want.
            </p>
            <div className="mt-10">
              <FeatureGrid items={privacy} columns={2} tone="dark" />
            </div>
          </div>
          <div className="lg:pt-24">
            <VaultMock />
          </div>
        </div>
      </Section>

      <Section id="assistant">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <h2 className="display max-w-[18ch] text-[32px] text-ink sm:text-[42px]">Say it once. The assistant files it.</h2>
            <p className="mt-5 max-w-[52ch] text-[16px] leading-relaxed text-ink-2">
              Most life admin is small and easy to put off. Tell the assistant in a sentence and it makes the change, then shows you exactly what it changed. Anything that can’t be undone, it asks about first.
            </p>
            <Checklist
              className="mt-6"
              items={[
                'Log spending in plain words',
                'Check off a habit without opening the tracker',
                'Find a free half hour between fixed commitments',
                'Ask what’s due this week, across bills, dates and tasks',
              ]}
            />
          </div>
          <PersonalAssistantMock />
        </div>
      </Section>

      <Section id="products" tone="surface" title="Everything a Personal plan opens" intro="Seven products, one sign-in. Most people start with the manager and the tracker and add the rest as they need them.">
        <ProductMap
          layout="grid"
          items={[
            { slug: 'manager', use: 'Personal mode: bills, the documents vault, important dates and a twelve-month view of what’s coming.' },
            { slug: 'tracker', use: 'Habits with streaks, spending against budgets, sleep and mood, and goals with milestones.' },
            { slug: 'daily-planner', use: 'Time blocks, a focus timer for the hour that matters and a short journal at night.' },
            { slug: 'calendar', use: 'Bills, renewals, birthdays and your own blocks on one calendar, exportable as ICS.' },
            { slug: 'assistant', use: 'Log, check off, plan and ask in plain sentences. It shows every change it makes.' },
            { slug: 'bot-runner', use: 'Three always-on bots for watchers, backups and small family helpers that restart themselves.' },
          ]}
        />
        <p className="mt-6 max-w-[70ch] text-[14.5px] leading-relaxed text-ink-2">
          Need a bigger computer for a weekend video edit? Cloud PCs are billed per machine on any paid plan, and one that sleeps when idle costs a fraction of one that stays
          on.{' '}
          <Link to="/pricing#add-ons" className="font-semibold text-night hover:underline">
            See cloud PC prices
          </Link>
        </p>
      </Section>

      <Section id="setup" title="Set up in an afternoon" intro="Pour a coffee and gather the folder of paperwork. Most people are done in under two hours.">
        <Steps
          items={[
            { title: 'Add your recurring bills', text: 'Amount, due day and category for each. Mark the ones your bank pays on its own so they stay quiet.' },
            { title: 'Add documents with expiry dates', text: 'Passport, licenses, insurance and warranties. Type the number once; it stays hidden after that.' },
            { title: 'Add the dates that repeat', text: 'Birthdays, anniversaries and renewals. Each repeats every year with a countdown on Today.' },
            { title: 'Pick two habits and one budget', text: 'Small enough to keep. You can add more once the first month has a streak in it.' },
          ]}
        />
      </Section>

      <PlanPointer
        plan="personal"
        title="One plan for your own life admin"
        text={
          <p>
            Personal is $8 a month, or $80 a year. It includes everything in the Student plan plus the documents vault, bill reminders, private rooms and three always-on
            bots.
          </p>
        }
        note="Try it free for 14 days. If you don’t continue, your workspace stays readable for 30 days so you can export anything you added."
        alternatives={[
          { plan: 'student', text: 'Still studying? Sign up with your school email and get the student manager, tracker and planner free.' },
          { plan: 'business', text: 'If you also invoice clients or run a small team, Business adds clients, projects, invoices and team tools.' },
        ]}
      />

      <FaqSplit
        title="Questions about the personal side"
        intro="If something here doesn’t answer it, write to support. A person replies within one business day."
        items={faqs}
        links={[
          { to: '/legal/privacy', label: 'Read the privacy policy' },
          { to: '/legal/security', label: 'How we protect data' },
        ]}
      />

      <MoreSolutions current="/solutions/personal" title="Daylinka for other kinds of work" extra={PRODUCTS.find((p) => p.slug === 'tracker')} />

      <CTABand
        title="Hand the remembering to Daylinka."
        text="Fourteen days free, every Personal feature included. Set it up in an afternoon and let the reminders do the rest."
        primary={{ to: '/register', label: 'Start a 14-day trial' }}
      />
    </>
  )
}
