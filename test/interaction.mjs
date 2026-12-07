// Interaction harness for upliftledger.html
//
// The ledger is a single file with no build and no framework, so there is nothing to
// unit-test in isolation: the only meaningful subject is the page being used. Each
// scenario below therefore seeds localStorage, loads the page, performs one real
// interaction, and asserts three things at once:
//
//   1. NOTHING THREW      — no unhandled exception, no console error
//   2. ENTRY COUNT HELD   — calls did not silently appear or vanish
//   3. NOTHING MOVED      — the content under your finger stayed put
//
// All three matter and none is the point on its own. Every defect found in this file
// so far has been a SILENT one — a quantity ignored on save, a duplicate guard crying
// wolf, an export that threw and produced no file, a quota failure that looked
// exactly like success. Assertion 1 alone would have caught the CSV crash. Assertion 3
// exists because the notes list can move a customer's card out from under a tap.
//
// Run:  npm i playwright  &&  node test/interaction.mjs
// Chromium only — that is what the ledger is used in.

import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const LEDGER = 'file://' + resolve(dirname(fileURLToPath(import.meta.url)), '..', 'upliftledger.html');
const KEY = 'uplift-ledger-v3';

// Pinned deliberately, not inherited from the headless default. The ledger switches to
// its two-column desktop layout at 1100px, and that layout is not a cosmetic variant:
// above the breakpoint #logCard moves to column 2 and becomes sticky, which changes
// which elements move when a banner is inserted at the top of the page. A suite that
// picked up its width by accident could silently start exercising the single-column
// layout instead and still look green.
const VIEWPORT = { width: 1280, height: 800 };   // desktop; above the 1100px breakpoint

// ---------- seed helpers ----------
// Seeds run inside the page. Dates are computed there so the suite is not pinned to
// the machine's clock or timezone.
const SEED_PRELUDE = `
  const pad = n => String(n).padStart(2,'0');
  const localDT = ms => { const d = new Date(ms);
    return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes()); };
  const today = new Date();
  const DS = today.getFullYear()+'-'+pad(today.getMonth()+1)+'-'+pad(today.getDate());
  const YS = (()=>{ const d=new Date(Date.now()-86400000);
    return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); })();
  const put = payload => localStorage.setItem('${KEY}',
    JSON.stringify(Object.assign({schemaVersion:1,entries:[],targets:{},spotlights:{},
      easyLeads:{},pctTargets:{},planned:{},noTarget:{}}, payload)));
  const filler = (n, date) => Array.from({length:n}, (_,i) => ({
    id:'f'+i, callId:'f'+i, date:date, product:'SIM', before:20, after:28, loggedAt:Date.now() }));
`;
const seed = body => new Function(SEED_PRELUDE + body);

// A callback carrying a note, due `mins` from now. Negative = already overdue.
const callbackSeed = mins => seed(`
  put({ entries: [{ id:'cb0', callId:'cb0', date:DS, product:'Device', before:30, after:45,
                    note:'Mrs Smith re contract', attempts:0,
                    callbackAt: localDT(Date.now() + (${mins})*60000), loggedAt:Date.now() },
                  { id:'cb1', callId:'cb1', date:DS, product:'Device', before:30, after:45,
                    note:'J Patel — wants broadband quote', attempts:0,
                    callbackAt: localDT(Date.now() + 300*60000), loggedAt:Date.now() }
                 ].concat(filler(20, DS)) });
`);

// ---------- the runner ----------
let passed = 0, failed = 0;

async function scenario(browser, {
  name,
  seedFn,
  anchor = '#listTitle',      // a element that exists before and after; never sticky
  scrollTo = null,            // element to bring into view before acting (default: the anchor)
  before = null,              // extra page setup after load, before measuring
  act,
  entryDelta = 0,
  expect = null,              // optional extra assertion: (page, ctx) => string|null
  // Assertion 3 is NOT universal. Some interactions are supposed to move the page:
  // clicking 'edit' scrolls the log form into view on purpose, and opening the export
  // chooser moves focus into a dialog. Asserting no-movement there would be asserting
  // against a feature, and a suite that cries wolf stops being read.
  checkDisplacement = true
}) {
  const page = await browser.newPage({ viewport: VIEWPORT });
  page.setDefaultTimeout(10000);
  const problems = [];
  page.on('pageerror', e => problems.push('uncaught: ' + e.message));
  page.on('console', m => {
    // the CDN is unreachable offline by design; the page handles that itself
    if (m.type() === 'error' && !m.text().includes('Failed to load resource')) {
      problems.push('console: ' + m.text());
    }
  });
  // Block the network outright. Chart.js and the webfonts are remote, and waiting on
  // them makes the load event never settle when offline.
  await page.route(u => /^https?:/.test(u.href), r => r.abort());

  const fails = [];
  try {
    await page.goto(LEDGER, { waitUntil: 'domcontentloaded' });
    if (seedFn) {
      await page.evaluate(seedFn);
      await page.reload({ waitUntil: 'domcontentloaded' });
    }
    await page.waitForTimeout(500);
    if (before) await before(page);

    const countEntries = () => page.evaluate(k => {
      const raw = localStorage.getItem(k);
      return raw ? (JSON.parse(raw).entries || []).length : 0;
    }, KEY);

    const nBefore = await countEntries();

    // Park the anchor mid-viewport so a shift in either direction is measurable, and
    // so anything inserted at the top of the page is off-screen above us.
    await page.locator(scrollTo || anchor).first().scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, -220));
    await page.waitForTimeout(250);
    const topBefore = await page.locator(anchor).first().evaluate(n => n.getBoundingClientRect().top);

    await act(page);
    await page.waitForTimeout(650);

    const topAfter = await page.locator(anchor).first()
      .evaluate(n => n.getBoundingClientRect().top).catch(() => null);
    const nAfter = await countEntries();

    // 1. nothing threw
    if (problems.length) fails.push(problems[0]);
    // 2. entry count held
    if (nAfter - nBefore !== entryDelta) {
      fails.push(`entries ${nBefore} -> ${nAfter}, expected delta ${entryDelta}`);
    }
    // 3. nothing moved
    if (topAfter === null) fails.push('anchor disappeared');
    else if (checkDisplacement) {
      const d = Math.round(topAfter - topBefore);
      if (Math.abs(d) > 2) fails.push(`displacement ${d > 0 ? '+' : ''}${d}px`);
    }
    // scenario-specific extras
    if (expect) {
      const extra = await expect(page);
      if (extra) fails.push(extra);
    }
  } catch (err) {
    fails.push('harness error: ' + String(err.message).split('\n')[0]);
  }

  if (fails.length) { failed++; console.log(`FAIL  ${name}`); fails.forEach(f => console.log(`        · ${f}`)); }
  else { passed++; console.log(` ok   ${name}`); }
  await page.close();
}

// ---------- scenarios ----------
const browser = await chromium.launch();

console.log('\n— callback attempts: a banner transition happens above the fold —');

await scenario(browser, {
  name: 'attempt +1 on an overdue callback (due banner disappears)',
  seedFn: callbackSeed(-10),
  anchor: '#notesCard h2',
  act: p => p.locator('[data-attinc]').first().click()
});

await scenario(browser, {
  name: 'attempt -1 pulls a callback into the warning window (banner appears)',
  seedFn: callbackSeed(90),
  anchor: '#notesCard h2',
  act: p => p.locator('[data-attdec]').first().click()
});

await scenario(browser, {
  name: 'control: attempt +1 with no banner transition',
  seedFn: callbackSeed(600),
  anchor: '#notesCard h2',
  act: p => p.locator('[data-attinc]').first().click()
});

// Same failure mode as the attempt buttons: these also drop a callback out of the due
// set, so the alert above the fold disappears underneath you.
await scenario(browser, {
  name: 'clearing a callback time (due banner disappears)',
  seedFn: callbackSeed(-15),
  anchor: '#notesCard h2',
  act: p => p.locator('[data-cbclear]').first().click()
});

await scenario(browser, {
  name: 'marking a callback done (due banner disappears)',
  seedFn: callbackSeed(-15),
  anchor: '#notesCard h2',
  act: p => p.locator('[data-notedone]').first().click()
});

console.log('\n— banners that appear because you logged a call —');

await scenario(browser, {
  name: 'backup nudge crosses its threshold on the next call',
  // 6 unbacked calls: the 7th trips BACKUP_CALLS and inserts the banner at the top
  seedFn: seed(`put({ entries: filler(6, DS), lastBackup: null });`),
  act: async p => {
    await p.fill('#fBefore', '30'); await p.fill('#fAfter', '45');
    await p.click('#submitBtn');
  },
  entryDelta: 1
});

await scenario(browser, {
  name: 'today strip appears on the first call of a new day',
  seedFn: seed(`put({ entries: filler(8, YS), lastBackup: Date.now() });`),
  act: async p => {
    await p.fill('#fBefore', '30'); await p.fill('#fAfter', '45');
    await p.click('#submitBtn');
  },
  entryDelta: 1
});

await scenario(browser, {
  name: 'storage alert appears when the disk fills mid-shift',
  seedFn: seed(`put({ entries: filler(8, DS), lastBackup: Date.now() });`),
  before: p => p.evaluate(() => {
    Storage.prototype.setItem = function () {
      const e = new Error('quota'); e.name = 'QuotaExceededError'; throw e;
    };
    Storage.prototype.removeItem = function () {};
  }),
  act: async p => {
    await p.fill('#fBefore', '30'); await p.fill('#fAfter', '45');
    await p.click('#submitBtn');
  },
  // the write fails, so what is on disk cannot change
  entryDelta: 0,
  expect: async p => (await p.isVisible('#storageAlert')) ? null : 'storage alert did not appear'
});

console.log('\n— silent data failures (assertion 1 and 2 carry these, not displacement) —');

await scenario(browser, {
  name: 'CSV export survives a row with unreadable amounts',
  seedFn: seed(`put({ entries: [
    { id:'ok', callId:'ok', date:DS, product:'Device', before:30, after:45, loggedAt:Date.now() },
    { id:'bad', callId:'bad', date:DS, product:'Device' } ] });`),
  act: async p => {
    const dl = p.waitForEvent('download', { timeout: 6000 }).catch(() => null);
    await p.click('#exportBtn');
    await p.waitForTimeout(200);
    await p.click('#expOptMonth');
    p.__dl = await dl;
  },
  checkDisplacement: false,   // openExport() focuses into the dialog
  expect: async p => (p.__dl ? null : 'export produced no file')
});

await scenario(browser, {
  name: 'a damaged row does not make the month read as £0.00',
  seedFn: seed(`put({ entries: [
    { id:'ok', callId:'ok', date:DS, product:'Device', before:30, after:45, loggedAt:Date.now() },
    { id:'bad', callId:'bad', date:DS, product:'Device' } ] });`),
  act: async () => {},
  expect: async p => {
    const h = await p.textContent('#headlineTotal');
    return h.trim() === '+£15.00' ? null : `headline reads ${h.trim()}, expected +£15.00`;
  }
});

await scenario(browser, {
  name: 'editing a call cannot silently multiply it by the quantity stepper',
  seedFn: seed(`put({ entries: [
    { id:'e0', callId:'e0', date:DS, product:'Device', before:30, after:45, loggedAt:Date.now() } ] });`),
  act: async p => {
    await p.click('#entryList .entry .edit');
    await p.waitForTimeout(250);
    await p.click('#submitBtn');
  },
  checkDisplacement: false,   // clicking 'edit' scrolls the form into view on purpose
  expect: async p => {
    const h = await p.textContent('#headlineTotal');
    return h.trim() === '+£15.00' ? null : `headline reads ${h.trim()}, expected +£15.00`;
  }
});

