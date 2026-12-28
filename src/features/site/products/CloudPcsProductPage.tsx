import { Activity, AppWindow, Camera, ClipboardCopy, FolderUp, Gauge, Globe, MonitorSmartphone, Volume2 } from 'lucide-react'
import { PC_PLANS } from '@/store/computeCatalog'
import { Callout, ComparisonTable, CTABand, FAQ, FeatureGrid, PageHero, RelatedLinks, Section, Spotlight, Steps } from '../blocks'
import { usePageMeta } from '../usePageMeta'
import { HeroActions, productCrumbs, worksWith } from './visuals/compute/links'
import { DesktopMock } from './visuals/compute/pcs/DesktopMock'
import { CreateMock } from './visuals/compute/pcs/CreateMock'
import { PowerMock } from './visuals/compute/pcs/PowerMock'
import { SnapshotsMock } from './visuals/compute/pcs/SnapshotsMock'
import { SharingMock } from './visuals/compute/pcs/SharingMock'
import { CostEstimator } from './visuals/compute/pcs/CostEstimator'
import { Profiles } from './visuals/compute/pcs/Profiles'
import { breakdown, monthly, planById, usd } from './visuals/compute/pcs/pricing'

const starter = planById('starter')
const pro = planById('pro')
const proWeekdays = breakdown(pro, 'weekdays')

const features = [
  { icon: AppWindow, title: 'Apps that come with it', text: 'Every desktop has files, a terminal, a text editor, a system monitor and a browser, ready the first time you connect.' },
  { icon: ClipboardCopy, title: 'Clipboard sync', text: 'Copy on your own computer and paste on the cloud PC, and the other way round. Turn it off for machines that hold sensitive work.' },
  { icon: FolderUp, title: 'File transfer', text: 'Drag files into the desktop window to upload them, without a shared drive or an email to yourself.' },
  { icon: Volume2, title: 'Audio', text: 'Hear the cloud PC through your browser, for video review, music software or a call on the remote machine.' },
  { icon: MonitorSmartphone, title: 'Multiple monitors and resolutions', text: 'Pick a resolution in the connection bar, or stretch the desktop across every screen you have.' },
  { icon: Camera, title: 'Snapshots', text: 'Save the whole disk under a name before an update, and restore it if the update goes wrong.' },
  { icon: Gauge, title: 'Resize when the work changes', text: 'Move between the four sizes. The machine restarts on the new size and billing follows right away.' },
  { icon: Globe, title: 'Eight regions', text: 'Regions are listed nearest first with an estimated round trip from your browser, so the desktop feels local.' },
  { icon: Activity, title: 'Usage and cost', text: 'See the hours each machine was on this month, its CPU and memory, and what it is on course to cost.' },
]

const faqs = [
  {
    q: 'Which operating systems can I run?',
    a: 'Windows 11 Pro, Ubuntu 24.04 Desktop, Debian 12 and Fedora Workstation 41. Choose one when you create the machine.',
  },
  {
    q: 'Do I need to install anything to connect?',
    a: 'No. The desktop opens in a browser tab. For each machine you decide whether clipboard sync, file transfer, audio and multiple monitors are allowed.',
  },
  {
    q: 'How is a cloud PC billed?',
    a: `Each size has an always-on monthly price, from ${usd(starter.price)} for ${starter.name}. The disk is billed all month, at 15% of that price. The rest is charged only for the hours the machine is on, so a ${pro.name} machine on weekdays from 08:00 to 20:00 comes to about ${usd(proWeekdays.total)} instead of ${usd(pro.price)}.`,
  },
  {
    q: 'Does it keep running when I close the tab?',
    a: 'An always-on machine stays powered whether or not anyone is connected. A scheduled machine starts and stops at the hours you set, and an auto-sleep machine sleeps after the idle time you choose and wakes when you connect.',
  },
  {
    q: 'Can I change the size later?',
    a: 'Yes. Pick a new size in the machine’s settings and it restarts with the new processors, memory and disk. If the new size has a smaller disk, take a snapshot first and make sure you use less than the new disk holds.',
  },
  {
    q: 'What is a snapshot?',
    a: 'A saved copy of the whole disk with a name you choose, like “Before driver update”. Restoring one puts the machine back exactly as it was at that moment.',
  },
  {
    q: 'Can teammates use my machine?',
    a: 'Yes. Every machine has an owner, who answers for it and its cost, and a list of people who can connect. They open it from their own Daylinka account, so nobody shares a password.',
  },
]

