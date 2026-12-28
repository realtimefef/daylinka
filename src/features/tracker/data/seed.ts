import type { Budget, Goal, Habit, HealthLog, Mood, TrackerData, Txn } from '@/store/tracker'
import { addDays, dateKey, minutesOfDay, uid } from '@/lib/utils'
import { cents, createRng, type Rng } from './rng'

const HISTORY_DAYS = 90

interface HabitDef {
  name: string
  color: number
  targetPerWeek: number
  time?: number
  durationMins?: number
  /** Chance of doing it, Sunday first */
  chance: [number, number, number, number, number, number, number]
  startedDaysAgo: number
  /** Recent days forced done, for a believable live streak */
  streak?: number
  archived?: boolean
}

const HABITS: HabitDef[] = [
  { name: 'Morning run', color: 2, targetPerWeek: 4, time: 390, durationMins: 35, chance: [0.75, 0.82, 0.12, 0.78, 0.15, 0.7, 0.3], startedDaysAgo: 140 },
  { name: 'Meditate', color: 6, targetPerWeek: 7, time: 435, durationMins: 10, chance: [0.7, 0.86, 0.86, 0.84, 0.86, 0.8, 0.62], startedDaysAgo: 200, streak: 13 },
  { name: 'Read 20 pages', color: 0, targetPerWeek: 6, time: 1320, durationMins: 30, chance: [0.82, 0.7, 0.66, 0.72, 0.68, 0.55, 0.85], startedDaysAgo: 160, streak: 5 },
  { name: 'Spanish practice', color: 1, targetPerWeek: 5, time: 1170, durationMins: 20, chance: [0.3, 0.8, 0.78, 0.8, 0.76, 0.6, 0.25], startedDaysAgo: 46 },
  { name: 'Strength training', color: 3, targetPerWeek: 3, time: 1080, durationMins: 45, chance: [0.1, 0.1, 0.78, 0.1, 0.76, 0.1, 0.62], startedDaysAgo: 120 },
  { name: 'No screens after 23:00', color: 4, targetPerWeek: 5, chance: [0.6, 0.72, 0.7, 0.68, 0.7, 0.45, 0.4], startedDaysAgo: 75 },
  { name: 'Cold shower', color: 7, targetPerWeek: 5, time: 410, durationMins: 5, chance: [0.3, 0.5, 0.5, 0.45, 0.4, 0.3, 0.3], startedDaysAgo: 110, archived: true },
]

/** Days when a cold knocked most routines out. */
const SICK_DAYS = new Set([52, 53, 54, 55])
/** A weekend away. */
const TRIP_DAYS = new Set([31, 32, 33])

function seedHabits(rand: Rng, now: Date): Habit[] {
  const nowMins = minutesOfDay(now)
  return HABITS.map((def) => {
    const log: string[] = []
    const firstDay = Math.min(HISTORY_DAYS - 1, def.startedDaysAgo)
    const stopAt = def.archived ? 24 : 0
    for (let i = firstDay; i >= stopAt; i--) {
      const d = addDays(now, -i)
      let p = def.chance[d.getDay()]!
      if (SICK_DAYS.has(i)) p *= def.name === 'Meditate' || def.name === 'Read 20 pages' ? 0.6 : 0.05
      if (TRIP_DAYS.has(i)) p *= 0.35
      if (i === 0) {
        const doneByNow = def.time !== undefined && def.time + (def.durationMins ?? 0) <= nowMins
        if (!doneByNow) continue
      }
      const forced = def.streak !== undefined && i <= def.streak && (i > 0 || def.time === undefined || def.time + (def.durationMins ?? 0) <= nowMins)
      if (forced || rand.chance(p)) log.push(dateKey(d))
    }
    // Break the streak right before the forced run so it reads as a real streak.
    if (def.streak !== undefined) {
      const breakKey = dateKey(addDays(now, -(def.streak + 1)))
      const idx = log.indexOf(breakKey)
      if (idx >= 0) log.splice(idx, 1)
    }
    return {
      id: uid('h_'),
      name: def.name,
      color: def.color,
      targetPerWeek: def.targetPerWeek,
      time: def.time,
      durationMins: def.durationMins,
      log: log.sort(),
      createdAt: addDays(now, -def.startedDaysAgo).toISOString(),
      archived: def.archived,
    }
  })
}

