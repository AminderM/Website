// Site-wide copy: navigation, footer, contact details, and the tool registry.
// Wording comes from "integratedtech.ca Website Copy Rewrite". Edit copy here, not in components.

export type Status = 'Live' | 'Beta' | 'Coming soon';
export type Access = 'Free' | 'Free, 10 a month' | 'Contact us';

export const SITE_URL = 'https://integratedtech.ca';

export const nav = {
  links: [
    { label: 'Free tools', to: '/free-tools' },
    { label: 'Agentic AI', to: '/#agents' },
    { label: 'TMS', to: '/product' },
    { label: 'Regulations', to: '/regulations' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ],
  signIn: 'Sign in',
  myTools: 'My tools',
  bookDemo: 'Book a demo',
  menu: 'Menu',
};

export const contact = {
  demoEmail: 'demo@integratedtech.ca',
  feedbackEmail: 'feedback@integratedtech.ca',
  careersEmail: 'careers@integratedtech.ca',
  phone: '647-784-4618',
  phoneHref: 'tel:+16477844618',
  office: ['King Street', 'Toronto, ON'], // [CONFIRM] still current
  responseTime: 'We reply within one business day.',
};

export interface Tool {
  n: string;
  name: string;
  /** Short card copy */
  copy: string;
  access: Access;
  /** Logged-in tool route */
  appPath: string;
  /** Public landing page under /free-tools, if one exists */
  slug?: string;
}

// The nine tools. "Free" labels follow the design and copy doc.
// [CONFIRM] Invoice Generator access: the app currently unlocks it on paid plans only.
export const tools: Tool[] = [
  { n: '01', name: 'IFTA Calculator', slug: 'ifta-calculator', appPath: '/ifta-calculator', access: 'Free',
    copy: 'Upload trips and fuel and get a quarterly report by jurisdiction. Drop an EFS or Comdata export and the columns map themselves.' },
  { n: '02', name: 'Fuel Surcharge', slug: 'fuel-surcharge-calculator', appPath: '/fuel-surcharge', access: 'Free',
    copy: 'Work out a surcharge by percentage or cents per mile against your base fuel price, in seconds.' },
  { n: '03', name: 'BOL Generator', slug: 'bol-generator', appPath: '/bol-generator', access: 'Free, 10 a month',
    copy: 'A clean straight bill of lading with live preview, ready to print and sign.' },
  { n: '04', name: 'Invoice Generator', slug: 'freight-invoice-generator', appPath: '/invoice-generator', access: 'Free',
    copy: 'Drop a PDF or photo, or paste the text. AI fills the invoice: linehaul, detention, lumper, TONU.' },
  { n: '05', name: 'Freight Calculator', slug: 'freight-rate-calculator', appPath: '/freight-calculator', access: 'Free',
    copy: 'Quote a load: rate per mile, fuel, stops, accessorials and margin, with a route map for Canada and the US.' },
  { n: '06', name: 'Letterhead Generator', slug: 'letterhead-generator', appPath: '/letterhead', access: 'Free',
    copy: 'Seven templates, your logo and colours, downloaded as PDF or Word.' },
  { n: '07', name: 'e-Signature', appPath: '/e-signature', access: 'Contact us',
    copy: 'Sign and initial any PDF in your browser.' },
  { n: '08', name: 'PDF to Word', appPath: '/pdf-to-word', access: 'Contact us',
    copy: 'Turn a PDF into an editable Word file.' },
  { n: '09', name: 'Word to PDF', appPath: '/word-to-pdf', access: 'Contact us',
    copy: 'Turn a Word file into a clean PDF.' },
];

export const toolHref = (t: Tool) => (t.slug ? `/free-tools/${t.slug}` : '/contact');

export const footer = {
  tagline: 'Trucking software for carriers, fleets and brokers in Canada and the US.',
  columns: [
    {
      title: 'Product',
      links: [
        { label: 'TMS', to: '/product' },
        { label: 'Agentic AI', to: '/product#agents' },
        { label: 'Mobile apps', to: '/product#apps' },
        { label: 'Regulations', to: '/regulations' },
        { label: 'Contact sales', to: '/contact' },
      ],
    },
    {
      title: 'Free tools',
      links: [
        { label: 'All free tools', to: '/free-tools' },
        ...tools.filter(t => t.slug).map(t => ({ label: t.name, to: `/free-tools/${t.slug}` })),
        { label: 'OSOW state rules map', to: '/free-tools/osow-map' },
        { label: 'North America truck rules', to: '/free-tools/north-america-truck-rules' },
        { label: 'Canada trucking rules', to: '/free-tools/canada-trucking-rules' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About', to: '/about' },
        { label: 'Blog', to: '/blog' },
        { label: 'Use cases', to: '/use-cases' },
        { label: 'Contact', to: '/contact' },
      ],
    },
    // Legal (Privacy, Terms) goes here once those pages exist.
  ],
  legalName: 'Integrated Supply Chain Solutions',
  domain: 'integratedtech.ca',
};