await scenario(browser, {
  name: 'Escape in a field does not wipe a half-typed call',
  seedFn: seed(`put({ entries: filler(4, DS) });`),
  act: async p => {
    await p.fill('#fBefore', '32'); await p.fill('#fAfter', '45');
    await p.click('#fNote'); await p.type('#fNote', 'mrs smith');
    await p.keyboard.press('Escape');
  },
  expect: async p => {
    const b = await p.inputValue('#fBefore');
    const n = await p.inputValue('#fNote');
    return (b === '32' && n === 'mrs smith') ? null : `form lost content: before=${b} note=${n}`;
  }
});

// ---------- backup round trip ----------
// Deliberately not shaped like the scenarios above: this is not one interaction with
// three assertions, it is the whole data-safety promise end to end. Backup claims to be
// the copy that fully restores, as distinct from the CSV, so the thing worth proving is
// that every container survives a wipe byte for byte — not just the calls, but callback
// times, attempt counts, note-done flags, targets, percentage targets, spotlight items,
// easy leads and planned shifts.
async function roundTrip(browser) {
  const name = 'backup -> wipe -> restore preserves every container';
  const page = await browser.newPage({ viewport: VIEWPORT });
  page.setDefaultTimeout(10000);
  const problems = [];
  page.on('pageerror', e => problems.push('uncaught: ' + e.message));
  page.on('dialog', d => d.accept());          // the restore confirm
  await page.route(u => /^https?:/.test(u.href), r => r.abort());

  const fails = [];
  try {
    await page.goto(LEDGER, { waitUntil: 'domcontentloaded' });
    await page.evaluate(seed(`
      put({ entries: [
        { id:'a', callId:'a', date:DS, product:'Device', before:30, after:45, sg:true, ins:true,
          note:'Mrs Smith', attempts:2, callbackAt: DS+'T14:30', loggedAt:111 },
        { id:'b', callId:'a', date:DS, product:'SIM', before:10, after:15, loggedAt:111 },
        { id:'t', callId:'t', date:DS, product:'SIM', before:0, after:0, ss:true, loggedAt:111 },
        { id:'c', callId:'c', date:DS, product:'No sale', before:0, after:0, internal:true,
          note:'already handled', noteDone:true, loggedAt:111 } ],
        targets:      { [DS.slice(0,7)]: 900 },
        spotlights:   { [DS.slice(0,7)]: [{ id:'s', name:'iPhone 16', points:12, count:3 }] },
        easyLeads:    { [DS]: 4 },
        pctTargets:   { [DS.slice(0,7)]: { uplift:140, sg:55 } },
        planned:      { [DS.slice(0,7)]: [28,29] },
        theme:        { primary:'#4FC1B6', bg:'plum' },
        userName:     'Dave',
        challenge:    { [DS.slice(0,7)]: true },
        lastBackup: 222 });
    `));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);

    const before = await page.evaluate(k => localStorage.getItem(k), KEY);
    const dl = page.waitForEvent('download', { timeout: 8000 });
    await page.click('#backupBtn');
    const file = '/tmp/ledger-roundtrip.json';
    await (await dl).saveAs(file);

    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);
    if ((await page.textContent('#stCalls')).trim() !== '0') fails.push('wipe did not clear the ledger');

    await page.setInputFiles('#restoreFile', file);
    await page.waitForTimeout(900);

    const after = await page.evaluate(k => localStorage.getItem(k), KEY);
    const A = JSON.parse(before), B = JSON.parse(after);
    // colours travel with the Backup (v9.1), and are on screen after the restore, not only stored
    const shown = await page.evaluate(() => [getComputedStyle(document.documentElement).getPropertyValue('--brass').trim(),
                                             getComputedStyle(document.body).backgroundColor]);
    if (JSON.stringify(shown) !== JSON.stringify(['#4FC1B6', 'rgb(21, 15, 28)'])) fails.push(`colours after restore: ${JSON.stringify(shown)}`);
    for (const k of ['entries','targets','spotlights','easyLeads','pctTargets','planned','noTarget','theme','userName','challenge']) {
      if (JSON.stringify(A[k]) !== JSON.stringify(B[k])) {
        fails.push(`${k} did not survive: ${JSON.stringify(A[k])} -> ${JSON.stringify(B[k])}`);
      }
    }
    if (problems.length) fails.push(problems[0]);
  } catch (err) {
    fails.push('harness error: ' + String(err.message).split('\n')[0]);
  }

  if (fails.length) { failed++; console.log(`FAIL  ${name}`); fails.forEach(f => console.log(`        · ${f}`)); }
  else { passed++; console.log(` ok   ${name}`); }
  await page.close();
}

// ---------- callbacks never touch desktop notifications (v9.8) ----------
// They used to announce each callback time once on the desktop, and setting one asked
// Edge for permission — which, opened from a file, it asked every time. Now nothing
// asks: an overdue callback, a reload, a reschedule and setting a new one all leave the
// Notification API alone, and the tab title carries the reminder.
async function notifyOnce(browser) {
  const name = 'callbacks never touch desktop notifications: due, reloaded, rescheduled, newly set';
  const page = await browser.newPage({ viewport: VIEWPORT });
  page.setDefaultTimeout(10000);
  const fails = [];
  await page.route(u => /^https?:/.test(u.href), r => r.abort());
  await page.addInitScript(() => {
    window.__notif = 0; window.__asked = 0;
    function FakeNotification() { window.__notif++; }
    FakeNotification.permission = 'default';
    FakeNotification.requestPermission = () => { window.__asked++; return Promise.resolve('default'); };
    window.Notification = FakeNotification;
  });
  const touched = async when => {
    const [n, a] = await page.evaluate(() => [window.__notif, window.__asked]);
    if (n || a) fails.push(`${when}: ${n} shown, ${a} permission requests`);
  };
  try {
    await page.goto(LEDGER, { waitUntil: 'domcontentloaded' });
    await page.evaluate(seed(`
      put({ entries: [{ id:'cb0', callId:'cb0', date:DS, product:'Device', before:30, after:45,
                        note:'Mrs Smith re contract', attempts:0,
                        callbackAt: localDT(Date.now() - 20*60000), loggedAt:Date.now() }] });
    `));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(700);
    await touched('overdue on load');
    if (!/^📞 Callback due/.test(await page.title())) fails.push(`overdue: title "${await page.title()}"`);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(700);
    await touched('after a reload');
    // set a new time from the notes card: the path that used to ask for permission
    const inp = await page.$('#notesList [data-cbat="cb0"]');
    if (!inp) fails.push('fixture: no callback field on the notes card');
    else {
      // change, then click away: the blur is where it is confirmed (and where it used to ask)
      await inp.fill('2099-01-02T10:00'); await inp.dispatchEvent('change'); await page.click('h1'); await page.waitForTimeout(300);
      const t = ((await page.textContent('#toast')) || '').trim();
      if (!/^Callback set for/.test(t)) fails.push(`fixture: the blur path did not run (toast "${t}")`);
      await touched('setting a callback');
    }
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('uplift-ledger-v3')).entries[0]);
    if ('notifiedFor' in stored) fails.push(`entry still carries notifiedFor: ${JSON.stringify(stored)}`);
  } catch (err) {
    fails.push('harness error: ' + String(err.message).split('\n')[0]);
  }
  if (fails.length) { failed++; console.log(`FAIL  ${name}`); fails.forEach(f => console.log(`        · ${f}`)); }
  else { passed++; console.log(` ok   ${name}`); }
  await page.close();
}

console.log('\n— the data-safety promise, end to end —');
await roundTrip(browser);
await notifyOnce(browser);

