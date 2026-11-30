// /regulations hub: the OSOW State Rules Map plus every article tagged "Regulations".
// Articles appear here automatically: add `Regulations` to an article's tags in content/blog/<slug>.md.

export const regulationsSeo = {
  title: 'Trucking Regulations: Size, Weight, Permits and IFTA | Integra AI',
  description:
    'Truck size and weight limits, oversize/overweight permit rules for every US state, and plain-English guides to IFTA and other trucking regulations in Canada and the US.',
};

export const REGULATIONS_TAG = 'regulations';

export const header = {
  eyebrow: 'Regulations',
  headline: ['Know the rules', 'before you roll.'],
  lead: 'State-by-state size, weight and permit rules, plus plain-English guides to the paperwork regulators ask for. Free, no account needed.',
};

export const mapFeature = {
  tag: 'Interactive map',
  title: 'OSOW state rules map',
  copy: 'Legal height, semitrailer length and weight limits, escort triggers, superload thresholds and the permit office for all 50 states + DC.',
  cta: 'Open the map →',
  to: '/free-tools/osow-map',
};

export const guides = {
  eyebrow: 'Guides',
  headline: 'Rules, explained',
  empty: 'More guides are on the way.',
  readLabel: 'Read guide →',
  minRead: 'min read',
  allArticles: { label: 'All articles →', to: '/blog' },
};

export const cta = {
  eyebrow: 'Free tools',
  headline: 'File it in minutes',
  body: 'Quarterly IFTA by jurisdiction, fuel surcharges, BOLs and invoices: free tools for carriers in Canada and the US.',
  primary: { label: 'Calculate IFTA free', to: '/free-tools/ifta-calculator' },
  secondary: { label: 'All free tools', to: '/free-tools' },
};

// Shown under the guides; the map page carries its own full disclaimer.
export const note =
  'Summaries for planning only. Rules vary by route, road type and season; confirm with the state or provincial permit office before you dispatch.';
