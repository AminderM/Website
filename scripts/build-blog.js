#!/usr/bin/env node
/**
 * Runs before `react-scripts build`:
 *  - public/blog-data/index.json         list of published articles (no bodies)
 *  - public/blog-data/posts/<slug>.json  one file per article, with its HTML
 *  - public/sitemap.xml                  static public pages + every published article
 *
 * The prerender step (scripts/prerender.js) then saves /blog and every
 * /blog/<slug> as static HTML with its title, description and social tags.
 * Generated files are git-ignored. Any invalid article fails the build.
 */
const fs = require('fs');
const path = require('path');
const { readArticles } = require('./blog-lib');
const { SITE_URL, STATIC_ROUTES } = require('./site-routes');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const DATA_DIR = path.join(PUBLIC_DIR, 'blog-data');

function main() {
  const { articles, errors } = readArticles();
  if (errors.length) {
    console.error('[blog] Invalid articles:\n  ' + errors.join('\n  '));
    process.exit(1);
  }

  fs.rmSync(DATA_DIR, { recursive: true, force: true });
  fs.mkdirSync(path.join(DATA_DIR, 'posts'), { recursive: true });

  const summary = articles.map(({ html, status, ...rest }) => rest);
  fs.writeFileSync(path.join(DATA_DIR, 'index.json'), JSON.stringify({ articles: summary }));
  for (const a of articles) {
    const { status, ...post } = a;
    fs.writeFileSync(path.join(DATA_DIR, 'posts', `${a.slug}.json`), JSON.stringify(post));
  }

  const today = new Date().toISOString().slice(0, 10);
  const newest = articles[0]?.date || today;
  const urls = [
    ...STATIC_ROUTES.map(r => ({ loc: `${SITE_URL}${r.path}`, lastmod: r.path === '/blog' ? newest : today, priority: r.priority })),
    ...articles.map(a => ({ loc: `${SITE_URL}/blog/${a.slug}`, lastmod: a.updated || a.date, priority: '0.6' })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), xml);
  console.log(`[blog] ${articles.length} published article(s); sitemap has ${urls.length} URLs`);
}

main();
