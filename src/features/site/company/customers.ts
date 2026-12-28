import { productBySlug, type ProductLink } from '../siteMap'

/**
 * Customer stories for /company/customers and /company/customers/:slug.
 * Every organization and person here is fictional.
 */

export type SegmentId = 'university' | 'bootcamp' | 'agency' | 'startup' | 'household' | 'hiring'

export interface Segment {
  id: SegmentId
  label: string
  /** The solutions page closest to this kind of team */
  solution: { to: string; label: string }
}

export const SEGMENTS: Segment[] = [
  { id: 'university', label: 'Universities', solution: { to: '/solutions/education', label: 'Daylinka for teaching' } },
  { id: 'bootcamp', label: 'Bootcamps', solution: { to: '/solutions/education', label: 'Daylinka for teaching' } },
  { id: 'agency', label: 'Agencies', solution: { to: '/solutions/business', label: 'Daylinka for business teams' } },
  { id: 'startup', label: 'Remote startups', solution: { to: '/solutions/remote-teams', label: 'Daylinka for remote teams' } },
  { id: 'household', label: 'Households', solution: { to: '/solutions/personal', label: 'Daylinka for personal life' } },
  { id: 'hiring', label: 'Hiring teams', solution: { to: '/solutions/hiring', label: 'Daylinka for hiring' } },
]

export interface StoryQuote {
  text: string
  name: string
  role: string
}

export interface CustomerStory {
  slug: string
  org: string
  /** Short name used in links and cards */
  short: string
  segment: SegmentId
  size: string
  location: string
  plan: string
  rollout: string
  /** ISO date the story was published */
  published: string
  headline: string
  summary: string
  challenge: string[]
  approach: { title: string; text: string }[]
  products: { slug: string; how: string }[]
  results: { value: string; label: string }[]
  /** How the results were measured and what they mean */
  outcome: string[]
  next: string
  quote: StoryQuote
  secondQuote: StoryQuote
}