export default function CloudPcsProductPage() {
  usePageMeta(
    'Cloud PCs',
    'Windows 11 and Linux computers that stay on 24×7 or keep office hours, open in any browser, with snapshots, sharing and costs you can predict.',
  )
  return (
    <>
      <PageHero
        crumbs={productCrumbs('cloud-pcs')}
        title="A computer that stays on, in a browser tab"
        lead="Create a Windows 11 or Linux machine, choose how much power it needs and where it lives, and open its desktop from any browser. Keep it on around the clock, on office hours, or asleep until you connect."
        actions={<HeroActions slug="cloud-pcs" />}
        visual={<DesktopMock />}
      />

      <Section id="how-it-works" title="Set it up once, reach it from anywhere" intro="A cloud PC is a full desktop, not a remote shell. You pick the system and the size, Daylinka keeps it running the way you asked, and the desktop follows you to whichever computer you sit at.">
        <div className="flex flex-col gap-24 lg:gap-32">
          <Spotlight
            title="Choose the system, the size and the region"
            text="Start with Windows 11 or one of three Linux desktops. Pick from four sizes, from a light machine for scripts to a workstation with a 24 GB GPU, and a region from a list sorted by how close it is to you."
            points={['Prices shown next to each size before you create it', 'Estimated latency for every region', 'An owner set from the start, so cost has a name on it']}
            visual={<CreateMock />}
          />
          <Spotlight
            reverse
            title="Pay for the hours it’s on"
            text="Always on is for machines that must never stop. Scheduled hours start and shut down the machine on the days and times you choose. Auto-sleep waits for idle time, then sleeps until you connect again. The estimate updates as you change the settings."
            points={['Disk is billed all month, compute only while it runs', 'Overnight schedules are allowed, like 22:00 to 06:00', 'Idle time from 15 minutes to 2 hours before sleeping']}
            visual={<PowerMock />}
          />
          <Spotlight
            title="Snapshots before risky changes, resize when you outgrow it"
            text="Take a named snapshot before a driver update or a big install, and restore it if something breaks. When a project needs more power, resize: the machine restarts on the new size and keeps its files."
            points={['Snapshots keep their name, date and size', 'Resizing tells you before the disk would shrink', 'Usage and cost for the month, per machine']}
            visual={<SnapshotsMock />}
          />
          <Spotlight
            reverse
            title="Share a machine without sharing a password"
            text="Every cloud PC has an owner and a list of teammates who can open it. Access settings decide what a browser connection may do, so a machine that handles client files can have clipboard and file transfer switched off."
            points={['Owners answer for the machine and its cost', 'Teammates connect from their own accounts', 'Clipboard, files, audio and monitors set per machine']}
            visual={<SharingMock />}
          />
        </div>
      </Section>

      <Section id="features" tone="surface" title="What every cloud PC includes">
        <FeatureGrid items={features} />
      </Section>

      <Section
        id="pricing"
        title="Four sizes, three ways to run them"
        intro="Plan prices are for a machine that stays on all month. Scheduled hours and auto-sleep cost less because compute is only charged while the machine runs. Auto-sleep figures assume about six hours of use a day."
      >
        <ComparisonTable
          caption="Cloud PC sizes with hardware and monthly cost under each power mode"
          columns={PC_PLANS.map((p) => p.name)}
          rows={[
            { group: 'Hardware' },
            { label: 'Processors', values: PC_PLANS.map((p) => `${p.vcpu} vCPU`) },
            { label: 'Memory', values: PC_PLANS.map((p) => `${p.ramGb} GB`) },
            { label: 'Disk', values: PC_PLANS.map((p) => `${p.storageGb} GB`) },
            { label: 'Graphics', values: PC_PLANS.map((p) => p.gpu ?? false) },
            { group: 'Monthly cost' },
            { label: 'Always on', values: PC_PLANS.map((p) => usd(monthly(p, 'always'))) },
            { label: 'Weekdays, 08:00 to 20:00', values: PC_PLANS.map((p) => `About ${usd(monthly(p, 'weekdays'))}`) },
            { label: 'Auto-sleep after 30 idle minutes', values: PC_PLANS.map((p) => `About ${usd(monthly(p, 'sleep'))}`) },
          ]}
        />
        <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <CostEstimator />
          <div className="flex flex-col gap-4">
            <Callout title="Students get hours included">The Student plan includes 20 cloud PC hours each month, enough for a few lab sessions a week on an auto-sleep machine.</Callout>
            <Callout title="Private regions on Enterprise">Enterprise plans can keep cloud PCs in a private region and pin them to where your data must stay.</Callout>
          </div>
        </div>
      </Section>

      <Section id="who-uses-it" tone="dark" title="Machines people actually run" intro="Four set-ups from the demo workspace, with the size and power mode that suits each one.">
        <Profiles />
      </Section>

      <Section id="setup" tone="surface" title="Create a cloud PC">
        <Steps
          items={[
            { title: 'Pick the system', text: 'Windows 11, Ubuntu, Debian or Fedora. Give the machine a name and an owner.' },
            { title: 'Choose a size', text: 'From 2 vCPU and 4 GB for scripts up to 8 vCPU, 32 GB and a 24 GB GPU.' },
            { title: 'Set region and power', text: 'Take the nearest region, then choose always on, scheduled hours or auto-sleep.' },
            { title: 'Connect', text: 'Watch it set up, then open the desktop in a browser tab. Take a first snapshot once your tools are installed.' },
          ]}
        />
      </Section>

      <Section id="works-with" title="Works with the rest of Daylinka">
        <RelatedLinks
          items={worksWith('cloud-pcs', {
            'bot-runner': 'For a process rather than a desktop, run it as a bot with logs, restarts and alerts.',
            automations: 'Post in a channel or notify the owner whenever a cloud PC stops.',
            people: 'Owners and shared access come from your team directory.',
            assistant: 'Ask which machines are running right now and on which size.',
          })}
          columns={2}
        />
      </Section>

      <Section id="faq" tone="surface" title="Questions about cloud PCs" width="narrow">
        <FAQ items={faqs} />
      </Section>

      <CTABand title="Stop carrying your workstation around" text="Create a machine on the Student plan’s free hours, or open the demo and connect to a Windows desktop that’s already running." />
    </>
  )
}
