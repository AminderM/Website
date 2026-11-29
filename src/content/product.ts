// Product page copy. Source: copy doc "Product page" + "Agentic AI workflows" + "Pricing".
//
// STATUS LABELS: anything not yet confirmed as live for customers is marked
// 'Coming soon' so nobody books a demo for something that doesn't exist.
// Flip a value to 'Live' or 'Beta' here once Aminder confirms it. [CONFIRM]
import type { Status } from './site';

export const productSeo = {
  title: 'Trucking TMS, Driver App and Free Tools | Integra AI',
  description:
    "See Integra AI's trucking TMS with route optimization and automated driver pay, our free IFTA, BOL and invoice tools, and the Vault and driver apps. Book a demo.",
};

export const header = {
  eyebrow: 'The Integra platform',
  headline: 'Everything a carrier needs, in one login',
  lead: 'Start with free tools that do one job well. Add the apps for your drivers. Run it all on the TMS when you’re ready.',
};

export type ProductTab = 'tms' | 'tools' | 'apps' | 'integrations';

export const switcher: { id: ProductTab; label: string }[] = [
  { id: 'tms', label: 'TMS' },
  { id: 'tools', label: 'Free tools' },
  { id: 'apps', label: 'Mobile apps' },
  { id: 'integrations', label: 'Integrations' },
];

export const tmsSection = {
  headline: 'Dispatch, drivers and dollars in one system',
  lead: 'Integra TMS replaces the spreadsheets, group chats and paper manifests with one system your whole team works in. Each department gets its own workspace, and admins decide who sees what.',
  features: [
    { name: 'Workspaces', copy: 'Dispatch, fleet management, HR, accounting, safety and compliance, and sales, each in its own workspace.', status: 'Coming soon' as Status },
    { name: 'Role-based access', copy: 'Give a dispatcher, accountant or salesperson exactly the screens they need, nothing more.', status: 'Coming soon' as Status },
    { name: 'Manifest route optimization', copy: 'Upload the day’s delivery manifest. Integra builds the best route and sends it to the driver app.', status: 'Coming soon' as Status },
    { name: 'Rate cards and driver pay', copy: 'Set pay and billing rates by FSA. Driver pay and company billing calculate from the same delivery data.', status: 'Coming soon' as Status },
    { name: 'Pay statements', copy: 'Itemized driver pay statements generated from completed work.', status: 'Coming soon' as Status },
    { name: 'Rate con and quote builder', copy: 'Build quotes and rate confirmations in seconds with your carrier and load details filled in.', status: 'Coming soon' as Status },
    { name: 'AI that reads your paperwork', copy: 'Invoices, fuel receipts and rate cons are read by AI and turned into data you can use.', status: 'Live' as Status },
    { name: 'AI assistant', copy: 'Ask about your operation in plain English.', status: 'Coming soon' as Status },
  ],
  cta: { text: 'See it run on your own manifest. Book a 30-minute demo.', label: 'Book a demo', to: '/contact' },
};

export const toolsSection = {
  headline: 'Free tools that do the job',
  // [CONFIRM] add "Everything you make is saved to your history." once history is free.
  lead: 'Nine tools built for trucking paperwork. Make an account, use the tool, download the file.',
  columns: ['Tool', 'Access', 'What it does'],
  details: {
    'IFTA Calculator': 'Quarterly IFTA by jurisdiction. Upload trips and fuel, or drop an EFS or Comdata export. AI receipt scanning and Excel export available on request.',
    'Fuel Surcharge': 'Surcharge by percentage or cents per mile against your base fuel price.',
    'BOL Generator': 'Straight bill of lading with live preview, hazmat and accessorial checkboxes, three signature lines.',
    'Invoice Generator': 'Freight invoices with linehaul, fuel, detention, lumper, TONU and stop-off lines. AI reads a PDF or photo and fills the fields.',
    'Freight Calculator': 'Quote a load: rate per mile, fuel, stops, accessorials and margin, with a route map for Canada and the US.',
    'Letterhead Generator': 'Seven templates, your logo and colours, downloaded as PDF or Word.',
    'e-Signature': 'Sign and initial any PDF in your browser.',
    'PDF to Word': 'Turn a PDF into an editable Word file.',
    'Word to PDF': 'Turn a Word file into a clean PDF.',
  } as Record<string, string>,
  link: { label: 'Browse the free tools →', to: '/free-tools' },
};

