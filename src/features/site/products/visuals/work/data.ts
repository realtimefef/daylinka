/**
 * Fictional people for the marketing mockups. They mirror the demo workspace in
 * `src/store/team.ts` (same names, roles, time zones and colors) so the site and the
 * demo tell the same story. Kept separate so the public pages never load app stores.
 */

export type MockPresence = 'online' | 'away' | 'busy' | 'offline'

export interface MockPerson {
  name: string
  first: string
  title: string
  department: string
  access: 'Owner' | 'Admin' | 'Member' | 'Guest'
  /** IANA zone, used for the local-time mockups */
  timezone: string
  city: string
  presence: MockPresence
  status?: string
  capacity: number
  /** Chart series slot, 1 to 8, the same slot the app uses for this person */
  series: number
}

export const PEOPLE = {
  alex: { name: 'Alex Morgan', first: 'Alex', title: 'Head of product', department: 'Leadership', access: 'Owner', timezone: 'Europe/Berlin', city: 'Berlin', presence: 'online', capacity: 40, series: 1 },
  dana: { name: 'Dana Whitfield', first: 'Dana', title: 'Engineering manager', department: 'Engineering', access: 'Admin', timezone: 'Europe/London', city: 'London', presence: 'busy', status: 'In interviews until 12:00', capacity: 40, series: 2 },
  ryan: { name: 'Ryan Mitchell', first: 'Ryan', title: 'Backend engineer', department: 'Engineering', access: 'Member', timezone: 'America/Chicago', city: 'Chicago', presence: 'online', capacity: 40, series: 3 },
  megan: { name: 'Megan Taylor', first: 'Megan', title: 'Product designer', department: 'Design', access: 'Member', timezone: 'Asia/Tokyo', city: 'Tokyo', presence: 'away', status: 'Back after lunch', capacity: 36, series: 5 },
  jordan: { name: 'Jordan Ellis', first: 'Jordan', title: 'Data contractor', department: 'Data', access: 'Guest', timezone: 'America/New_York', city: 'New York', presence: 'offline', capacity: 20, series: 7 },
  paige: { name: 'Paige Sullivan', first: 'Paige', title: 'Frontend engineer', department: 'Engineering', access: 'Member', timezone: 'Europe/Berlin', city: 'Berlin', presence: 'online', capacity: 40, series: 4 },
  sam: { name: 'Sam Oliver', first: 'Sam', title: 'QA engineer', department: 'Engineering', access: 'Member', timezone: 'Africa/Lagos', city: 'Lagos', presence: 'online', capacity: 40, series: 6 },
  lena: { name: 'Lena Fischer', first: 'Lena', title: 'Account executive', department: 'Sales', access: 'Member', timezone: 'Europe/Berlin', city: 'Berlin', presence: 'busy', status: 'Client call', capacity: 40, series: 8 },
  tomas: { name: 'Tomás Rivera', first: 'Tomás', title: 'Support lead', department: 'Support', access: 'Member', timezone: 'America/Sao_Paulo', city: 'São Paulo', presence: 'offline', capacity: 40, series: 1 },
  abigail: { name: 'Abigail Brooks', first: 'Abigail', title: 'Data analyst', department: 'Data', access: 'Member', timezone: 'Europe/London', city: 'London', presence: 'away', capacity: 32, series: 3 },
} satisfies Record<string, MockPerson>

export type PersonKey = keyof typeof PEOPLE

export function person(key: PersonKey): MockPerson {
  return PEOPLE[key]
}

/** CSS color for a series slot. Series colors are theme-stable chart tokens. */
export function seriesColor(slot: number) {
  return `var(--color-s${(((slot - 1) % 8) + 8) % 8 + 1})`
}

/** Series slots light enough that dark text reads better on them than white. */
const DARK_TEXT_SLOTS = new Set([2, 3, 4, 5, 8])

export function textOnSeries(slot: number) {
  return DARK_TEXT_SLOTS.has(slot) ? 'text-ink-fixed' : 'text-white'
}

export function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('')
}

export const PRESENCE_TEXT: Record<MockPresence, string> = {
  online: 'Online',
  away: 'Away',
  busy: 'Busy',
  offline: 'Offline',
}
