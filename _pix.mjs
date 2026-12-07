// Differential for the colour cleanup: the same scenes, full page, before and after.
// Run from the repository folder (Playwright lives there): node <this> <outdir>
import { chromium } from 'playwright';
const OUT = process.argv[2];
const T = new Date('2026-12-07T14:00:00').getTime();
const b = await chromium.launch();
const seedAll = (T) => {
  const pad = n => String(n).padStart(2, '0'), D = n => '2026-12-' + pad(n);
  const L = (id, cid, date, product, before, after, x = {}) => Object.assign({ id, callId: cid, date, product, before, after, loggedAt: 1 }, x);
  const entries = [
    L('z9a', 'zA', D(7), 'Device', 30, 45, { sg: true, ins: true, note: 'overdue one', callbackAt: '2026-12-07T13:00' }), L('z9b', 'zA', D(7), 'SIM', 10, 18),
    L('z8', 'z8', D(7), 'No sale', 0, 0, { note: 'due soon', callbackAt: '2026-12-07T14:10' }),
    L('z7', 'z7', D(7), 'SIM', 20, 28, { ins: true }), L('z6', 'z6', D(7), 'SIM', 15, 22),
    L('y9', 'y9', D(4), 'SIM', 12, 20, { note: 'no answer', callbackAt: '2026-12-07T09:00', attempts: 4 }), L('y8', 'y8', D(4), 'SIM', 20, 25),
    L('y2', 'y2', D(4), 'Device', 40, 35, { note: 'later', callbackAt: '2026-12-12T11:00', attempts: 1 }), L('y1', 'y1', D(4), 'No sale', 0, 0, { internal: true }),
    L('x1', 'x1', D(2), 'Broadband', 0, 30), L('x2', 'x2', D(1), 'Other', 5, 9, { note: 'done one', noteDone: true })];
  localStorage.setItem('uplift-ledger-v3', JSON.stringify({ schemaVersion: 1, entries, targets: { '2026-12': 400 },
    spotlights: { '2026-12': [{ id: 's1', name: 'iPhone 16', points: 2, count: 3 }, { id: 's2', name: 'Galaxy', points: 1, count: 0 }] },
    easyLeads: { [D(7)]: 5, [D(4)]: 2 }, pctTargets: { '2026-12': { hh: 130, bb: 5.5, el: 15, sg: 40 } }, planned: { '2026-12': { '9': 1, '10': 1 } }, noTarget: {} }));
  localStorage.setItem('uplift-ledger-break', JSON.stringify({ day: D(7), allowMs: 90 * 60000, usedMs: 88 * 60000, since: T - 5 * 60000, warned: true, overNotified: true }));
};
const scenes = [
  ['wide', 1280, async p => {}],
  ['narrow', 800, async p => {}],
  ['wide-open', 1280, async p => {
    for (let i = 0; i < 10; i++) {
      const s = await p.$('#entryList [data-stack]:has-text("tap to expand")'); if (!s) break; await s.click();
    }
    await p.click('#spotList [data-act="sedit"][data-id="s1"]');
    await p.click('#togCb'); await p.fill('#fCbAt', '2026-12-11T10:00'); await p.focus('#fCbAt'); await p.keyboard.press('Backspace');
    await p.fill('#fBefore', '40'); await p.fill('#fAfter', '30'); await p.click('h1');
  }],
  ['wide-edit', 1280, async p => { await p.click('#notesList [data-notecall="y2"]'); await p.hover('#breakPresets [data-allow="75"]'); }],
  ['empty', 1280, null],
];
for (const [name, w, act] of scenes) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.route(/^https?:/, r => r.abort());
  await p.clock.install({ time: T - 1000 }); await p.clock.pauseAt(T);
  await p.goto('file:///home/user/Manopalynx-/upliftledger.html', { waitUntil: 'domcontentloaded' });
  if (act) { await p.evaluate(seedAll, T); await p.reload({ waitUntil: 'domcontentloaded' }); }
  await p.clock.runFor(1000);
  if (act) await act(p);
  await p.clock.runFor(1000);
  // the target bar's width transition runs on real time; snap every transition to its end
  await p.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
  await p.waitForTimeout(50);
  await p.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
  await p.close();
}
await b.close();