export const appsSection = {
  headline: 'Your business in your pocket',
  apps: [
    {
      code: 'APP-01', name: 'Vault', audience: 'For owner-operators', status: 'Coming soon' as Status,
      copy: 'Track loads, log expenses, send invoices and see your profit and loss. Store every BOL, receipt and permit in one secure vault. iOS and Android.',
    },
    {
      code: 'APP-02', name: 'Integra Driver', audience: 'For drivers', status: 'Coming soon' as Status,
      copy: 'The day’s route on the driver’s phone. Swipe to deliver or skip, with loud, clear alerts built for the cab. Connects to Integra TMS.',
    },
  ],
};

export const integrationsSection = {
  headline: 'Works with the tools you already use',
  lead: 'Connect your ELD and your data flows into Integra.',
  items: [
    { name: 'EFS fuel card exports', kind: 'Fuel cards', status: 'Live' as Status },
    { name: 'Comdata fuel card exports', kind: 'Fuel cards', status: 'Live' as Status },
    { name: 'Samsara', kind: 'ELD', status: 'Coming soon' as Status },
    { name: 'Motive', kind: 'ELD', status: 'Coming soon' as Status },
    { name: 'Geotab', kind: 'ELD', status: 'Coming soon' as Status },
    { name: 'PeopleNet', kind: 'ELD', status: 'Coming soon' as Status },
  ],
};

export const agenticSection = {
  eyebrow: 'Agentic AI',
  headline: ['Your operation,', 'run by agents'],
  headlineAccent: 'you control',
  lead:
    'Most "AI" in trucking software is a chatbot bolted on the side. Integra’s agents work inside every workspace and hand work to each other, the way your best dispatcher and bookkeeper would. They prepare the work; your people approve it.',
  flowLabel: 'How a day’s work flows through Integra',
  flow: [
    { agent: 'Document agent', title: 'Manifest in', copy: 'Upload the day’s manifest or load. The document agent reads it and creates the stops. No retyping.' },
    { agent: 'Dispatch agent', title: 'Routes out', copy: 'The dispatch agent builds optimized routes and sends them to each driver’s phone.' },
    { agent: 'Driver app', title: 'Drivers deliver', copy: 'Drivers swipe to deliver or skip. Every swipe updates dispatch, and skipped stops are flagged for re-routing.' },
    { agent: 'Accounting agent', title: 'Pay and billing prepared', copy: 'As stops close, the accounting agent applies your FSA rate cards to driver pay and company billing.' },
    { agent: 'Accounting agent', title: 'Ready for approval', copy: 'Invoices and pay statements wait as drafts for your approval, then go out.' },
    { agent: 'Compliance agent', title: 'Compliance kept up', copy: 'Trips and fuel feed the IFTA report, and receipts are read by AI as they come in.' },
  ],
  agentsCaption: 'The agents',
  agentColumns: ['Agent', 'Workspace', 'What it does', 'Status'],
  agents: [
    { name: 'Document agent', workspace: 'All', does: 'Reads BOLs, invoices, rate cons and fuel receipts and turns them into data', status: 'Live' as Status, note: 'Invoices and fuel receipts' },
    { name: 'Dispatch agent', workspace: 'Dispatch', does: 'Turns manifests into optimized routes, assigns drivers, flags late or skipped stops', status: 'Coming soon' as Status },
    { name: 'Accounting agent', workspace: 'Accounting', does: 'Calculates driver pay and company billing from rate cards, drafts invoices and pay statements', status: 'Coming soon' as Status },
    { name: 'Compliance agent', workspace: 'Safety and compliance', does: 'Builds IFTA from trip and fuel data, tracks document expiry dates', status: 'Coming soon' as Status },
    { name: 'Sales agent', workspace: 'Sales', does: 'Follows up with shippers and books calls', status: 'Coming soon' as Status },
    { name: 'Assistant', workspace: 'All', does: 'Answers questions across workspaces, e.g. "Which routes ran late this week?"', status: 'Coming soon' as Status },
  ],
  // Trust copy. "Your data isn't used to train public AI models" is held back until confirmed against the AI provider terms.
  controls: [
    { title: 'You approve the money', copy: 'Agents prepare; people approve anything that pays a driver, bills a customer or sends a message.' },
    { title: 'Admins set the rules', copy: 'Choose which agents run in which workspace, and who can sign off on their work.' },
    { title: 'Every action logged', copy: 'See what each agent did and why, line by line.' },
  ],
  cta: { text: 'Watch the agents run a day of your deliveries.', label: 'Book a demo', to: '/contact' },
};

export const pricing = {
  eyebrow: 'Pricing',
  headline: 'Pricing that fits your operation',
  body: 'Every carrier runs differently, so we price around your fleet, your drivers and the tools you use. Tell us about your operation and we’ll put together a plan.',
  button: { label: 'Contact us', to: '/contact' },
  note: 'The free tools stay free. No credit card needed.',
};
