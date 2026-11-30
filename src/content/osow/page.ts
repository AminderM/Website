// OSOW State Rules Map: page copy and map layer definitions.
// Source: "OSOW State Rules Map — Developer Build Spec" and its reference build.
// State rules live in ./states.json (one row per state); SVG shapes in ./paths.json.

export interface OsowState {
  code: string;
  name: string;
  legalHeight: string;
  maxSemitrailer: string;
  kpra: string | null;
  permitIssuer: string;
  permitUrl: string;
  escorts: string;
  heightPole: string | null;
  travel: string;
  superload: string;
  notes: string | null;
  legalHeightFt: number | null;
  escortWidthFt: number | null;
  superloadWidthFt: number | null;
  /** YYYY-MM-DD when someone checked this row against the state's permit manual. */
  verifiedOn: string | null;
  sourceUrl: string | null;
}

export const osowSeo = {
  title: 'Truck size, weight & OSOW permit rules by state | Integra AI',
  description:
    'Free interactive map of legal truck height, length and weight limits, escort rules and oversize/overweight permit offices for all 50 US states.',
  path: '/free-tools/osow-map',
  ogImage: 'https://integratedtech.ca/og-osow-map.png',
};

export const hero = {
  eyebrow: 'Free tool · US OSOW lookup',
  headline: ['Truck rules by state.', 'Every permit trigger.'],
  lede:
    'Hover over a state for its legal height and escort trigger. Click it for the full permit card: legal limits, oversize/overweight thresholds, travel-time rules and the permit office.',
};

export const stats = [
  { value: '80,000 lb', label: 'Max GVW on Interstates' },
  { value: '20,000 lb', label: 'Single axle' },
  { value: '34,000 lb', label: 'Tandem axle' },
  { value: '8\'6" / 102"', label: 'Max width on National Network' },
  { value: "48' min", label: "States must allow semitrailers ≥ 48' (most allow 53')" },
  { value: 'No federal limit', label: 'Height is set by each state' },
];

export type LayerId = 'h' | 'e' | 's';

/** Bins: a value below `max` falls in that bin; colours run r0 → r3. */
export const layers: Record<LayerId, { button: string; legend: string; field: keyof OsowState; bins: { max: number; label: string }[] }> = {
  h: {
    button: 'Legal height',
    legend: 'Legal height',
    field: 'legalHeightFt',
    bins: [
      { max: 13.01, label: '13\'0"' },
      { max: 13.6, label: '13\'6"' },
      { max: 14.1, label: '14\'0"' },
      { max: 99, label: '14\'6"+' },
    ],
  },
  e: {
    button: 'Escort trigger width',
    legend: 'First escort width',
    field: 'escortWidthFt',
    bins: [
      { max: 12.01, label: "12' or less" },
      { max: 13.6, label: '12\'–13\'6"' },
      { max: 14.1, label: "14'" },
      { max: 99, label: "Over 14'" },
    ],
  },
  s: {
    button: 'Superload width',
    legend: 'Superload width',
    field: 'superloadWidthFt',
    bins: [
      { max: 15.01, label: "15' or less" },
      { max: 16.01, label: "16'" },
      { max: 17.01, label: '16\'6"–17\'' },
      { max: 99, label: "Over 17'" },
    ],
  },
};

export const mapCopy = {
  shadeBy: 'Shade the map by',
  pick: 'Pick a state…',
  pickLabel: 'Pick a state',
  mapLabel: 'Map of US states',
  noValue: 'Set per permit',
  empty: '> Select a state on the map, from the list, or in the table below to load its permit card.',
  tipHeight: 'Height',
  tipTrailer: 'Trailer',
};

export const card = {
  legalGroup: 'Legal without a permit',
  permitGroup: 'Oversize / overweight permits',
  maxHeight: 'Max height',
  maxWidth: 'Max width',
  maxWidthValue: '8\'6" (102")',
  maxGross: 'Max gross weight',
  maxGrossValue: '80,000 lb (axle and bridge-formula limits apply)',
  semitrailer: 'Max semitrailer length',
  kpra: 'Kingpin to rear axle',
  escorts: 'Escorts',
  heightPole: 'Height pole required',
  travel: 'Travel restrictions',
  superload: 'Superload',
  notes: 'Watch for',
  issuer: 'Permit issued by',
  button: (code: string) => `Open ${code} permit office`,
  verified: (date: string) => `Verified ${date}`,
  unverified: 'Typical values, not yet checked against this state’s permit manual.',
};

export const federal = {
  eyebrow: 'Federal baseline',
  headline: 'Rules that apply in every state',
  boxes: [
    {
      title: 'Weight',
      items: [
        '80,000 lb gross on the Interstate system; 20,000 lb single, 34,000 lb tandem',
        'Federal Bridge Formula: W = 500 [LN/(N−1) + 12N + 36] governs axle-group spacing',
        'Heavier loads need a state overweight permit and must be non-divisible',
      ],
    },
    {
      title: 'Size',
      items: [
        '102" width on the National Network (mirrors and safety devices excluded)',
        "States must allow 48' semitrailers and 28' twin trailers; no overall length cap for tractor-semitrailers on the NN",
        'Kingpin-to-rear-axle (KPRA) limits are state rules — see the card',
      ],
    },
    {
      title: 'Operating authority',
      items: [
        'USDOT number for interstate carriers; MC number for for-hire authority',
        'UCR registration each year; IRP plates and IFTA fuel-tax licence for multi-state operation',
        'Annual inspection under 49 CFR Part 396',
      ],
    },
    {
      title: 'Hours of service (property)',
      items: [
        '11 hours driving inside a 14-hour window after 10 hours off',
        '30-minute break after 8 hours driving',
        '60 hours / 7 days or 70 hours / 8 days; 34-hour restart; ELD required',
      ],
    },
    {
      title: 'Oversize marking (common standard)',
      items: [
        '"OVERSIZE LOAD" banner, yellow with black letters, front and rear',
        'Red or orange flags at least 18" square on all corners and projections',
        'Amber lights on wide loads; check each state for night-travel rules',
      ],
    },
    {
      title: 'What triggers a permit',
      items: [
        "Over 8'6\" wide, over the state's legal height, over legal length or overhang",
        'Over 80,000 lb gross or over the axle and bridge-formula limits',
        'Superloads need route surveys, bridge analysis and often police escorts',
      ],
    },
  ],
};

export const table = {
  headline: 'All 50 states + DC',
  filter: 'Filter states or rules',
  columns: [
    { key: 'name', label: 'State' },
    { key: 'legalHeight', label: 'Legal height' },
    { key: 'maxSemitrailer', label: 'Semitrailer' },
    { key: 'escorts', label: 'Escorts' },
    { key: 'travel', label: 'Travel' },
    { key: 'superload', label: 'Superload' },
  ] as { key: keyof OsowState; label: string }[],
  none: 'No states match that filter.',
};

// Wording from the spec. [CONFIRM] Have it reviewed by whoever handles the site's legal pages before launch.
export const disclaimer =
  'Reference summary compiled from state DOT, FHWA and GAO sources. Escort, curfew and superload thresholds are typical values and vary by route and road type. Confirm with the state permit office before dispatching any load. Integra AI is not responsible for permit decisions made using this tool.';

/** Small Northeast states whose labels would overlap. */
export const unlabelled = new Set(['VT', 'NH', 'MA', 'RI', 'CT', 'NJ', 'DE', 'MD', 'DC']);

export const related = [
  { label: 'North America truck rules map', to: '/free-tools/north-america-truck-rules' },
  { label: 'Canada trucking rules by province', to: '/free-tools/canada-trucking-rules' },
];
