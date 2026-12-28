import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Persona } from './auth'
import { addDays, dateKey, parseDateKey, uid } from '@/lib/utils'
import { syncedJSONStorage, syncStore } from '@/lib/sync'

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type TaskStatus = 'todo' | 'doing' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'

export interface Subtask {
  id: string
  title: string
  done: boolean
}

export interface Task {
  id: string
  title: string
  notes?: string
  status: TaskStatus
  priority: TaskPriority
  /** dateKey */
  due?: string
  persona: Persona
  tags: string[]
  subtasks: Subtask[]
  createdAt: string
}

// Student
export interface CourseMeeting {
  /** 0 = Sunday */
  day: number
  /** minutes from midnight */
  start: number
  /** minutes from midnight */
  end: number
  room: string
}

export interface Course {
  id: string
  name: string
  code: string
  instructor: string
  /** SERIES index */
  color: number
  credits: number
  meetings: CourseMeeting[]
  /** 0-100 */
  grade?: number
}

export type AssignmentStatus = 'not-started' | 'in-progress' | 'submitted' | 'graded'

export interface Assignment {
  id: string
  courseId: string
  title: string
  /** ISO */
  due: string
  status: AssignmentStatus
  /** percent of the final grade */
  weight: number
  /** 0-100 */
  score?: number
}

export interface Exam {
  id: string
  courseId: string
  title: string
  /** ISO */
  date: string
  location: string
  topics?: string
}

// Business
export type ClientStage = 'lead' | 'proposal' | 'active' | 'paused'

export interface Client {
  id: string
  name: string
  contact: string
  email: string
  phone?: string
  stage: ClientStage
  value: number
  /** ISO */
  lastContact: string
}

export type ProjectStatus = 'planning' | 'active' | 'on-hold' | 'done'

export interface Project {
  id: string
  name: string
  clientId?: string
  status: ProjectStatus
  budget: number
  spent: number
  /** dateKey */
  due: string
  /** 0-100 */
  progress: number
  /** Team directory member ids (`useTeam().members`) */
  team: string[]
}

