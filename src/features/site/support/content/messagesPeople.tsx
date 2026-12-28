import { ArticleLink, Keys, Note, Path, To } from './parts'
import type { HelpArticle } from './types'

export const MESSAGES_PEOPLE: HelpArticle[] = [
  {
    slug: 'channels-and-direct-messages',
    category: 'messages-and-people',
    title: 'Use channels, direct messages and mentions',
    summary: 'Create channels, start direct and group conversations, mention people, react, edit your messages and start a call.',
    updated: '2026-10-05',
    popular: true,
    keywords: 'chat messages channel dm direct message group mention @ reaction emoji edit delete call alerts unread',
    related: ['availability-and-status', 'people-directory-and-workload', 'create-and-schedule-rooms'],
    body: (
      <>
        <p>
          <To to="/app/messages">Messages</To> has channels for topics the whole team follows and direct messages for one person or a small group.
          Unread conversations are counted in the sidebar.
        </p>

        <h2 id="channels">Create a channel</h2>
        <ol>
          <li>
            Select <strong>Create channel</strong>.
          </li>
          <li>
            Enter a <strong>Name</strong> of up to 40 lowercase letters, numbers, dashes or underscores. Daylinka shows how it will look, such as
            #design-reviews.
          </li>
          <li>
            Add a <strong>Topic</strong> so people know what belongs there, then create it.
          </li>
        </ol>
        <p>
          Every channel is open to everyone in the workspace. The <strong>#alerts</strong> channel is a system channel where bots post failures.
        </p>

        <h2 id="direct">Start a direct or group conversation</h2>
        <ol>
          <li>
            Select <strong>New message</strong>.
          </li>
          <li>Search by name, job title or department and pick one person, or several for a group conversation.</li>
          <li>
            Select <strong>Start conversation</strong>, or <strong>Message 3 people</strong> for a group.
          </li>
        </ol>
        <p>
          To find a conversation later, type part of its name in <strong>Find a conversation</strong>.
        </p>

        <h2 id="writing">Write, mention and link</h2>
        <ul>
          <li>
            <Keys keys={['Enter']} /> sends and <Keys keys={['Shift', 'Enter']} /> starts a new line.
          </li>
          <li>
            Type <Keys keys={['@']} /> to mention someone. Daylinka suggests up to six people as you type.
          </li>
          <li>Team task keys such as KAI-142 turn into links to the task, and web addresses become clickable.</li>
          <li>When someone is typing, you’ll see it under the conversation.</li>
        </ul>

        <h2 id="reactions">React, edit and delete</h2>
        <p>
          Hover over a message, or focus it with the keyboard, to see <strong>Add reaction</strong>. On your own messages you’ll also find{' '}
          <strong>Edit message</strong> and <strong>Delete message</strong>. Edited messages are marked “(edited)”. A “New messages” line shows where
          you left off.
        </p>

        <h2 id="calls">Start a call</h2>
        <p>
          In a direct conversation, select <strong>Start a call</strong>. Daylinka creates a meeting room, posts “Started a call. Join when you can.” with
          a <strong>Join the call</strong> button, and takes you into the room.
        </p>

        <h2 id="not-yet">What Messages doesn’t do yet</h2>
        <p>
          Threads, file attachments, pinned messages, private channels and searching inside message text aren’t available in this version. Messages
          reach other devices live when your workspace uses the Daylinka server; without it, they stay in this browser.
        </p>
      </>
    ),
  },
  {
    slug: 'availability-and-status',
    category: 'messages-and-people',
    title: 'Set your availability and status message',
    summary: 'Tell your team whether you’re online, busy or away, add a short status, and see everyone’s local time.',
    updated: '2026-09-02',
    keywords: 'status availability online busy away offline presence status message vacation out sick local time',
    related: ['channels-and-direct-messages', 'people-directory-and-workload', 'change-your-time-zone'],
    body: (
      <>
        <p>Your availability and status message show next to your name across Daylinka, so teammates know when to expect a reply.</p>

        <h2 id="availability">Set your availability</h2>
        <ol>
          <li>
            Go to <To to="/app/team">People</To>. The <strong>Your status</strong> panel is at the top.
          </li>
          <li>
            Under <strong>Your availability</strong>, choose <strong>Online</strong>, <strong>Busy</strong>, <strong>Away</strong> or{' '}
            <strong>Offline</strong>.
          </li>
        </ol>
        <Note tone="info" title="Availability doesn’t change on its own.">
          Daylinka keeps the availability you choose until you change it, so switch to Away when you step out.
        </Note>

        <h2 id="status-message">Add a status message</h2>
        <p>
          Type up to 80 characters in <strong>Status message</strong> and select <strong>Save</strong>, or pick a preset: “In a meeting”, “Focusing,
          replies later”, “Out sick”, “On vacation” or “Commuting”. Select <strong>Clear message</strong> to remove it.
        </p>

        <h2 id="where">Where people see it</h2>
        <ul>
          <li>In the header of a direct conversation in Messages, with your local time</li>
          <li>In the People directory, where the availability filter uses it</li>
          <li>
            In the assistant, when someone asks “Who’s online on my team?”
          </li>
        </ul>

        <h2 id="local-time">Local time across the team</h2>
        <p>
          The directory shows each person’s local time and how far ahead or behind you they are, such as “3 h ahead” or “Same time as you”. It uses
          the time zone on each person’s profile. Your own times in Daylinka follow your display time zone, set in{' '}
          <Path items={['Settings', 'Profile and notifications', 'Time zone']} />. See <ArticleLink slug="change-your-time-zone">Change your display
          time zone</ArticleLink>.
        </p>
      </>
    ),
  },
  {
    slug: 'people-directory-and-workload',
    category: 'messages-and-people',
    title: 'Manage the people directory, reporting lines and workload',
    summary: 'Add people, set managers and capacity, read the org chart and spot who has too much on this week.',
    updated: '2026-09-30',
    keywords: 'people directory team members add person remove org chart reporting lines manager capacity workload over capacity skills department',
    related: ['assign-and-track-team-tasks', 'invite-people-and-manage-roles', 'availability-and-status'],
    body: (
      <>
        <p>
          <To to="/app/team">People</To> is your team’s directory: who’s who, who reports to whom, where they are and how much work they’re carrying
          this week.
        </p>

        <h2 id="directory">Find people</h2>
        <p>
          The <strong>Directory</strong> tab lists everyone with their role, local time, access, workload and skills. Search by name, title or skill,
          filter by department or availability, and turn on <strong>Group by department</strong> for larger teams. Select anyone to open their
          profile.
        </p>

        <h2 id="add">Add a person</h2>
        <ol>
          <li>
            Select <strong>Add person</strong>.
          </li>
          <li>
            Fill in <strong>Full name</strong>, <strong>Email</strong> (each email can only be used once), <strong>Job title</strong> and{' '}
            <strong>Department</strong>.
          </li>
          <li>
            Choose their <strong>Access</strong> and <strong>Manager</strong>.
          </li>
          <li>
            Set <strong>Capacity in hours per week</strong> (1 to 80) and their <strong>Time zone</strong>, then save.
          </li>
        </ol>
        <p>
          You can add skills afterwards with <strong>Edit profile</strong>. New people show as Offline until they set their own availability.
        </p>
        <Note tone="info" title="Adding someone here doesn’t create a sign-in.">
          The directory describes your team. To let someone sign in to a workspace on the Daylinka server, send them an invite link from{' '}
          <Path items={['Settings', 'Server and sync']} />. See <ArticleLink slug="invite-people-and-manage-roles">Invite people and manage roles</ArticleLink>.
        </Note>

        <h2 id="profile">Profiles</h2>
        <p>
          A profile shows contact details, manager, time zone, capacity, skills, direct reports, open tasks and recent daily reports. Use{' '}
          <strong>Message</strong>, <strong>Call</strong> or <strong>Assign task</strong> to act from there.
        </p>

        <h2 id="reporting-lines">Reporting lines</h2>
        <p>
          The <strong>Reporting lines</strong> tab draws your org chart from each person’s manager. To change it, open the person’s profile and pick a
          different manager. Daylinka won’t let you create a loop, such as two people managing each other.
        </p>

        <h2 id="workload">Workload this week</h2>
        <p>
          The <strong>Workload this week</strong> chart adds up the estimated hours of each person’s open tasks that are due by Sunday or have no due
          date, leaving out the backlog, and compares them with their weekly capacity. Anyone above capacity is listed as over capacity, so you can
          move work before it slips. See <ArticleLink slug="assign-and-track-team-tasks">Assign and track team tasks</ArticleLink> to reassign by
          dragging.
        </p>

        <h2 id="remove">Remove someone</h2>
        <p>
          Open their profile and select <strong>Remove from team</strong>, then <strong>Remove person</strong>. Their open tasks become unassigned
          and their past messages stay. You can’t remove yourself.
        </p>
      </>
    ),
  },
]
