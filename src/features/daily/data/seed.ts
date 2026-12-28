import type { BlockCategory, FocusSession, JournalEntry, Priority, Scale, TimeBlock } from '@/store/daily'
import { addDays, dateKey, minutesOfDay, uid } from '@/lib/utils'
import { createRng, type Rng } from '@/features/tracker/data/rng'

type Row = [start: number, end: number, title: string, category: BlockCategory, notes?: string]

const TODAY: Row[] = [
  [420, 455, 'Morning run', 'health'],
  [510, 540, 'Plan the day', 'personal'],
  [540, 660, 'Deep work: Q3 report draft', 'focus', 'Finish the revenue section and the summary page.'],
  [630, 660, 'Design sync', 'meeting', 'Agenda: onboarding flow, empty states, icon set.'],
  [660, 675, 'Stretch and coffee', 'break'],
  [675, 750, 'Code review backlog', 'focus'],
  [750, 795, 'Lunch walk', 'break'],
  [810, 855, 'Client call with Harbor & Pine', 'meeting', 'Bring the revised timeline and the pricing options.'],
  [870, 960, 'Build onboarding flow', 'focus'],
  [960, 990, '1:1 with Mara', 'meeting'],
  [1080, 1125, 'Strength training', 'health'],
  [1170, 1195, 'Spanish practice', 'study'],
  [1200, 1260, 'Dinner with Jonah', 'personal'],
  [1320, 1350, 'Reading', 'personal'],
]

const YESTERDAY: Row[] = [
  [435, 450, 'Meditate', 'health'],
  [525, 555, 'Inbox and planning', 'personal'],
  [555, 690, 'Deep work: onboarding wireframes', 'focus'],
  [690, 720, 'Standup and demo prep', 'meeting'],
  [720, 765, 'Lunch with Theo', 'break'],
  [780, 870, 'TypeScript course: generics', 'study'],
  [870, 900, 'Hiring sync', 'meeting', 'Shortlist for the frontend role.'],
  [900, 1020, 'Write case studies for the portfolio', 'focus'],
  [1050, 1095, 'Grocery run', 'personal'],
  [1170, 1190, 'Spanish practice', 'study'],
  [1290, 1320, 'Reading', 'personal'],
]

const WEEKDAY_A: Row[] = [
  [390, 425, 'Morning run', 'health'],
  [540, 690, 'Deep work: portfolio layout', 'focus'],
  [690, 720, 'Team standup', 'meeting'],
  [750, 795, 'Lunch', 'break'],
  [810, 900, 'Interview: frontend candidate', 'meeting'],
  [915, 1020, 'Bug triage', 'focus'],
  [1170, 1190, 'Spanish practice', 'study'],
]

const WEEKDAY_B: Row[] = [
  [435, 450, 'Meditate', 'health'],
  [540, 630, 'TypeScript course: narrowing', 'study'],
  [630, 660, 'Product review', 'meeting'],
  [660, 780, 'Deep work: billing page', 'focus'],
  [780, 825, 'Lunch walk', 'break'],
  [840, 885, 'Office hours', 'meeting'],
  [900, 990, 'Docs and handover notes', 'focus'],
  [1080, 1125, 'Strength training', 'health'],
]

const WEEKEND: Row[] = [
  [480, 540, 'Long run', 'health'],
  [600, 660, 'Farmers market', 'personal'],
  [720, 810, 'Brunch with Lena', 'personal'],
  [900, 1020, 'TypeScript course: final project', 'study'],
  [1140, 1200, 'Call home', 'personal'],
]

function rowsFor(offset: number, day: Date): Row[] {
  if (offset === 0) return TODAY
  if (offset === -1) return YESTERDAY
  const dow = day.getDay()
  if (dow === 0 || dow === 6) return WEEKEND
  return Math.abs(offset) % 2 === 0 ? WEEKDAY_A : WEEKDAY_B
}

function seedBlocks(rand: Rng, now: Date): TimeBlock[] {
  const nowMins = minutesOfDay(now)
  const out: TimeBlock[] = []
  for (let offset = -13; offset <= 3; offset++) {
    const day = addDays(now, offset)
    const key = dateKey(day)
    for (const [start, end, title, category, notes] of rowsFor(offset, day)) {
      const past = offset < 0 || (offset === 0 && end <= nowMins)
      out.push({ id: uid('b_'), date: key, start, end, title, category, notes, done: past && rand.chance(0.86) })
    }
  }
  return out
}

