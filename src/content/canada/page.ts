// Canada Trucking Rules by Province: page copy, rule topics and federal baseline.
// Source: "North America & Canada Truck Rules Tools — Developer Build Spec" and reference/canada.html.
// Province rules live in ./canada.json (13 rows); shapes in ./ca-paths.json.

export interface CaRow {
  code: string;
  ab: string;
  name: string;
  zone: 'South of 60' | 'North of 60' | string;
  size: string;
  issuer: string;
  url: string;
  escortW: number | null;
  escorts: string;
  travel: string;
  carrier: string;
  eld: string;
  eldNote: string;
  limiter: string;
  limiterNote: string;
  melt: string;
  meltNote: string;
  winter: string;
  winterNote: string;
  spring: string;
  lcv: string;
  tolls: string;
  lang: string;
  notes: string;
  verifiedOn: string | null;
  sourceUrl: string | null;
}

export const caSeo = {
  title: 'Canada trucking rules by province | Integra AI',
  description:
    'Free interactive map of trucking rules in every Canadian province and territory: size and weight, oversize escorts, NSC registration, hours of service, ELDs, speed limiters, MELT, winter tires, spring thaw, LCVs and tolls.',
  path: '/free-tools/canada-trucking-rules',
  ogImage: 'https://integratedtech.ca/og-canada-trucking-rules.png',
};

export const hero = {
  eyebrow: 'Free tool · Canada compliance lookup',
  headline: ['Canada trucking rules.', 'Every province. Every rule.'],
  lede:
    'All 13 provinces and territories with the rules a carrier answers to: size and weight, oversize permits, NSC registration, hours of service, ELDs, speed limiters, driver training, winter equipment, spring thaw, LCVs, tolls and language. Shade the map by any rule, then click a province for its full card.',
};

export const stats = [
  { value: '46,500 kg', label: '6-axle tractor-semitrailer (MOU)' },
  { value: '4.15 m · 2.6 m', label: 'Legal height and width' },
  { value: '13 h / 16 h', label: 'Driving / window, south of 60' },
  { value: '70 h · 120 h', label: 'Cycle 1 (7 days) · Cycle 2 (14 days)' },
  { value: '105 km/h', label: 'Speed limiter in ON, QC, BC' },
];

export const HOS: Record<string, string> = {
  'South of 60':
    '13 h driving, 14 h on duty, 16 h window; 10 h off daily incl. 8 consecutive; Cycle 1 70 h/7 days or Cycle 2 120 h/14 days; reset 36 h or 72 h off.',
  'North of 60': '15 h driving, 18 h on duty, 20 h window; Cycle 1 80 h/7 days or Cycle 2 120 h/14 days.',
};

export type TopicKey =
  | 'limiter' | 'melt' | 'eld' | 'winter' | 'zone'
  | 'osow' | 'size' | 'carrier' | 'spring' | 'lcv' | 'tolls' | 'lang';

export interface Topic {
  k: TopicKey;
  l: string;
  /** Short status shown in pills, chips and the map layer. */
  s: (r: CaRow) => string;
  /** Detail text for the one-rule table. */
  d: (r: CaRow) => string;
  /** Map layer: category → colour token (CSS custom property name). */
  cats?: Record<string, string>;
}