// The version Sam reads off the header is how he confirms the emailed copy is the new
// one. The source holds it once; this asserts the screen shows exactly that, so a bump
// that never reached the page, or a page that stopped running its script, goes red.
// ---------- feature checks ----------
// One page per check: seed, load, run `fn(page)`, which returns a list of failures.
async function feature(browser, name, seedFn, fn) {
  const page = await browser.newPage({ viewport: VIEWPORT });
  await page.route(/^https?:/, r => r.abort());
  const errs = [];
  page.on('pageerror', e => errs.push('threw: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errs.push('console error: ' + m.text()); });
  await page.goto(LEDGER, { waitUntil: 'domcontentloaded' });
  if (seedFn) { await page.evaluate(seedFn); await page.reload({ waitUntil: 'domcontentloaded' }); }
  await page.waitForTimeout(250);
  let fails = [];
  try { fails = (await fn(page)) || []; } catch (err) { fails.push('harness error: ' + String(err.message).split('\n')[0]); }
  fails = fails.concat(errs);
  if (fails.length) { failed++; console.log(`FAIL  ${name}`); fails.forEach(f => console.log(`        · ${f}`)); }
  else { passed++; console.log(` ok   ${name}`); }
  await page.close();
}
const stored = page => page.evaluate(() => JSON.parse(localStorage.getItem('uplift-ledger-v3')).entries);

console.log('\n— features —');

// 28 (v8.1): Insurance can be attached to a SIM, as well as a Device, and is saved.
await feature(browser, 'insurance is offered on a SIM and saved with it', seed(`put({})`), async page => {
  const f = [];
  const shown = async () => page.$eval('#togIns', b => getComputedStyle(b).display !== 'none');
  await page.click('#productChips [data-p="Broadband"]');
  if (await shown()) f.push('insurance offered on Broadband');
  await page.click('#productChips [data-p="SIM"]');
  if (!(await shown())) return ['insurance not offered on SIM'];
  await page.click('#togIns');
  await page.fill('#fBefore', '20'); await page.fill('#fAfter', '30');
  await page.click('#submitBtn'); await page.waitForTimeout(200);
  const e = await stored(page);
  if (e.length !== 1) f.push(`${e.length} entries saved, expected 1`);
  else if (e[0].product !== 'SIM' || !e[0].ins) f.push(`saved ${e[0].product} ins=${e[0].ins}, expected SIM with insurance`);
  return f;
});

// 26 (v8.2): a notes card's edit opens the log form exactly as the call log's edit does
// for the same line; saving changes that line in place and keeps its note and callback.
const formState = page => page.evaluate(() => {
  const v = id => document.getElementById(id).value;
  const on = id => document.getElementById(id).classList.contains('active');
  return JSON.stringify({ title: document.getElementById('formTitle').textContent,
    before: v('fBefore'), after: v('fAfter'), date: v('fDate'), note: v('fNote'), cb: v('fCbAt'),
    product: (document.querySelector('#productChips .pchip.active') || {}).textContent,
    sg: on('togSG'), ins: on('togIns') });
});
await feature(browser, "a notes card's edit loads the line as the call log's edit does, and saves in place",
  seed(`put({ entries: [{ id:'n1', callId:'n1', date:DS, product:'Device', before:20, after:28, sg:true, ins:true,
                          note:'Mrs Smith re contract', attempts:1,
                          callbackAt: localDT(Date.now()+120*60000), loggedAt:Date.now() }]
                .concat(filler(3, DS)) })`),
  async page => {
    const f = [];
    await page.click('#entryList [data-act="edit"][data-id="n1"]');
    const viaLog = await formState(page);
    await page.click('#cancelBtn');
    await page.click('#notesList [data-notecall="n1"]');
    const viaNotes = await formState(page);
    if (viaNotes !== viaLog) f.push(`form differs: log ${viaLog} / notes ${viaNotes}`);
    if (!viaNotes.includes('"title":"Edit call"')) f.push('notes edit did not open the form for editing');
    await page.fill('#fAfter', '33');
    await page.click('#submitBtn'); await page.waitForTimeout(200);
    const e = await stored(page);
    const n1 = e.find(x => x.id === 'n1');
    if (e.length !== 4) f.push(`${e.length} entries after save, expected 4`);
    if (!n1 || n1.after !== 33) f.push(`line not updated in place (after = ${n1 && n1.after})`);
    else if (n1.note !== 'Mrs Smith re contract' || !n1.callbackAt || n1.attempts !== 1)
      f.push('note, callback or attempts lost on save');
    return f;
  });

// 27 (v8.3): a divider before each day in the calls list, with that day's calls and
// Household. Clock pinned to Wed 18 Nov 2026 so the three days share a month whatever
// day the suite runs. Expected figures worked by hand from the fixture:
//   18 Nov: call A = Device 30→45 (+15) + SIM 10→18 (+8) = +23; no sale; SIM +8; SIM +7
//           → 4 calls, +£38.00
//   17 Nov: SIM 12→20 (+8); SIM 20→25 (+5); Device 40→35 (−5); internal → 4 calls, +£8.00
//   16 Nov: Broadband 0→30 → 1 call, +£30.00
// The two SIM runs either side of midnight are adjacent in the list; before v8.3 they
// folded into one "SIM ×4 · 17 Nov – 18 Nov" row.
{
  const name = 'each day gets a divider with its calls and Household, and no row spans midnight';
  const page = await browser.newPage({ viewport: VIEWPORT });
  await page.route(/^https?:/, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-11-18T12:00:00'));
  const errs = [];
  page.on('pageerror', e => errs.push('threw: ' + e.message));
  await page.goto(LEDGER, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    const L = (id, cid, date, product, before, after, x = {}) =>
      Object.assign({ id, callId: cid, date, product, before, after, loggedAt: 1 }, x);
    const entries = [
      L('d9a','cA','2026-11-18','Device',30,45), L('d9b','cA','2026-11-18','SIM',10,18),
      L('d8','d8','2026-11-18','No sale',0,0),
      L('d2','d2','2026-11-18','SIM',20,28), L('d1','d1','2026-11-18','SIM',15,22),
      L('c9','c9','2026-11-17','SIM',12,20), L('c8','c8','2026-11-17','SIM',20,25),
      L('c2','c2','2026-11-17','Device',40,35), L('c1','c1','2026-11-17','No sale',0,0,{internal:true}),
      L('b1','b1','2026-11-16','Broadband',0,30)];
    localStorage.setItem('uplift-ledger-v3', JSON.stringify({ schemaVersion:1, entries, targets:{}, spotlights:{},
      easyLeads:{}, pctTargets:{}, planned:{}, noTarget:{} }));
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(250);
  const fails = [];
  const seps = await page.$$eval('#entryList .daySep', els => els.map(x => x.innerText.replace(/\s+/g, ' ').trim()));
  const want = ['Wed 18 Nov · 4 calls +£38.00', 'Tue 17 Nov · 4 calls +£8.00', 'Mon 16 Nov · 1 call +£30.00'];
  if (JSON.stringify(seps) !== JSON.stringify(want)) fails.push(`dividers ${JSON.stringify(seps)}, expected ${JSON.stringify(want)}`);
  const rows = await page.$$eval('#entryList > *', els => els.map(x => x.innerText.replace(/\s+/g, ' ').trim()));
  const spanning = rows.filter(r => /\d+ \w{3} – \d+ \w{3}/.test(r));
  if (spanning.length) fails.push(`rows spanning days: ${JSON.stringify(spanning)}`);
  // every row sits under its own day's divider
  const order = await page.$$eval('#entryList > *', els => els.map(x =>
    x.classList.contains('daySep') ? 'D' + x.getAttribute('data-day').slice(8) : (x.innerText.match(/(\d+) Nov/) || [, '?'])[1]));
  let cur = null;
  for (const o of order) { if (o[0] === 'D') cur = o.slice(1); else if (String(o).padStart(2, '0') !== cur) fails.push(`a ${o} Nov row sits under ${cur} Nov`); }
  // the today strip and today's divider are the same figure
  const strip = await page.$eval('#todayBody', el => el.innerText.replace(/\s+/g, ' '));
  if (!strip.includes('+£38.00') || !/\b4 Calls\b/i.test(strip)) fails.push(`today strip reads "${strip}", expected +£38.00 and 4 calls`);
  fails.push(...errs);
  if (fails.length) { failed++; console.log(`FAIL  ${name}`); fails.forEach(f => console.log(`        · ${f}`)); }
  else { passed++; console.log(` ok   ${name}  [${seps.length} dividers, ${order.length - seps.length} rows]`); }
  await page.close();
}

// 29 (v8.4): the tab icon is embedded in the file and decodes as a picture. A '#' left
// unencoded in the data URI would cut it off at the first colour and fail to decode.
await feature(browser, 'the tab icon is embedded and decodes', null, async page => {
  const r = await page.evaluate(() => new Promise(res => {
    const l = document.querySelector('link[rel="icon"]');
    if (!l) return res('no icon link');
    if (!l.getAttribute('href').startsWith('data:image/svg+xml,')) return res('icon is not embedded');
    const img = new Image();
    img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 32;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, 32, 32);
      const d = x.getImageData(0, 0, 32, 32).data; let brass = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 180 && d[i+1] > 130 && d[i+2] < 140) brass++;
      res(brass > 20 ? '' : `only ${brass} brass pixels: the £ did not draw`); };
    img.onerror = () => res('icon does not decode');
    img.src = l.href;
  }));
  return r ? [r] : [];
});

// 33 (v8.5): a spotlight item's name, points and count can be edited in its row.
// Fixture: iPhone 2 pts × 3 + Galaxy 1 pt × 1 = 7. Edited to 2.5 × 4: 10 + 1 = 11.
const spotSeed = seed(`put({ spotlights: { [DS.slice(0,7)]: [
  { id:'sA', name:'iPhone 16', points:2, count:3 }, { id:'sB', name:'Galaxy', points:1, count:1 } ] } })`);
const spotState = page => page.evaluate(() => ({
  total: document.getElementById('spotTotal').textContent,
  items: JSON.parse(localStorage.getItem('uplift-ledger-v3')).spotlights }));
await feature(browser, 'a spotlight item edits in place, and the total re-prices', spotSeed, async page => {
  const f = [];
  const t0 = (await spotState(page)).total;
  if (t0 !== '7') f.push(`fixture total ${t0}, expected 7`);
  await page.click('#spotList [data-act="sedit"][data-id="sA"]');
  await page.fill('#spotEditName', 'iPhone 16 128GB');
  await page.fill('#spotEditPts', '2.5');
  await page.fill('#spotEditCount', '4');
  await page.click('#spotList [data-act="ssave"]'); await page.waitForTimeout(150);
  const st = await spotState(page);
  const a = Object.values(st.items)[0].find(x => x.id === 'sA');
  if (!a || a.name !== 'iPhone 16 128GB' || a.points !== 2.5 || a.count !== 4) f.push(`saved ${JSON.stringify(a)}`);
  if (st.total !== '11') f.push(`total reads ${st.total}, expected 11`);
  if (await page.$('#spotEditName')) f.push('edit row still open after save');
  return f;
});
await feature(browser, 'a spotlight edit refuses a bad count, cancels with Esc, and survives a redraw', spotSeed, async page => {
  const f = [];
  await page.click('#spotList [data-act="sedit"][data-id="sA"]');
  await page.fill('#spotEditCount', '2.5');
  await page.click('#spotList [data-act="ssave"]'); await page.waitForTimeout(150);
  let a = Object.values((await spotState(page)).items)[0].find(x => x.id === 'sA');
  if (a.count !== 3) f.push(`a count of 2.5 was saved as ${a.count}`);
  if (!(await page.$('#spotEditName'))) { f.push('a refused save closed the edit row'); return f; }
  // a redraw from elsewhere keeps what is typed
  await page.fill('#spotEditName', 'half typed');
  await page.click('#easyInc'); await page.waitForTimeout(150);
  const kept = await page.$eval('#spotEditName', i => i.value).catch(() => null);
  if (kept !== 'half typed') f.push(`a redraw left the name box as ${JSON.stringify(kept)}`);
  await page.focus('#spotEditName'); await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  a = Object.values((await spotState(page)).items)[0].find(x => x.id === 'sA');
  if (await page.$('#spotEditName')) f.push('Esc did not close the edit row');
  if (a.name !== 'iPhone 16' || a.count !== 3) f.push(`Esc saved something: ${JSON.stringify(a)}`);
  return f;
});

// 32 (v8.6): the callback field has an OK button and a line saying what will be saved;
// Log call refuses a callback switched on but not completely filled in (it used to log
// the call and drop the callback, saying "Logged"); and on a notes card, a half-filled
// change keeps the time already saved (it used to wipe it).
const halfFill = async (page, sel) => { await page.focus(sel); await page.keyboard.press('Backspace'); };
const toastText = page => page.evaluate(() => document.body.innerText);
await feature(browser, 'log form: OK closes the calendar and the line confirms the callback', seed(`put({})`), async page => {
  const f = [];
  await page.click('#productChips [data-p="SIM"]'); await page.fill('#fBefore', '20'); await page.fill('#fAfter', '30');
  await page.click('#togCb');
  let line = await page.textContent('#cbConfirm');
  if (!/Pick a date and time/.test(line)) f.push(`with nothing picked the line reads "${line}"`);
  await page.fill('#fCbAt', '2026-12-11T10:00');
  await page.focus('#fCbAt'); await page.click('#cbOk');
  if (await page.evaluate(() => document.activeElement.id) === 'fCbAt') f.push('OK left focus in the field (the calendar would stay open)');
  line = await page.textContent('#cbConfirm');
  if (line !== '✓ Callback Fri 11 Dec, 10:00') f.push(`line reads "${line}"`);
  await page.click('#submitBtn'); await page.waitForTimeout(200);
  const e = await stored(page);
  if (e.length !== 1 || e[0].callbackAt !== '2026-12-11T10:00') f.push(`saved ${JSON.stringify(e.map(x => x.callbackAt))}`);
  return f;
});
await feature(browser, 'log form: a half-filled or empty callback is refused, not dropped', seed(`put({})`), async page => {
  const f = [];
  await page.click('#productChips [data-p="SIM"]'); await page.fill('#fBefore', '20'); await page.fill('#fAfter', '30');
  await page.click('#togCb');
  await page.click('#submitBtn'); await page.waitForTimeout(150);
  if ((await stored(page).catch(() => [])).length) { f.push('logged with the callback switched on and empty'); return f; }
  await page.fill('#fCbAt', '2026-12-11T10:00'); await halfFill(page, '#fCbAt');
  if (!/Not complete/.test(await page.textContent('#cbConfirm'))) f.push('line does not say the callback is incomplete');
  await page.click('#submitBtn'); await page.waitForTimeout(150);
  if ((await stored(page).catch(() => [])).length) f.push('logged with a half-filled callback');
  if (!/callback has no time/.test(await toastText(page))) f.push('no message saying why');
  if (await page.evaluate(() => document.activeElement.id) !== 'fCbAt') f.push('focus left the callback field');
  // turning the callback off lets the same call log
  await page.click('#togCb'); await page.click('#submitBtn'); await page.waitForTimeout(150);
  const e = await stored(page).catch(() => []);
  if (e.length !== 1 || e[0].callbackAt) f.push(`with the callback off: ${JSON.stringify(e)}`);
  return f;
});
const cbSeed = seed(`put({ entries: [{ id:'n1', callId:'n1', date:DS, product:'Device', before:1, after:2,
  note:'Mrs Smith', callbackAt:'2026-12-20T10:30', loggedAt:Date.now() }] })`);
await feature(browser, 'notes card: a half-filled change keeps the saved callback', cbSeed, async page => {
  const f = [];
  await halfFill(page, '[data-cbat="n1"]');
  await page.click('h1'); await page.waitForTimeout(250);
  const e = await stored(page);
  if (e[0].callbackAt !== '2026-12-20T10:30') f.push(`callback became ${JSON.stringify(e[0].callbackAt)}`);
  if (await page.inputValue('[data-cbat="n1"]') !== '2026-12-20T10:30') f.push('field not restored to the saved time');
  if (!/Callback not changed/.test(await toastText(page))) f.push('no message saying it was not changed');
  return f;
});
await feature(browser, 'notes card: a full change saves, through the OK button', cbSeed, async page => {
  const f = [];
  if (!(await page.$('[data-cbok="n1"]'))) return ['no OK button on the card'];
  await page.fill('[data-cbat="n1"]', '2026-12-21T09:15');
  await page.focus('[data-cbat="n1"]');
  await page.click('[data-cbok="n1"]'); await page.waitForTimeout(250);
  const e = await stored(page);
  if (e[0].callbackAt !== '2026-12-21T09:15') f.push(`callback is ${JSON.stringify(e[0].callbackAt)}`);
  if (!/Callback set for 21 Dec 09:15/.test(await toastText(page))) f.push('no confirmation');
  // editing the line loads its callback into the form with the line confirming it
  await page.click('#notesList [data-notecall="n1"]');
  const line = await page.textContent('#cbConfirm');
  if (line !== '✓ Callback Mon 21 Dec, 09:15') f.push(`edit shows "${line}"`);
  return f;
});

// 34 (v8.7): E no longer adds an easy lead. Control: '?' still opens the shortcuts
// list, so a page where no shortcut fires at all cannot pass this.
await feature(browser, 'E no longer adds an easy lead; other shortcuts still work', seed(`put({})`), async page => {
  const f = [];
  await page.click('h1');
  const n0 = await page.textContent('#easyCount');
  await page.keyboard.press('e'); await page.keyboard.press('E'); await page.waitForTimeout(150);
  const n1 = await page.textContent('#easyCount');
  if (n1 !== n0) f.push(`E changed easy leads ${n0} → ${n1}`);
  await page.keyboard.press('?'); await page.waitForTimeout(100);
  const open = await page.$eval('#shortcutScrim', el => getComputedStyle(el).display);
  if (open !== 'flex') f.push('control failed: ? did not open the shortcuts list');
  if (/<kbd>E<\/kbd>/.test(await page.$eval('#shortcutPanel', el => el.innerHTML))) f.push('shortcuts list still offers E');
  return f;
});

// 36 (v8.8): the break allowance. A fake clock drives it; Notification is stubbed to
// record what would be shown. Times worked by hand in each check.
const T0 = new Date('2026-11-18T10:00:00').getTime();
async function breakCheck(name, stateFn, fn) {
  const page = await browser.newPage({ viewport: VIEWPORT });
  await page.route(/^https?:/, r => r.abort());
  await page.addInitScript(() => {
    // 45 (v9.8): the ledger must never touch desktop notifications. A stub that says
    // 'default' would make any request show; this records one if it is ever made.
    window.__notes = [];
    window.Notification = function (t, o) { window.__notes.push('shown: ' + t); };
    window.Notification.permission = 'default';
    window.Notification.requestPermission = () => { window.__notes.push('asked'); return Promise.resolve('default'); };
    // every toast, in order, so a check can see one that has since been replaced
    window.__toasts = [];
    document.addEventListener('DOMContentLoaded', () => {
      const t = document.getElementById('toast');
      new MutationObserver(() => { const x = t.textContent.trim(); if (x && x !== window.__toasts[window.__toasts.length - 1]) window.__toasts.push(x); })
        .observe(t, { childList: true, characterData: true, subtree: true });
    });
  });
  // installed a second early and paused at T0: time then moves only when a check moves it
  await page.clock.install({ time: T0 - 1000 });
  await page.clock.pauseAt(T0);
  const errs = [];
  page.on('pageerror', e => errs.push('threw: ' + e.message));
  await page.goto(LEDGER, { waitUntil: 'domcontentloaded' });
  if (stateFn) { await page.evaluate(stateFn, T0); await page.reload({ waitUntil: 'domcontentloaded' }); }
  await page.clock.runFor(1100);
  const read = async () => ({ left: await page.textContent('#breakLeft'), state: await page.textContent('#breakState'),
                              btn: (await page.textContent('#breakToggle')).trim() });
  let f = [];
  try { f = (await fn(page, read)) || []; } catch (err) { f.push('harness error: ' + String(err.message).split('\n')[0]); }
  f.push(...errs);
  const notes = await page.evaluate(() => window.__notes.slice()).catch(() => []);
  if (notes.length) f.push(`desktop notifications touched: ${JSON.stringify(notes)}`);
  if (f.length) { failed++; console.log(`FAIL  ${name}`); f.forEach(x => console.log(`        · ${x}`)); }
  else { passed++; console.log(` ok   ${name}`); }
  await page.close();
}
const MIN = 60000;
const toastsOf = page => page.evaluate(() => window.__toasts.slice());
const BASE = 'Chalk · Household Ledger';
// The row redraws once a second, so a reading can trail the true figure by up to 1s
// depending on where the tick falls. Compare with that tolerance, and no more.
const secs = t => { const m = String(t).match(/^([+]?)(\d+):(\d\d):(\d\d)$/); if (!m) return NaN;
  return (m[1] ? -1 : 1) * (+m[2] * 3600 + +m[3] * 60 + +m[4]); };
const near = (shown, want) => Math.abs(secs(shown) - secs(want)) <= 1;
await breakCheck('break: starts at 1:30, spends only while running, across breaks', null, async (page, read) => {
  const f = [];
  let r = await read();
  if (!near(r.left, '1:30:00') || !/left today/.test(r.state)) f.push(`fresh: ${JSON.stringify(r)}`);
  await page.click('#breakToggle'); await page.clock.runFor(20 * MIN);
  r = await read();
  if (!near(r.left, '1:10:00') || !/on break/.test(r.state) || !/Back/.test(r.btn)) f.push(`20 min into a break: ${JSON.stringify(r)}`);
  await page.click('#breakToggle'); await page.clock.runFor(60 * MIN);
  r = await read();
  if (!near(r.left, '1:10:00') || !/Start/.test(r.btn)) f.push(`paused an hour: ${JSON.stringify(r)}`);
  await page.click('#breakToggle'); await page.clock.runFor(15 * MIN);
  if (!near((r = await read()).left, '0:55:00')) f.push(`second break, 15 min: ${r.left}`);
  return f;
});
await breakCheck('break: reads right after the page was away (locked, asleep, closed)',
  t => localStorage.setItem('uplift-ledger-break', JSON.stringify({ day: '2026-11-18', allowMs: 90*60000,
        usedMs: 5*60000, since: t - 10*60000, warned: false, overNotified: false })),
  async (page, read) => {
    // 5 used before, 10 into this break: 90 - 15 = 75 left
    const r = await read();
    return near(r.left, '1:15:00') && /on break/.test(r.state) ? [] : [`after reload: ${JSON.stringify(r)}`];
  });
await breakCheck('break: warns at 5 minutes, then counts over in red, each notice once, on the page and the tab',
  t => localStorage.setItem('uplift-ledger-break', JSON.stringify({ day: '2026-11-18', allowMs: 90*60000,
        usedMs: 84*60000, since: null })),
  async (page, read) => {
    const f = [];
    const warnings = async () => (await toastsOf(page)).filter(x => /^5 minutes of break left|^Break allowance used/.test(x)).map(x => x.split(' \u2014')[0]);
    if (await page.title() !== BASE) f.push(`6 left, paused: title "${await page.title()}"`);
    await page.click('#breakToggle'); await page.clock.runFor(30000);
    if (await page.title() !== BASE) f.push(`6 left, running: title "${await page.title()}"`);
    // mid-minute, so the once-a-second redraw can't sit on a boundary: 3:30 left reads 4 min
    await page.clock.runFor(120000);                                        // 6 → 3:30 left
    if (JSON.stringify(await warnings()) !== '["5 minutes of break left"]') f.push(`at 3:30 left, toasts: ${JSON.stringify(await toastsOf(page))}`);
    if (await page.title() !== '\u23F0 4 min break left \u2014 ' + BASE) f.push(`at 3:30 left: title "${await page.title()}"`);
    await page.clock.runFor(4.5 * MIN);                                     // 3:30 left → 1 over
    const r = await read();
    if (!near(r.left, '+0:01:00') || !/over/.test(r.state)) f.push(`1 minute over: ${JSON.stringify(r)}`);
    if (await page.$eval('#breakLeft', el => getComputedStyle(el).color) !== 'rgb(222, 110, 92)') f.push('over is not red');
    if (await page.title() !== '\u23F0 Break over \u2014 ' + BASE) f.push(`over: title "${await page.title()}"`);
    await page.clock.runFor(5 * MIN);
    if (JSON.stringify(await warnings()) !== '["5 minutes of break left","Break allowance used"]') f.push(`toasts: ${JSON.stringify(await toastsOf(page))}`);
    // back from break: the tab is plain again
    await page.click('#breakToggle'); await page.clock.runFor(1000);
    if (await page.title() !== BASE) f.push(`after Back: title "${await page.title()}"`);
    return f;
  });
await breakCheck('break: a new day starts full, keeps a changed allowance, drops a break left running',
  t => localStorage.setItem('uplift-ledger-break', JSON.stringify({ day: '2026-11-17', allowMs: 120*60000,
        usedMs: 60*60000, since: t - 14*3600000 })),
  async (page, read) => {
    const r = await read();
    return r.left === '2:00:00' && /Start/.test(r.btn) ? [] : [`next morning: ${JSON.stringify(r)}`];
  });
await breakCheck('break: 1:30 and 1:15 presets, switched mid-break', null, async (page, read) => {
  const f = [];
  const active = () => page.$$eval('#breakPresets .active', b => b.map(x => x.textContent));
  if (JSON.stringify(await active()) !== '["1:30"]') f.push(`fresh: active ${JSON.stringify(await active())}`);
  await page.click('#breakToggle'); await page.clock.runFor(10 * MIN);
  await page.click('#breakPresets [data-allow="75"]'); await page.clock.runFor(1000);
  // 75 allowed, 10 (and a second) spent
  const r = await read();
  if (!near(r.left, '1:05:00') || !/on break/.test(r.state)) f.push(`switched to 1:15 mid-break: ${JSON.stringify(r)}`);
  if (JSON.stringify(await active()) !== '["1:15"]') f.push(`after 1:15: active ${JSON.stringify(await active())}`);
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('uplift-ledger-break')));
  if (st.allowMs !== 75 * MIN) f.push(`stored ${st.allowMs}`);
  return f;
});
await breakCheck('break: a 1:15 day is followed by a 1:15 morning',
  t => localStorage.setItem('uplift-ledger-break', JSON.stringify({ day: '2026-11-17', allowMs: 75*60000, usedMs: 75*60000, since: null })),
  async (page, read) => {
    const r = await read();
    const act = await page.$$eval('#breakPresets .active', b => b.map(x => x.textContent));
    return near(r.left, '1:15:00') && JSON.stringify(act) === '["1:15"]' ? [] : [`next morning: ${JSON.stringify(r)} active ${JSON.stringify(act)}`];
  });

