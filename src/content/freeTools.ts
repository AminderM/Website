// Public free-tool landing pages (/free-tools and /free-tools/<slug>).
// Template from the copy doc: H1 matching the search, one-line intro, "Use it free",
// three steps, what you get, FAQ written the way truckers search, links onward.
// The tools themselves stay behind login at their current routes.

export const hubSeo = {
  title: 'Free Trucking Tools: IFTA, BOL, Invoice and Fuel Surcharge | Integra AI',
  description:
    'Nine free trucking tools for carriers in Canada and the US: IFTA calculator, fuel surcharge calculator, BOL generator, freight invoices, rate quotes and letterhead. No credit card.',
};

export const hub = {
  eyebrow: 'Free tools',
  headline: 'Free tools that do the job',
  lead: 'Nine tools built for trucking paperwork. Make an account, use the tool, download the file. The free tools stay free. No credit card.',
  maps: [
    {
      tag: 'No account needed',
      title: 'OSOW state rules map',
      copy: 'Legal truck height, length and weight, escort triggers, superload thresholds and the permit office for all 50 states + DC. Hover, click, done.',
      cta: 'Open the map →',
      to: '/free-tools/osow-map',
    },
    {
      tag: 'US · Canada · Mexico',
      title: 'North America truck rules map',
      copy: 'All 96 states, provinces and territories on one map: legal height and width, escort triggers, speed limiters and permit offices. Compare up to three side by side.',
      cta: 'Open the map →',
      to: '/free-tools/north-america-truck-rules',
    },
    {
      tag: 'Canada',
      title: 'Canada trucking rules by province',
      copy: 'Size and weight, escorts, NSC registration, hours of service, ELDs, speed limiters, MELT, winter tires and spring thaw for all 13 provinces and territories.',
      cta: 'Open the map →',
      to: '/free-tools/canada-trucking-rules',
    },
  ],
  cardCta: 'Use it free →',
  contactCta: 'Talk to us →',
  next: {
    headline: 'Ready for more than paperwork?',
    body: 'Integra TMS runs dispatch, drivers and pay in one system, with AI agents that prepare the work for your team to approve.',
    primary: { label: 'See the TMS', to: '/product' },
    secondary: { label: 'Book a demo', to: '/contact' },
  },
};

export interface ToolPage {
  slug: string;
  seo: { title: string; description: string };
  eyebrow: string;
  h1: string;
  intro: string;
  button: string;
  steps: { title: string; copy: string }[];
  getHeading: string;
  get: string[];
  upgrade?: string;
  note?: string;
  faq: { q: string; a: string[] }[];
  next: { slug: string; label: string };
}

export const labels = {
  stepsHeading: 'How it works',
  faqHeading: 'Questions',
  nextTool: 'Next free tool',
  tmsLink: { label: 'See the full TMS →', to: '/product' },
  allTools: { label: 'All free tools →', to: '/free-tools' },
  signupNote: 'Free account. No credit card.',
};

