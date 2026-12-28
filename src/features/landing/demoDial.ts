import type { DialItem } from '@/components/DayDial'

const h = (hours: number, mins = 0) => hours * 60 + mins

/** A representative day used on marketing and auth screens. */
export const DEMO_DIAL: DialItem[] = [
  // Cloud PCs: always on
  { ring: 0, start: 0, end: 1440, label: 'Studio workstation', detail: '8 vCPU, 32 GB, Windows 11' },
  // Bot runs
  { ring: 1, start: h(0), end: h(5, 30), label: 'price-watcher', detail: 'Scrapes 1,240 listings' },
  { ring: 1, start: h(6), end: h(6, 40), label: 'Nightly backup', detail: 'Cron, every day at 06:00' },
  { ring: 1, start: h(8), end: h(20), label: 'Support bot', detail: 'Discord, 3 servers' },
  { ring: 1, start: h(21), end: h(23, 30), label: 'Report builder', detail: 'Emails the weekly digest' },
  // Meetings and classes
  { ring: 2, start: h(9, 30), end: h(10, 15), label: 'Team standup', detail: '8 people' },
  { ring: 2, start: h(11), end: h(12), label: 'Frontend interview', detail: 'Code editor, round 2' },
  { ring: 2, start: h(14), end: h(15, 30), label: 'Data structures class', detail: '32 students' },
  { ring: 2, start: h(17), end: h(17, 45), label: 'Client review', detail: 'Northwind Labs' },
  // Focus and habits
  { ring: 3, start: h(6, 45), end: h(7, 30), label: 'Morning run', detail: 'Habit, 12-day streak' },
  { ring: 3, start: h(7, 45), end: h(9, 15), label: 'Deep work', detail: 'Focus timer, 3 rounds' },
  { ring: 3, start: h(12, 30), end: h(13, 15), label: 'Lunch and reading' },
  { ring: 3, start: h(19), end: h(20, 30), label: 'Study block', detail: 'Exam in 9 days' },
  { ring: 3, start: h(22, 45), end: h(23, 15), label: 'Journal and plan tomorrow' },
]