export interface InvoiceItem {
  id: string
  description: string
  qty: number
  rate: number
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid'

export interface Invoice {
  id: string
  number: string
  clientId: string
  items: InvoiceItem[]
  /** percent, e.g. 8.5 */
  taxRate: number
  /** dateKey */
  issued: string
  /** dateKey */
  due: string
  status: InvoiceStatus
  /** ISO */
  paidAt?: string
}

// Personal
export type BillRecurrence = 'monthly' | 'yearly' | 'none'

export interface Bill {
  id: string
  name: string
  category: string
  amount: number
  /** dateKey */
  due: string
  recurring: BillRecurrence
  autopay: boolean
  paid: boolean
}

export type DocumentType = 'passport' | 'id-card' | 'license' | 'insurance' | 'warranty' | 'other'

export interface PersonalDocument {
  id: string
  name: string
  type: DocumentType
  number: string
  /** dateKey */
  expires?: string
  notes?: string
}

export type ImportantDateKind = 'birthday' | 'anniversary' | 'renewal' | 'other'

export interface ImportantDate {
  id: string
  name: string
  kind: ImportantDateKind
  /** 1-12 */
  month: number
  /** 1-31 */
  day: number
  notes?: string
}

export type NewTask = Omit<Task, 'id' | 'createdAt'>
export type NewInvoice = Omit<Invoice, 'id' | 'number'> & { number?: string }

export interface ManagerData {
  tasks: Task[]
  courses: Course[]
  assignments: Assignment[]
  exams: Exam[]
  clients: Client[]
  projects: Project[]
  invoices: Invoice[]
  bills: Bill[]
  documents: PersonalDocument[]
  dates: ImportantDate[]
}

export interface ManagerState extends ManagerData {
  // Tasks
  addTask: (input: NewTask) => Task
  updateTask: (id: string, patch: Partial<Omit<Task, 'id'>>) => void
  removeTask: (id: string) => void
  /** Moves a task to a column, placed before `beforeId` or at the end of the column. */
  moveTask: (id: string, status: TaskStatus, beforeId?: string) => void
  toggleSubtask: (taskId: string, subtaskId: string) => void
  // Courses (removing a course also removes its assignments and exams)
  addCourse: (input: Omit<Course, 'id'>) => Course
  updateCourse: (id: string, patch: Partial<Omit<Course, 'id'>>) => void
  removeCourse: (id: string) => void
  addAssignment: (input: Omit<Assignment, 'id'>) => Assignment
  updateAssignment: (id: string, patch: Partial<Omit<Assignment, 'id'>>) => void
  removeAssignment: (id: string) => void
  addExam: (input: Omit<Exam, 'id'>) => Exam
  updateExam: (id: string, patch: Partial<Omit<Exam, 'id'>>) => void
  removeExam: (id: string) => void
  // Clients
  addClient: (input: Omit<Client, 'id'>) => Client
  updateClient: (id: string, patch: Partial<Omit<Client, 'id'>>) => void
  removeClient: (id: string) => void
  /** Sets lastContact to now. */
  logContact: (id: string) => void
  // Projects
  addProject: (input: Omit<Project, 'id'>) => Project
  updateProject: (id: string, patch: Partial<Omit<Project, 'id'>>) => void
  removeProject: (id: string) => void
  // Invoices
  addInvoice: (input: NewInvoice) => Invoice
  updateInvoice: (id: string, patch: Partial<Omit<Invoice, 'id'>>) => void
  removeInvoice: (id: string) => void
  markInvoiceSent: (id: string) => void
  markInvoicePaid: (id: string) => void
  // Bills
  addBill: (input: Omit<Bill, 'id'>) => Bill
  updateBill: (id: string, patch: Partial<Omit<Bill, 'id'>>) => void
  removeBill: (id: string) => void
  /** Recurring bills roll to their next due date; one-time bills are marked paid. Returns the updated bill. */
  payBill: (id: string) => Bill | undefined
  // Documents
  addDocument: (input: Omit<PersonalDocument, 'id'>) => PersonalDocument
  updateDocument: (id: string, patch: Partial<Omit<PersonalDocument, 'id'>>) => void
  removeDocument: (id: string) => void
  // Important dates
  addDate: (input: Omit<ImportantDate, 'id'>) => ImportantDate
  updateDate: (id: string, patch: Partial<Omit<ImportantDate, 'id'>>) => void
  removeDate: (id: string) => void
  /** Restores the demo data. */
  resetDemo: () => void
}

/* ------------------------------------------------------------------ */
/* Helpers other features can use                                      */
/* ------------------------------------------------------------------ */

export function invoiceTotals(invoice: Pick<Invoice, 'items' | 'taxRate'>) {
  const subtotal = invoice.items.reduce((acc, i) => acc + i.qty * i.rate, 0)
  const tax = Math.round(subtotal * invoice.taxRate) / 100
  return { subtotal, tax, total: subtotal + tax }
}

export type InvoiceState = 'draft' | 'sent' | 'overdue' | 'paid'

/** Overdue is derived: sent and past its due date. */
export function invoiceState(invoice: Pick<Invoice, 'status' | 'due'>, now: Date = new Date()): InvoiceState {
  if (invoice.status === 'sent' && invoice.due < dateKey(now)) return 'overdue'
  return invoice.status
}

/** Next due date for a recurring bill, keeping the day of month where possible. */
export function nextDueDate(due: string, recurring: BillRecurrence) {
  if (recurring === 'none') return due
  const d = parseDateKey(due)
  const day = d.getDate()
  const target = new Date(d.getFullYear() + (recurring === 'yearly' ? 1 : 0), d.getMonth() + (recurring === 'monthly' ? 1 : 0), 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  target.setDate(Math.min(day, lastDay))
  return dateKey(target)
}

export function nextInvoiceNumber(invoices: Invoice[]) {
  const max = invoices.reduce((acc, inv) => {
    const n = Number(inv.number.replace(/\D/g, ''))
    return Number.isFinite(n) ? Math.max(acc, n) : acc
  }, 1000)
  return `INV-${max + 1}`
}

/* ------------------------------------------------------------------ */
/* Demo data, relative to now                                          */
/* ------------------------------------------------------------------ */

function createSeed(now: Date = new Date()): ManagerData {
  const dk = (offset: number) => dateKey(addDays(now, offset))
  const at = (offset: number, hour: number, minute = 0) => {
    const d = addDays(now, offset)
    d.setHours(hour, minute, 0, 0)
    return d.toISOString()
  }
  const created = (daysAgo: number) => at(-daysAgo, 9, 30)
  const md = (offset: number) => {
    const d = addDays(now, offset)
    return { month: d.getMonth() + 1, day: d.getDate() }
  }
  const sub = (titles: string[], doneCount = 0) => titles.map((title, i) => ({ id: uid('st'), title, done: i < doneCount }))
  const task = (t: Omit<Task, 'id' | 'createdAt' | 'subtasks' | 'tags'> & { tags?: string[]; subtasks?: Subtask[]; age?: number }): Task => {
    const { age = 4, tags = [], subtasks = [], ...rest } = t
    return { id: uid('tk'), createdAt: created(age), tags, subtasks, ...rest }
  }
  const h = (hours: number, minutes = 0) => hours * 60 + minutes

  const tasks: Task[] = [
    // Student
    task({ persona: 'student', title: 'Finish lab report draft for Organic Chemistry', status: 'doing', priority: 'high', due: dk(1), tags: ['lab', 'chemistry'], subtasks: sub(['Write methods section', 'Make yield table', 'Discussion and sources'], 2), notes: 'Use the corrected melting point from Thursday’s session.' }),
    task({ persona: 'student', title: 'Email Prof. Lindqvist about office hours', status: 'todo', priority: 'low', due: dk(0), tags: ['history'] }),
    task({ persona: 'student', title: 'Read chapters 7 and 8 for Modern European History', status: 'todo', priority: 'medium', due: dk(-1), tags: ['reading', 'history'] }),
    task({ persona: 'student', title: 'Set up study group for the statistics midterm', status: 'todo', priority: 'medium', due: dk(2), tags: ['statistics'], subtasks: sub(['Book a room in the library', 'Share practice problems']) }),
    task({ persona: 'student', title: 'Return library books', status: 'todo', priority: 'low', due: dk(-2) }),
    task({ persona: 'student', title: 'Outline the term paper thesis', status: 'doing', priority: 'high', due: dk(5), tags: ['writing', 'history'], subtasks: sub(['Pick three primary sources', 'Draft thesis statement', 'Meet writing center tutor'], 1) }),
    task({ persona: 'student', title: 'Practice hash table problems', status: 'todo', priority: 'medium', due: dk(4), tags: ['cs'] }),
    task({ persona: 'student', title: 'Submit scholarship application', status: 'done', priority: 'high', due: dk(-3), tags: ['admin'], age: 12 }),
    task({ persona: 'student', title: 'Print poster for design critique', status: 'done', priority: 'medium', due: dk(-5), tags: ['art'], age: 9 }),
    // Business
    task({ persona: 'business', title: 'Send revised proposal to Harbor & Pine', status: 'todo', priority: 'high', due: dk(0), tags: ['sales'], subtasks: sub(['Update scope for photography', 'Add spring timeline'], 1) }),
    task({ persona: 'business', title: 'Review Q4 hiring plan with Dana', status: 'doing', priority: 'medium', due: dk(2), tags: ['team'] }),
    task({ persona: 'business', title: 'Chase overdue invoice INV-1038', status: 'todo', priority: 'high', due: dk(-2), tags: ['finance'], notes: 'Willowmere said payment was approved last week. Ask for a remittance date.' }),
    task({ persona: 'business', title: 'Prepare kickoff deck for Fernhill rebrand phase 2', status: 'doing', priority: 'high', due: dk(1), tags: ['fernhill'], subtasks: sub(['Recap phase 1 results', 'Timeline and owners', 'Open questions for the client'], 1) }),
    task({ persona: 'business', title: 'Renew design tool licences', status: 'todo', priority: 'low', due: dk(6), tags: ['ops'] }),
    task({ persona: 'business', title: 'Update case study for the Lumenwell portal', status: 'todo', priority: 'medium', due: dk(9), tags: ['marketing'] }),
    task({ persona: 'business', title: 'Book user interviews for Saltmarsh', status: 'todo', priority: 'medium', due: dk(3), tags: ['research'] }),
    task({ persona: 'business', title: 'Sign contractor agreement with Owen', status: 'done', priority: 'medium', due: dk(-4), tags: ['team'], age: 10 }),
    task({ persona: 'business', title: 'Close September books', status: 'done', priority: 'high', due: dk(-12), tags: ['finance'], age: 20 }),
    // Personal
    task({ persona: 'personal', title: 'Book a dentist appointment', status: 'todo', priority: 'medium', due: dk(-1), tags: ['health'] }),
    task({ persona: 'personal', title: 'Renew car registration', status: 'todo', priority: 'high', due: dk(4), tags: ['car'], subtasks: sub(['Find emissions certificate', 'Pay renewal fee online']) }),
    task({ persona: 'personal', title: 'Pick up dry cleaning', status: 'todo', priority: 'low', due: dk(0), tags: ['errands'] }),
    task({ persona: 'personal', title: 'Plan Maya’s birthday dinner', status: 'doing', priority: 'medium', due: dk(5), tags: ['family'], subtasks: sub(['Reserve a table for six', 'Order the cake', 'Pick up a card'], 1) }),
    task({ persona: 'personal', title: 'Compare home insurance quotes', status: 'doing', priority: 'medium', due: dk(10), tags: ['money'] }),
    task({ persona: 'personal', title: 'Clear out the garage', status: 'todo', priority: 'low', tags: ['home'] }),
    task({ persona: 'personal', title: 'File receipts for the tax return', status: 'done', priority: 'medium', due: dk(-6), tags: ['money'], age: 14 }),
    task({ persona: 'personal', title: 'Replace smoke detector batteries', status: 'done', priority: 'high', due: dk(-9), tags: ['home'], age: 16 }),
  ]

  const courses: Course[] = [
    {
      id: 'crs-chem',
      name: 'Organic Chemistry I',
      code: 'CHEM 221',
      instructor: 'Dr. Ines Halvorsen',
      color: 0,
      credits: 4,
      grade: 88,
      meetings: [
        { day: 1, start: h(9), end: h(9, 50), room: 'Hartley Hall 114' },
        { day: 3, start: h(9), end: h(9, 50), room: 'Hartley Hall 114' },
        { day: 5, start: h(9), end: h(9, 50), room: 'Hartley Hall 114' },
        { day: 4, start: h(13), end: h(15, 50), room: 'Science Lab B2' },
      ],
    },
    {
      id: 'crs-stat',
      name: 'Introduction to Statistics',
      code: 'STAT 140',
      instructor: 'Prof. Marcus Osborne',
      color: 1,
      credits: 3,
      grade: 92,
      meetings: [
        { day: 2, start: h(10, 30), end: h(11, 45), room: 'Bellamy 203' },
        { day: 4, start: h(10, 30), end: h(11, 45), room: 'Bellamy 203' },
      ],
    },
    {
      id: 'crs-hist',
      name: 'Modern European History',
      code: 'HIST 215',
      instructor: 'Prof. Clara Lindqvist',
      color: 2,
      credits: 3,
      grade: 84,
      meetings: [
        { day: 1, start: h(13), end: h(14, 15), room: 'Ashby 310' },
        { day: 3, start: h(13), end: h(14, 15), room: 'Ashby 310' },
      ],
    },
    {
      id: 'crs-cs',
      name: 'Data Structures',
      code: 'CS 201',
      instructor: 'Dr. Robert Castellan',
      color: 3,
      credits: 4,
      grade: 95,
      meetings: [
        { day: 2, start: h(14), end: h(15, 15), room: 'Kessler 101' },
        { day: 4, start: h(16), end: h(17, 15), room: 'Kessler 101' },
        { day: 5, start: h(11), end: h(12, 50), room: 'Kessler Lab 4' },
      ],
    },
    {
      id: 'crs-art',
      name: 'Visual Design Studio',
      code: 'ART 130',
      instructor: 'Nora Whitfield',
      color: 4,
      credits: 2,
      grade: 79,
      meetings: [{ day: 3, start: h(15, 30), end: h(18), room: 'Studio 2' }],
    },
  ]

  const assignments: Assignment[] = [
    { id: uid('as'), courseId: 'crs-chem', title: 'Lab report 4: recrystallization', due: at(1, 17), status: 'in-progress', weight: 8 },
    { id: uid('as'), courseId: 'crs-chem', title: 'Problem set 6: stereochemistry', due: at(3, 23, 59), status: 'not-started', weight: 5 },
    { id: uid('as'), courseId: 'crs-stat', title: 'Homework 7: confidence intervals', due: at(-1, 23, 59), status: 'not-started', weight: 4 },
    { id: uid('as'), courseId: 'crs-stat', title: 'Survey analysis project', due: at(9, 23, 59), status: 'not-started', weight: 15 },
    { id: uid('as'), courseId: 'crs-hist', title: 'Primary source essay', due: at(4, 12), status: 'in-progress', weight: 12 },
    { id: uid('as'), courseId: 'crs-hist', title: 'Reading response 5', due: at(-3, 9), status: 'submitted', weight: 3 },
    { id: uid('as'), courseId: 'crs-cs', title: 'Assignment 5: hash tables', due: at(6, 23, 59), status: 'in-progress', weight: 6 },
    { id: uid('as'), courseId: 'crs-cs', title: 'Assignment 4: binary search trees', due: at(-8, 23, 59), status: 'graded', weight: 6, score: 97 },
    { id: uid('as'), courseId: 'crs-art', title: 'Poster critique', due: at(-5, 15), status: 'graded', weight: 10, score: 82 },
    { id: uid('as'), courseId: 'crs-art', title: 'Midterm portfolio', due: at(12, 17), status: 'not-started', weight: 20 },
    { id: uid('as'), courseId: 'crs-stat', title: 'Homework 6: sampling distributions', due: at(-7, 23, 59), status: 'graded', weight: 4, score: 90 },
  ]

  const exams: Exam[] = [
    { id: uid('ex'), courseId: 'crs-hist', title: 'Map quiz', date: at(1, 13), location: 'Ashby 310', topics: 'Borders of 1815, 1871 and 1919' },
    { id: uid('ex'), courseId: 'crs-stat', title: 'Midterm', date: at(3, 10, 30), location: 'Bellamy 203', topics: 'Sampling distributions, confidence intervals, hypothesis tests' },
    { id: uid('ex'), courseId: 'crs-chem', title: 'Midterm 2', date: at(8, 9), location: 'Hartley Hall 114', topics: 'Stereochemistry, SN1 and SN2 reactions, elimination' },
    { id: uid('ex'), courseId: 'crs-cs', title: 'Final exam', date: at(37, 14), location: 'Kessler 101', topics: 'Trees, graphs, hashing and complexity analysis' },
    { id: uid('ex'), courseId: 'crs-hist', title: 'Final exam', date: at(40, 9), location: 'Ashby Auditorium' },
    { id: uid('ex'), courseId: 'crs-stat', title: 'Quiz 3', date: at(-6, 10, 30), location: 'Bellamy 203', topics: 'Probability rules' },
  ]

  const clients: Client[] = [
    { id: 'cl-harbor', name: 'Harbor & Pine Outfitters', contact: 'Leah Oakley', email: 'leah@harborpine.example', phone: '+1 555 0142', stage: 'proposal', value: 24000, lastContact: at(-2, 15) },
    { id: 'cl-fernhill', name: 'Fernhill Studio', contact: 'Tomas Reyes', email: 'tomas@fernhill.example', phone: '+1 555 0177', stage: 'active', value: 38000, lastContact: at(-1, 11) },
    { id: 'cl-lumenwell', name: 'Lumenwell Clinics', contact: 'Dr. Anna Brandt', email: 'anna.brandt@lumenwell.example', stage: 'active', value: 52000, lastContact: at(-6, 10) },
    { id: 'cl-northgate', name: 'Northgate Freight Co.', contact: 'Simon Hadley', email: 'simon@northgatefreight.example', phone: '+1 555 0119', stage: 'lead', value: 15000, lastContact: at(-12, 14) },
    { id: 'cl-cobble', name: 'Cobble Street Coffee Roasters', contact: 'Hanna Voss', email: 'hanna@cobblestreet.example', stage: 'lead', value: 8000, lastContact: at(-20, 9) },
    { id: 'cl-willowmere', name: 'Willowmere Credit Union', contact: 'Paul Mason', email: 'p.mbeki@willowmere.example', phone: '+1 555 0163', stage: 'proposal', value: 31000, lastContact: at(-4, 16) },
    { id: 'cl-quarry', name: 'Quarry Lane Books', contact: 'Ellen Dempsey', email: 'ellen@quarrylane.example', stage: 'paused', value: 6000, lastContact: at(-45, 12) },
    { id: 'cl-saltmarsh', name: 'Saltmarsh Records', contact: 'Jonah Pereira', email: 'jonah@saltmarsh.example', stage: 'active', value: 18500, lastContact: at(-9, 13) },
    { id: 'cl-copperline', name: 'Copperline Fitness', contact: 'Rosa Lindgren', email: 'rosa@copperline.example', stage: 'lead', value: 12000, lastContact: at(-3, 10) },
    { id: 'cl-tidewater', name: 'Tidewater Architects', contact: 'Marta Kowal', email: 'marta@tidewater.example', phone: '+1 555 0108', stage: 'proposal', value: 27500, lastContact: at(-16, 11) },
  ]

  const projects: Project[] = [
    { id: uid('pr'), name: 'Fernhill rebrand, phase 2', clientId: 'cl-fernhill', status: 'active', budget: 38000, spent: 21400, due: dk(24), progress: 55, team: ['m4', 'm8', 'm1'] },
    { id: uid('pr'), name: 'Lumenwell patient portal', clientId: 'cl-lumenwell', status: 'active', budget: 52000, spent: 49100, due: dk(12), progress: 78, team: ['m6', 'm1', 'm4', 'm2'] },
    { id: uid('pr'), name: 'Saltmarsh tour microsite', clientId: 'cl-saltmarsh', status: 'active', budget: 18500, spent: 9600, due: dk(-2), progress: 85, team: ['m6', 'm8'] },
    { id: uid('pr'), name: 'Harbor & Pine spring catalog', clientId: 'cl-harbor', status: 'planning', budget: 24000, spent: 1200, due: dk(60), progress: 5, team: ['m4', 'm1'] },
    { id: uid('pr'), name: 'Quarry Lane loyalty app', clientId: 'cl-quarry', status: 'on-hold', budget: 6000, spent: 3100, due: dk(30), progress: 40, team: ['m6'] },
    { id: uid('pr'), name: 'Internal design system', status: 'active', budget: 12000, spent: 11300, due: dk(18), progress: 70, team: ['m4', 'm6'] },
    { id: uid('pr'), name: 'Copperline launch campaign', clientId: 'cl-copperline', status: 'done', budget: 9000, spent: 8700, due: dk(-20), progress: 100, team: ['m8', 'm2'] },
  ]

  const item = (description: string, qty: number, rate: number): InvoiceItem => ({ id: uid('li'), description, qty, rate })
  const paid = (number: string, clientId: string, items: InvoiceItem[], issuedAgo: number, paidAgo: number, taxRate = 8.5): Invoice => ({
    id: uid('inv'),
    number,
    clientId,
    items,
    taxRate,
    issued: dk(-issuedAgo),
    due: dk(-issuedAgo + 30),
    status: 'paid',
    paidAt: at(-paidAgo, 11),
  })

  const invoices: Invoice[] = [
    paid('INV-1026', 'cl-fernhill', [item('Brand discovery workshop', 1, 4800)], 172, 150),
    paid('INV-1027', 'cl-lumenwell', [item('Patient portal UX audit', 1, 9200)], 160, 136),
    paid('INV-1028', 'cl-copperline', [item('Campaign concepts', 1, 3200)], 140, 124, 0),
    paid('INV-1029', 'cl-saltmarsh', [item('Microsite design', 1, 6000)], 132, 112),
    paid('INV-1030', 'cl-copperline', [item('Campaign production', 1, 4500), item('Social asset pack', 12, 150)], 120, 95, 0),
    paid('INV-1031', 'cl-lumenwell', [item('Sprint 1 development (hours)', 80, 120)], 110, 78),
    paid('INV-1032', 'cl-fernhill', [item('Logo and identity system', 1, 12000)], 95, 66),
    paid('INV-1033', 'cl-lumenwell', [item('Sprint 2 development (hours)', 96, 120)], 75, 47),
    paid('INV-1034', 'cl-copperline', [item('Launch week support', 1, 4200)], 60, 33, 0),
    paid('INV-1035', 'cl-saltmarsh', [item('Tour page build (hours)', 40, 110)], 50, 22),
    paid('INV-1036', 'cl-lumenwell', [item('Sprint 3 development (hours)', 88, 120)], 35, 3),
    { id: uid('inv'), number: 'INV-1037', clientId: 'cl-fernhill', items: [item('Brand guidelines', 1, 7500), item('Stationery design', 1, 1800)], taxRate: 8.5, issued: dk(-20), due: dk(10), status: 'sent' },
    { id: uid('inv'), number: 'INV-1038', clientId: 'cl-willowmere', items: [item('Discovery and site map', 1, 5200)], taxRate: 8.5, issued: dk(-40), due: dk(-10), status: 'sent' },
    { id: uid('inv'), number: 'INV-1039', clientId: 'cl-saltmarsh', items: [item('Merch store setup', 1, 2400), item('Product photo retouching', 18, 35)], taxRate: 8.5, issued: dk(-18), due: dk(-3), status: 'sent' },
    { id: uid('inv'), number: 'INV-1040', clientId: 'cl-lumenwell', items: [item('Sprint 4 development (hours)', 92, 120)], taxRate: 8.5, issued: dk(-6), due: dk(24), status: 'sent' },
    { id: uid('inv'), number: 'INV-1041', clientId: 'cl-harbor', items: [item('Catalog art direction', 1, 6500), item('Product photography (days)', 3, 1400)], taxRate: 8.5, issued: dk(0), due: dk(30), status: 'draft' },
    { id: uid('inv'), number: 'INV-1042', clientId: 'cl-tidewater', items: [item('Website discovery sprint', 1, 4800)], taxRate: 8.5, issued: dk(0), due: dk(14), status: 'draft' },
  ]

  const bills: Bill[] = [
    { id: uid('bl'), name: 'Rent', category: 'Housing', amount: 1850, due: dk(6), recurring: 'monthly', autopay: false, paid: false },
    { id: uid('bl'), name: 'Electricity', category: 'Utilities', amount: 96.4, due: dk(3), recurring: 'monthly', autopay: false, paid: false },
    { id: uid('bl'), name: 'Water and sewer', category: 'Utilities', amount: 48.2, due: dk(-2), recurring: 'monthly', autopay: false, paid: false },
    { id: uid('bl'), name: 'Home internet', category: 'Utilities', amount: 65, due: dk(11), recurring: 'monthly', autopay: true, paid: false },
    { id: uid('bl'), name: 'Mobile phone', category: 'Utilities', amount: 42, due: dk(14), recurring: 'monthly', autopay: true, paid: false },
    { id: uid('bl'), name: 'Car insurance', category: 'Insurance', amount: 128, due: dk(19), recurring: 'monthly', autopay: true, paid: false },
    { id: uid('bl'), name: 'Renter’s insurance', category: 'Insurance', amount: 180, due: dk(52), recurring: 'yearly', autopay: false, paid: false },
    { id: uid('bl'), name: 'Streaming bundle', category: 'Subscriptions', amount: 17.99, due: dk(1), recurring: 'monthly', autopay: true, paid: false },
    { id: uid('bl'), name: 'Music subscription', category: 'Subscriptions', amount: 10.99, due: dk(8), recurring: 'monthly', autopay: true, paid: false },
    { id: uid('bl'), name: 'Cloud storage', category: 'Subscriptions', amount: 29.99, due: dk(130), recurring: 'yearly', autopay: true, paid: false },
    { id: uid('bl'), name: 'Gym membership', category: 'Health', amount: 39, due: dk(-1), recurring: 'monthly', autopay: false, paid: false },
    { id: uid('bl'), name: 'Car loan', category: 'Loans', amount: 312, due: dk(9), recurring: 'monthly', autopay: true, paid: false },
    { id: uid('bl'), name: 'Credit card statement', category: 'Loans', amount: 640.25, due: dk(16), recurring: 'monthly', autopay: false, paid: false },
    { id: uid('bl'), name: 'Dentist visit', category: 'Health', amount: 85, due: dk(5), recurring: 'none', autopay: false, paid: false },
    { id: uid('bl'), name: 'Concert tickets', category: 'Fun', amount: 120, due: dk(-8), recurring: 'none', autopay: false, paid: true },
  ]

  const documents: PersonalDocument[] = [
    { id: uid('dc'), name: 'Passport', type: 'passport', number: 'X48217593', expires: dk(48), notes: 'Renewal takes 6 to 8 weeks. Photos are in the desk drawer.' },
    { id: uid('dc'), name: 'Driver’s license', type: 'license', number: 'D4021-77319-08', expires: dk(410) },
    { id: uid('dc'), name: 'National ID card', type: 'id-card', number: '7781 2290 4413', expires: dk(1210) },
    { id: uid('dc'), name: 'Health insurance card', type: 'insurance', number: 'HMO-55102948', expires: dk(66), notes: 'Group number 22814' },
    { id: uid('dc'), name: 'Car insurance policy', type: 'insurance', number: 'AUT-3381-0974', expires: dk(19), notes: 'Renews automatically unless cancelled 7 days before.' },
    { id: uid('dc'), name: 'Laptop warranty', type: 'warranty', number: 'SN-C02ZK3P1LVDQ', expires: dk(-12) },
    { id: uid('dc'), name: 'Washing machine warranty', type: 'warranty', number: 'WM-88412-B', expires: dk(300), notes: 'Receipt saved in the home folder.' },
    { id: uid('dc'), name: 'Vaccination record', type: 'other', number: 'VR-2019-4471' },
  ]

  const dates: ImportantDate[] = [
    { id: uid('dt'), name: 'Grandma Rose’s birthday', kind: 'birthday', ...md(0), notes: 'Call in the morning, she goes to bed early.' },
    { id: uid('dt'), name: 'Sam and Jo’s anniversary', kind: 'anniversary', ...md(2) },
    { id: uid('dt'), name: 'Maya’s birthday', kind: 'birthday', ...md(6), notes: 'Dinner for six, she loves anything with lemon.' },
    { id: uid('dt'), name: 'Car registration renewal', kind: 'renewal', ...md(20) },
    { id: uid('dt'), name: 'Mom’s birthday', kind: 'birthday', ...md(23) },
    { id: uid('dt'), name: 'Wedding anniversary', kind: 'anniversary', ...md(48), notes: 'Ten years this time.' },
    { id: uid('dt'), name: 'Lease renewal', kind: 'renewal', ...md(71), notes: 'Give 60 days notice if moving.' },
    { id: uid('dt'), name: 'Dad’s birthday', kind: 'birthday', ...md(101) },
    { id: uid('dt'), name: 'First day at the new job', kind: 'other', ...md(140) },
    { id: uid('dt'), name: 'Home warranty renewal', kind: 'renewal', ...md(162) },
  ]

  return { tasks, courses, assignments, exams, clients, projects, invoices, bills, documents, dates }
}

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

/** Old (v1) Manager-only member ids, mapped onto the shared team directory. */
const LEGACY_MEMBER_IDS: Record<string, string> = {
  'mb-dana': 'm2',
  'mb-kenji': 'm4',
  'mb-paige': 'm6',
  'mb-luis': 'm1',
  'mb-sofia': 'm8',
  'mb-owen': 'm3',
  'mb-grace': 'm8',
}

/** v1 kept its own member list; v2 uses the team directory for project teams. */
function migrateManager(persisted: unknown, version: number): unknown {
  if (version >= 2 || !persisted || typeof persisted !== 'object') return persisted
  const data: Partial<ManagerData> & { members?: unknown } = { ...persisted }
  delete data.members
  if (data.projects) {
    data.projects = data.projects.map((p) => ({ ...p, team: [...new Set(p.team.map((id) => LEGACY_MEMBER_IDS[id] ?? id))] }))
  }
  return data
}

function patchById<T extends { id: string }>(list: T[], id: string, patch: NoInfer<Partial<Omit<T, 'id'>>>): T[] {
  return list.map((x) => (x.id === id ? { ...x, ...patch } : x))
}

function withoutId<T extends { id: string }>(list: T[], id: string): T[] {
  return list.filter((x) => x.id !== id)
}

export const useManager = create<ManagerState>()(
  persist(
    (set, get) => ({
      ...createSeed(),

      addTask: (input) => {
        const created: Task = { ...input, id: uid('tk'), createdAt: new Date().toISOString() }
        set({ tasks: [created, ...get().tasks] })
        return created
      },
      updateTask: (id, patch) => set({ tasks: patchById(get().tasks, id, patch) }),
      removeTask: (id) => set({ tasks: withoutId(get().tasks, id) }),
      moveTask: (id, status, beforeId) => {
        const tasks = get().tasks
        const current = tasks.find((t) => t.id === id)
        if (!current) return
        if (beforeId === id) {
          set({ tasks: patchById(tasks, id, { status }) })
          return
        }
        const rest = tasks.filter((t) => t.id !== id)
        const moved = { ...current, status }
        const index = beforeId ? rest.findIndex((t) => t.id === beforeId) : -1
        if (index === -1) rest.push(moved)
        else rest.splice(index, 0, moved)
        set({ tasks: rest })
      },
      toggleSubtask: (taskId, subtaskId) =>
        set({
          tasks: get().tasks.map((t) =>
            t.id === taskId ? { ...t, subtasks: t.subtasks.map((s) => (s.id === subtaskId ? { ...s, done: !s.done } : s)) } : t,
          ),
        }),

      addCourse: (input) => {
        const created = { ...input, id: uid('crs') }
        set({ courses: [...get().courses, created] })
        return created
      },
      updateCourse: (id, patch) => set({ courses: patchById(get().courses, id, patch) }),
      removeCourse: (id) =>
        set({
          courses: withoutId(get().courses, id),
          assignments: get().assignments.filter((a) => a.courseId !== id),
          exams: get().exams.filter((e) => e.courseId !== id),
        }),
      addAssignment: (input) => {
        const created = { ...input, id: uid('as') }
        set({ assignments: [...get().assignments, created] })
        return created
      },
      updateAssignment: (id, patch) => set({ assignments: patchById(get().assignments, id, patch) }),
      removeAssignment: (id) => set({ assignments: withoutId(get().assignments, id) }),
      addExam: (input) => {
        const created = { ...input, id: uid('ex') }
        set({ exams: [...get().exams, created] })
        return created
      },
      updateExam: (id, patch) => set({ exams: patchById(get().exams, id, patch) }),
      removeExam: (id) => set({ exams: withoutId(get().exams, id) }),

      addClient: (input) => {
        const created = { ...input, id: uid('cl') }
        set({ clients: [...get().clients, created] })
        return created
      },
      updateClient: (id, patch) => set({ clients: patchById(get().clients, id, patch) }),
      removeClient: (id) =>
        set({
          clients: withoutId(get().clients, id),
          projects: get().projects.map((p) => (p.clientId === id ? { ...p, clientId: undefined } : p)),
        }),
      logContact: (id) => set({ clients: patchById(get().clients, id, { lastContact: new Date().toISOString() }) }),

      addProject: (input) => {
        const created = { ...input, id: uid('pr') }
        set({ projects: [...get().projects, created] })
        return created
      },
      updateProject: (id, patch) => set({ projects: patchById(get().projects, id, patch) }),
      removeProject: (id) => set({ projects: withoutId(get().projects, id) }),

      addInvoice: (input) => {
        const created: Invoice = { ...input, id: uid('inv'), number: input.number?.trim() || nextInvoiceNumber(get().invoices) }
        set({ invoices: [created, ...get().invoices] })
        return created
      },
      updateInvoice: (id, patch) => set({ invoices: patchById(get().invoices, id, patch) }),
      removeInvoice: (id) => set({ invoices: withoutId(get().invoices, id) }),
      markInvoiceSent: (id) => set({ invoices: patchById(get().invoices, id, { status: 'sent' }) }),
      markInvoicePaid: (id) => set({ invoices: patchById(get().invoices, id, { status: 'paid', paidAt: new Date().toISOString() }) }),


      addBill: (input) => {
        const created = { ...input, id: uid('bl') }
        set({ bills: [...get().bills, created] })
        return created
      },
      updateBill: (id, patch) => set({ bills: patchById(get().bills, id, patch) }),
      removeBill: (id) => set({ bills: withoutId(get().bills, id) }),
      payBill: (id) => {
        const bill = get().bills.find((b) => b.id === id)
        if (!bill) return undefined
        const next: Bill = bill.recurring === 'none' ? { ...bill, paid: true } : { ...bill, paid: false, due: nextDueDate(bill.due, bill.recurring) }
        set({ bills: get().bills.map((b) => (b.id === id ? next : b)) })
        return next
      },

      addDocument: (input) => {
        const created = { ...input, id: uid('dc') }
        set({ documents: [...get().documents, created] })
        return created
      },
      updateDocument: (id, patch) => set({ documents: patchById(get().documents, id, patch) }),
      removeDocument: (id) => set({ documents: withoutId(get().documents, id) }),

      addDate: (input) => {
        const created = { ...input, id: uid('dt') }
        set({ dates: [...get().dates, created] })
        return created
      },
      updateDate: (id, patch) => set({ dates: patchById(get().dates, id, patch) }),
      removeDate: (id) => set({ dates: withoutId(get().dates, id) }),

      resetDemo: () => set(createSeed()),
    }),
    {
      name: 'kairo:manager',
      version: 2,
      storage: syncedJSONStorage,
      migrate: (persisted, version) => migrateManager(persisted, version) as ManagerState,
    },
  ),
)
syncStore(useManager)
