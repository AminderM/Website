// North America Truck Rules Map: page copy, layers and compare rows.
// Source: "North America & Canada Truck Rules Tools — Developer Build Spec" and reference/na.html.
// Jurisdiction rules live in ./na-data.json (96 rows); shapes in ./na-paths.json and ./na-borders.json.

export type Country = 'US' | 'CA' | 'MX';

export interface NaRow {
  code: string;
  ab: string;
  name: string;
  country: Country;
  /** Metres; null = set per permit. */
  hM: number | null;
  hTxt?: string | null;
  wM: number | null;
  eM: number | null;
  escorts: string;
  travel: string;
  superload: string;
  size: string;
  issuer: string;
  url: string;
  limiter: 'Yes' | 'No' | string;
  hos: string;
  eld: string;
  carrier: string;
  notes: string;
  units: string;
  verifiedOn: string | null;
  sourceUrl: string | null;
}

export const naSeo = {
  title: 'Truck rules for US, Canada & Mexico — interactive map | Integra AI',
  description:
    'Free interactive map of truck size, weight, escort and permit rules for every US state, Canadian province and Mexican state. Compare up to three jurisdictions side by side.',
  path: '/free-tools/north-america-truck-rules',
  ogImage: 'https://integratedtech.ca/og-north-america-truck-rules.png',
};

export const COUNTRY_NAME: Record<Country, string> = { US: 'United States', CA: 'Canada', MX: 'Mexico' };
export const COUNTRY_VAR: Record<Country, string> = { US: '--na-us', CA: '--na-ca', MX: '--na-mx' };

export const hero = {
  eyebrow: 'Free tool · US · Canada · Mexico',
  headline: ['Cross-border truck rules.', 'One map. Three countries.'],
  lede:
    'Every US state, Canadian province and territory, and Mexican state on one map. Each country has its own colour and a heavy border. Hover for the legal height and escort trigger, click for the full rules, and add up to three jurisdictions to compare a route side by side.',
};

export const baselines: { country: Country; title: string; source: string; rows: [string, string][] }[] = [
  {
    country: 'US', title: 'United States', source: 'FMCSA · FHWA',
    rows: [
      ['Gross weight, Interstates', '80,000 lb'],
      ['Width', '8\'6" / 2.59 m'],
      ['Height', 'Set by state'],
      ['Driving limit', '11 h / 14 h window'],
      ['Logging', 'ELD'],
    ],
  },
  {
    country: 'CA', title: 'Canada', source: 'MOU · Transport Canada',
    rows: [
      ['6-axle tractor-semitrailer', '46,500 kg'],
      ['Width / height', '2.6 m / 4.15 m'],
      ['Tractor-semitrailer length', '23 m'],
      ['Driving limit (south of 60)', '13 h / 16 h window'],
      ['Logging', 'ELD, enforced 2023'],
    ],
  },
  {
    country: 'MX', title: 'Mexico', source: 'SICT · NOM-012 / 087',
    rows: [
      ['Width / height', '2.60 m / 4.25 m'],
      ['Double trailer ("full")', '66.5 t, ET/A roads'],
      ['Driving limit', '14 h in 24 h'],
      ['Pause', '30 min per 5 h'],
      ['Freight document', 'CFDI Carta Porte'],
    ],
  },
];

export type NaLayer = 'c' | 'h' | 'e' | 's';

export const layers: Record<NaLayer, { button: string; legend: string }> = {
  c: { button: 'Country', legend: 'Country' },
  h: { button: 'Legal height', legend: 'Legal height' },
  e: { button: 'Escort width', legend: 'First escort width' },
  s: { button: 'Speed limiter', legend: 'Speed limiter mandate' },
};

/** Bin edges in metres for the numeric layers. */
export const cuts: Record<'h' | 'e', number[]> = { h: [4.1, 4.2, 4.3], e: [3.7, 4.0, 4.3] };

export const copy = {
  shadeBy: 'Shade the map by',
  units: 'Units',
  metric: 'Metric',
  imperial: 'Imperial',
  countryGroup: 'Country',
  all: 'All',
  pickLabel: 'Pick a jurisdiction',
  pick: 'Pick a state or province…',
  mapLabel: 'Map of US states, Canadian provinces and Mexican states',
  perPermit: 'Set per permit',
  empty: '> Select a state or province on the map, from the list, or in the table below to load its rules card.',
};

export const card = {
  legal: 'Legal without a permit',
  osow: 'Oversize / overweight',
  ops: 'Operating rules',
  maxHeight: 'Max height',
  maxWidth: 'Max width',
  size: 'Size and weight',
  firstEscort: 'First escort at width',
  escorts: 'Escorts',
  travel: 'Travel restrictions',
  superload: 'Superload',
  issuer: 'Permit issued by',
  hos: 'Hours of service',
  eld: 'Logging',
  limiter: 'Speed limiter (105 km/h)',
  carrier: 'Carrier registration',
  notes: 'Watch for',
  permit: 'Permit office',
  add: '+ Compare',
  remove: 'Remove from compare',
  full: 'Compare full (3)',
  unverified: 'Typical values, not yet checked against this jurisdiction’s permit rules.',
  verified: (d: string) => `Verified ${d}`,
};

export const compare = {
  eyebrow: 'Compare a route',
  clear: 'Clear',
  hint: 'Add up to three jurisdictions with “+ Compare” on any card.',
  diffNote: 'Rows that differ are tinted red.',
  max: 3,
};

export const table = {
  headline: 'All 96 jurisdictions',
  filter: 'Filter by name or rule',
  filterLabel: 'Filter jurisdictions',
  none: 'No jurisdictions match that filter.',
  columns: [
    { key: 'name', label: 'Jurisdiction' },
    { key: 'country', label: 'Country' },
    { key: 'hM', label: 'Legal height' },
    { key: 'eM', label: 'First escort' },
    { key: 'limiter', label: 'Speed limiter' },
    { key: 'issuer', label: 'Permit issuer' },
  ] as { key: keyof NaRow; label: string }[],
};

// Spec wording. [CONFIRM] Have it reviewed before launch.
export const disclaimer =
  'Reference summary compiled from FHWA, Transport Canada, provincial ministries and SICT/DOF sources. Escort, curfew and superload values vary by route and road type, and free-text rules are shown in the units each authority publishes. Confirm with the permit office before dispatching any load. Integra AI is not responsible for permit decisions made using this tool.';

export const related = [
  { label: 'US OSOW state rules map', to: '/free-tools/osow-map' },
  { label: 'Canada trucking rules by province', to: '/free-tools/canada-trucking-rules' },
];

/** Labels skipped on the map: small states and Mexico's central states would overlap. */
export const unlabelled = new Set([
  'US-VT', 'US-NH', 'US-MA', 'US-RI', 'US-CT', 'US-NJ', 'US-DE', 'US-MD', 'US-DC', 'CA-PE',
  'MX-TLA', 'MX-MOR', 'MX-DIF', 'MX-MEX', 'MX-AGU', 'MX-QUE', 'MX-HID', 'MX-COL', 'MX-GUA', 'MX-NAY',
]);