export const STORIES: CustomerStory[] = [
  {
    slug: 'wrenfield-computing',
    org: 'Wrenfield University, School of Computing',
    short: 'Wrenfield Computing',
    segment: 'university',
    size: '1,240 students and 64 staff',
    location: 'One campus plus two online cohorts',
    plan: 'Business, with students on the free Student plan',
    rollout: 'Three weeks, before the spring term',
    published: '2026-09-08',
    headline: 'A computing school that stopped losing office hours to the wrong link',
    summary:
      'Wrenfield’s School of Computing moved lectures, lab sessions, office hours and teaching-assistant check-ins into one workspace. Students now find every session on one calendar, and staff can see who is stuck before a deadline instead of after it.',
    challenge: [
      'The school ran on whatever each lecturer preferred. Lectures streamed through one tool, office hours lived in another, lab help ran through a chat server the students had set up themselves, and coursework deadlines sat in the learning platform. A first-year student taking four modules could need six different links in a single week.',
      'Office hours suffered most. Students arrived in rooms that had moved, teaching assistants waited in empty calls, and nobody could say how many sessions had actually happened. Programming help was harder still: talking through code on a video call without a shared editor meant pasting snippets back and forth until someone gave up.',
      'The head of school wanted one place that worked for a 300-seat lecture and for a ten-minute one-to-one, without asking students to install anything or pay for anything.',
    ],
    approach: [
      {
        title: 'Start with office hours',
        text: 'Each module got a standing room in Meet with the shared code editor turned on. Teaching assistants set their availability in People, so students could see who was on shift and, for the online cohorts, what time it was for them.',
      },
      {
        title: 'Put every session on one calendar',
        text: 'Lectures, labs, office hours and coursework deadlines went into Calendar by module. Students added their modules once and stopped hunting for links in announcement emails.',
      },
      {
        title: 'Give teaching assistants a two-minute check-in',
        text: 'After each shift, teaching assistants file a daily report: who they helped, which topics came up and anything the module lead should know. Module leads read one summary instead of chasing messages.',
      },
      {
        title: 'Let students run their own term',
        text: 'Students use the free Student plan for their timetable, assignments and exam dates in Manager, with study blocks in the Daily planner. Their private planning is never visible to staff.',
      },
    ],
    products: [
      { slug: 'meet', how: 'Lectures for up to 300 people, lab rooms with the whiteboard, and office hours with the shared code editor.' },
      { slug: 'calendar', how: 'One calendar per module with lectures, labs, office hours and deadlines.' },
      { slug: 'daily-reports', how: 'End-of-shift check-ins from teaching assistants, summarized for module leads.' },
      { slug: 'people', how: 'Who is on shift, their local time and which modules they cover.' },
      { slug: 'manager', how: 'Students keep their timetable, assignments and exam dates in student mode.' },
      { slug: 'daily-planner', how: 'Study blocks and a focus timer for revision weeks.' },
    ],
    results: [
      { value: '41%', label: 'fewer missed office-hour sessions in the first term' },
      { value: '1', label: 'place to find every session, down from six' },
      { value: '22 h', label: 'of teaching-assistant time saved each week' },
      { value: '3 wks', label: 'from the first room to the whole school' },
    ],
    outcome: [
      'The school compared the spring term with the autumn term before it. Missed office-hour sessions, counted as booked sessions where either side never joined, fell from 312 to 184. Most of the remaining misses were students who booked and then solved the problem on their own, which the teaching team counts as a good outcome.',
      'Teaching assistants used to spend the first part of every shift collecting questions from three channels. With a single room per module and a written check-in at the end, the school estimates 22 hours a week went back into actual teaching across its 31 assistants.',
      'The less measurable change was in the lecture halls. Module leads now open each week knowing which topics filled office hours, and several have added a short recap of those topics to the next lecture.',
    ],
    next: 'Next, the school is moving final-year project supervision into Team tasks, so supervisors can see each group’s board without asking for a status email.',
    quote: {
      text: 'Office hours used to be a guessing game for students and staff alike. Now there is one room per module, the code is on screen for everyone, and I can see which topics keep coming up before the exam, not after it.',
      name: 'Dr. Imogen Salt',
      role: 'Head of the School of Computing, Wrenfield University',
    },
    secondQuote: {
      text: 'I run three office-hour shifts a week. I open the room, the queue is already there, and my report is done before I close the laptop.',
      name: 'Tomasz Brenner',
      role: 'Teaching assistant, second-year algorithms',
    },
  },
  {
    slug: 'lanternworks-academy',
    org: 'Lanternworks Academy',
    short: 'Lanternworks',
    segment: 'bootcamp',
    size: '180 learners per cohort, 22 instructors and mentors',
    location: 'Fully online, learners in 19 countries',
    plan: 'Business',
    rollout: 'One cohort as a pilot, then every program',
    published: '2026-07-21',
    headline: 'A coding bootcamp where day one starts with code, not installs',
    summary:
      'Lanternworks runs twelve-week software programs online. Identical cloud PCs, pair-programming rooms and written stand-ups gave instructors a live view of every learner and cut the first-week setup scramble to under an hour.',
    challenge: [
      'Every cohort lost most of its first week to setup. Learners arrived with every kind of computer, from new workstations to a shared family laptop, and instructors spent days fixing language versions and missing permissions instead of teaching.',
      'Once the course was running, it was hard to tell who was falling behind. Learners paired on video calls and posted progress in a chat channel when they remembered to. Often the first clear sign that someone was struggling was a missed project deadline in week six.',
      'Mock interviews, the part graduates valued most, ran on borrowed tools that kept neither notes nor scores in one place, so coaches gave feedback from memory.',
    ],
    approach: [
      {
        title: 'A cloud PC for every learner',
        text: 'Each learner gets a Linux cloud PC built from the same snapshot and opened in the browser from any computer. Power schedules turn the machines off overnight, so the academy only pays for the hours they are used.',
      },
      {
        title: 'Pairing rooms with a shared editor',
        text: 'Pairs work in Meet rooms with the live code editor and run JavaScript right in the room. Instructors drop in from the room list without sending anyone a new link.',
      },
      {
        title: 'Written stand-ups every morning',
        text: 'Learners post a daily report with what they finished, what is next and where they are blocked. An automation reminds anyone who has not posted by 10:00 their time, and opens a mentor task when someone is blocked two days running.',
      },
      {
        title: 'Mock interviews from one question bank',
        text: 'Career coaches run mock interviews from a shared question bank with scoring notes, so feedback is consistent across coaches and graduates leave with a record of how they improved.',
      },
    ],
    products: [
      { slug: 'cloud-pcs', how: 'One Linux machine per learner from a shared snapshot, on a power schedule.' },
      { slug: 'meet', how: 'Pairing rooms with the live code editor, and mock interviews with the question bank.' },
      { slug: 'daily-reports', how: 'Morning stand-ups in writing from every learner.' },
      { slug: 'automations', how: 'Reminders for missing reports and mentor tasks for learners who stay blocked.' },
      { slug: 'team-tasks', how: 'Project boards per cohort, and the mentor queue.' },
      { slug: 'analytics', how: 'A weekly read on progress and blockers across each cohort.' },
    ],
    results: [
      { value: '40 min', label: 'average setup time on day one, down from two days' },
      { value: '93%', label: 'of learners finished the program, up from 81%' },
      { value: '3×', label: 'more mock interviews per learner before graduation' },
      { value: '4 wks', label: 'earlier, on average, that mentors reach a learner who is stuck' },
    ],
    outcome: [
      'The pilot cohort of 60 learners started on cloud PCs while the rest of the academy kept its old setup, which gave Lanternworks a fair comparison. Day-one setup averaged 40 minutes on cloud PCs against roughly two days on personal machines, mostly spent waiting for the first login.',
      'Completion rose from 81% across the previous three cohorts to 93% across the first two cohorts on Daylinka. The academy is careful not to credit one tool for that, but mentors point to the blocked-two-days rule: struggling learners now get help in week two rather than week six.',
      'Because mock interviews now keep their notes and scores, coaches run more of them and graduates can see their own progress. The average learner did three times as many mock interviews as before.',
    ],
    next: 'Lanternworks is now building a part-time evening program, using power schedules so each learner’s machine is only on during their own study hours.',
    quote: {
      text: 'We used to call the first week “install week”. Now learners open a browser, their machine is already there, and the first thing they do is write code with their pair. That alone changed the tone of the whole program.',
      name: 'Ada Kowalski',
      role: 'Director of programs, Lanternworks Academy',
    },
    secondQuote: {
      text: 'The blocked-two-days rule is the best thing we set up. I get a task with the learner’s own words about what is wrong, and I can be in their room ten minutes later.',
      name: 'Rafael Quintero',
      role: 'Lead mentor, web development track',
    },
  },
  {
    slug: 'fernhill-and-ochre',
    org: 'Fernhill & Ochre',
    short: 'Fernhill & Ochre',
    segment: 'agency',
    size: '40 people in design, engineering and client services',
    location: 'Two small studios and a remote team',
    plan: 'Business',
    rollout: 'Six weeks, one practice at a time',
    published: '2026-06-02',
    headline: 'A 40-person agency that checks its workload before it promises a deadline',
    summary:
      'Fernhill & Ochre designs and builds websites and apps for about thirty clients at a time. Moving projects, client records, invoices and site monitoring into one workspace let the studio see who is overloaded before it agrees the next launch date.',
    challenge: [
      'The studio grew from twelve people to forty in three years, and its tools grew with it one subscription at a time. Projects lived on a task board, client contacts in a spreadsheet, invoices in an accounting add-on, and site monitoring in scripts that one developer ran on an old laptop under her desk.',
      'The real cost was in planning. Account leads agreed deadlines without seeing who was already at capacity, so the same five people carried most launches. The weekly status meeting ran well past an hour, because it was the only place anyone saw the whole picture.',
      'Invoices went out late too. The final hours for a project were spread across three tools, and someone had to reconcile them by hand before a client could be billed.',
    ],
    approach: [
      {
        title: 'Clients and projects side by side',
        text: 'Each client has a record in Manager’s business mode with its projects, contacts and invoices. Projects link to boards in Team tasks, so the account lead and the designer look at the same work.',
      },
      {
        title: 'Workload before promises',
        text: 'People shows each person’s assigned work against their weekly capacity. Account leads check it before agreeing a date, and the studio director reviews it every Monday in place of the status meeting.',
      },
      {
        title: 'Monitors that page the right person',
        text: 'The client-site checks moved from the laptop to the Bot runner. Each bot has an owner and a backup, restarts itself after a crash and pages its owner if it fails twice in a row.',
      },
      {
        title: 'Invoices drafted from finished work',
        text: 'When a project closes, an automation opens an invoicing task with the project’s milestones attached, and the finance lead sends the invoice that week.',
      },
    ],
    products: [
      { slug: 'manager', how: 'Clients, projects and invoices in business mode.' },
      { slug: 'team-tasks', how: 'One board per project, shared by account leads, designers and developers.' },
      { slug: 'people', how: 'Workload against capacity, checked before any new deadline is agreed.' },
      { slug: 'bot-runner', how: 'Uptime and form checks for client sites, each with an owner and a backup.' },
      { slug: 'automations', how: 'Invoicing tasks when projects close, and alerts when a monitor fails.' },
      { slug: 'messages', how: 'A channel per client, with tasks linked straight from the conversation.' },
    ],
    results: [
      { value: '6 days', label: 'sooner, on average, that invoices go out after a project closes' },
      { value: '45 min', label: 'cut from the weekly status meeting, now a short Monday review' },
      { value: '28%', label: 'less overtime for the five busiest people' },
      { value: '0', label: 'client-site outages longer than ten minutes without an alert' },
    ],
    outcome: [
      'Fernhill & Ochre measured invoice timing across the twenty projects closed before the switch and the twenty after it. The average gap between a project closing and its invoice going out fell from nine days to three.',
      'The workload view changed how the studio sells. Account leads now offer two possible launch dates based on who is free, and clients have mostly been happy to choose the later one when the reason is explained.',
      'Overtime, logged in the studio’s own timesheets, fell by 28% for the five people who had carried the most launches. The studio director calls this the result she cares about most.',
    ],
    next: 'The studio is now giving each client a guest seat on their project board, so status updates stop travelling by email.',
    quote: {
      text: 'We used to find out someone was overloaded when they told us they were exhausted. Now I see it on Monday morning, before we agree the next launch date, and that has changed how we sell.',
      name: 'Hollis Fairbanks',
      role: 'Studio director, Fernhill & Ochre',
    },
    secondQuote: {
      text: 'The site monitors used to live on my laptop, which meant my holidays were never really holidays. Now every bot has a backup owner and I can actually switch off.',
      name: 'Penelope Dawson',
      role: 'Lead developer, Fernhill & Ochre',
    },
  },
  {
    slug: 'tidewell',
    org: 'Tidewell',
    short: 'Tidewell',
    segment: 'startup',
    size: '18 people in 7 time zones',
    location: 'Fully remote, from Vancouver to Jakarta',
    plan: 'Business',
    rollout: 'One afternoon for the team, two weeks for the bots',
    published: '2026-10-06',
    headline: 'A remote startup that replaced its daily call with a two-minute report',
    summary:
      'Tidewell builds route-planning software for small freight carriers. Its eighteen people span seven time zones, so a daily video stand-up always landed in someone’s evening. Written reports, one shared view of the team’s day and bots that restart themselves gave the team its evenings back.',
    challenge: [
      'Tidewell was remote from its first day, with engineers in Canada, Portugal, Nigeria, Poland and Indonesia. The daily stand-up sat in the founders’ morning, which put it in the late evening for a third of the team and the middle of the night for one engineer.',
      'The company also depends on a set of data jobs: rate scrapers, a nightly import from carrier systems and a pricing sync. They ran on a single virtual machine, and when one stopped, the first person to notice was usually a customer.',
      'Testing on Windows was the third gap. Most carriers run Windows desktops, but nobody at Tidewell did, so Windows-only bugs were found by customers instead of by the team.',
    ],
    approach: [
      {
        title: 'Stand-ups in writing',
        text: 'Everyone posts a daily report at the start of their own day. Daylinka drafts it from the tasks they moved and the sessions they joined, so most reports take under two minutes. Analytics turns the week’s reports into a short read for the founders on Friday.',
      },
      {
        title: 'One clock for the whole team',
        text: 'People and Calendar show every teammate’s local time and working hours, and Calendar marks the two hours when everyone overlaps. Meetings that need the whole team are only booked inside that window.',
      },
      {
        title: 'Data jobs that look after themselves',
        text: 'The scrapers and imports moved to the Bot runner with schedules, health checks and owners. A crashed job restarts on its own; one that fails twice pages its owner and opens a task with the last logs attached.',
      },
      {
        title: 'Windows machines when they are needed',
        text: 'Two Windows cloud PCs run on a power schedule for release testing. Anyone can open one in a browser before a release, and the machine turns itself off afterwards.',
      },
    ],
    products: [
      { slug: 'daily-reports', how: 'Written stand-ups, drafted from each person’s own activity.' },
      { slug: 'analytics', how: 'A Friday summary of delivery, blockers and meeting load for the founders.' },
      { slug: 'people', how: 'Local time and working hours for every teammate.' },
      { slug: 'calendar', how: 'The team’s overlap window, and every session in each person’s own zone.' },
      { slug: 'bot-runner', how: 'Rate scrapers, the nightly import and the pricing sync, with owners and restarts.' },
      { slug: 'cloud-pcs', how: 'Two Windows machines for release testing, on a power schedule.' },
    ],
    results: [
      { value: '5 h', label: 'of meetings removed per person each week' },
      { value: '4 min', label: 'median time for a failed data job to recover' },
      { value: '94%', label: 'of daily reports posted before the person’s first meeting' },
      { value: '0', label: 'team meetings booked outside anyone’s working hours since the switch' },
    ],
    outcome: [
      'Dropping the daily call and its follow-up threads removed about five hours of meetings per person each week, measured from Calendar over the month before and the month after. The founders expected to lose visibility; instead they say they read more about the work than they ever heard on calls.',
      'Over the first quarter on the Bot runner, data jobs failed 61 times. Fifty-five recovered on their own with a restart, with a median recovery time of four minutes. The other six paged their owners, and none reached a customer first.',
      'The Windows machines found eleven bugs before release in their first two months, including a date-format issue that would have hit every carrier in one region.',
    ],
    next: 'Tidewell is now trying a monthly all-hands recorded in two halves, so every time zone gets one live session inside working hours.',
    quote: {
      text: 'Our best engineer was joining stand-up at eleven at night. Moving it to writing felt risky for about a week, and then nobody wanted to go back. I know more about what is happening now than I did when we all talked every day.',
      name: 'Nora Hadley',
      role: 'Co-founder and CEO, Tidewell',
    },
    secondQuote: {
      text: 'The nightly import used to fail quietly. Now it restarts itself, and on the rare night it can’t, I get one clear alert with the last logs attached.',
      name: 'Kurt Weaver',
      role: 'Platform engineer, Tidewell',
    },
  },
  {
    slug: 'varga-mercer-household',
    org: 'The Varga-Mercer household',
    short: 'The Varga-Mensahs',
    segment: 'household',
    size: 'Two working parents, three school-age children',
    location: 'A busy house with one kitchen tablet',
    plan: 'Personal',
    rollout: 'One rainy weekend',
    published: '2026-05-12',
    headline: 'A family of five that hasn’t paid a late fee in ten months',
    summary:
      'Eszter Varga and Kieran Mercer both work full time, and their three children have school, clubs and appointments of their own. A shared calendar, a bills and documents manager and a simple budget turned the family’s paperwork from a drawer into a routine.',
    challenge: [
      'The household’s admin lived in three places: a paper calendar on the kitchen wall, a drawer of letters and two banking apps that did not talk to each other. Each parent knew about half of what was due, and things slipped whenever that half belonged to the parent who was travelling.',
      'Late fees were the visible cost: four in one year, on bills the family could easily pay. The hidden cost was the Sunday evening search for a passport expiry date or a school form, and a constant low worry that something else was about to be missed.',
    ],
    approach: [
      {
        title: 'Every bill with a due date',
        text: 'Recurring bills went into Manager’s personal mode with amounts and due dates. Reminders arrive three days ahead, and marking a bill as paid clears it for both parents.',
      },
      {
        title: 'Documents with renewal dates',
        text: 'Passports, insurance policies and the car’s service record are kept with their renewal dates, so a renewal appears on the calendar months ahead rather than the week before a trip.',
      },
      {
        title: 'One family calendar',
        text: 'School terms, clubs, appointments and bill dates share one calendar. Each child has a colour, and the week view on the kitchen tablet replaced the paper calendar.',
      },
      {
        title: 'A monthly money check-in',
        text: 'The parents keep monthly budgets for groceries, activities and treats in the Tracker and review them together on the first Sunday of the month. The assistant answers quick questions such as how much is left for activities this month.',
      },
    ],
    products: [
      { slug: 'manager', how: 'Bills, documents and important dates in personal mode.' },
      { slug: 'calendar', how: 'The family week on one screen, with a colour per child.' },
      { slug: 'tracker', how: 'Monthly budgets for groceries, activities and treats.' },
      { slug: 'assistant', how: 'Quick answers about what is due and how much budget is left.' },
      { slug: 'daily-planner', how: 'Eszter plans her own work-from-home days in time blocks.' },
    ],
    results: [
      { value: '0', label: 'late fees in the last ten months, down from four a year' },
      { value: '14', label: 'renewal dates tracked, from passports to the boiler service' },
      { value: '11%', label: 'less spent on groceries after three months of budgets' },
      { value: '20 min', label: 'for the monthly money check-in, down from a whole evening' },
    ],
    outcome: [
      'The family counted late fees from their bank statements: four in the twelve months before, none in the ten months since. Every bill now has a reminder that reaches whichever parent is at home.',
      'Fourteen renewal dates are now tracked, and two of them, a passport and the car insurance, would have been missed that year. Both were renewed with weeks to spare.',
      'Grocery spending fell by 11% over three months. Eszter puts that down to seeing the number every week, not to any strict rule.',
    ],
    next: 'The family plans to add the eldest child’s exam timetable to the shared calendar next year, so revision blocks fit around clubs and appointments.',
    quote: {
      text: 'I didn’t want a project-management tool for my family. I wanted the bills to stop surprising us. Now Sunday evening is ten minutes with a cup of tea instead of a search through the drawer.',
      name: 'Eszter Varga',
      role: 'Parent and product analyst',
    },
    secondQuote: {
      text: 'I travel for work twice a month. Before, my half of the household quietly stopped while I was away. Now the reminders find whoever is home.',
      name: 'Kieran Mercer',
      role: 'Parent and field engineer',
    },
  },
  {
    slug: 'brightmoor-health-hiring',
    org: 'Brightmoor Health, technical hiring team',
    short: 'Brightmoor Health',
    segment: 'hiring',
    size: '7 recruiters and 64 interviewers',
    location: 'Three offices and many remote interviewers',
    plan: 'Enterprise',
    rollout: 'Four weeks, including a security review',
    published: '2026-08-25',
    headline: 'A hiring team that sends interview feedback the same day',
    summary:
      'Brightmoor Health hires software, data and support engineers for its patient-scheduling platform. Structured interview rooms, a shared question bank and automatic feedback reminders cut the wait between an interview and a decision from days to hours.',
    challenge: [
      'Brightmoor’s technical interviews ran on a mix of video calls and separate coding sites. Interviewers prepared their own questions, so two candidates for the same role could face very different loops, and comparing them afterwards was guesswork.',
      'Feedback was the bottleneck. Interviewers wrote notes in documents, in emails or not at all, and recruiters spent their mornings chasing scores. Strong candidates accepted other offers while the panel was still deciding.',
      'As a healthcare company, Brightmoor also needed any new tool to pass its own security review, with clear data handling, role-based access and a record of who did what.',
    ],
    approach: [
      {
        title: 'One interview kit per role',
        text: 'The question bank in Meet holds each role’s questions with scoring guidance. Interview rooms open with the right questions, the shared code editor and the whiteboard ready, so every candidate gets the same loop.',
      },
      {
        title: 'Rooms candidates can join easily',
        text: 'Candidates join from a link in their browser, with nothing to install. Interviewers can see the candidate’s local time when scheduling, and the room keeps the code and notes after the call.',
      },
      {
        title: 'Reminders that do the chasing',
        text: 'An automation reminds each interviewer an hour after the session ends and again the next morning. Recruiters see which scores are missing on the candidate’s task without sending a single email.',
      },
      {
        title: 'A review the security team could sign off',
        text: 'Brightmoor’s security team reviewed the data processing addendum, the roles and the audit trail before rollout. Interviewers are members; hiring managers who only read feedback are guests.',
      },
    ],
    products: [
      { slug: 'meet', how: 'Interview rooms with the question bank, shared code editor and whiteboard.' },
      { slug: 'automations', how: 'Feedback reminders after every interview, and a nudge the next morning.' },
      { slug: 'team-tasks', how: 'One task per candidate, with scores and the decision in one place.' },
      { slug: 'calendar', how: 'Interview loops scheduled in each interviewer’s and candidate’s own zone.' },
      { slug: 'people', how: 'Interviewer availability and load, so nobody runs five loops in a week.' },
      { slug: 'assistant', how: 'Drafts a short summary of the panel’s written feedback for the debrief.' },
    ],
    results: [
      { value: '5 h', label: 'median time from interview to feedback, down from three days' },
      { value: '19%', label: 'more offers accepted in the first two quarters' },
      { value: '100%', label: 'of loops for a role now use the same kit' },
      { value: '4 wks', label: 'from security review to every interviewer onboarded' },
    ],
    outcome: [
      'Brightmoor tracked feedback time across 410 interviews in the two quarters after rollout. The median time from the end of an interview to submitted feedback fell from about three days to five hours, and 80% of feedback now arrives the same day.',
      'Offer acceptance rose by 19% over the same period. The talent team credits faster decisions above all: candidates now usually hear back within two working days of their final interview.',
      'Every loop for a role now uses the same kit, which has made debriefs shorter and, interviewers say, fairer to candidates.',
    ],
    next: 'The team is extending the same kits to its support and data roles, and adding a short candidate survey after each loop.',
    quote: {
      text: 'Speed matters in hiring, and our process was slow for reasons that had nothing to do with the candidates. Same-day feedback is now normal, and our panels compare people on the same questions.',
      name: 'Marisol Etxeberria',
      role: 'Head of talent acquisition, Brightmoor Health',
    },
    secondQuote: {
      text: 'As an interviewer I open one link and everything is there: the questions, the editor, the scoring notes. Writing feedback takes five minutes because the reminder catches me while it is still fresh.',
      name: 'Desmond Achterberg',
      role: 'Staff engineer and interviewer, Brightmoor Health',
    },
  },
]

