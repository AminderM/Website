// Home page copy. Source: design "Integra AI Website Redesign" + copy doc.

export const homeSeo = {
  title: 'Integra AI | Trucking TMS and Free IFTA, BOL and Invoice Tools',
  description:
    'Free IFTA, fuel surcharge, BOL and invoice tools for carriers in Canada and the US, plus an AI-powered TMS for dispatch, driver pay and routing. Start free.',
};

export const hero = {
  badge: 'Built for carriers in Canada and the US',
  headline: ['Less paperwork.', 'More miles.'],
  lead:
    'Integra AI does the admin trucking runs on: IFTA reports, BOLs, invoices, fuel surcharges and driver pay. Start with the free tools, then run your whole operation in one TMS.',
  primary: { label: 'Try the free tools', to: '/free-tools' },
  secondary: { label: 'Book a TMS demo', to: '/contact' },
  note: 'The free tools stay free. No credit card.',
};

export type ChipKind = 'done' | 'approve';

export const consoleData = {
  title: 'Agent console · Mon 06:00',
  running: 'Running',
  rows: [
    { t: '06:00', agent: 'Document', msg: 'Read manifest MTL-1129 · 142 stops created', status: 'Done', chip: 'done' as ChipKind },
    { t: '06:03', agent: 'Dispatch', msg: 'Built 6 routes from Laval depot, sent to driver app', status: 'Done', chip: 'done' as ChipKind },
    { t: '06:04', agent: 'Document', msg: 'Read 3 fuel receipts · Petro-Canada, Esso', status: 'Done', chip: 'done' as ChipKind },
    { t: '11:42', agent: 'Dispatch', msg: 'Route 4: 2 stops skipped, re-sequenced', status: 'Done', chip: 'done' as ChipKind },
    { t: '18:15', agent: 'Accounting', msg: 'Driver pay calculated from FSA rate cards', status: 'Approve', chip: 'approve' as ChipKind },
    { t: '18:16', agent: 'Accounting', msg: 'Invoice drafted for today’s deliveries', status: 'Approve', chip: 'approve' as ChipKind },
  ],
  footer: '2 items waiting for your approval',
  review: 'Review',
  caption: 'Product preview · illustrative data',
};

// [CONFIRM] "Web + app" depends on the Vault and driver apps being in the stores.
export const facts = [
  { value: '9', label: 'Trucking tools, live today' },
  { value: 'US + CA', label: 'States and provinces covered' },
  { value: 'AI', label: 'Reads receipts and invoices' },
  { value: 'Web + app', label: 'Office, cab and pocket' },
];

export const freeTools = {
  eyebrow: '01 / Free tools',
  headline: ['The paperwork,', 'done in minutes'],
  lead: 'No setup, no sales call. Make an account, use the tool, download the PDF.',
  allLink: { label: 'See all 9 tools →', to: '/free-tools' },
  cta: 'Use it free →',
  count: 4, // first four tools from the registry
};

export const agents = {
  eyebrow: '02 / Agentic AI',
  headline: ['Your operation,', 'run by agents'],
  headlineAccent: 'you control',
  lead:
    'Most "AI" in trucking software is a chatbot bolted on the side. Integra’s agents work inside every workspace and hand work to each other, the way your best dispatcher and bookkeeper would. They prepare the work; your people approve it.',
  flowLabel: 'One day’s work, from manifest to paycheque',
  flow: [
    { agent: 'Document agent', title: 'Manifest in', copy: 'Upload the day’s manifest. Stops are created for you. No retyping.' },
    { agent: 'Dispatch agent', title: 'Routes out', copy: 'Optimized routes go straight to each driver’s phone.' },
    { agent: 'Driver app', title: 'Drivers deliver', copy: 'Swipe to deliver or skip. Dispatch sees every stop as it happens.' },
    { agent: 'Accounting agent', title: 'Pay prepared', copy: 'FSA rate cards turn completed stops into driver pay and company billing.' },
    { agent: 'Accounting agent', title: 'You approve', copy: 'Invoices and pay statements wait for your sign-off, then go out.' },
    { agent: 'Compliance agent', title: 'IFTA kept up', copy: 'Trips and fuel feed the quarterly report as the miles roll in.' },
  ],
  controls: [
    { title: 'You approve the money', copy: 'Agents prepare; people approve anything that pays a driver, bills a customer or sends a message.' },
    { title: 'Admins set the rules', copy: 'Choose which agents run in which workspace, and who can sign off on their work.' },
    { title: 'Every action logged', copy: 'See what each agent did and why, line by line, like the console above.' },
  ],
};

export const audiences = {
  eyebrow: '03 / Who it’s for',
  headline: 'One truck or a hundred',
  items: [
    { tag: '1 truck', name: 'Owner-operators', copy: 'Get paid faster and keep your paperwork in one place. Invoices, BOLs, IFTA and expenses, from your phone or laptop.' },
    { tag: '5 to 100+ trucks', name: 'Fleets and last-mile', copy: 'Upload the day’s manifest, optimize the route and push it to your drivers. Pay calculates itself from your rate cards.' },
    { tag: 'Office teams', name: 'Brokers and dispatchers', copy: 'Build quotes and rate cons in seconds, and give every team member a workspace that shows only what their role needs.' },
  ],
};

export const tms = {
  eyebrow: '04 / Integra TMS',
  headline: 'Dispatch, drivers and dollars in one system',
  lead: 'Replace the spreadsheets, group chats and paper manifests. Every department gets its own workspace, and admins decide who sees what.',
  button: { label: 'See it on your manifest', to: '/contact' },
  workspaces: [
    { code: 'WS-01', name: 'Dispatch', copy: 'Manifests, routes, drivers and live stop status.' },
    { code: 'WS-02', name: 'Fleet', copy: 'Trucks, trailers and who is driving what.' },
    { code: 'WS-03', name: 'Accounting', copy: 'Rate cards, driver pay, invoices and statements.' },
    { code: 'WS-04', name: 'Safety & compliance', copy: 'IFTA, documents and expiry dates.' },
    { code: 'WS-05', name: 'HR', copy: 'Driver records and onboarding.' },
    { code: 'WS-06', name: 'Sales', copy: 'Shippers, quotes and follow-ups.' },
  ],
};

export const why = {
  heading: 'Why Integra',
  items: [
    { title: 'Built in Canada, for both sides of the border', copy: 'IFTA for US states and Canadian provinces, metric and imperial, CAD and USD.' },
    { title: 'Built by people who run trucks', copy: 'Every tool comes from a real problem on a real route.' },
    { title: 'Start free, grow into it', copy: 'Use the tools today. Move up to the TMS when your operation needs it.' },
    { title: 'Real people answer', copy: 'Human support Monday to Saturday, AI support around the clock.' },
  ],
};

export const ctaPanel = {
  pricing: {
    eyebrow: 'Pricing',
    headline: 'Pricing that fits your operation',
    body: 'Every carrier runs differently, so we price around your fleet, your drivers and the tools you use. Tell us about your operation and we’ll put together a plan.',
    button: { label: 'Contact us', to: '/contact' },
  },
  start: {
    eyebrow: 'Get started',
    headline: 'Try it on this quarter’s IFTA',
    body: 'Bring your trip sheet and fuel receipts. You’ll have a report before your coffee’s cold.',
    primary: { label: 'Start free', to: '/signup' },
    secondary: { label: 'Book a TMS demo', to: '/contact' },
  },
};
