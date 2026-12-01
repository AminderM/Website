#!/usr/bin/env node
/**
 * Prerender the public pages after `react-scripts build`, so search engines
 * (and View Source) get the real headline and copy in the HTML.
 *
 * - build/index.html is kept as build/app-shell.html: the empty shell that
 *   server.js serves for the logged-in app routes.
 * - Each public route is rendered in headless Chrome and saved as
 *   build/<route>/index.html (the home page overwrites build/index.html).
 *
 * Chrome: uses PUPPETEER_EXECUTABLE_PATH / CHROME_PATH, else the usual install
 * locations (GitHub's ubuntu-latest runners ship Google Chrome).
 * Set SKIP_PRERENDER=1 to skip (the site still works, but isn't crawlable).
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');

const { execSync } = require('child_process');
const { STATIC_ROUTES } = require('./site-routes');

const BUILD_DIR = path.join(__dirname, '..', 'build');

// Public pages (scripts/site-routes.js) plus every published article (scripts/build-blog.js).
function routes() {
  const list = STATIC_ROUTES.map(r => r.path);
  const index = path.join(BUILD_DIR, 'blog-data', 'index.json');
  if (fs.existsSync(index)) {
    const { articles } = JSON.parse(fs.readFileSync(index, 'utf8'));
    articles.forEach(a => list.push(`/blog/${a.slug}`));
  }
  return list;
}

/**
 * build/version.json: which commit is deployed. Served with no-cache by server.js.
 * CI sets GITHUB_SHA / GITHUB_REF_NAME; locally we ask git.
 */
function writeVersion(articleCount) {
  const git = cmd => { try { return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return null; } };
  const version = {
    commit: process.env.GITHUB_SHA || git('git rev-parse HEAD'),
    branch: process.env.GITHUB_REF_NAME || git('git rev-parse --abbrev-ref HEAD'),
    builtAt: new Date().toISOString(),
    run: process.env.GITHUB_RUN_ID ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}` : null,
    articles: articleCount,
  };
  fs.writeFileSync(path.join(BUILD_DIR, 'version.json'), JSON.stringify(version, null, 2));
  console.log(`[prerender] version.json -> ${version.commit} (${version.branch})`);
}

const CHROME_CANDIDATES = [
  process.env.PUPPETEER_EXECUTABLE_PATH,
  process.env.CHROME_PATH,
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium-browser',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean);

function findChrome() {
  return CHROME_CANDIDATES.find(p => {
    try { return fs.existsSync(p); } catch { return false; }
  });
}

function startServer(shellHtml) {
  const app = express();
  app.use(express.static(BUILD_DIR, { index: false, redirect: false }));
  app.get('*', (req, res) => res.type('html').send(shellHtml));
  return new Promise(resolve => {
    const server = http.createServer(app).listen(0, '127.0.0.1', () => resolve(server));
  });
}

/**
 * One of each head tag per page. React 19 (react-helmet-async v3) adds the page's
 * <title>/<meta>/<link rel=canonical> next to the index.html defaults instead of
 * replacing them. Here we:
 *  - mark the page's own tags data-prerendered (src/index.tsx removes them on boot,
 *    so React stays the only source once the app runs), and
 *  - drop any index.html default (data-fallback) that the page replaces.
 */
async function dedupeHead(page) {
  await page.evaluate(() => {
    const key = el =>
      el.tagName === 'TITLE' ? 'title'
        : el.tagName === 'META' ? `meta:${el.getAttribute('name') || el.getAttribute('property')}`
        : el.tagName === 'LINK' ? `link:${el.getAttribute('rel')}` : null;
    const tags = Array.from(document.head.querySelectorAll('title, meta[name], meta[property], link[rel="canonical"]'));
    const fallback = tags.filter(el => el.hasAttribute('data-fallback'));
    const staticKeys = new Set(['meta:viewport', 'meta:theme-color', 'meta:og:site_name', 'meta:og:locale']);
    const own = tags.filter(el => !el.hasAttribute('data-fallback') && !staticKeys.has(key(el)));
    own.forEach(el => el.setAttribute('data-prerendered', ''));
    const ownKeys = new Set(own.map(key));
    fallback.forEach(el => { if (ownKeys.has(key(el))) el.remove(); });
  });
}

async function main() {
  const ROUTES = routes();
  writeVersion(ROUTES.filter(r => r.startsWith('/blog/')).length);
  if (process.env.SKIP_PRERENDER === '1') {
    console.log('[prerender] SKIP_PRERENDER=1, skipping.');
    return;
  }
  const indexPath = path.join(BUILD_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) throw new Error('build/index.html not found. Run react-scripts build first.');

  const shellPath = path.join(BUILD_DIR, 'app-shell.html');
  const shellHtml = fs.readFileSync(fs.existsSync(shellPath) ? shellPath : indexPath, 'utf8');
  fs.writeFileSync(shellPath, shellHtml);

  const executablePath = findChrome();
  if (!executablePath) {
    throw new Error('[prerender] No Chrome found. Set PUPPETEER_EXECUTABLE_PATH, or SKIP_PRERENDER=1 to build without prerendering.');
  }

  const puppeteer = require('puppeteer-core');
  const server = await startServer(shellHtml);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-prefers-reduced-motion'],
  });

  let failed = 0;
  try {
    for (const route of ROUTES) {
      const page = await browser.newPage();
      await page.setUserAgent(`${await browser.userAgent()} IntegraPrerender`);
      await page.setViewport({ width: 1440, height: 900 });
      // Only load our own files: no analytics, API calls or third-party scripts during the build.
      await page.setRequestInterception(true);
      page.on('request', req => (req.url().startsWith(origin) ? req.continue() : req.abort()));

      await page.goto(origin + route, { waitUntil: 'networkidle0', timeout: 60000 });
      await page.waitForSelector('#main h1', { timeout: 20000 });
      await dedupeHead(page);

      // The theme is chosen per visitor by the script at the top of <head>; don't bake the build's in.
      await page.evaluate(() => {
        const el = document.documentElement;
        el.removeAttribute('data-ia-theme');
        el.classList.remove('dark', 'light');
        if (!el.getAttribute('class')) el.removeAttribute('class');
      });
      const html = '<!DOCTYPE html>' + (await page.evaluate(() => document.documentElement.outerHTML));
      const h1 = await page.$eval('#main h1', el => el.textContent.trim());
      await page.close();

      // An article page must carry its body in the saved HTML, not just the heading.
      const missingBody = route.startsWith('/blog/') && !html.includes('data-article-body');
      if (!html.includes('id="main"') || !h1 || missingBody) {
        console.error(`[prerender] ${route}: no content rendered`);
        failed++;
        continue;
      }
      const out = route === '/' ? indexPath : path.join(BUILD_DIR, route, 'index.html');
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, html);
      console.log(`[prerender] ${route} -> ${path.relative(BUILD_DIR, out)}  "${h1}"`);
    }
  } finally {
    await browser.close();
    server.close();
  }
  if (failed) throw new Error(`[prerender] ${failed} route(s) failed`);
}

main().catch(err => {
  console.error(err.message || err);
  process.exit(1);
});