// 44 (v9.7): the time left can be typed in. Minutes, h:mm, or +5 for over; never more
// than the day's allowance; a running break carries on; the presets still work after it.
async function typeLeft(page, v, key = 'Enter') {
  await page.click('#breakLeft');
  await page.fill('#breakEdit', v);
  if (key === 'blur') await page.click('h1'); else await page.press('#breakEdit', key);
  await page.clock.runFor(1000);
  return ((await page.textContent('#toast')) || '').trim();
}
await breakCheck('break: typing 45 sets 0:45 left, and a 1:15 switch then reads 0:30', null, async (page, read) => {
  const f = [];
  const t = await typeLeft(page, '45');
  let r = await read();
  if (!near(r.left, '0:45:00') || !/left today/.test(r.state)) f.push(`after 45: ${JSON.stringify(r)}`);
  if (t !== 'Break left today: 0:45') f.push(`toast "${t}"`);
  if (await page.$eval('#breakEdit', el => el.offsetParent !== null)) f.push('editor still open after Enter');
  await page.click('#breakPresets [data-allow="75"]'); await page.clock.runFor(1000);
  if (!near((r = await read()).left, '0:30:00')) f.push(`45 left on 1:30, switched to 1:15: ${r.left}`);
  await typeLeft(page, '1:05');
  if (!near((r = await read()).left, '1:05:00')) f.push(`h:mm "1:05": ${r.left}`);
  return f;
});
await breakCheck('break: changed mid-break, it carries on counting from the new figure', null, async (page, read) => {
  const f = [];
  await page.click('#breakToggle'); await page.clock.runFor(10 * MIN);
  await typeLeft(page, '1:00');
  let r = await read();
  if (!near(r.left, '1:00:00') || !/on break/.test(r.state)) f.push(`set to 1:00 mid-break: ${JSON.stringify(r)}`);
  await page.clock.runFor(5 * MIN);
  if (!near((r = await read()).left, '0:55:00')) f.push(`5 minutes later: ${r.left}`);
  // opening it and clicking away changes nothing, not even the seconds
  await page.clock.runFor(30000);
  const was = (await read()).left;
  await page.click('#breakLeft'); await page.click('h1'); await page.clock.runFor(1000);
  // one second passes while it is open, so allow two
  if (Math.abs(secs((r = await read()).left) - secs(was)) > 2) f.push(`opened and left: ${was} -> ${r.left}`);
  return f;
});
await breakCheck('break: +5 and +0:05 set time over, in red', null, async (page, read) => {
  const f = [];
  let t = await typeLeft(page, '+5');
  let r = await read();
  if (!near(r.left, '+0:05:00') || !/over/.test(r.state)) f.push(`+5: ${JSON.stringify(r)}`);
  if (t !== 'Break: 0:05 over today') f.push(`toast "${t}"`);
  if (await page.$eval('#breakLeft', el => getComputedStyle(el).color) !== 'rgb(222, 110, 92)') f.push('over is not red');
  await typeLeft(page, '20'); await typeLeft(page, '+0:05');
  if (!near((r = await read()).left, '+0:05:00')) f.push(`+0:05: ${r.left}`);
  return f;
});
await breakCheck('break: more than the allowance, or nonsense, changes nothing and says why', null, async (page, read) => {
  const f = [];
  let t = await typeLeft(page, '1:40');
  if (t !== 'That’s more than today’s 1:30') f.push(`1:40 on a 1:30 day: toast "${t}"`);
  if (!await page.$eval('#breakEdit', el => el.offsetParent !== null)) f.push('editor closed on a refused Enter');
  await page.press('#breakEdit', 'Escape'); await page.clock.runFor(1000);
  let r = await read();
  if (!near(r.left, '1:30:00')) f.push(`after Esc: ${r.left}`);
  t = await typeLeft(page, 'half an hour', 'blur');
  if (!/^Break time not changed/.test(t)) f.push(`clicking away from nonsense: toast "${t}"`);
  if (!near((r = await read()).left, '1:30:00')) f.push(`after nonsense: ${r.left}`);
  if (await page.$eval('#breakEdit', el => el.offsetParent !== null)) f.push('editor left open after clicking away');
  for (const bad of ['1:75', '-5', '45m']) {
    await typeLeft(page, bad, 'blur');
    if (!near((r = await read()).left, '1:30:00')) f.push(`"${bad}" was taken: ${r.left}`);
  }
  return f;
});
// 47 (v10.0): no colon needed. 1–2 digits are minutes; 3–4 are h:mm, the last two
// the minutes. The box keeps what you typed and a note beside it shows the reading.
await breakCheck('break: digits alone — 36 is 0:36, 90 is 1:30, 130 is 1:30, 100 is 1:00, +105 is 1:05 over',
  t => localStorage.setItem('uplift-ledger-break', JSON.stringify({ day: '2026-11-18', allowMs: 120*60000, usedMs: 0, since: null })),
  async (page, read) => {
    const f = [];
    for (const [typed, want] of [['36', '0:36:00'], ['5', '0:05:00'], ['90', '1:30:00'], ['130', '1:30:00'],
                                 ['100', '1:00:00'], ['136', '1:36:00'], ['0115', '1:15:00'], ['+105', '+1:05:00'], ['+5', '+0:05:00']]) {
      await typeLeft(page, typed);
      const r = await read();
      if (!near(r.left, want)) f.push(`"${typed}" read as ${r.left}, expected ${want}`);
    }
    // a minute part over 59 is not a time. 160 read wrongly would be exactly 2:00, inside
    // this 2:00 day, so only that rule can refuse it (175 would be refused as too long)
    await typeLeft(page, '20');
    await typeLeft(page, '160', 'blur');
    if (!near((await read()).left, '0:20:00')) f.push(`"160" was taken: ${(await read()).left}`);
    return f;
  });