const DINING = ['Lunch with Theo', 'Ramen at Kaito', 'Coffee and a pastry', 'Thai takeout', 'Sunday brunch', 'Burrito bowl', 'Coffee', 'Team lunch', 'Pizza night', 'Bagel and coffee']
const GROCERIES = ['Weekly groceries', 'Farmers market', 'Corner store', 'Groceries', 'Bulk staples']
const SHOPPING = ['Running socks', 'Desk lamp', 'Birthday gift for Lena', 'Two paperbacks', 'Kitchen scale', 'Rain jacket', 'Phone case']
const FUN = ['Cinema tickets', 'Concert tickets', 'Board game café', 'Museum entry', 'Climbing day pass']
const RIDES = ['Ride home', 'Ride to the airport', 'Bike share', 'Taxi after dinner']

function seedTxns(rand: Rng, now: Date): Txn[] {
  const out: Txn[] = []
  const add = (date: Date, kind: Txn['kind'], category: string, amount: number, note?: string) =>
    out.push({ id: uid('x_'), date: dateKey(date), kind, category, amount: cents(amount), note })
  const nowMins = minutesOfDay(now)

  for (let i = HISTORY_DAYS - 1; i >= 0; i--) {
    const d = addDays(now, -i)
    const dom = d.getDate()
    const dow = d.getDay()
    const lastDom = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
    const today = i === 0
    // On today, only things that plausibly already happened.
    const happened = (mins: number) => !today || mins <= nowMins

    if (dom === 1) {
      add(d, 'expense', 'Housing', 1650, 'Rent, Linden Court')
      add(d, 'expense', 'Transport', 98, 'Monthly transit pass')
    }
    if (dom === 15 || dom === lastDom) add(d, 'income', 'Salary', 2640, 'Paycheck')
    if (dom === 3) add(d, 'expense', 'Health', 42, 'Gym membership')
    if (dom === 8) add(d, 'expense', 'Subscriptions', 15.49, 'Streaming plan')
    if (dom === 12) add(d, 'expense', 'Bills', 59.99, 'Home internet')
    if (dom === 18) add(d, 'expense', 'Bills', 35, 'Phone plan')
    if (dom === 20) add(d, 'expense', 'Subscriptions', 10.99, 'Music subscription')
    if (dom === 22) add(d, 'expense', 'Bills', rand.range(61, 97), 'Electricity')
    if (dom === 27 && happened(600)) add(d, 'expense', 'Subscriptions', 4.99, 'Cloud storage')

    if ((dow === 2 || dow === 6) && happened(1080) && rand.chance(0.85)) add(d, 'expense', 'Groceries', rand.range(42, 128), rand.pick(GROCERIES))
    else if (rand.chance(0.12) && happened(1140)) add(d, 'expense', 'Groceries', rand.range(8, 26), 'Corner store')

    const diningChance = TRIP_DAYS.has(i) ? 0.9 : dow === 5 || dow === 6 ? 0.62 : 0.4
    if (rand.chance(diningChance) && happened(760)) add(d, 'expense', 'Dining', rand.range(6.5, 54), rand.pick(DINING))
    if (rand.chance(0.16) && happened(1260)) add(d, 'expense', 'Transport', rand.range(9, 27), rand.pick(RIDES))
    if (rand.chance(0.075) && happened(1000)) add(d, 'expense', 'Shopping', rand.range(19, 148), rand.pick(SHOPPING))
    if (rand.chance(0.07) && happened(1200)) add(d, 'expense', 'Entertainment', rand.range(12, 64), rand.pick(FUN))
    if (rand.chance(0.035) && happened(1000)) add(d, 'expense', 'Health', rand.range(7, 34), 'Pharmacy')
  }

  const at = (daysAgo: number) => addDays(now, -daysAgo)
  add(at(33), 'expense', 'Travel', 86.4, 'Train to the coast')
  add(at(32), 'expense', 'Travel', 238, 'Two nights, Harbor Inn')
  add(at(36), 'income', 'Freelance', 750, 'Logo design for Juniper Bakery')
  add(at(9), 'income', 'Freelance', 420, 'Landing page fixes for Fieldnote')
  add(at(19), 'income', 'Refunds', 26.5, 'Returned headphones')
  add(at(4), 'expense', 'Shopping', 64.9, 'New running shoes')
  add(at(2), 'expense', 'Dining', 72.4, 'Dinner for Mara’s birthday')
  return out.sort((a, b) => a.date.localeCompare(b.date))
}

