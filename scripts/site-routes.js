/**
 * Single list of the public, indexable pages. scripts/build-blog.js adds the
 * published articles; the sitemap and the prerender step both read from here.
 */
const SITE_URL = 'https://integratedtech.ca';

const STATIC_ROUTES = [
  { path: '/', priority: '1.0' },
  { path: '/free-tools', priority: '0.9' },
  { path: '/free-tools/ifta-calculator', priority: '0.9' },
  { path: '/free-tools/fuel-surcharge-calculator', priority: '0.8' },
  { path: '/free-tools/bol-generator', priority: '0.8' },
  { path: '/free-tools/freight-invoice-generator', priority: '0.8' },
  { path: '/free-tools/freight-rate-calculator', priority: '0.8' },
  { path: '/free-tools/letterhead-generator', priority: '0.7' },
  { path: '/free-tools/osow-map', priority: '0.8' },
  { path: '/free-tools/north-america-truck-rules', priority: '0.8' },
  { path: '/free-tools/canada-trucking-rules', priority: '0.8' },
  { path: '/product', priority: '0.8' },
  { path: '/regulations', priority: '0.8' },
  { path: '/blog', priority: '0.7' },
  { path: '/use-cases', priority: '0.6' },
  { path: '/about', priority: '0.5' },
  { path: '/contact', priority: '0.6' },
];

module.exports = { SITE_URL, STATIC_ROUTES };
