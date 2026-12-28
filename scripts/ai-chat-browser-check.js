// Browser check for the AI chat page, run against a build with sample data on. Local only:
// a stand-in server answers /api/auth/me, so nothing reaches the real backend.
//
//   REACT_APP_AI_ENABLED=true REACT_APP_AI_SAMPLE_DATA=true REACT_APP_BACKEND_URL=http://localhost:5077 \
//     npx react-scripts build && mv build ../ai-sample-build
//   node scripts/ai-chat-browser-check.js "$(pwd)" ../ai-sample-build ../ai-shots
//
// Needs Chrome at the Windows default path.
const path = require('path');
const repo = process.argv[2];
const buildDir = process.argv[3];
const outDir = process.argv[4];
const req = require('module').createRequire(path.join(repo, 'package.json'));
const express = req('express');
const puppeteer = req('puppeteer-core');

const results = [];
const check = (name, ok, extra = '') => { results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  (' + extra + ')' : ''}`); };

(async () => {
  const app = express();
  app.use((r, s, n) => { s.set('Access-Control-Allow-Origin', '*'); s.set('Access-Control-Allow-Headers', '*'); if (r.method === 'OPTIONS') return s.sendStatus(204); n(); });
  app.get('/api/auth/me', (r, s) => s.json({ id: 'u1', email: 'driver@example.com', full_name: 'Test Driver' }));
  app.use('/api', (r, s) => s.status(404).json({ detail: 'Not found' }));
  app.use(express.static(buildDir));
  app.get(/.*/, (r, s) => s.sendFile(path.join(buildDir, 'index.html')));
  const server = app.listen(5077);
  const base = 'http://localhost:5077';

  const browser = await puppeteer.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));

  // D2: signed out
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${base}/chat`, { waitUntil: 'networkidle0' });
  check('D2 signed-out visitor to /chat is sent to sign in', new URL(page.url()).pathname === '/login', page.url());

  // Sign in with a fake token (the stand-in server accepts it)
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('access_token', 'local-test-token'); localStorage.setItem('ia-theme', 'slate'); });
  await page.goto(`${base}/chat`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.ai-chat');
  const h1 = await page.$eval('h1', e => e.textContent);
  check('Name from brand endpoint (sample: "AI assistant")', h1 === 'AI assistant', h1);
  const title = await page.title();
  check('Page title has no assistant name', title === 'AI chat | Integra AI', title);
  check('Three starters shown when empty', (await page.$$('.ai-starter')).length === 3);
  check('AI notice and warning shown', await page.evaluate(() => /chatting with an AI/.test(document.body.innerText) && document.body.innerText.includes("Don't enter SINs, licence numbers or bank details.")));
  await page.screenshot({ path: path.join(outDir, 'chat-desktop-slate-empty.png') });

  // D1 locally: ask, reload, still there
  await page.click('.ai-starter');
  await page.waitForSelector('.ai-a');
  await page.waitForFunction(() => /c=/.test(location.search));
  const url = page.url();
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.ai-a');
  const kept = await page.evaluate(() => ({ q: document.querySelector('.ai-q')?.textContent, a: document.querySelector('.ai-a')?.textContent?.slice(0, 40), src: !!document.querySelector('.ai-source a') }));
  check('D1 (local, sample data) ask, reload, conversation still shown', page.url() === url && !!kept.q && !!kept.a, JSON.stringify(kept));
  check('Sources shown as links', kept.src);
  check('Conversation listed on the left', (await page.$$('.ai-convs li, .ai-convs a, .ai-convs button')).length > 1);
  await page.screenshot({ path: path.join(outDir, 'chat-desktop-slate.png') });

  // Light theme
  const bgSlate = await page.evaluate(() => getComputedStyle(document.querySelector('.ai-chat__main') || document.body).backgroundColor + ' / ' + getComputedStyle(document.body).color);
  await page.evaluate(() => localStorage.setItem('ia-theme', 'light'));
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.ai-a');
  const theme = await page.evaluate(() => document.documentElement.getAttribute('data-ia-theme'));
  const bgLight = await page.evaluate(() => getComputedStyle(document.querySelector('.ai-chat__main') || document.body).backgroundColor + ' / ' + getComputedStyle(document.body).color);
  check('D5 Light theme applies to the chat', theme === 'light' && bgLight !== bgSlate, `slate ${bgSlate} | light ${bgLight}`);
  await page.screenshot({ path: path.join(outDir, 'chat-desktop-light.png') });

  // Phone
  // Switching to a mobile viewport makes Chrome reload by itself; wait for that, then navigate once.
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await new Promise(r => setTimeout(r, 1500));
  await page.evaluate(() => localStorage.setItem('access_token', 'local-test-token'));
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.ai-a');
  const phone = await page.evaluate(() => {
    const side = document.querySelector('.ai-chat__side');
    const btn = document.querySelector('.ai-chat__drawerbtn');
    const r = side.getBoundingClientRect();
    return { overflow: document.documentElement.scrollWidth - innerWidth, sideHidden: r.right <= 0 || getComputedStyle(side).visibility === 'hidden' || getComputedStyle(side).display === 'none', btnShown: !!btn && btn.offsetParent !== null };
  });
  check('D5 phone: no sideways scroll, conversations hidden behind a button', phone.overflow <= 0 && phone.sideHidden && phone.btnShown, JSON.stringify(phone));
  await page.screenshot({ path: path.join(outDir, 'chat-phone-light.png') });
  await page.click('.ai-chat__drawerbtn');
  await new Promise(r => setTimeout(r, 400));
  const opened = await page.evaluate(() => { const s = document.querySelector('.ai-chat__side'); const r = s.getBoundingClientRect(); return s.getAttribute('data-open') === 'true' && r.left >= 0 && r.width > 100; });
  check('D5 phone: button opens the conversations', opened);
  await page.screenshot({ path: path.join(outDir, 'chat-phone-drawer.png') });
  const small = await page.evaluate(() => [...document.querySelectorAll('.ai-chat button, .ai-chat textarea')].filter(e => e.offsetParent).map(e => { const r = e.getBoundingClientRect(); return { t: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 20), h: Math.round(r.height), w: Math.round(r.width) }; }).filter(x => x.h < 44 || x.w < 44));
  check('D5 phone: touch targets at least 44px', small.length === 0, JSON.stringify(small));

  // Keyboard: Slate, desktop, fresh conversation
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluate(() => localStorage.setItem('ia-theme', 'slate'));
  await page.goto(`${base}/chat`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.ai-starter');
  const stops = [];
  let reachedInput = false;
  for (let i = 0; i < 60 && !reachedInput; i++) {
    await page.keyboard.press('Tab');
    const f = await page.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); return { tag: e.tagName, label: (e.getAttribute('aria-label') || e.textContent || e.id || '').trim().slice(0, 30), outline: cs.outlineStyle !== 'none' || cs.boxShadow !== 'none', id: e.id }; });
    if (f.id === 'ai-input') reachedInput = true;
    stops.push(f);
  }
  const chatStops = stops.filter(s => s.label);
  check('D5 keyboard: Tab reaches the message box', reachedInput, `${stops.length} tab stops`);
  const noRing = stops.filter(s => !s.outline && /BUTTON|TEXTAREA|A/.test(s.tag) && /AI|starter|records|border|rate|New|Conversations|ai-input/i.test(s.label));
  check('D5 keyboard: chat controls show a focus ring', noRing.length === 0, JSON.stringify(noRing));
  await page.keyboard.type('What do I need to cross the border into the US with a load?');
  await page.keyboard.press('Enter');
  await page.waitForSelector('.ai-a');
  check('D5 keyboard: Enter sends', !!(await page.$('.ai-a')));
  await page.screenshot({ path: path.join(outDir, 'chat-keyboard-slate.png') });

  // Errors with the user's text kept
  await page.focus('#ai-input');
  await page.keyboard.type('please [sample:ai_unavailable]');
  await page.keyboard.press('Enter');
  await page.waitForSelector('.ai-problem, [role="alert"]');
  const err = await page.evaluate(() => ({ msg: document.body.innerText.includes("No response. This message wasn't counted."), kept: document.querySelector('#ai-input').value, retry: [...document.querySelectorAll('button')].some(b => b.textContent === 'Try again') }));
  check('ai_unavailable: message, Try again, text kept', err.msg && err.retry && err.kept === 'please [sample:ai_unavailable]', JSON.stringify(err));

  // Account card
  await page.goto(`${base}/account?tab=subscription`, { waitUntil: 'networkidle0' });
  const card = await page.waitForSelector('[data-testid="ai-allowance"]', { timeout: 8000 }).then(() => true).catch(() => false);
  const cardText = card ? await page.$eval('[data-testid="ai-allowance"]', e => e.innerText.replace(/\s+/g, ' ')) : '';
  check('AI allowance card on the account page', card && /MESSAGES USED [0-9,]+/i.test(cardText) && /RESETS/i.test(cardText) && /UPGRADE/i.test(cardText) && /5,000/.test(cardText), cardText.slice(0, 160));
  if (card) { const el = await page.$('[data-testid="ai-allowance"]'); await el.screenshot({ path: path.join(outDir, 'account-ai-allowance.png') }); }

  check('No script errors on the page', errors.length === 0, errors.join(' | ').slice(0, 300));
  await browser.close();
  server.close();
  console.log(results.join('\n'));
  process.exit(results.some(r => r.startsWith('FAIL')) ? 1 : 0);
})().catch(e => { console.error(e); console.log(results.join('\n')); process.exit(2); });
