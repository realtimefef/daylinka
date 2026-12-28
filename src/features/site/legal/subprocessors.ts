/** Service providers that may process customer personal data, shown on the DPA and privacy policy. */
export interface Subprocessor {
  name: string
  purpose: string
  data: string
  location: string
  when: string
}

export const SUBPROCESSORS: Subprocessor[] = [
  {
    name: 'Render',
    purpose: 'Hosting: runs the web app, the API and the realtime connection, and stores the database on a persistent disk with daily snapshots.',
    data: 'All customer data held on the server: accounts, sessions, workspace and private documents, invites and audit events.',
    location: 'The hosting region chosen for the deployment.',
    when: 'Always, for every hosted workspace.',
  },
  {
    name: 'Anthropic',
    purpose: 'Generates the assistant’s replies.',
    data: 'The messages you send to the assistant, the conversation so far and a compact snapshot of your workspace that the request includes.',
    location: 'May be outside the deployment region.',
    when: 'Only when the service operator has switched on the assistant model. Otherwise the assistant answers inside your browser and nothing is sent.',
  },
  {
    name: 'Email delivery provider',
    purpose: 'Sends invite emails and notifications by email.',
    data: 'Recipient name and email address, and the content of the email.',
    location: 'Named here before it is switched on.',
    when: 'Only once email delivery is configured for the deployment. Until then, no email provider receives any data.',
  },
]