function seedHealth(rand: Rng, now: Date, runLog: Set<string>): Record<string, HealthLog> {
  const out: Record<string, HealthLog> = {}
  const nowMins = minutesOfDay(now)
  const dayShare = Math.max(0, Math.min(1, (nowMins - 420) / (1320 - 420)))
  for (let i = HISTORY_DAYS - 1; i >= 0; i--) {
    if (TRIP_DAYS.has(i) && i !== 31) continue
    if (i > 2 && rand.chance(0.04)) continue
    const d = addDays(now, -i)
    const key = dateKey(d)
    const weekend = d.getDay() === 0 || d.getDay() === 6
    const sick = SICK_DAYS.has(i)

    let sleep = weekend ? rand.range(7.1, 8.7) : rand.range(6.1, 7.7)
    if (rand.chance(0.08)) sleep = rand.range(5.1, 5.9)
    if (sick) sleep = rand.range(8.2, 9.4)
    sleep = Math.round(sleep * 4) / 4

    let steps = weekend ? rand.range(4200, 11800) : rand.range(5200, 9200)
    if (runLog.has(key)) steps += rand.range(5200, 6900)
    if (sick) steps = rand.range(1400, 3100)
    let water = Math.round(rand.range(6, 11)) * 250

    const log: HealthLog = { date: key, sleepHours: sleep }
    if (i === 0) {
      steps *= Math.max(0.08, dayShare)
      water = Math.max(250, Math.round((water * Math.max(0.15, dayShare)) / 250) * 250)
    }
    log.steps = Math.round(steps / 10) * 10
    log.waterMl = water

    if (i === 0 || rand.chance(0.62)) {
      const trend = 79.3 - ((HISTORY_DAYS - i) / HISTORY_DAYS) * 2.1
      log.weightKg = Math.round((trend + rand.range(-0.35, 0.35)) * 10) / 10
    }
    if (i > 0) {
      const r = rand.next()
      const mood: Mood = sick ? 2 : r < 0.05 ? 2 : r < 0.32 ? 3 : r < 0.8 ? 4 : 5
      log.mood = mood
    }
    out[key] = log
  }
  return out
}

function milestones(items: [string, boolean][]) {
  return items.map(([title, done]) => ({ id: uid('m_'), title, done }))
}

function seedGoals(now: Date): Goal[] {
  const inDays = (n: number) => dateKey(addDays(now, n))
  const yearEnd = dateKey(new Date(now.getFullYear(), 11, 31))
  return [
    {
      id: uid('g_'),
      title: 'Run a half marathon',
      area: 'health',
      target: 21.1,
      current: 16,
      unit: 'km',
      deadline: inDays(47),
      milestones: milestones([
        ['Run 10 km without stopping', true],
        ['Register for the Riverside Half', true],
        ['Run 15 km', true],
        ['Run 18 km', false],
        ['Taper week', false],
      ]),
    },
    {
      id: uid('g_'),
      title: 'Ship my portfolio site',
      area: 'career',
      target: 100,
      current: 65,
      unit: '%',
      deadline: inDays(12),
      milestones: milestones([
        ['Pick three case studies', true],
        ['Write the case studies', true],
        ['Build the layout', false],
        ['Ask Paige for a review', false],
        ['Publish and share', false],
      ]),
    },
    {
      id: uid('g_'),
      title: 'Emergency fund',
      area: 'finance',
      target: 12000,
      current: 8350,
      unit: 'USD',
      deadline: inDays(160),
      milestones: milestones([
        ['One month of expenses', true],
        ['Three months of expenses', false],
        ['Move to a high-yield account', true],
      ]),
    },
    {
      id: uid('g_'),
      title: 'Finish the TypeScript course',
      area: 'learning',
      target: 48,
      current: 31,
      unit: 'lessons',
      deadline: inDays(33),
      milestones: milestones([
        ['Generics module', true],
        ['Type narrowing module', true],
        ['Final project', false],
      ]),
    },
    {
      id: uid('g_'),
      title: 'Read 24 books this year',
      area: 'personal',
      target: 24,
      current: 19,
      unit: 'books',
      deadline: yearEnd,
      milestones: milestones([
        ['Finish two classics', true],
        ['Read one book in Spanish', false],
      ]),
    },
  ]
}

const BUDGETS: Budget[] = [
  { category: 'Housing', limit: 1650 },
  { category: 'Groceries', limit: 520 },
  { category: 'Dining', limit: 300 },
  { category: 'Transport', limit: 170 },
  { category: 'Bills', limit: 200 },
  { category: 'Subscriptions', limit: 40 },
  { category: 'Shopping', limit: 220 },
  { category: 'Health', limit: 90 },
  { category: 'Entertainment', limit: 110 },
]

export function seedTracker(now: Date = new Date()): TrackerData {
  const rand = createRng(20261026)
  const habits = seedHabits(rand, now)
  const runs = new Set(habits.find((h) => h.name === 'Morning run')?.log ?? [])
  return {
    habits,
    txns: seedTxns(rand, now),
    budgets: BUDGETS.map((b) => ({ ...b })),
    health: seedHealth(rand, now, runs),
    goals: seedGoals(now),
    currency: 'USD',
  }
}