export const FEATURED_STORY = 'tidewell'

export function storyBySlug(slug: string | undefined) {
  return STORIES.find((s) => s.slug === slug)
}

export function segmentById(id: SegmentId) {
  return SEGMENTS.find((s) => s.id === id)!
}

/** The products a story uses, resolved to their site entries, in the story’s order. */
export function storyProducts(story: CustomerStory): (ProductLink & { how: string })[] {
  return story.products.flatMap((p) => {
    const product = productBySlug(p.slug)
    return product ? [{ ...product, how: p.how }] : []
  })
}

/** Other stories to read next: shared products count most, then the newest. */
export function relatedStories(slug: string, count = 3) {
  const self = storyBySlug(slug)
  const others = STORIES.filter((s) => s.slug !== slug)
  if (!self) return others.slice(0, count)
  const mine = new Set(self.products.map((p) => p.slug))
  const overlap = (s: CustomerStory) => s.products.filter((p) => mine.has(p.slug)).length
  return [...others].sort((a, b) => overlap(b) - overlap(a) || b.published.localeCompare(a.published)).slice(0, count)
}

/** "October 6, 2026" from an ISO date, without shifting the day across time zones. */
export function formatDay(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  return `${months[(m ?? 1) - 1]} ${d}, ${y}`
}