await breakCheck('break: as you type, a note shows the reading; the box keeps your digits', null, async (page, read) => {
  const f = [];
  await page.click('#breakLeft');
  const note = () => page.textContent('#breakRead').then(t => t.trim());
  if (await note() !== '= 1:30') f.push(`on opening: "${await note()}"`);
  await page.fill('#breakEdit', '');
  for (const [k, want] of [['1', '= 0:01'], ['3', '= 0:13'], ['6', '= 1:36 · more than 1:30']]) {
    await page.type('#breakEdit', k);
    if (await note() !== want) f.push(`after typing to "${await page.inputValue('#breakEdit')}": note "${await note()}", expected "${want}"`);
  }
  if (await page.inputValue('#breakEdit') !== '136') f.push(`the box was rewritten to "${await page.inputValue('#breakEdit')}"`);
  await page.fill('#breakEdit', '175');
  await page.dispatchEvent('#breakEdit', 'input');
  if (await note() !== 'not a time') f.push(`175: note "${await note()}"`);
  await page.fill('#breakEdit', '+5'); await page.dispatchEvent('#breakEdit', 'input');
  if (await note() !== '= 0:05 over') f.push(`+5: note "${await note()}"`);
  await page.press('#breakEdit', 'Enter'); await page.clock.runFor(1000);
  if (await page.$eval('#breakRead', el => el.offsetParent !== null)) f.push('note still shown after Enter');
  return f;
});
await breakCheck('break: set back above 5 minutes, the warning comes again',
  t => localStorage.setItem('uplift-ledger-break', JSON.stringify({ day: '2026-11-18', allowMs: 90*60000,
        usedMs: 84*60000, since: null })),
  async (page, read) => {
    const f = [];
    await page.click('#breakToggle'); await page.clock.runFor(2 * MIN);   // 6 → 4 left: warned
    await typeLeft(page, '20');
    await page.clock.runFor(16 * MIN);                                      // 20 → 4 left
    const warned = (await toastsOf(page)).filter(x => x.startsWith('5 minutes of break left')).length;
    if (warned !== 2) f.push(`warned ${warned} times: ${JSON.stringify(await toastsOf(page))}`);
    return f;
  });

// 45 (v9.8): no desktop notifications. The source names none, so nothing can ask Edge.
{
  const name = 'no desktop notifications: the source never names them';
  const src = (await import('fs')).readFileSync(fileURLToPath(LEDGER), 'utf8');
  const hits = src.split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => /\bNotification\b/.test(l));
  if (hits.length) { failed++; console.log(`FAIL  ${name}`); hits.forEach(([n, l]) => console.log(`        · line ${n}: ${l.trim().slice(0, 100)}`)); }
  else { passed++; console.log(` ok   ${name}`); }
}
await feature(browser, 'a callback due shows in the tab title; dismissing it clears the title', callbackSeed(-10), async page => {
  const f = [];
  await page.waitForTimeout(300);
  if (await page.title() !== '\uD83D\uDCDE Callback due \u2014 ' + BASE) f.push(`due: title "${await page.title()}"`);
  const x = await page.$('#callbackAlert [data-cbdismiss]');
  if (!x) { f.push('fixture: no dismiss control found in the banner'); return f; }
  await x.click(); await page.waitForTimeout(200);
  if (await page.title() !== BASE) f.push(`dismissed: title "${await page.title()}"`);
  return f;
});

