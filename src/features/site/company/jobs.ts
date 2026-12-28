/**
 * Open roles for /company/careers and /company/careers/:slug. Pay ranges are yearly, in US dollars,
 * and the same for everyone hired into the role within its region.
 */

export type Team = 'Engineering' | 'Design' | 'Product' | 'Customer success' | 'Sales'
export type Region = 'Americas' | 'Europe and Africa' | 'Asia-Pacific' | 'Anywhere'

export const TEAMS: Team[] = ['Engineering', 'Design', 'Product', 'Customer success', 'Sales']
export const REGIONS: Region[] = ['Americas', 'Europe and Africa', 'Asia-Pacific', 'Anywhere']

export function regionLabel(region: Region) {
  return region === 'Anywhere' ? 'Remote, anywhere' : `Remote, ${region}`
}

export interface Job {
  slug: string
  title: string
  team: Team
  region: Region
  /** Hours the role should overlap with teammates, in plain words */
  overlap: string
  type: 'Full-time'
  /** ISO date */
  posted: string
  summary: string
  about: string[]
  responsibilities: string[]
  requirements: string[]
  niceToHave: string[]
  pay: { min: number; max: number; note: string }
  /** Hiring stages for this role, in order */
  process: { title: string; text: string }[]
}

const WORK_SAMPLE_PAID = 'Paid at a flat rate, and you choose between a take-home version and a live session.'