// The first five are map layers; the category words must match canada.json exactly.
export const topics: Topic[] = [
  { k: 'limiter', l: 'Speed limiter', s: r => r.limiter, d: r => r.limiterNote, cats: { Yes: '--na-r3', No: '--na-r1' } },
  { k: 'melt', l: 'Driver training', s: r => r.melt, d: r => r.meltNote, cats: { Yes: '--na-r3', 'Learning pathway': '--na-r2', No: '--na-r1', Check: '--none' } },
  { k: 'eld', l: 'ELD', s: r => r.eld, d: r => r.eldNote, cats: { Enforced: '--na-r3', 'Federal carriers only': '--na-r2', Check: '--none' } },
  { k: 'winter', l: 'Winter equipment', s: r => r.winter, d: r => r.winterNote, cats: { Mandatory: '--na-r3', None: '--na-r1' } },
  { k: 'zone', l: 'HOS zone', s: r => r.zone, d: r => HOS[r.zone] || '', cats: { 'South of 60': '--na-r2', 'North of 60': '--na-r0' } },
  { k: 'osow', l: 'Oversize escorts', s: r => (r.escortW ? `${r.escortW.toFixed(1)} m` : 'Per permit'), d: r => `${r.escorts} ${r.travel}` },
  { k: 'size', l: 'Size and weight', s: () => 'MOU', d: r => r.size },
  { k: 'carrier', l: 'Carrier registration', s: r => r.carrier.split(' (')[0].split(' —')[0], d: r => r.carrier },
  { k: 'spring', l: 'Spring thaw', s: () => 'Seasonal', d: r => r.spring },
  { k: 'lcv', l: 'LCVs', s: r => (/not applicable/i.test(r.lcv) ? 'N/A' : /limited/i.test(r.lcv) ? 'Limited' : 'Permit'), d: r => r.lcv },
  { k: 'tolls', l: 'Tolls and crossings', s: r => (/^no |^none/i.test(r.tolls) ? 'None' : 'Yes'), d: r => r.tolls },
  { k: 'lang', l: 'Language', s: r => r.lang.replace(/[.(].*$/, '').trim(), d: r => r.lang },
];

export const copy = {
  shadeBy: 'Shade the map by',
  pickLabel: 'Pick a province',
  pick: 'Pick a province or territory…',
  mapLabel: 'Map of Canadian provinces and territories',
  empty: '> Select a province or territory on the map, from the list, or in the table below to load its compliance card.',
};

export const card = {
  sizeGroup: 'Size and oversize',
  carrierGroup: 'Carrier and driver',
  roadGroup: 'Road and season',
  size: 'Size and weight',
  escorts: 'Escorts',
  travel: 'Travel restrictions',
  issuer: 'Permit issued by',
  carrier: 'Carrier registration',
  hos: 'Hours of service',
  eld: 'Electronic logging',
  limiter: 'Speed limiter',
  melt: 'Driver training (MELT)',
  winter: 'Winter tires and chains',
  spring: 'Spring weight restrictions',
  lcv: 'Long combination vehicles',
  tolls: 'Tolls and crossings',
  lang: 'Language and signage',
  notes: 'Watch for',
  button: (ab: string) => `Open ${ab} permit office`,
  unverified: 'Not yet checked against this province’s current rules.',
  verified: (d: string) => `Verified ${d}`,
};

export const oneRule = {
  eyebrow: 'One rule across Canada',
  headline: 'Compare every province on one rule',
  group: 'Rule to compare',
  columns: ['Province / territory', 'Status', 'Details'],
};

export const federal = {
  eyebrow: 'Federal baseline',
  headline: 'Rules that apply in every province',
  boxes: [
    { title: 'Hours of service', text: 'Federal regulations (SOR/2005-313) for extra-provincial carriers; provinces adopt them for in-province carriers. South of 60: 13 h driving, 14 h on duty, 16 h window. North of 60: 15 h driving, 18 h on duty, 20 h window. Reset 36 h (Cycle 1) or 72 h (Cycle 2).' },
    { title: 'Electronic logging', text: 'Certified ELDs mandated for federally regulated carriers since June 12, 2021; full enforcement began January 1, 2023. Provinces enforce at roadside.' },
    { title: 'Weights and dimensions', text: 'The federal-provincial-territorial MOU sets minimum interprovincial limits for eight vehicle categories. Each province may allow more on its own roads.' },
    { title: 'National Safety Code', text: 'Carriers hold one safety certificate from their base jurisdiction (CVOR in Ontario, CTQ registration in Quebec, NSC certificate elsewhere) that is recognized across Canada.' },
    { title: 'IRP and IFTA', text: 'Apportioned plates (IRP) and fuel-tax licensing (IFTA) are issued by the base jurisdiction for carriers running in more than one province or state.' },
    { title: 'Dangerous goods', text: 'Transportation of Dangerous Goods (TDG) Regulations apply nationwide, with placards, shipping documents and TDG training certificates.' },
  ],
};

// Spec wording. [CONFIRM] Have it reviewed before launch.
export const disclaimer =
  'Reference summary compiled from FHWA, Transport Canada, provincial ministries and SICT/DOF sources. Escort, curfew and superload values vary by route and road type, and free-text rules are shown in the units each authority publishes. Confirm with the permit office before dispatching any load. Integra AI is not responsible for permit decisions made using this tool.';

export const related = [
  { label: 'North America truck rules map', to: '/free-tools/north-america-truck-rules' },
  { label: 'US OSOW state rules map', to: '/free-tools/osow-map' },
];