export const toolPages: ToolPage[] = [
  {
    slug: 'ifta-calculator',
    seo: {
      title: 'Free IFTA Calculator for Canada and the US | Integra AI',
      description:
        'Calculate quarterly IFTA fuel tax for every US state and Canadian province. Upload trips and fuel receipts or an EFS or Comdata export. Free to start.',
    },
    eyebrow: 'Free IFTA calculator',
    h1: 'Free IFTA calculator for US states and Canadian provinces',
    intro: 'Upload your trips and fuel purchases and get your quarterly IFTA report, broken down by jurisdiction, with net tax due or credit.',
    button: 'Calculate my IFTA free',
    steps: [
      { title: 'Upload trips', copy: 'Use our Excel template or your own file and map the columns.' },
      { title: 'Add fuel', copy: 'Type it in, upload a spreadsheet, or drop your EFS or Comdata export.' },
      { title: 'Get the report', copy: 'Miles, gallons, MPG and tax by jurisdiction, plus a filing worksheet.' },
    ],
    getHeading: 'What you get',
    get: [
      'Miles and taxable miles for every jurisdiction you drove in',
      'Fuel purchased, fuel used and net taxable gallons',
      'Fleet MPG and tax due or credit per jurisdiction',
      'A filing worksheet you can copy onto your return',
    ],
    upgrade: 'Snap photos of fuel receipts and AI reads them for you. Export to Excel. Available on request.',
    note: 'Rates come from IFTA Inc. Always check them at iftach.org before you file.',
    faq: [
      { q: 'When are IFTA returns due?', a: ['Every quarter, on the last day of the month after the quarter ends: April 30, July 31, October 31 and January 31. If a due date falls on a weekend or holiday, check the deadline with your base jurisdiction.'] },
      { q: 'Do I need IFTA if I only drive in Canada?', a: ['If your qualified vehicle crosses a provincial border, yes. All ten provinces are IFTA members, along with the 48 contiguous US states. If you only drive inside one province, you don’t need IFTA. The three territories are not IFTA members.', 'A qualified vehicle has two axles and a gross weight over 26,000 lb (11,797 kg), or three or more axles, or runs in a combination over that weight.'] },
      { q: 'What records do I need to keep?', a: ['Trip records that show miles by jurisdiction (dates, routes, odometer or GPS readings) and fuel receipts that show the date, seller, quantity, fuel type and price. Keep them for four years from the due date or the date you filed, whichever is later.'] },
      { q: 'How is IFTA calculated?', a: ['Total miles divided by total gallons gives your fleet MPG. For each jurisdiction, taxable miles divided by MPG gives the fuel you used there. Multiply that by the jurisdiction’s tax rate and subtract the tax you already paid at the pump there. A positive result is tax due; a negative one is a credit.'] },
      { q: 'Can I import my EFS or Comdata fuel card data?', a: ['Yes. Drop your EFS or Comdata CSV export and the calculator detects the format and maps the columns for you.'] },
      { q: 'Is this calculator free?', a: ['Yes. Make a free account and run your quarterly report. Free reports handle up to 10 trips and 20 fuel receipts. AI receipt scanning and Excel export are available on request.'] },
    ],
    next: { slug: 'fuel-surcharge-calculator', label: 'Fuel surcharge calculator' },
  },
  {
    slug: 'fuel-surcharge-calculator',
    seo: {
      title: 'Free Fuel Surcharge Calculator for Trucking | Integra AI',
      description:
        'Work out a trucking fuel surcharge as a percentage of your rate or in cents per mile, from today’s fuel price and your base price. Free for carriers in Canada and the US.',
    },
    eyebrow: 'Free fuel surcharge calculator',
    h1: 'Free fuel surcharge calculator for trucking',
    intro: 'Work out a surcharge by percentage or cents per mile against your base fuel price, in seconds.',
    button: 'Calculate a surcharge free',
    steps: [
      { title: 'Enter fuel prices', copy: 'Today’s price per gallon and the base price built into your rate.' },
      { title: 'Add the load', copy: 'Your base freight rate, and the miles if you charge per mile.' },
      { title: 'Pick a method', copy: 'Percentage of rate or cents per mile. The surcharge and new total appear instantly.' },
    ],
    getHeading: 'What you get',
    get: [
      'Surcharge as a percentage of your freight rate',
      'Surcharge in cents per mile',
      'The surcharge amount in dollars',
      'Your total rate with the surcharge added',
    ],
    faq: [
      { q: 'What is a fuel surcharge?', a: ['An extra charge on top of the linehaul rate that covers the difference between today’s fuel price and the base price your rate was built on. When fuel goes up, the surcharge goes up with it.'] },
      { q: 'How is a fuel surcharge calculated?', a: ['Percentage method: subtract the base price from today’s price, divide by the base price, and apply that percentage to your freight rate.', 'Per-mile method: divide the price difference by the truck’s fuel economy to get cents per mile, then multiply by the miles. The calculator assumes 6 miles per gallon.'] },
      { q: 'What base fuel price should I use?', a: ['Use the base price in your contract or rate confirmation with the shipper or broker. It is the fuel price your linehaul rate was set at.'] },
      { q: 'Where do I find the current diesel price?', a: ['Many carriers use the weekly US on-highway diesel average from the US Energy Information Administration, published on Mondays. In Canada, Natural Resources Canada publishes weekly average fuel prices.'] },
      { q: 'Percentage or cents per mile: which should I use?', a: ['Use whichever your contract specifies. Percentage is common on flat-rate loads; cents per mile is common when you bill by the mile.'] },
      { q: 'Is it free?', a: ['Yes. Make a free account and calculate as many surcharges as you like. Saving results to your history is available on request.'] },
    ],
    next: { slug: 'bol-generator', label: 'BOL generator' },
  },
  {
    slug: 'bol-generator',
    seo: {
      title: 'Free Bill of Lading (BOL) Generator | Integra AI',
      description:
        'Make a straight bill of lading in minutes with live preview: shipper, consignee, carrier, commodities and signature lines. Print or save as PDF. Free for 10 BOLs a month.',
    },
    eyebrow: 'Free BOL generator',
    h1: 'Free bill of lading generator',
    intro: 'A clean straight bill of lading with live preview, ready to print and sign. For carriers and shippers in Canada and the US.',
    button: 'Make a BOL free',
    steps: [
      { title: 'Fill in the parties', copy: 'Shipper, consignee and carrier details, with BOL, PRO and PO numbers.' },
      { title: 'Add the freight', copy: 'Description, quantity, weight and class for each line, plus freight terms and declared value.' },
      { title: 'Print or save', copy: 'Watch the BOL update as you type, then print it or save it as a PDF.' },
    ],
    getHeading: 'What you get',
    get: [
      'A straight, non-negotiable bill of lading',
      'Hazmat, liftgate, appointment and temperature-controlled checkboxes',
      'Special instructions and handling notes',
      'Signature lines for shipper, carrier and consignee',
    ],
    faq: [
      { q: 'What is a bill of lading?', a: ['The document that goes with a shipment. It records what is being shipped, who sent it, who receives it and who is carrying it, and it acts as the receipt when the carrier picks up the freight.'] },
      { q: 'What is a straight bill of lading?', a: ['A bill of lading that is consigned to a named receiver and can’t be transferred to anyone else. It is the most common type for domestic freight.'] },
      { q: 'Who fills out the bill of lading?', a: ['Usually the shipper prepares it, and the driver checks and signs it at pickup. Carriers and brokers often prepare it for the shipper too.'] },
      { q: 'What information goes on a BOL?', a: ['Shipper and consignee names and addresses, the carrier and its MC or DOT number, a description of each item with quantity, weight and freight class, freight terms, any special instructions, and signatures.'] },
      { q: 'Can I use it for loads in Canada and the US?', a: ['Yes. Choose Canada or the US for each address, and use provinces, states, postal codes or ZIP codes.'] },
      { q: 'Is it free?', a: ['Yes. A free account makes 10 BOLs a month. Free BOLs carry a small Integra watermark.'] },
    ],
    next: { slug: 'freight-invoice-generator', label: 'Freight invoice generator' },
  },
  {
    slug: 'freight-invoice-generator',
    seo: {
      title: 'Free Freight Invoice Generator for Trucking | Integra AI',
      description:
        'Build trucking invoices with linehaul, fuel, detention, lumper, TONU and stop-off lines. Drop a PDF or photo and AI fills the fields. Download as PDF.',
    },
    eyebrow: 'Free invoice generator',
    h1: 'Free freight invoice generator for trucking',
    intro: 'Drop a PDF or photo, or paste the text. AI fills the invoice: linehaul, detention, lumper, TONU.',
    button: 'Make an invoice free',
    steps: [
      { title: 'Import or type', copy: 'Drop a rate con, PDF or photo, or paste the text, and AI fills the fields. Or type it in yourself.' },
      { title: 'Add the lines', copy: 'Linehaul, fuel surcharge, detention, lumper, layover, TONU, stop-off and more, with tax and discount.' },
      { title: 'Download the PDF', copy: 'Add your logo, check the live preview, and download a print-ready invoice.' },
    ],
    getHeading: 'What you get',
    get: [
      'A freight invoice with your logo, MC and DOT numbers',
      'Bill-to details, BOL, load and PO numbers, and payment terms',
      'Line items by category, with tax, discount and total',
      'A clean PDF ready to send to your broker or shipper',
    ],
    faq: [
      { q: 'What should a trucking invoice include?', a: ['Your company name, address and MC or DOT number, the customer you are billing, the invoice number and date, the load, BOL and PO numbers, each charge on its own line, payment terms and the total due.'] },
      { q: 'What charges can I add?', a: ['Linehaul, fuel surcharge, detention, lumper, accessorial, layover, TONU, stop-off and other charges, each with an optional note on how it was calculated.'] },
      { q: 'How does the AI import work?', a: ['Drop a PDF or image (PNG, JPG, GIF or WEBP), or paste the text of a rate con or invoice. The AI reads it, fills the fields and shows how confident it is so you can check them.'] },
      { q: 'Which payment terms can I use?', a: ['Net 15, Net 30, Net 45, Net 60 or Due on receipt.'] },
      { q: 'Can I invoice in Canada and the US?', a: ['Yes. Addresses take provinces or states, and you set the tax percentage that applies to the load.'] },
    ],
    next: { slug: 'freight-rate-calculator', label: 'Freight rate calculator' },
  },
  {
    slug: 'freight-rate-calculator',
    seo: {
      title: 'Free Freight Rate Calculator for Canada and the US | Integra AI',
      description:
        'Quote a truckload: rate per mile, fuel surcharge, stops, accessorials and margin, with a route map for Canada and the US. Export the quote as a PDF. Free.',
    },
    eyebrow: 'Free freight rate calculator',
    h1: 'Free freight rate calculator for Canada and the US',
    intro: 'Quote a load: rate per mile, fuel, stops, accessorials and margin, with a route map for Canada and the US.',
    button: 'Quote a load free',
    steps: [
      { title: 'Map the route', copy: 'Enter pickup, any stops and the destination. The calculator works out the miles.' },
      { title: 'Set your rates', copy: 'Rate per mile, fuel surcharge, rate per stop, rate per pound, FTL or LTL adjustment and accessorials.' },
      { title: 'Add margin and export', copy: 'Set your margin, see the total quote and its breakdown, and export it as a PDF.' },
    ],
    getHeading: 'What you get',
    get: [
      'A total quote with linehaul, fuel, stops and accessorials broken out',
      'A route map with pickup, stops and destination',
      'A built-in converter for pounds and kilograms, miles and kilometres',
      'A PDF quote you can send to the customer',
    ],
    faq: [
      { q: 'How do I calculate a freight rate?', a: ['Start with linehaul: miles times your rate per mile. Add the fuel surcharge, any stop charges and accessorials, adjust for FTL or LTL, then add your margin. The calculator does each step and shows the breakdown.'] },
      { q: 'What are accessorial charges?', a: ['Charges for work beyond moving the freight, such as detention, liftgate, lumper, inside delivery or extra stops. Add each one with its own name and amount.'] },
      { q: 'Does it work for routes between Canada and the US?', a: ['Yes. Enter cities with their state or province and the route is mapped across the border.'] },
      { q: 'Can I switch between miles and kilometres?', a: ['Yes. The unit converter changes pounds to kilograms and miles to kilometres, both ways.'] },
      { q: 'Is it free?', a: ['Yes. Make a free account and quote as many loads as you like. Saving quotes to your history is available on request.'] },
    ],
    next: { slug: 'letterhead-generator', label: 'Letterhead generator' },
  },
  {
    slug: 'letterhead-generator',
    seo: {
      title: 'Free Letterhead Generator for Trucking Companies | Integra AI',
      description:
        'Pick one of seven letterhead templates, add your logo, contact details and colour, and download it as a PDF or Word file. Free.',
    },
    eyebrow: 'Free letterhead generator',
    h1: 'Free letterhead generator for trucking companies',
    intro: 'Seven templates, your logo and colours, downloaded as PDF or Word.',
    button: 'Make a letterhead free',
    steps: [
      { title: 'Choose a template', copy: 'Bold, Classic, Minimal, Corporate, Modern, Executive or Split.' },
      { title: 'Add your details', copy: 'Logo, company name, tagline, address, phone, email, website and accent colour.' },
      { title: 'Download', copy: 'Save it as a PDF, or as a Word file you can type your letters into.' },
    ],
    getHeading: 'What you get',
    get: [
      'A professional letterhead in your colours',
      'Your logo (PNG or JPG, up to 2 MB) placed for you',
      'A PDF for printing and sharing',
      'A Word (.doc) file that opens in Microsoft Word, LibreOffice or Pages',
    ],
    faq: [
      { q: 'What should a trucking company letterhead include?', a: ['Your company name and logo, address, phone, email and website. Many carriers also add their MC or DOT number in the tagline line.'] },
      { q: 'Can I use my own logo?', a: ['Yes. Upload a PNG or JPG up to 2 MB.'] },
      { q: 'Can I edit the letterhead in Word?', a: ['Yes. Download the Word file and type your letter below the header. It opens in Microsoft Word, LibreOffice and Pages.'] },
      { q: 'Is it free?', a: ['Yes. Make a free account and download as many letterheads as you like.'] },
    ],
    next: { slug: 'ifta-calculator', label: 'IFTA calculator' },
  },
];

export const findToolPage = (slug: string) => toolPages.find(p => p.slug === slug);