export const JOBS: Job[] = [
  {
    slug: 'senior-frontend-engineer-meet',
    title: 'Senior frontend engineer, Meet',
    team: 'Engineering',
    region: 'Europe and Africa',
    overlap: 'At least three hours between 09:00 and 17:00 GMT+0',
    type: 'Full-time',
    posted: '2026-10-14',
    summary: 'Build the video rooms people use for interviews, classes and meetings: the shared code editor, the whiteboard and everything that has to stay in sync while people talk.',
    about: [
      'Meet is where most people first use Daylinka, often as a candidate or a student who has never heard of us. A room has to work in any modern browser, on a weak connection, on the first try. Inside it, a shared code editor, a whiteboard and chat all stay in step for everyone in the call.',
      'You will join a team of four engineers and a designer who own the room from the lobby to the last person leaving. The work spans WebRTC, realtime sync, careful React and a lot of accessibility, because a room that only works with a mouse doesn’t really work.',
    ],
    responsibilities: [
      'Design and build features in the room, from the lobby and device checks to the code editor, whiteboard and chat.',
      'Keep calls reliable on poor networks, and make failures clear and recoverable when they happen.',
      'Make every control in the room usable with a keyboard and a screen reader.',
      'Measure and improve load time and memory use for long calls on modest laptops.',
      'Review code, write short design notes, and share what you learn in your daily report.',
      'Join the support rotation for Meet one week in eight, during your own working hours.',
    ],
    requirements: [
      'Several years building complex web interfaces with TypeScript and a modern component framework.',
      'Hands-on experience with realtime features: WebSockets, WebRTC, collaborative editing or similar.',
      'A habit of writing tests for the parts that are easy to break.',
      'Working knowledge of accessibility: focus management, labels, live regions and reduced motion.',
      'Clear written English, since most of our collaboration happens in writing.',
    ],
    niceToHave: [
      'Experience with CRDTs or operational transforms.',
      'You have shipped something on canvas or SVG that people draw on.',
      'You have taught, interviewed or run workshops online and know where the tools let you down.',
    ],
    pay: { min: 128000, max: 158000, note: 'Plus equity. The range covers the senior level; your offer depends on the work sample and interviews, not on where you live in the region.' },
    process: [
      { title: 'Intro call', text: 'Thirty minutes with a recruiter about the role, your experience and what you want next.' },
      { title: 'Work sample', text: `A small feature in a stripped-down version of the room, about three hours. ${WORK_SAMPLE_PAID}` },
      { title: 'Team conversations', text: 'A walk-through of your sample with two engineers, then a conversation with the Meet designer about a past project.' },
      { title: 'Final conversation', text: 'Forty-five minutes with the head of engineering about how you like to work, then references and an offer.' },
    ],
  },
  {
    slug: 'backend-engineer-sync-realtime',
    title: 'Backend engineer, sync and realtime',
    team: 'Engineering',
    region: 'Anywhere',
    overlap: 'Two hours inside the company overlap window, 13:00 to 15:00 GMT+0',
    type: 'Full-time',
    posted: '2026-10-02',
    summary: 'Own the server that keeps every workspace in step: accounts, shared and private documents, the realtime relay and the sync that lets the app work offline first.',
    about: [
      'Daylinka saves everything on the device first and syncs it to the server when it can. Shared workspace data reaches every member live, while personal data stays private to each person. The server behind that is deliberately small, and we want to keep it simple as the number of workspaces grows.',
      'You will work on the API, the sync protocol and the WebSocket relay, with a lot of say in how they evolve. Expect to spend real time on data integrity, conflict handling and making failures boring.',
    ],
    responsibilities: [
      'Evolve the sync protocol, including versioning, conflict handling and partial updates for large documents.',
      'Keep the realtime relay fast and fair under load, with clear limits and good behaviour on reconnect.',
      'Design migrations that are safe to run on live data, and test the way back.',
      'Improve how we observe the server: useful logs, metrics and alerts without collecting more personal data than we need.',
      'Write and review design notes, and help other engineers understand the server.',
    ],
    requirements: [
      'Solid experience building and running backend services in TypeScript, Go, Rust or a similar language.',
      'A good working knowledge of SQL databases, transactions and migrations.',
      'Experience with realtime or event-driven systems in production.',
      'Care for security basics: authentication, authorization, input validation and rate limits.',
      'Comfort working independently across time zones, with clear written updates.',
    ],
    niceToHave: [
      'Experience with local-first or offline-capable apps.',
      'You have run SQLite or another embedded database at real scale.',
      'Contributions to open-source infrastructure.',
    ],
    pay: { min: 118000, max: 148000, note: 'Plus equity. One range for the role wherever you are; we hire through a local employer of record where we have no entity.' },
    process: [
      { title: 'Intro call', text: 'Thirty minutes with a recruiter about the role and your background.' },
      { title: 'Work sample', text: `Extend a small sync server with a new feature and its tests, about three hours. ${WORK_SAMPLE_PAID}` },
      { title: 'System design conversation', text: 'An hour with two engineers designing a change to the sync protocol together. No trick questions and no whiteboard puzzles.' },
      { title: 'Final conversation', text: 'Forty-five minutes with the CTO, then references and an offer.' },
    ],
  },
  {
    slug: 'site-reliability-engineer',
    title: 'Site reliability engineer, bots and cloud PCs',
    team: 'Engineering',
    region: 'Americas',
    overlap: 'At least three hours between 09:00 and 17:00 in GMT-5',
    type: 'Full-time',
    posted: '2026-09-29',
    summary: 'Keep always-on compute always on. You will run the platform behind the Bot runner and cloud PCs, and the alerts that tell their owners when something needs a person.',
    about: [
      'Our customers run bots and scheduled jobs that are supposed to work while everyone sleeps, and cloud PCs that should be there the moment someone opens a browser tab. When those fail, people find out from their own customers. Our job is to make sure they find out from us first, or not at all.',
      'You will join the compute team and share an on-call rotation across two regions, so nobody is woken up more than a few nights a quarter. We value boring, well-understood systems over clever ones.',
    ],
    responsibilities: [
      'Run and improve the infrastructure behind bots, scheduled jobs and cloud PCs.',
      'Set and track service level objectives, and lead the reviews when we miss them.',
      'Automate capacity planning, snapshots and recovery so routine work doesn’t need a person.',
      'Take part in a fair on-call rotation, with time off after busy nights.',
      'Write runbooks that someone half asleep can follow.',
    ],
    requirements: [
      'Several years running production systems on a cloud provider or your own hardware.',
      'Strong Linux skills and experience with containers or virtual machines at scale.',
      'Comfort with infrastructure as code and a scripting language.',
      'A calm, written approach to incidents and the reviews that follow them.',
    ],
    niceToHave: [
      'Experience running Windows workloads or remote desktop infrastructure.',
      'You have built alerting that people trust rather than mute.',
      'Experience with cost controls for compute that scales up and down on schedules.',
    ],
    pay: { min: 135000, max: 168000, note: 'Plus equity and an on-call allowance. The range is the same across the Americas.' },
    process: [
      { title: 'Intro call', text: 'Thirty minutes with a recruiter.' },
      { title: 'Incident exercise', text: `A realistic, paired walk through a past incident from our own history, about ninety minutes. ${WORK_SAMPLE_PAID}` },
      { title: 'Team conversations', text: 'Two conversations with the compute team about systems you have run and how you would change ours.' },
      { title: 'Final conversation', text: 'Forty-five minutes with the head of engineering, then references and an offer.' },
    ],
  },
  {
    slug: 'security-engineer',
    title: 'Security engineer',
    team: 'Engineering',
    region: 'Anywhere',
    overlap: 'Two hours inside the company overlap window, 13:00 to 15:00 GMT+0',
    type: 'Full-time',
    posted: '2026-10-20',
    summary: 'Be our first dedicated security engineer. Lead the work toward independent audits, run our vulnerability disclosure program and help every team build safely by default.',
    about: [
      'Security at Daylinka has so far been owned by the engineers who built each part: hashed passwords, hashed session tokens, strict headers, role checks and an audit trail. That got us a long way. As schools, health companies and larger teams adopt Daylinka, we need someone whose whole job is to look at the system as an attacker would and to make the right thing the easy thing.',
      'You will report to the CTO and work across every team. A big part of your first year is preparing for our first independent security audits, without turning the company into a checklist factory.',
    ],
    responsibilities: [
      'Threat-model new features with the teams building them, early enough to change the design.',
      'Run our vulnerability disclosure program and respond to reports quickly and respectfully.',
      'Lead preparation for independent security audits, starting with the controls that matter most.',
      'Own incident response for security events, including the practice runs.',
      'Answer customer security questionnaires with the sales team, and turn repeated questions into public documentation.',
    ],
    requirements: [
      'Hands-on experience securing web applications and their infrastructure.',
      'Strong understanding of authentication, session handling, access control and common web vulnerabilities.',
      'Experience reading and reviewing code in a language like TypeScript.',
      'The ability to explain risk in plain words to engineers, executives and customers.',
    ],
    niceToHave: [
      'You have taken a company through its first formal security audit.',
      'Experience with WebRTC or realtime systems.',
      'Knowledge of data protection rules for education or healthcare.',
    ],
    pay: { min: 140000, max: 175000, note: 'Plus equity. One range for the role wherever you are.' },
    process: [
      { title: 'Intro call', text: 'Thirty minutes with a recruiter.' },
      { title: 'Review exercise', text: `Review a small, deliberately flawed service and write up what you would fix first, about three hours. ${WORK_SAMPLE_PAID}` },
      { title: 'Team conversations', text: 'A walk-through of your write-up with two engineers, and a conversation with our head of customer success about security reviews.' },
      { title: 'Final conversation', text: 'Forty-five minutes with the CTO, then references and an offer.' },
    ],
  },
  {
    slug: 'product-designer-planning',
    title: 'Product designer, planning and personal tools',
    team: 'Design',
    region: 'Europe and Africa',
    overlap: 'At least three hours between 09:00 and 17:00 GMT+0',
    type: 'Full-time',
    posted: '2026-10-09',
    summary: 'Design the calmer half of Daylinka: the daily planner, the tracker, the manager and the calendar that people open before work and after it.',
    about: [
      'Our planning and personal tools are used by students before an exam, parents sorting out the week and freelancers who run their business from a laptop. They are opened often and briefly, so every screen has to make sense at a glance, in light and dark themes, on a phone or a wide monitor.',
      'You will be one of three product designers and work closely with two engineers and a product manager. You will design in the browser as often as in a design tool, and you will see your work used inside the company every day.',
    ],
    responsibilities: [
      'Own the end-to-end design of the planner, tracker, manager and calendar.',
      'Turn research and support conversations into clear problems before reaching for solutions.',
      'Design for keyboard, screen readers, reduced motion and both themes from the first sketch.',
      'Write interface copy in plain, sentence-case language.',
      'Contribute to the shared design system and keep it small.',
    ],
    requirements: [
      'A portfolio that shows how you got to a design, not only how it looks.',
      'Experience designing products people use every day, with dense information.',
      'A strong grasp of typography, layout and accessible colour.',
      'Comfort sharing unfinished work in writing and asking for critique.',
    ],
    niceToHave: [
      'You can build working prototypes in HTML and CSS.',
      'Experience designing data visualizations or calendars.',
      'You have designed for both students and working professionals.',
    ],
    pay: { min: 104000, max: 132000, note: 'Plus equity. The same range applies across Europe and Africa.' },
    process: [
      { title: 'Intro call', text: 'Thirty minutes with a recruiter about the role and your portfolio.' },
      { title: 'Portfolio walk-through', text: 'An hour with two designers on one or two projects of your choice. We ask about decisions and trade-offs, not polish.' },
      { title: 'Design exercise', text: `A short problem from our own backlog, about three hours. ${WORK_SAMPLE_PAID}` },
      { title: 'Final conversation', text: 'Forty-five minutes with the head of product and design, then references and an offer.' },
    ],
  },
  {
    slug: 'product-manager-team-workspace',
    title: 'Product manager, team workspace',
    team: 'Product',
    region: 'Americas',
    overlap: 'At least three hours between 09:00 and 17:00 in GMT-5',
    type: 'Full-time',
    posted: '2026-09-17',
    summary: 'Shape how teams work together in Daylinka: messages, people, team tasks, daily reports and analytics, and how they fit into one calm day.',
    about: [
      'The team workspace is where companies like ours replace stand-ups with written reports, see workload before they make promises and keep conversations next to the work. It is the part of Daylinka that most often decides whether a whole company adopts it.',
      'You will work with eight engineers and two designers across two time zones. We expect product managers to write well, talk to customers every week and say no to good ideas that don’t fit.',
    ],
    responsibilities: [
      'Own the direction for messages, people, team tasks, daily reports and analytics.',
      'Talk with customers every week, from five-person startups to large education teams.',
      'Write clear problem statements and decision notes that the team can work from asynchronously.',
      'Define how we measure success for each area, without adding tracking people would not expect.',
      'Work with sales and customer success on what larger teams need, and on what they don’t.',
    ],
    requirements: [
      'Several years as a product manager on a collaboration, productivity or developer product.',
      'Evidence of shipping work that changed how people behaved, not only what they clicked.',
      'Excellent writing, since your notes are how the team works.',
      'Comfort with data, and the judgement to know when not to rely on it.',
    ],
    niceToHave: [
      'Experience managing remote teams or working fully asynchronously.',
      'You have sold to or worked in schools or universities.',
      'A technical background, or enough curiosity to read a pull request.',
    ],
    pay: { min: 128000, max: 160000, note: 'Plus equity. The same range applies across the Americas.' },
    process: [
      { title: 'Intro call', text: 'Thirty minutes with a recruiter.' },
      { title: 'Written exercise', text: `A short decision note on a real problem from our backlog, about two hours. ${WORK_SAMPLE_PAID}` },
      { title: 'Team conversations', text: 'A discussion of your note with an engineer and a designer, then a conversation with a customer success manager.' },
      { title: 'Final conversation', text: 'Forty-five minutes with the CEO, then references and an offer.' },
    ],
  },
  {
    slug: 'customer-success-manager-education',
    title: 'Customer success manager, education',
    team: 'Customer success',
    region: 'Asia-Pacific',
    overlap: 'At least two hours with Singapore working hours',
    type: 'Full-time',
    posted: '2026-10-11',
    summary: 'Help universities, schools and bootcamps across Asia-Pacific roll Daylinka out to staff and students, and bring what they teach us back to the product team.',
    about: [
      'Education teams adopt Daylinka in waves: first a department, then a faculty, sometimes a whole institution. Each wave has new people who didn’t choose the tool and want it to just work. Your job is to make each wave go smoothly and to make sure our product team hears what isn’t working.',
      'You will own a portfolio of education customers in the region, working with a second customer success manager in Europe and with our support team.',
    ],
    responsibilities: [
      'Plan and run rollouts with education customers, from pilot to full adoption.',
      'Run training sessions for staff and teaching assistants, live and recorded.',
      'Help customers through security and accessibility reviews with our security team.',
      'Track the health of each account, and act early when usage drops.',
      'Write up patterns from customer conversations for the product team every month.',
    ],
    requirements: [
      'Experience in customer success, account management or implementation for a software product.',
      'Comfort teaching groups of people online.',
      'Clear, friendly writing and an organized way of working.',
      'Familiarity with how schools or universities buy and adopt software.',
    ],
    niceToHave: [
      'You have worked in a school, university or bootcamp.',
      'Fluency in a second language widely spoken in the region.',
      'Experience with learning platforms or classroom tools.',
    ],
    pay: { min: 70000, max: 90000, note: 'Plus equity and a performance bonus of up to 10%. The same range applies across Asia-Pacific.' },
    process: [
      { title: 'Intro call', text: 'Thirty minutes with a recruiter.' },
      { title: 'Training exercise', text: `A fifteen-minute training session on one part of Daylinka, delivered to two of us. ${WORK_SAMPLE_PAID}` },
      { title: 'Team conversations', text: 'Conversations with our education customer success manager in Europe and with a product manager.' },
      { title: 'Final conversation', text: 'Forty-five minutes with the head of customer success, then references and an offer.' },
    ],
  },
  {
    slug: 'account-executive-mid-market',
    title: 'Account executive, mid-market',
    team: 'Sales',
    region: 'Americas',
    overlap: 'At least four hours between 09:00 and 17:00 in GMT-5',
    type: 'Full-time',
    posted: '2026-09-24',
    summary: 'Help organizations of 50 to 1,000 people choose Daylinka, through pilots, security reviews and honest conversations about fit.',
    about: [
      'Most of our customers start on their own, often with a single team. When a larger organization is interested, it usually wants a pilot, a security review and someone who can explain how Daylinka fits with the tools it already has. That is this role.',
      'You will be the second account executive in the Americas, working with a sales engineer and our security team. We don’t pay commission for discounts, and we would rather lose a deal than sell to a team Daylinka doesn’t fit.',
    ],
    responsibilities: [
      'Run the sales process from first call to signed agreement for mid-sized organizations.',
      'Design and run pilots with clear goals, agreed before the pilot starts.',
      'Coordinate security and legal reviews with our security and finance teams.',
      'Keep accurate, written notes so anyone on the team can pick up an account.',
      'Share what you hear with product, every week.',
    ],
    requirements: [
      'Several years closing software deals with organizations of a few hundred people.',
      'Experience running structured pilots or proofs of concept.',
      'Comfort with technical buyers and security questionnaires.',
      'Excellent written communication.',
    ],
    niceToHave: [
      'Experience selling into education or healthcare.',
      'You have sold a product that replaced several other tools.',
      'Experience at an early-stage company.',
    ],
    pay: { min: 85000, max: 105000, note: 'Base salary, plus commission with on-target earnings of $170,000 to $210,000, and equity.' },
    process: [
      { title: 'Intro call', text: 'Thirty minutes with a recruiter.' },
      { title: 'Discovery exercise', text: `A role-played first call with a fictional customer, followed by a short written plan. ${WORK_SAMPLE_PAID}` },
      { title: 'Team conversations', text: 'Conversations with our account executive in Europe and with a sales engineer.' },
      { title: 'Final conversation', text: 'Forty-five minutes with the CEO, then references and an offer.' },
    ],
  },
]

export function jobBySlug(slug: string | undefined) {
  return JOBS.find((j) => j.slug === slug)
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

export function formatPay(job: Job) {
  return `${usd.format(job.pay.min)} to ${usd.format(job.pay.max)}`
}

/** Steps every application goes through, shown on the careers page */
export const HIRING_STEPS = [
  {
    title: 'Apply and talk to a recruiter',
    text: 'Send your application in a few minutes. A person reads every one, and we reply within ten working days either way. If it’s a fit, the first step is a thirty-minute call.',
  },
  {
    title: 'Show us your work',
    text: 'A short work sample based on the real job, never a puzzle. It is paid at a flat rate, and you choose between a take-home version and a live session.',
  },
  {
    title: 'Meet the team',
    text: 'Two or three conversations with the people you would work with, in Daylinka’s own video rooms. You get time to ask them anything.',
  },
  {
    title: 'Decision and offer',
    text: 'A final conversation, references, and a decision within five working days of your last interview. Offers come with the full pay range and how we placed you in it.',
  },
]