// v8.9: every colour is named once in :root and used by name, so a colour setting can
// recolour the whole page. Outside :root, only the chart may write a colour out by hand
// (it draws on a canvas, which cannot read a CSS variable). This fails if one creeps back.
{
  const name = 'no colour is written out by hand outside :root and the palette choices';
  const lines = (await import('fs')).readFileSync(fileURLToPath(LEDGER), 'utf8').split('\n');
  const rs = lines.findIndex(l => l.trim() === ':root{'), re = lines.findIndex((l, i) => i > rs && l.trim() === '}');
  const cs = lines.findIndex(l => l.includes('// ---------- palette definitions ----------')),
        ce = lines.findIndex(l => l.includes('// ---------- end palette definitions ----------'));
  const stray = [];
  lines.forEach((l, i) => { if ((i >= rs && i <= re) || (i >= cs && i <= ce)) return;
    const m = l.match(/#[0-9A-Fa-f]{6}\b/g); if (m) stray.push(`line ${i + 1}: ${m.join(' ')}`); });
  const fails = [];
  if (rs < 0 || cs < 0 || re < 0 || ce < 0) fails.push('could not find :root or the palette block: the check is blind');
  if (stray.length) fails.push(...stray.slice(0, 5), stray.length > 5 ? `…and ${stray.length - 5} more` : '');
  const f = fails.filter(Boolean);
  if (f.length) { failed++; console.log(`FAIL  ${name}`); f.forEach(x => console.log(`        · ${x}`)); }
  else { passed++; console.log(` ok   ${name}  [${lines.length} lines; :root ${rs + 1}-${re + 1}, palette ${cs + 1}-${ce + 1}]`); }
}

// 35 (v9.1): colours. The default leaves :root untouched; a choice recolours the page,
// the tab icon follows, it survives a reload, and a primary too dark to read is refused.
const cssVar = (page, n) => page.evaluate(n => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), n);
await feature(browser, 'colours: default untouched; a primary and background recolour the page and stay', seed(`put({})`), async page => {
  const f = [];
  if (await page.evaluate(() => document.documentElement.getAttribute('style'))) f.push('default sets inline colours on the page');
  await page.click('#themeBtn');
  await page.click('#themePrimaries [data-primary="#4FC1B6"]');
  await page.click('#themeBgs [data-bg="forest"]');
  const btn = await page.$eval('#submitBtn', b => getComputedStyle(b).backgroundColor);
  if (btn !== 'rgb(79, 193, 182)') f.push(`Log call button is ${btn}`);
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  if (bg !== 'rgb(11, 22, 19)') f.push(`background is ${bg}`);
  if (!(await page.getAttribute('#tabIcon', 'href')).includes('%234FC1B6')) f.push('tab icon did not follow the primary');
  // red and green keep their meaning
  if (await cssVar(page, '--down') !== '#DE6E5C' || await cssVar(page, '--good') !== '#6FC28B') f.push('red or green moved');
  await page.keyboard.press('Escape');
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(200);
  if (await cssVar(page, '--brass') !== '#4FC1B6' || await cssVar(page, '--ink') !== '#0B1613') f.push('choice lost on reload');
  await page.click('#themeBtn'); await page.click('#themeReset');
  if (await page.evaluate(() => document.documentElement.getAttribute('style'))) f.push('reset left inline colours');
  if (!(await page.getAttribute('#tabIcon', 'href')).includes('%23E4B45A')) f.push('reset did not restore the icon');
  return f;
});
await feature(browser, 'colours: a primary too dark, or passing for the red or green, is refused and says why', seed(`put({})`), async page => {
  const f = [];
  await page.click('#themeBtn');
  await page.$eval('#themeCustom', i => { i.value = '#303030'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
  if (await cssVar(page, '--brass') !== '#E4B45A') f.push(`a dark primary was applied: ${await cssVar(page, '--brass')}`);
  if (!/Too dark/.test(await page.textContent('#themeNote'))) f.push('no message');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('uplift-ledger-v3') || '{}').theme);
  if (stored && stored.primary !== '#E4B45A') f.push(`stored ${JSON.stringify(stored)}`);
  // nor one that passes for the red that means down (a coral did, on the month's total)
  await page.$eval('#themeCustom', i => { i.value = '#f08a6c'; i.dispatchEvent(new Event('change', { bubbles: true })); });
  if (await cssVar(page, '--brass') !== '#E4B45A') f.push('a coral, beside the red, was applied');
  if (!/red that means down/.test(await page.textContent('#themeNote'))) f.push('no message for the coral');
  await page.$eval('#themeCustom', i => { i.value = '#6fd08b'; i.dispatchEvent(new Event('change', { bubbles: true })); });
  if (await cssVar(page, '--brass') !== '#E4B45A') f.push('a green, beside the good green, was applied');
  // every swatch offered must itself be allowed
  for (const h of await page.$$eval('#themePrimaries [data-primary]', b => b.map(x => x.dataset.primary))) {
    await page.click(`#themePrimaries [data-primary="${h}"]`);
    if (await cssVar(page, '--brass') !== h) f.push(`swatch ${h} is offered but refused`);
  }
  await page.click('#themeReset');
  // a light custom colour is fine, and dark text goes on it
  await page.$eval('#themeCustom', i => { i.value = '#ffd1e8'; i.dispatchEvent(new Event('change', { bubbles: true })); });
  if (await cssVar(page, '--brass') !== '#FFD1E8') f.push('a light custom colour was refused');
  if (await cssVar(page, '--on-brass') !== '#0D1420') f.push('text on a light primary is not dark');
  return f;
});
await feature(browser, 'colours: a backup from before v9.1 leaves the chosen colours alone',
  seed(`put({ theme: { primary:'#B9A3F0', bg:'charcoal' } })`), async page => {
    const f = [];
    // adopt an old-style payload (no theme) through the same path Restore uses
    const file = '/tmp/ledger-old-backup.json';
    (await import('fs')).writeFileSync(file, JSON.stringify({ schemaVersion: 1, savedAt: 1, entries: [], targets: {} }));
    page.on('dialog', d => d.accept());
    await page.setInputFiles('#restoreFile', file); await page.waitForTimeout(600);
    if (await cssVar(page, '--brass') !== '#B9A3F0') f.push(`old backup changed the primary to ${await cssVar(page, '--brass')}`);
    return f;
  });

// 37 (v9.2): the note box asks for notes, not for a customer's name and number.
await feature(browser, 'the note box says "Add call notes here"', null, async page => {
  const ph = await page.getAttribute('#fNote', 'placeholder');
  return ph === 'Add call notes here' ? [] : [`placeholder is "${ph}"`];
});

// 38 (v9.3): "Chalk" is the product (the tab title); the header line is the user's own
// desk, from a name set once in settings, which also heads the copied summary.
// Since v9.9 the summary opens in a panel and is copied from there. This reads it the
// way the user does, and fails loudly if what the panel shows is not what was copied.
async function summaryOf(page) {
  await page.evaluate(() => { window.__copied = null;
    navigator.clipboard.writeText = t => { window.__copied = t; return Promise.resolve(); }; });
  await page.click('#summaryBtn'); await page.waitForTimeout(100);
  if (!await page.$eval('#summaryScrim', el => getComputedStyle(el).display !== 'none')) return null;
  const shown = await page.textContent('#summaryText');
  await page.click('#summaryCopy'); await page.waitForTimeout(150);
  const copied = await page.evaluate(() => window.__copied);
  await page.keyboard.press('Escape'); await page.waitForTimeout(50);
  if (shown !== copied) throw new Error(`the panel showed ${JSON.stringify(shown)} but copied ${JSON.stringify(copied)}`);
  return copied;
}
await feature(browser, 'no name set: no desk line, and the summary heads with the month alone', seed(`put({ entries: filler(2, DS) })`), async page => {
  const f = [];
  if (await page.title() !== 'Chalk · Household Ledger') f.push(`tab title "${await page.title()}"`);
  if (await page.$eval('#deskName', el => getComputedStyle(el).display) !== 'none') f.push('desk line shown with no name');
  const first = String(await summaryOf(page)).split('\n')[0];
  if (!/^[A-Z][a-z]+ \d{4}$/.test(first)) f.push(`summary first line "${first}"`);
  if (/Chalk/.test(await page.content().then(h => h.replace(/<title>[^<]*<\/title>/, '')))) f.push('"Chalk" appears on the page outside the tab title');
  return f;
});
await feature(browser, "a name set in settings: \"DAVE'S SALES DESK\", the summary, and it stays", seed(`put({ entries: filler(2, DS) })`), async page => {
  const f = [];
  await page.click('#themeBtn');
  await page.fill('#setName', '  Dave  ');
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  const desk = await page.$eval('#deskName', el => el.innerText);
  if (desk !== 'DAVE’S SALES DESK') f.push(`desk line "${desk}"`);
  const first = String(await summaryOf(page)).split('\n')[0];
  if (!/ — Dave$/.test(first)) f.push(`summary first line "${first}"`);
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(200);
  if (await page.$eval('#deskName', el => el.innerText) !== 'DAVE’S SALES DESK') f.push('name lost on reload');
  // markup in a name is shown as typed, never run
  await page.click('#themeBtn'); await page.fill('#setName', '<b>Jo</b>'); await page.press('#setName', 'Enter');
  if (await page.$eval('#deskName', el => el.innerHTML) !== '&lt;b&gt;Jo&lt;/b&gt;’s sales desk') f.push('markup in the name was not escaped');
  // clearing the name takes the line away again, and the summary drops it
  await page.fill('#setName', ''); await page.press('#setName', 'Enter');
  if (await page.$eval('#deskName', el => getComputedStyle(el).display) !== 'none') f.push('a cleared name left an empty desk line');
  await page.keyboard.press('Escape');
  const after = String(await summaryOf(page)).split('\n')[0];
  if (/ — /.test(after)) f.push(`a cleared name is still in the summary: "${after}"`);
  return f;
});

// 41 (v9.4): the £50/day challenge. Clock pinned to Tue 15 Dec 2026, midday. Worked by hand:
//   logged: 1,2,3,5,8,9,10,12,15 = 9 days, each SIM 10 → 30 (+£20), so the month is +£180
//   marked: 4 (past, not worked: ignored), 16,17,18,19,22,23,24,26,29,30,31 = 11 future
//   target: £50 × (9 + 11) = £50 × 20 = £1,000; 180 / 1000 = 18%
//   mark 27: × 21 = £1,050; unmark 31: back to × 20 = £1,000. Off: the typed £400 returns.
{
  const name = '£50/day challenge: £50 × (logged + marked) days, live with the calendar';
  const page = await browser.newPage({ viewport: VIEWPORT });
  await page.route(/^https?:/, r => r.abort());
  await page.clock.install({ time: new Date('2026-12-15T11:59:59') }); await page.clock.pauseAt(new Date('2026-12-15T12:00:00'));
  const errs = []; page.on('pageerror', e => errs.push('threw: ' + e.message));
  await page.goto(LEDGER, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    const pad = n => String(n).padStart(2, '0');
    const entries = [1,2,3,5,8,9,10,12,15].map(d => ({ id:'e'+d, callId:'e'+d, date:'2026-12-'+pad(d), product:'SIM', before:10, after:30, loggedAt:1 }));
    entries.push({ id:'n15', callId:'n15', date:'2026-12-15', product:'No sale', before:0, after:0, loggedAt:1 });
    localStorage.setItem('uplift-ledger-v3', JSON.stringify({ schemaVersion:1, entries, targets:{'2026-12':400}, spotlights:{},
      easyLeads:{}, pctTargets:{}, planned:{'2026-12':[4,16,17,18,19,22,23,24,26,29,30,31]}, noTarget:{}, lastBackup:Date.now() }));
  });
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.clock.runFor(500);
  const f = [];
  const tgt = () => page.$eval('#challengeTarget', el => el.textContent);
  const rail = () => page.$eval('#railNote', el => el.textContent);
  if (await page.textContent('#calSummary') !== '9 logged · 11 shifts marked') f.push(`calendar says "${await page.textContent('#calSummary')}"`);
  if (await page.textContent('#targetBtn') !== '£400.00') f.push(`typed target shows "${await page.textContent('#targetBtn')}"`);
  await page.click('#challengeBtn');
  if (await tgt() !== '£50 × 20 days = £1,000.00') f.push(`on: "${await tgt()}"`);
  if (!/^18%/.test(await rail())) f.push(`rail: "${await rail()}"`);
  await page.click('[data-planday="27"]');
  if (await tgt() !== '£50 × 21 days = £1,050.00') f.push(`after marking 27: "${await tgt()}"`);
  await page.click('[data-planday="31"]');
  if (await tgt() !== '£50 × 20 days = £1,000.00') f.push(`after unmarking 31: "${await tgt()}"`);
  const sum = String(await summaryOf(page)).split('\n').find(l => l.startsWith('Household'));
  if (sum !== 'Household: +£180.00 (target £1,000.00, £50 × 20 days · 18%)') f.push(`summary: "${sum}"`);
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.clock.runFor(500);
  if (await tgt() !== '£50 × 20 days = £1,000.00') f.push(`after reload: "${await tgt()}"`);
  await page.click('#challengeBtn');
  if (await page.textContent('#targetBtn') !== '£400.00' || !(await page.isVisible('#targetBtn'))) f.push('switching off did not bring back the typed £400');
  f.push(...errs);
  if (f.length) { failed++; console.log(`FAIL  ${name}`); f.forEach(x => console.log(`        · ${x}`)); }
  else { passed++; console.log(` ok   ${name}`); }
  await page.close();
}

// 42 (v9.5): the month's target. Seed: target £400, the month at +£380. Logging SIM
// 10 → 40 (+£30) takes it to £410, across the line: the toast says so and the banner
// shows, once. Banners are counted as they are added, since each removes itself.
const hitSeed = seed(`put({ targets: { [DS.slice(0,7)]: 400 },
  entries: [{ id:'h0', callId:'h0', date:DS, product:'Device', before:0, after:380, loggedAt:1 }] })`);
async function logCall(page, product, before, after) {
  await page.click(`#productChips [data-p="${product}"]`);
  await page.fill('#fBefore', String(before)); await page.fill('#fAfter', String(after));
  await page.click('#submitBtn'); await page.waitForTimeout(200);
  return page.textContent('#toast');
}
const watchBanners = page => page.evaluate(() => { window.__banners = [];
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && /TARGET HIT|BROADBAND/.test(n.textContent)) window.__banners.push(n.textContent); })))
    .observe(document.body, { childList: true }); });
