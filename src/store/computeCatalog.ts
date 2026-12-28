/**
 * Cloud PC catalog: regions, plans and pricing. No store, no side effects, so the public
 * pricing and product pages can import it cheaply. The compute store re-exports all of it.
 */

export type PcPower = { mode: 'always' } | { mode: 'schedule'; start: number; end: number; days: number[] /* 0=Sun */ } | { mode: 'autosleep'; idleMins: number }
export interface PcSize {
  plan: string
  vcpu: number
  ramGb: number
  storageGb: number
  gpu?: string
}

/* ------------------------------------------------------------------ */
/* Catalog: regions, plans, pricing                                     */
/* ------------------------------------------------------------------ */

export interface Region {
  name: string
  lat: number
  lon: number
}

export const REGIONS: Region[] = [
  { name: 'US East', lat: 39.0, lon: -77.5 },
  { name: 'US West', lat: 45.6, lon: -121.2 },
  { name: 'Frankfurt', lat: 50.1, lon: 8.7 },
  { name: 'London', lat: 51.5, lon: -0.1 },
  { name: 'Tokyo', lat: 35.7, lon: 139.7 },
  { name: 'Singapore', lat: 1.35, lon: 103.8 },
  { name: 'Sydney', lat: -33.9, lon: 151.2 },
  { name: 'São Paulo', lat: -23.5, lon: -46.6 },
]

/** Rough location of the user, guessed from the browser time zone. */
function userLocation(): { lat: number; lon: number } {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  const exact: Record<string, [number, number]> = {
    'Asia/Karachi': [24.9, 67.0],
    'Asia/Dubai': [25.2, 55.3],
    'Asia/Singapore': [1.35, 103.8],
    'Asia/Tokyo': [35.7, 139.7],
    'Asia/Shanghai': [31.2, 121.5],
    'Asia/Jakarta': [-6.2, 106.8],
    'Europe/London': [51.5, -0.1],
    'America/Sao_Paulo': [-23.5, -46.6],
    'America/Los_Angeles': [34.0, -118.2],
    'America/Denver': [39.7, -105.0],
    'America/Chicago': [41.9, -87.6],
    'America/New_York': [40.7, -74.0],
    'Australia/Sydney': [-33.9, 151.2],
  }
  const hit = exact[tz]
  if (hit) return { lat: hit[0], lon: hit[1] }
  const prefix = tz.split('/')[0]
  const byContinent: Record<string, [number, number]> = {
    Europe: [50.1, 8.7],
    Africa: [6.5, 3.4],
    Asia: [13.7, 100.5],
    Australia: [-33.9, 151.2],
    Pacific: [-36.8, 174.8],
    America: [39.0, -90.0],
  }
  const c = byContinent[prefix ?? ''] ?? [50.1, 8.7]
  return { lat: c[0], lon: c[1] }
}

function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLon = (b.lon - a.lon) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

/** Estimated round-trip latency from this browser to a region, in ms. */
export function estimateLatency(regionName: string) {
  const region = REGIONS.find((r) => r.name === regionName) ?? REGIONS[0]!
  return Math.round(6 + distanceKm(userLocation(), region) / 60)
}

/** Regions sorted from nearest to farthest for this browser. */
export function regionsByLatency() {
  return [...REGIONS].sort((a, b) => estimateLatency(a.name) - estimateLatency(b.name))
}

export interface PcPlan {
  id: 'starter' | 'standard' | 'pro' | 'gpu'
  name: string
  vcpu: number
  ramGb: number
  storageGb: number
  gpu?: string
  /** Always-on price per month, USD */
  price: number
}

export const PC_PLANS: PcPlan[] = [
  { id: 'starter', name: 'Starter', vcpu: 2, ramGb: 4, storageGb: 64, price: 19 },
  { id: 'standard', name: 'Standard', vcpu: 4, ramGb: 16, storageGb: 128, price: 49 },
  { id: 'pro', name: 'Pro', vcpu: 8, ramGb: 32, storageGb: 256, price: 99 },
  { id: 'gpu', name: 'GPU workstation', vcpu: 8, ramGb: 32, storageGb: 512, gpu: '24 GB GPU', price: 279 },
]

export function planByName(name: string) {
  return PC_PLANS.find((p) => p.name === name) ?? PC_PLANS[0]!
}

/** Hours a machine is expected to be on per month under a power mode. */
export function activeHoursPerMonth(power: PcPower) {
  if (power.mode === 'always') return 730
  if (power.mode === 'schedule') {
    const span = power.end > power.start ? power.end - power.start : power.end + 1440 - power.start
    return Math.min(730, (span / 60) * power.days.length * 4.345)
  }
  // Auto-sleep: about six active hours a day plus the idle tail of three sessions
  return Math.min(730, (6 + (3 * power.idleMins) / 60) * 30.4)
}

/** Storage is billed all month; compute only while the machine is on. */
export function estimateMonthlyCost(price: number, power: PcPower) {
  const storage = price * 0.15
  const compute = price * 0.85 * (activeHoursPerMonth(power) / 730)
  return Math.round((storage + compute) * 100) / 100
}