function seedFocus(rand: Rng, now: Date, blocks: TimeBlock[]): FocusSession[] {
  const nowMins = minutesOfDay(now)
  const today = dateKey(now)
  const out: FocusSession[] = []
  for (const b of blocks) {
    if (b.category !== 'focus' && b.category !== 'study') continue
    if (b.date > today) continue
    const rounds = Math.min(4, Math.floor((b.end - b.start) / 30))
    for (let k = 0; k < rounds; k++) {
      const start = b.start + k * 30
      if (b.date === today && start + 25 > nowMins) break
      const [y, m, d] = b.date.split('-').map(Number)
      const startedAt = new Date(y!, m! - 1, d!, Math.floor(start / 60), start % 60).toISOString()
      const completed = rand.chance(0.88)
      out.push({
        id: uid('f_'),
        date: b.date,
        startedAt,
        minutes: completed ? 25 : rand.int(7, 19),
        label: b.title.replace(/^Deep work: /, ''),
        completed,
      })
    }
  }
  return out
}

function seedPriorities(now: Date): Priority[] {
  const nowMins = minutesOfDay(now)
  const day = (offset: number) => dateKey(addDays(now, offset))
  const rows: [number, string, boolean][] = [
    [0, 'Send the Q3 report draft to Dana', false],
    [0, 'Review the two open pull requests', nowMins > 750],
    [0, 'Book the dentist appointment', true],
    [-1, 'Finish the onboarding wireframes', true],
    [-1, 'Answer the Juniper Bakery invoice question', true],
    [-1, 'Call the landlord about the heater', false],
    [-2, 'Prepare interview questions', true],
    [-2, 'Pay the electricity bill', true],
    [-2, 'Stretch after the run', false],
  ]
  return rows.map(([offset, text, done]) => ({ id: uid('p_'), date: day(offset), text, done }))
}

const WENT_WELL = [
  'Finished the report outline before lunch without opening chat once.',
  'The design sync stayed short and we agreed on the onboarding flow.',
  'Ran 12 km and the last third felt easy.',
  'Cooked a proper dinner instead of ordering in.',
  'Cleared the review backlog and unblocked Theo.',
  'The Spanish lesson clicked. The subjunctive finally makes sense.',
  'Kept the afternoon free of meetings and shipped the billing page.',
  'Slept well and woke up before the alarm.',
  'The candidate interview went well, and I took clear notes.',
]

const GRATITUDE = [
  'Mara covering the client call so I could focus.',
  'A sunny lunch walk by the river.',
  'Jonah dropping off soup.',
  'Good coffee and a quiet office.',
  'A long call with my sister.',
  'The library staying open late.',
  'Lena sending me her running playlist.',
]

const NOTES = [
  'Too many context switches after 15:00. Batch messages tomorrow.',
  'Start the deep work block half an hour earlier.',
  'Felt slow after lunch. Skip the second coffee.',
  '',
  'Move the 1:1 to Thursday mornings.',
  'Plan the trip budget this weekend.',
  '',
]

function seedJournal(rand: Rng, now: Date): Record<string, JournalEntry> {
  const out: Record<string, JournalEntry> = {}
  for (let i = 1; i <= 26; i++) {
    if (i > 1 && rand.chance(0.28)) continue
    const key = dateKey(addDays(now, -i))
    const r = rand.next()
    const mood: Scale = r < 0.08 ? 2 : r < 0.36 ? 3 : r < 0.82 ? 4 : 5
    const energy = Math.max(1, Math.min(5, mood + rand.pick([-1, 0, 0, 1]))) as Scale
    out[key] = { date: key, mood, energy, wentWell: rand.pick(WENT_WELL), gratitude: rand.pick(GRATITUDE), notes: rand.pick(NOTES) }
  }
  return out
}

export function seedDaily(now: Date = new Date()) {
  const rand = createRng(1026)
  const blocks = seedBlocks(rand, now)
  return {
    blocks,
    focusSessions: seedFocus(rand, now, blocks),
    priorities: seedPriorities(now),
    journal: seedJournal(rand, now),
  }
}