const banners = page => page.evaluate(() => window.__banners.slice());
await feature(browser, 'target hit: crossing it celebrates once, and the toast says so', hitSeed, async page => {
  const f = [];
  await watchBanners(page);
  const t1 = await logCall(page, 'SIM', 10, 40);
  if (!/Monthly target hit/.test(t1)) f.push(`toast on crossing: "${t1}"`);
  let b = await banners(page);
  if (b.length !== 1 || !/TARGET HIT/.test(b[0])) f.push(`banners on crossing: ${JSON.stringify(b)}`);
  const t2 = await logCall(page, 'SIM', 10, 20);
  if (/target hit/i.test(t2)) f.push(`a second call above target celebrated again: "${t2}"`);
  if ((await banners(page)).length !== 1) f.push('a second banner');
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(200);
  await watchBanners(page);
  // drop back under (delete the two SIM calls: 420 → 380) and cross again: not twice a month
  for (let i = 0; i < 2; i++) {
    const fold = await page.$('#entryList [data-stack]:has-text("tap to expand")');
    if (fold) { await fold.click(); await page.waitForTimeout(100); }
    const del = await page.$('#entryList [data-act="del"]:not([data-id="h0"])');
    if (!del) { f.push('fixture: no SIM call to delete'); return f; }
    await del.click(); await page.waitForTimeout(150);
  }
  const under = await page.evaluate(() => JSON.parse(localStorage.getItem('uplift-ledger-v3')).entries.length);
  if (under !== 1) f.push(`fixture: ${under} entries after deleting, expected 1`);
  const t3 = await logCall(page, 'SIM', 10, 40);
  if (/target hit/i.test(t3) || (await banners(page)).length) f.push(`crossed a second time after a reload and celebrated again: "${t3}"`);
  return f;
});
await feature(browser, 'target hit: lowering the target under the total does not celebrate', hitSeed, async page => {
  const f = [];
  await watchBanners(page);
  await page.click('#targetBtn'); await page.fill('#targetInput', '300'); await page.click('#targetSave'); await page.waitForTimeout(150);
  const t = await logCall(page, 'SIM', 10, 20);
  if (/target hit/i.test(t) || (await banners(page)).length) f.push(`celebrated after the target was lowered: "${t}"`);
  return f;
});
await feature(browser, 'target hit: with animations off, the toast still says it', hitSeed, async page => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await watchBanners(page);
  const t = await logCall(page, 'SIM', 10, 40);
  const f = [];
  if (!/Monthly target hit/.test(t)) f.push(`toast: "${t}"`);
  if ((await banners(page)).length) f.push('a banner was shown with animations off');
  return f;
});
await feature(browser, 'target hit on a Broadband sale: one banner carrying both', hitSeed, async page => {
  await watchBanners(page);
  await logCall(page, 'Broadband', 0, 30);
  const b = await banners(page);
  return b.length === 1 && /TARGET HIT/.test(b[0]) && /BROADBAND/.test(b[0]) ? [] : [`banners: ${JSON.stringify(b)}`];
});

console.log('\n— the version on screen —');
// 43 (v9.6): S-S, a SIM deal done by text. A SIM sale and a conversion, with no
// Household value; out of Avg / call; can't carry SG or Insurance, nor count in their base.
// Worked by hand: c1 Device 30→45 SG · c2 SIM 20→28 SG · c3 S-S alone · c4 Device 40→50
// plus an S-S on the same call · c5 no sale · c6 SIM 10→12.
//   Household 15+8+10+2 = £35 · spend 100 → 135 = 135.0% · 6 calls, 5 converted = 83.3%
//   Avg / call: 35 over the 4 calls with a known uplift = £8.75 (counting S-S calls: £7.00)
//   SG base: 4 Device/SIM lines that aren't S-S, 2 with SG = 50.0% (with S-S: 33.3%)
const ssMonth = seed(`put({ entries: [
  { id:'c1', callId:'c1', date:DS, product:'Device', before:30, after:45, sg:true, loggedAt:1 },
  { id:'c2', callId:'c2', date:DS, product:'SIM', before:20, after:28, sg:true, loggedAt:1 },
  { id:'c3', callId:'c3', date:DS, product:'SIM', before:0, after:0, ss:true, loggedAt:1 },
  { id:'c4', callId:'c4', date:DS, product:'Device', before:40, after:50, loggedAt:1 },
  { id:'c4s', callId:'c4', date:DS, product:'SIM', before:0, after:0, ss:true, loggedAt:1 },
  { id:'c5', callId:'c5', date:DS, product:'No sale', before:0, after:0, loggedAt:1 },
  { id:'c6', callId:'c6', date:DS, product:'SIM', before:10, after:12, loggedAt:1 } ] })`);
const txt = async (page, sel) => ((await page.textContent(sel)) || '').replace(/\s+/g, ' ').trim();
await feature(browser, 'S-S: a hand-worked month — counted as a sale, left out of Avg / call and the SG base', ssMonth, async page => {
  const f = [];
  const want = { '#headlineTotal': '+£35.00', '#stCalls': '6', '#stAvg': '+£8.75', '#stRate': '135.0%', '#convText': 'converted 5 of 6 · 83.3%' };
  for (const [sel, v] of Object.entries(want)) { const got = await txt(page, sel); if (got !== v) f.push(`${sel}: "${got}", expected "${v}"`); }
  const sold = await txt(page, '#pCount');
  for (const bit of ['Transactions×6', 'Device×2', 'SIM×4', 'of which S-S×2', 'SG×2'])
    if (!sold.replace(/ /g, '').includes(bit.replace(/ /g, ''))) f.push(`Sold row lacks "${bit}": "${sold}"`);
  const rows = await txt(page, '#targetRows');
  const sgRow = rows.slice(rows.indexOf('Scam Guard'));
  if (!/^Scam Guard[^%]*50\.0%/.test(sgRow)) f.push(`SG row: "${sgRow.slice(0, 80)}"`);
  if (!sgRow.includes('1 more Device/SIM before below target')) f.push(`SG headroom (base 4, 2 SG at 40%: 1 more): "${sgRow.slice(0, 120)}"`);
  const sum = String(await summaryOf(page));
  for (const line of ['Spend: £100.00 → £135.00 (135.0%)', 'Calls: 6 · Avg/call +£8.75', 'Conversion: 5 of 6 (83.3%)', 'Mix: Device 2 · SIM 4 (2 S-S) · No sale 1'])
    if (!sum.includes(line)) f.push(`summary lacks "${line}"`);
  // the list says S-S and shows a dash, not +£0.00
  const row = await page.$eval('#entryList [data-act="del"][data-id="c3"]', b => b.closest('.entry').textContent.replace(/\s+/g, ' '));
  if (!/· S-S/.test(row) || /£0\.00/.test(row) || !/—/.test(row)) f.push(`S-S row reads "${row}"`);
  return f;
});
await feature(browser, 'S-S: the CSV marks it in a last column, so no column moves', ssMonth, async page => {
  const f = [];
  const dl = page.waitForEvent('download', { timeout: 6000 });
  await page.click('#exportBtn'); await page.click('#expOptMonth');
  const csv = await (await (await dl).createReadStream()).toArray().then(c => Buffer.concat(c).toString('utf8'));
  const L = csv.trim().split(/\r?\n/);
  if (L[0] !== 'Date,Call,Product,Before (£/mo),After (£/mo),Household (£/mo),SG,Insurance,Internal,Note,S-S') f.push(`header: ${L[0]}`);
  const body = L.slice(1, 8);
  const marked = body.filter(l => /,Yes$/.test(l)).length;
  if (marked !== 2) f.push(`${marked} rows marked S-S, expected 2`);
  const cols = new Set(L.slice(0, 9).map(l => l.split(',').length));
  if (cols.size !== 1) f.push(`rows have differing column counts: ${[...cols]}`);
  return f;
});
await feature(browser, 'S-S: logging one — fields and add-ons hide, SG is cleared, it saves at £0 marked', seed(`put({})`), async page => {
  const f = [];
  const shown = sel => page.$eval(sel, el => el.offsetParent !== null);
  if (await shown('#togSS')) f.push('S-S offered on Device');
  await page.click('#productChips [data-p="SIM"]');
  if (!await shown('#togSS')) { f.push('S-S not offered on SIM'); return f; }
  await page.click('#togSG');
  await page.click('#togSS');
  for (const sel of ['#beforeWrap', '#afterWrap', '#togSG', '#togIns']) if (await shown(sel)) f.push(`${sel} still shown with S-S on`);
  await page.click('#submitBtn'); await page.waitForTimeout(200);
  const t = await txt(page, '#toast');
  if (!t.startsWith('Logged SIM · S-S')) f.push(`toast "${t}"`);
  const e = (await stored(page))[0] || {};
  if (!(e.product === 'SIM' && e.before === 0 && e.after === 0 && e.ss === true && !e.sg && !e.ins)) f.push(`saved ${JSON.stringify(e)}`);
  // the form resets: S-S off, and switching away from SIM never carries it
  await page.click('#productChips [data-p="SIM"]');
  if (await page.$eval('#togSS', b => b.classList.contains('active'))) f.push('S-S still on after logging');
  if (!await shown('#beforeWrap')) f.push('amount fields still hidden after logging');
  await page.click('#togSS'); await page.click('#productChips [data-p="Device"]');
  await page.click('#productChips [data-p="SIM"]');
  if (await page.$eval('#togSS', b => b.classList.contains('active'))) f.push('S-S survived a switch to Device and back');
  return f;
});
await feature(browser, 'S-S: on the same call as a Device, through Add item', seed(`put({})`), async page => {
  const f = [];
  await page.fill('#fBefore', '30'); await page.fill('#fAfter', '45'); await page.click('#addItemBtn');
  await page.click('#productChips [data-p="SIM"]'); await page.click('#togSS');
  const tray = await txt(page, '#pendingBox');
  if (!/Device/.test(tray)) f.push(`tray: "${tray}"`);
  await page.click('#submitBtn'); await page.waitForTimeout(200);
  const es = await stored(page);
  if (es.length !== 2 || es[0].callId !== es[1].callId) f.push(`saved ${JSON.stringify(es)}`);
  if (es.filter(e => e.ss).length !== 1 || es.find(e => e.ss)?.product !== 'SIM') f.push(`S-S marks: ${JSON.stringify(es.map(e => [e.product, e.ss]))}`);
  if (es.some(e => 'ss' in e && !e.ss)) f.push('an ordinary line was written with ss:false');
  const avg = await txt(page, '#stAvg');
  if (avg !== '+£15.00') f.push(`Avg / call "${avg}": the call has a known uplift and should count`);
  return f;
});
await feature(browser, 'S-S: editing keeps it, and turning it off takes amounts and drops the mark', seed(`put({ entries: [
  { id:'s1', callId:'s1', date:DS, product:'SIM', before:0, after:0, ss:true, loggedAt:1 } ] })`), async page => {
  const f = [];
  await page.click('#entryList [data-act="edit"][data-id="s1"]');
  if (!await page.$eval('#togSS', b => b.classList.contains('active'))) f.push('edit opened with S-S off');
  if (await page.$eval('#beforeWrap', el => el.offsetParent !== null)) f.push('amounts shown while editing an S-S');
  await page.click('#submitBtn'); await page.waitForTimeout(200);
  let e = (await stored(page))[0];
  if (!e.ss) f.push(`re-saving unchanged lost the mark: ${JSON.stringify(e)}`);
  await page.click('#entryList [data-act="edit"][data-id="s1"]');
  await page.click('#togSS');
  await page.fill('#fBefore', '20'); await page.fill('#fAfter', '30');
  await page.click('#submitBtn'); await page.waitForTimeout(200);
  e = (await stored(page))[0];
  if ('ss' in e || e.before !== 20 || e.after !== 30) f.push(`after turning S-S off: ${JSON.stringify(e)}`);
  return f;
});

