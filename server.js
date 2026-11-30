const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

const PORT = process.env.PORT || 3003;
const BUILD_DIR = path.join(__dirname, 'build');

// ---------------------------------------------------------------------------
// App-link files for the Integra Driver mobile app
// (/.well-known/assetlinks.json and /.well-known/apple-app-site-association)
//
// Values come from environment variables. They can also be set in an optional
// `app-links.env` file next to this server.js (KEY=VALUE per line). Deploys
// never overwrite that file, so values set there survive redeploys. Real
// environment variables take precedence over the file.
//
//   INTEGRA_DRIVER_APPLE_TEAM_ID   e.g. AB12CD34EF
//   INTEGRA_DRIVER_ANDROID_SHA256  comma-separated SHA-256 cert fingerprints
//                                  (EAS upload key, Google Play signing key)
//
// Each file returns 404 until its values are set and valid, so a file with
// placeholders can never be served.
// ---------------------------------------------------------------------------
const DRIVER_PACKAGE = 'com.integraatech.driver';

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (!m || line.trim().startsWith('#')) continue;
    const value = m[2].replace(/^(['"])(.*)\1$/, '$2');
    if (process.env[m[1]] === undefined) process.env[m[1]] = value;
  }
}
loadEnvFile(path.join(__dirname, 'app-links.env'));

const TEAM_ID_RE = /^[A-Z0-9]{10}$/;
const SHA256_RE = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/;

const teamId = (process.env.INTEGRA_DRIVER_APPLE_TEAM_ID || '').trim().toUpperCase();
const fingerprints = (process.env.INTEGRA_DRIVER_ANDROID_SHA256 || '')
  .split(',')
  .map((s) => s.trim().toUpperCase())
  .filter(Boolean);

if (teamId && !TEAM_ID_RE.test(teamId)) {
  console.warn('[app-links] INTEGRA_DRIVER_APPLE_TEAM_ID is not a valid 10-character Team ID; ignoring it.');
}
const badPrints = fingerprints.filter((f) => !SHA256_RE.test(f));
if (badPrints.length) {
  console.warn(`[app-links] Ignoring ${badPrints.length} invalid SHA-256 fingerprint(s) in INTEGRA_DRIVER_ANDROID_SHA256.`);
}
const validPrints = fingerprints.filter((f) => SHA256_RE.test(f));

const assetLinks = validPrints.length
  ? JSON.stringify([
      {
        relation: ['delegate_permission/common.handle_all_urls'],
        target: {
          namespace: 'android_app',
          package_name: DRIVER_PACKAGE,
          sha256_cert_fingerprints: validPrints,
        },
      },
    ])
  : null;

const appleAppSiteAssociation = TEAM_ID_RE.test(teamId)
  ? JSON.stringify({
      applinks: {
        details: [
          {
            appIDs: [`${teamId}.${DRIVER_PACKAGE}`],
            components: [{ '/': '/join/*' }],
          },
        ],
      },
    })
  : null;

console.log(
  `[app-links] assetlinks.json: ${assetLinks ? `serving (${validPrints.length} fingerprint(s))` : '404 (not configured)'}; ` +
    `apple-app-site-association: ${appleAppSiteAssociation ? 'serving' : '404 (not configured)'}`
);

function sendAppLinkFile(body) {
  return (req, res) => {
    if (!body) {
      res.status(404).type('text/plain').send('Not found');
      return;
    }
    res.set('Content-Type', 'application/json');
    res.set('Cache-Control', 'public, max-age=3600');
    res.status(200).send(body);
  };
}

// Must come before express.static and the React fallback: express.static skips
// dot-folders, and the fallback would answer with index.html (200, text/html).
app.get('/.well-known/assetlinks.json', sendAppLinkFile(assetLinks));
app.get('/.well-known/apple-app-site-association', sendAppLinkFile(appleAppSiteAssociation));

// Which commit is deployed (written by scripts/prerender.js). Never cached, so a
// publisher can poll it right after a deploy. 404 (not the app page) if missing.
app.get('/version.json', (req, res) => {
  const file = path.join(BUILD_DIR, 'version.json');
  if (!fs.existsSync(file)) return res.status(404).type('text/plain').send('Not found');
  res.set('Cache-Control', 'no-store');
  res.sendFile(file);
});

// Serve static files FIRST. redirect:false stops /product being 301'd to /product/.
app.use(express.static(BUILD_DIR, { redirect: false }));

// Prerendered public pages (scripts/prerender.js writes build/<route>/index.html).
app.get('*', (req, res, next) => {
  const route = path.normalize(decodeURIComponent(req.path)).replace(/^([/\\])+|([/\\])+$/g, '');
  if (!route || path.extname(route)) return next();
  const file = path.join(BUILD_DIR, route, 'index.html');
  if (!file.startsWith(BUILD_DIR + path.sep) || !fs.existsSync(file)) return next();
  res.sendFile(file);
});

// React fallback for the app routes: the unrendered shell (falls back to index.html on older builds).
const APP_SHELL = fs.existsSync(path.join(BUILD_DIR, 'app-shell.html')) ? 'app-shell.html' : 'index.html';
app.get('*', (req, res) => {
  // Every published article is prerendered, so an unknown /blog/<slug> is a real 404
  // (the app still renders its "not found" page). Lets a publisher tell "live" from "missing".
  // Sent from memory rather than sendFile, which can reset the status code to 200.
  if (/^\/blog\/[^/]+\/?$/.test(req.path)) {
    res.status(404).type('html').set('Cache-Control', 'no-cache');
    return res.send(fs.readFileSync(path.join(BUILD_DIR, APP_SHELL)));
  }
  res.sendFile(path.join(BUILD_DIR, APP_SHELL));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