// 46 (v9.9): "View summary" opens the summary in a panel; Copy there copies exactly
// that text and says so on its own button; the panel stays open until you close it.
const visible = (page, sel) => page.$eval(sel, el => getComputedStyle(el).display !== 'none');
await feature(browser, 'View summary: the panel shows the month, Copy copies it and says so, and it stays open', ssMonth, async page => {
  const f = [];
  const label = (await page.textContent('#summaryBtn')).trim();
  if (label !== 'View summary') f.push(`button reads "${label}"`);
  await page.evaluate(() => { window.__copied = null;
    navigator.clipboard.writeText = t => { window.__copied = t; return Promise.resolve(); }; });
  await page.click('#summaryBtn'); await page.waitForTimeout(100);
  if (!await visible(page, '#summaryScrim')) { f.push('no panel'); return f; }
  const title = (await page.textContent('#summaryTitle')).trim();
  const month = (await page.textContent('#monthLabel')).trim();
  if (title !== month + ' summary') f.push(`title "${title}", month "${month}"`);
  const shown = await page.textContent('#summaryText');
  for (const line of ['Calls: 6 · Avg/call +£8.75', 'Conversion: 5 of 6 (83.3%)']) if (!shown.includes(line)) f.push(`panel lacks "${line}"`);
  if (await page.evaluate(() => document.activeElement && document.activeElement.id) !== 'summaryCopy') f.push('Copy is not focused on opening');
  await page.click('#summaryCopy'); await page.waitForTimeout(150);
  if (await page.evaluate(() => window.__copied) !== shown) f.push('copied text differs from the panel');
  const b = (await page.textContent('#summaryCopy')).trim();
  if (b !== '✓ Copied') f.push(`after copying, button reads "${b}"`);
  if (!await visible(page, '#summaryScrim')) f.push('panel closed itself after copying');
  await page.waitForTimeout(2200);
  const b2 = (await page.textContent('#summaryCopy')).trim();
  if (b2 !== 'Copy summary') f.push(`2s later, button reads "${b2}"`);
  // read-only: nothing in the panel takes typing
  if (await page.$$eval('#summaryScrim input, #summaryScrim textarea, #summaryScrim [contenteditable]', x => x.length)) f.push('the panel has an editable field');
  return f;
});
await feature(browser, 'View summary: Esc, clicking outside and Close all close it; [ does not change the month behind it', ssMonth, async page => {
  const f = [];
  const month = (await page.textContent('#monthLabel')).trim();
  for (const [how, act] of [['Esc', () => page.keyboard.press('Escape')],
                            ['outside', () => page.mouse.click(5, 5)],
                            ['Close', () => page.click('#summaryClose')]]) {
    await page.click('#summaryBtn'); await page.waitForTimeout(80);
    if (how === 'Esc') {
      await page.keyboard.press('['); await page.waitForTimeout(80);
      if ((await page.textContent('#monthLabel')).trim() !== month) f.push('[ changed the month behind the panel');
      if (!await visible(page, '#summaryScrim')) f.push('[ closed the panel');
    }
    await act(); await page.waitForTimeout(80);
    if (await visible(page, '#summaryScrim')) f.push(`${how} did not close it`);
    if (await page.evaluate(() => document.activeElement && document.activeElement.id) !== 'summaryBtn') f.push(`after ${how}, focus is not back on View summary`);
  }
  return f;
});
await feature(browser, 'View summary on an empty month: a toast, and no panel', seed(`put({})`), async page => {
  await page.click('#summaryBtn'); await page.waitForTimeout(150);
  const f = [];
  if (await visible(page, '#summaryScrim')) f.push('a panel opened on an empty month');
  const t = ((await page.textContent('#toast')) || '').trim();
  if (t !== 'Nothing to summarise this month yet') f.push(`toast "${t}"`);
  return f;
});
await feature(browser, 'View summary: when copying fails, the button says so instead of claiming it copied', ssMonth, async page => {
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
    document.execCommand = () => false; });
  await page.click('#summaryBtn'); await page.waitForTimeout(80);
  await page.click('#summaryCopy'); await page.waitForTimeout(150);
  const b = (await page.textContent('#summaryCopy')).trim();
  return /^Couldn’t copy/.test(b) ? [] : [`button reads "${b}"`];
});

// 48 (v10.1): the summary carries the percentage targets, from the same function as the
// Targets card. Worked by hand for the S-S month: 6 calls, no Broadband and no easy
// leads, so 5.5% and 15% of 6 each need 1 (ceil 0.33, ceil 0.9); SG 2 of 4 = 50%.
await feature(browser, 'summary targets: the hand-worked month, each line as worked', ssMonth, async page => {
  const sum = String(await summaryOf(page));
  const want = ['Targets:', '  Household 135.0% / 130% ✓', '  Broadband 0.0% / 5.5% · 1 more needed (1 of 6 calls)',
                '  Easy leads 0.0% / 15% · 1 more needed (1 of 6 calls)', '  Scam Guard 50.0% / 40% ✓'];
  const L = sum.split('\n'), at = L.indexOf('Targets:');
  const f = [];
  if (at < 0) return [`no Targets block in:\n${sum}`];
  if (JSON.stringify(L.slice(at, at + 5)) !== JSON.stringify(want)) f.push(`block reads ${JSON.stringify(L.slice(at, at + 5))}`);
  if (!L[at - 1].startsWith('Conversion:')) f.push(`block follows "${L[at - 1]}", not Conversion`);
  return f;
});
// the differential: whatever the card on screen says, the summary says the same
const cardVsSummary = async page => {
  const card = await page.$$eval('#targetRows > div', ds => ds.map(d => ({
    label: d.querySelector('span').textContent.trim().toLowerCase(),
    head: d.querySelector('.mono').textContent.replace(/\s+/g, ' ').trim(),
    need: (Array.from(d.querySelectorAll('div')).find(x => /text-align: ?right/.test(x.getAttribute('style') || '') && !/last month/.test(x.textContent)) || {}).textContent || '' })));
  const sum = String(await summaryOf(page)).split('\n');
  const f = [];
  for (const c of card) {
    const line = sum.find(l => l.trim().toLowerCase().startsWith(c.label + ' '));
    if (!line) { f.push(`no summary line for ${c.label}`); continue; }
    const [actual, tgt] = c.head.replace(/\s*✓/, '').split(/\s*\/\s*/);   // the card sets it '135.0%/130%'
    if (!line.includes(`${actual} / ${tgt}`)) f.push(`${c.label}: card "${c.head}", summary "${line.trim()}"`);
    const met = c.head.includes('✓');
    if (met !== line.trim().endsWith('✓')) f.push(`${c.label}: met on the card ${met}, in the summary "${line.trim()}"`);
    if (!met && c.need && !line.includes('· ' + c.need.trim())) f.push(`${c.label}: card says "${c.need.trim()}", summary "${line.trim()}"`);
  }
  if (card.length !== 4) f.push(`card has ${card.length} rows`);
  return f;
};
await feature(browser, 'summary targets match the card on screen: a mixed month', ssMonth, cardVsSummary);
await feature(browser, 'summary targets match the card on screen: everything missed', seed(`put({ entries: [
  { id:'a', callId:'a', date:DS, product:'Device', before:50, after:40, loggedAt:1 },
  ...Array.from({length:19}, (_,i) => ({ id:'n'+i, callId:'n'+i, date:DS, product:'No sale', before:0, after:0, loggedAt:1 })) ] })`), async page => {
  const f = await cardVsSummary(page);
  const sum = String(await summaryOf(page));
  if ((sum.match(/✓/g) || []).length) f.push('a tick in a month that missed everything');
  if (!sum.includes('  Household 80.0% / 130% · £25.00/mo more')) f.push('Household line (40 of 50 = 80%; 130% of 50 is 65, so £25 more)');
  return f;
});
await feature(browser, 'summary targets: everything met reads four ticks', seed(`put({ entries: [
  { id:'a', callId:'a', date:DS, product:'Device', before:10, after:40, sg:true, loggedAt:1 },
  { id:'b', callId:'b', date:DS, product:'Broadband', before:0, after:30, loggedAt:1 } ], easyLeads: { [DS]: 2 } })`), async page => {
  const f = await cardVsSummary(page);
  const L = String(await summaryOf(page)).split('\n').filter(l => l.startsWith('  '));
  if (L.length !== 4 || !L.every(l => l.endsWith(' ✓'))) f.push(`target lines: ${JSON.stringify(L)}`);
  return f;
});
await feature(browser, 'summary targets: a month with easy leads but no calls has no Targets block', seed(`put({ easyLeads: { [DS]: 2 } })`), async page => {
  const sum = String(await summaryOf(page));
  return /Targets:/.test(sum) ? [`Targets block with no calls:\n${sum}`] : [];
});
{
  const name = 'the header shows the version the source declares';
  const src = (await import('fs')).readFileSync(fileURLToPath(LEDGER), 'utf8');
  const m = src.match(/var LEDGER_VERSION = '([^']+)';/g) || [];
  const page = await browser.newPage({ viewport: VIEWPORT });
  await page.route(/^https?:/, r => r.abort());
  await page.goto(LEDGER, { waitUntil: 'domcontentloaded' });
  const shown = (await page.textContent('#ledgerVersion') || '').trim();
  const declared = m.length === 1 ? m[0].match(/'([^']+)'/)[1] : null;
  const fails = [];
  if (m.length !== 1) fails.push(`LEDGER_VERSION declared ${m.length} times, expected 1`);
  else if (shown !== 'v' + declared) fails.push(`header shows "${shown}", source declares v${declared}`);
  if (fails.length) { failed++; console.log(`FAIL  ${name}`); fails.forEach(f => console.log(`        · ${f}`)); }
  else { passed++; console.log(` ok   ${name}  [${shown}]`); }
  await page.close();
}

await browser.close();
console.log(`\n${passed} passed, ${failed} failed\n`);
process.exit(failed ? 1 : 0);
