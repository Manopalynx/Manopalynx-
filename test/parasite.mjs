// test/parasite.mjs -- the pond prototype, docs/parasite/index.html.
//
// It proves the mechanics DO WHAT THEY SAY, at the size of Sam's phone. It
// says nothing about whether the pond is FUN, which is the question the
// prototype exists to answer and which only Sam's fifteen minutes can.
//
// Every scenario pauses the real clock and steps the simulation by hand, from
// a scene laid out here, so a figure below is the same on every run. The
// claims that matter are DIFFERENTIALS where one exists: a partner against a
// puppet under the same thumb, a glowcell against a darter under the same
// hunter, the same Unbound clock with and without Membrane.
//
//   node test/parasite.mjs
//   PARASITE_FILE=/some/mutant.html node test/parasite.mjs   (mutation runs)

import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = process.env.PARASITE_FILE || join(root, 'docs', 'parasite', 'index.html');
const source = readFileSync(file, 'utf8');
const BUILD = (source.match(/const BUILD = '([^']+)'/) || [])[1];

let passed = 0, failed = 0;
const ok = (name, seen = '') => { passed++; console.log(` ok   ${name}${seen ? '  [' + seen + ']' : ''}`); };
const bad = (name, why) => { failed++; console.log(`FAIL  ${name}`); [].concat(why).forEach(w => console.log(`        · ${w}`)); };
const check = (cond, name, seen, why) => cond ? ok(name, seen) : bad(name, why || seen);

const browser = await chromium.launch();
// iPhone 16, portrait, touch: the only screen this is played on.
const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [], outside = [];
page.on('pageerror', e => errors.push('threw: ' + e.message.split('\n')[0]));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().split('\n')[0]); });
await page.route(/^https?:/, r => { outside.push(r.request().url()); r.abort(); });
await page.goto(pathToFileURL(file).href, { waitUntil: 'load' });

const ev = (fn, arg) => page.evaluate(fn, arg);
const step = n => ev(n => window.__pond.step(n), n);
const secs = s => step(Math.round(s * 60));
const st = () => ev(() => { const S = window.__pond.S, p = S.p;
  return { x: p.x, y: p.y, hunger: p.hunger, unboundT: p.unboundT, host: p.host && { id: p.host.id, type: p.host.type, kin: p.host.kin, scar: p.host.scar, x: p.host.x, y: p.host.y },
           mode: p.mode, sus: S.suspicion, res: S.resistance, traits: [...S.traits], over: S.over, choice: !!S.choice,
           hosts: S.hosts.map(h => ({ id: h.id, type: h.type, kin: h.kin })), hunters: S.hunters.length, stats: { ...S.stats } }; });

// A fresh, empty, paused pond with the parasite Unbound in the middle.
async function scene(seed = 7) {
  await ev(seed => { const P = window.__pond; P.start(seed); P.pause(true); P.scene(); P.setJoy(0, 0);
    const p = P.S.p; p.x = 200; p.y = 380; p.vx = p.vy = 0; p.invuln = 0; }, seed);
}
const put = (type, x, y, o = {}) => ev(([t, x, y, o]) => window.__pond.spawnHost(t, x, y, o).id, [type, x, y, o]);
const set = (fn, arg) => ev(fn, arg);
// Swim into a host and take the given choice, as the sheet's own button would.
// The host is laid just inside touching distance of wherever the parasite is.
async function enter(type, mode, o = {}) {
  await ev(([t, o]) => { const P = window.__pond, p = P.S.p; P.spawnHost(t, p.x + P.TYPES[t].r + 2, p.y, o); }, [type, o]);
  await step(1);
  const s = await st();
  if (!s.choice) return false;
  await ev(m => window.__pond.choose(m), mode);
  return true;
}

// ---------------------------------------------------------------- opening
{
  const tag = await page.textContent('#build');
  check(BUILD && tag === BUILD, 'the page shows the build the source declares', tag, `source ${BUILD}, page "${tag}"`);
  const n = await page.$$eval('#hostList .host', e => e.length);
  check(n === 6, 'the opening page lists all six hosts', `${n}`);
  await page.tap('#go');
  await page.waitForTimeout(400);
  const vis = await page.isVisible('#hud') && !(await page.isVisible('#intro'));
  check(vis, 'tapping "Into the pond" starts a run', vis ? 'HUD up, intro gone' : 'still on the intro');
  const a = await page.screenshot(); await page.waitForTimeout(700); const b = await page.screenshot();
  check(!a.equals(b), 'the pond moves on its own clock', 'two screenshots 0.7 s apart differ');
}

// ---------------------------------------------------------------- the same seed is the same pond
// The full pond, not a scene, with a puppet in it so the drawing jitters, and real
// frames drawn between the steps. Drawing once took from the seeded stream, so the
// same pond played differently at a different frame rate.
{
  async function run() {
    await ev(() => { const P = window.__pond; P.start(5); P.pause(true); const S = P.S, h = S.hosts[0];
      S.p.x = h.x; S.p.y = h.y; S.p.invuln = 0; });
    await step(1); await ev(() => window.__pond.choose('puppet'));
    for (let i = 0; i < 14; i++) { await secs(1); await page.waitForTimeout(60 + 90 * (i % 2)); }
    return ev(() => JSON.stringify({ refills: window.__pond.S.nextId - 14,
      hosts: window.__pond.S.hosts.map(h => [h.type, h.x.toFixed(3), h.y.toFixed(3)]) }));
  }
  // Three runs: the first in a fresh page once differed where later ones agreed.
  const r = [await run(), await run(), await run()], refills = JSON.parse(r[0]).refills;
  check(r[0] === r[1] && r[1] === r[2] && refills > 0, 'the same seed gives the same pond, whatever the frame rate',
    `three runs of 14 s ${r[0] === r[1] && r[1] === r[2] ? 'identical' : 'DIFFER'}; the pond refilled ${refills} times in each, so the refill's draws were covered`);
}

// ---------------------------------------------------------------- the thumb, with real touches
{
  await scene();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 196, y: 600 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 240, y: 600 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 290, y: 600 }] });
  await page.waitForTimeout(150);    // pointer moves are delivered with the next frame, not at once
  const j = await ev(() => ({ ...window.__pond.joy }));
  const a = await st(); await secs(1); const b = await st();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const j2 = await ev(() => ({ ...window.__pond.joy }));
  const dx = b.x - a.x, dy = b.y - a.y;
  check(j.x > 0.99 && Math.abs(j.y) < 0.01 && dx > 90 && Math.abs(dy) < 2,
    'a real touch dragged right swims the parasite right', `joystick ${j.x.toFixed(2)},${j.y.toFixed(2)}; moved ${dx.toFixed(0)},${dy.toFixed(0)} in 1 s`);
  check(j2.x === 0 && j2.y === 0, 'lifting the thumb lets go', `joystick ${j2.x},${j2.y}`);
}

// ---------------------------------------------------------------- Unbound
{
  await scene();
  await secs(9.8); const a = await st(); await secs(0.4); const b = await st();
  check(!a.over && /no host/.test(b.over || ''), 'Unbound, you last ten seconds and no longer', `alive at 9.8 s; at 10.2 s "${b.over}"`);
  // Membrane counts from the next time you are put out of a host, so go in and leave.
  await scene(); await set(() => window.__pond.S.traits.push('membrane'));
  await enter('grazer', 'partner'); await ev(() => document.getElementById('leave').onclick());
  await set(() => { const S = window.__pond.S; S.hosts.length = 0; S.p.invuln = 0; });
  const c0 = await st(); await secs(14.8); const c = await st(); await secs(0.4); const d = await st();
  check(Math.abs(c0.unboundT - 15) < 0.01 && !c.over && /no host/.test(d.over || ''), 'Membrane adds five seconds Unbound',
    `clock starts at ${c0.unboundT.toFixed(1)} s; ${c.over ? 'dead' : 'alive'} at 14.8 s, ${d.over ? 'dead' : 'alive'} at 15.2 s`);
}

// ---------------------------------------------------------------- touching a host opens the choice, on screen
{
  await scene();
  await put('grazer', 214, 380);
  await step(1);
  const s = await st();
  const box = id => page.$eval(id, e => { const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, h: r.height }; });
  const vis = await page.isVisible('#choose');
  const sheet = await box('#choose'), btns = await Promise.all(['#cPartner', '#cPuppet', '#cMeal', '#cSwim'].map(box));
  check(s.choice && vis, 'touching a host stops the pond and asks', vis ? 'sheet up' : 'no sheet');
  check(sheet.t >= 0 && sheet.b <= 852 && btns.every(b => b.h >= 44 && b.b <= 852),
    'the choice sheet and all four buttons fit the phone, each a thumb tall', `sheet ${sheet.t.toFixed(0)}–${sheet.b.toFixed(0)}px; buttons ${btns.map(b => b.h.toFixed(0)).join('/')}px tall`);
  const before = await st(); await step(30); const frozen = await st();
  check(frozen.unboundT === before.unboundT, 'nothing runs while the choice is open', `Unbound clock ${before.unboundT.toFixed(2)} → ${frozen.unboundT.toFixed(2)}`);
  await page.tap('#cPartner');
  const t = await st();
  check(t.mode === 'partner' && t.host && t.host.kin && !(await page.isVisible('#choose')), 'tapping Partner gets you in, and marks it kin', `${t.mode}, kin ${t.host && t.host.kin}`);
}

// ---------------------------------------------------------------- partner against puppet under the same thumb
{
  // Food to its left, thumb to the right: a puppet ignores the food, a partner is
  // torn between them. One second, so the puppet cannot reach the wall and be capped.
  async function pushRight(mode) {
    await scene(11);
    await enter('darter', mode);
    await set(() => { const S = window.__pond.S, h = S.p.host; window.__pond.setJoy(1, 0);
      for (let i = 0; i < 4; i++) S.motes.push({ x: h.x - 60, y: h.y + i, ph: 0 }); });
    const a = await st(); await secs(1); const b = await st();
    return { dx: b.host.x - a.host.x, sus: b.sus, res: b.res, hunger: b.hunger - a.hunger };
  }
  const part = await pushRight('partner'), pup = await pushRight('puppet');
  const K = await ev(() => window.__pond.K);     // expected rates are read from the page, never restated
  check(pup.dx > 80 && part.dx < pup.dx * 0.5,
    'a puppet goes where the thumb says; a partner wanting food the other way only leans', `1 s of thumb-right, food to the left: puppet ${pup.dx.toFixed(0)}, partner ${part.dx.toFixed(0)}`);
  check(Math.abs(pup.sus - K.puppetSus) < 0.05 && part.sus === 0, 'puppeting raises suspicion; partnering does not', `1 s: puppet ${pup.sus.toFixed(2)} (rate ${K.puppetSus}/s), partner ${part.sus.toFixed(1)}`);
  check(Math.abs(pup.res - K.resistRate.darter) < 0.05 && part.res === 0, 'a puppet fights you; a partner does not', `1 s: resistance ${pup.res.toFixed(2)} (rate ${K.resistRate.darter}/s) against ${part.res.toFixed(1)}`);
  check(pup.hunger < part.hunger, 'holding a puppet costs more hunger than a partner', `1 s: puppet ${pup.hunger.toFixed(2)}, partner ${part.hunger.toFixed(2)}`);

  // A partner keeps its own mind: no thumb at all, and it still goes and eats.
  await scene(12);
  await enter('grazer', 'partner');
  await set(() => { const S = window.__pond.S; for (let i = 0; i < 5; i++) S.motes.push({ x: 222 + 14 * i, y: 380 + 10 * i, ph: 0 }); });
  const a = await st(); await secs(6); const b = await st();
  const moved = Math.hypot(b.host.x - a.host.x, b.host.y - a.host.y);
  check(moved > 20 && b.hunger > a.hunger, 'a partner forages by itself and feeds you', `moved ${moved.toFixed(0)} with no thumb; hunger ${a.hunger.toFixed(1)} → ${b.hunger.toFixed(1)}`);
}

// ---------------------------------------------------------------- the puppet throws you off, and remembers
{
  await scene();
  await enter('darter', 'puppet');
  await set(() => { window.__pond.S.hunterT = 1e9; });   // resistance alone: no hunter may break it first
  let t = 0, s;
  for (; t < 20; t += 0.25) { await secs(0.25); s = await st(); if (!s.host) break; }
  const expect = 100 / (await ev(() => window.__pond.K.resistRate.darter));
  check(!s.host && Math.abs(t + 0.25 - expect) <= 0.5, 'a puppeted darter throws you off when resistance fills', `thrown at ${(t + 0.25).toFixed(2)} s, rate says ${expect.toFixed(1)} s`);
  const id = await ev(() => (window.__pond.S.hosts[0] || {}).id);
  await set(() => { const P = window.__pond, h = P.S.hosts[0], p = P.S.p; p.x = h.x; p.y = h.y; p.invuln = 0; });
  await step(1); await ev(() => window.__pond.choose('puppet'));
  const r = await st();
  check(r.host && r.host.id === id && r.res === 40, 'puppet it again and it starts at 40 resistance', `resistance ${r.res}`);
}

// ---------------------------------------------------------------- meal
{
  await scene();
  await set(() => { window.__pond.S.p.hunger = 30; });
  await enter('drifter', 'meal');
  const s = await st();
  check(s.hosts.length === 0 && !s.host && s.traits.includes('dormancy') && Math.abs(s.hunger - (30 + 42)) < 0.2 && Math.abs(s.sus - 18) < 0.1 && s.unboundT > 9.9,
    'a meal: the host is gone, you keep its trait, you are fed and Unbound, the pond notices',
    `hosts ${s.hosts.length}, kept ${s.traits}, hunger ${s.hunger.toFixed(1)}, suspicion ${s.sus.toFixed(1)}, Unbound ${s.unboundT.toFixed(1)} s`);

  // Three traits at most; the fourth pushes out the oldest.
  await scene();
  for (const t of ['darter', 'grazer', 'glow', 'toxic']) {
    await set(() => { window.__pond.S.p.invuln = 0; });
    await enter(t, 'meal');
  }
  const c = await st();
  check(c.traits.join() === 'membrane,mimicry,spines', 'you carry three traits; a fourth pushes out the oldest', c.traits.join(', '));
}

// ---------------------------------------------------------------- partners thrive and divide
{
  await scene();
  await enter('grazer', 'partner');
  await set(() => { const S = window.__pond.S, h = S.p.host; h.energy = 5; S.motes.push({ x: h.x, y: h.y, ph: 0 }); });
  await step(1);
  const s = await st();
  check(s.hosts.length === 2 && s.hosts.every(h => h.kin) && s.stats.born === 1, 'a well-fed partner divides, and its young are kin', `${s.hosts.length} hosts, ${s.hosts.filter(h => h.kin).length} kin`);
  await scene();
  await enter('grazer', 'puppet');
  await set(() => { const S = window.__pond.S, h = S.p.host; h.energy = 5; S.motes.push({ x: h.x, y: h.y, ph: 0 }); });
  await step(1);
  const u = await st();
  check(u.hosts.length === 1, 'a puppet does not', `${u.hosts.length} host`);
}

// ---------------------------------------------------------------- hunters
{
  // Same hunter, same suspicion, two partners: the glowcell is ignored, the darter is broken.
  async function hunted(type, mode = 'partner', sus = 80, secsFor = 1.5) {
    await scene();
    await enter(type, mode);
    await set(([s]) => { const S = window.__pond.S, h = S.p.host; S.suspicion = s; h.vx = h.vy = 0;
      S.hunters.push({ x: h.x + 14, y: h.y, vx: 0, vy: 0, wa: 0, leaving: false }); S.hunterT = 1e9; }, [sus]);
    await secs(secsFor);
    return st();
  }
  const glow = await hunted('glow'), dart = await hunted('darter');
  check(glow.host && glow.host.type === 'glow' && dart.host === null && !dart.over,
    'a hunter ignores a glowcell and breaks a darter, and losing the darter leaves you Unbound', `glowcell ${glow.host ? 'kept' : 'lost'}; darter ${dart.host ? 'kept' : 'lost'}, run ${dart.over ? 'over' : 'goes on'}`);
  const tox = await hunted('toxic');
  check(tox.host && tox.host.type === 'toxic' && tox.hunters === 0, 'a hunter that touches the Toxic dies', `hunters left ${tox.hunters}`);
  const g1 = await hunted('grazer', 'puppet', 50, 2), g2 = await hunted('grazer', 'puppet', 50, 3.6);
  check(g1.host && !g2.host, 'the grazer holds a hunter off for about three seconds', `2 s: ${g1.host ? 'holding' : 'broken'}; 3.6 s: ${g2.host ? 'holding' : 'broken'}`);
  const calm = await hunted('darter', 'partner', 40);
  check(calm.host, 'below 60 suspicion, hunters do not see a partner at all', calm.host ? 'kept' : 'lost');

  // Unbound and caught: the run ends -- unless you carry Spines, once.
  async function caught(spines) {
    await scene();
    await set(([sp]) => { const S = window.__pond.S; S.suspicion = 50; if (sp) S.traits.push('spines'); S.hunterT = 1e9;
      S.hunters.push({ x: S.p.x + 10, y: S.p.y, vx: 0, vy: 0, wa: 0, leaving: false }); }, [spines]);
    await secs(0.5);
    return st();
  }
  const bare = await caught(false), spiny = await caught(true);
  check(/hunter/.test(bare.over || '') && !spiny.over && spiny.hunters === 0, 'caught Unbound, you die; Spines kills the hunter once', `bare: "${bare.over}"; spines: ${spiny.over ? 'dead' : 'alive'}`);
}

// ---------------------------------------------------------------- predators
{
  await scene();
  await enter('drifter', 'partner');     // a darter outruns a predator; a drifter cannot
  await set(() => { const S = window.__pond.S, h = S.p.host; window.__pond.spawnHost('predator', h.x + 40, h.y); });
  await secs(3);
  const s = await st();
  check(!s.host && !s.over && s.hosts.every(h => h.type === 'predator'), 'a predator can eat your host out from under you; you live on Unbound', `host ${s.host ? 'alive' : 'eaten'}, run ${s.over ? 'over' : 'goes on'}`);

  await scene();
  await enter('predator', 'puppet');
  await set(() => { const S = window.__pond.S; S.p.hunger = 40; window.__pond.spawnHost('drifter', S.p.host.x + 30, S.p.host.y); window.__pond.setJoy(1, 0); });
  await secs(1.5);
  const t = await st();
  check(t.hosts.length === 1 && t.hunger > 50, 'steer a puppeted predator into prey and it eats, and you are fed', `prey ${t.hosts.length === 1 ? 'eaten' : 'alive'}, hunger 40 → ${t.hunger.toFixed(1)}`);
}

// ---------------------------------------------------------------- leaving, and the end screen
{
  await scene();
  await enter('grazer', 'partner');
  await ev(() => window.__pond.pause(false));
  await page.tap('#leave');
  const s = await st();
  check(!s.host && s.hosts.length === 1 && s.hosts[0].kin, '"Leave host" gets you out, and the partner lives on as kin', `Unbound; ${s.hosts.length} host, kin ${s.hosts[0] && s.hosts[0].kin}`);
  const lb = await page.$eval('#hud', e => e.getBoundingClientRect().bottom);
  check(lb < 200, 'the HUD stays at the top of the screen', `ends at ${lb.toFixed(0)}px of 852`);

  await ev(() => { window.__pond.pause(true); window.__pond.S.p.unboundT = 0.01; window.__pond.step(2); });
  await page.waitForTimeout(900);
  const over = await page.isVisible('#over'), share = await page.textContent('#ovShare');
  check(over && /Symbiotic share: 100%/.test(share), 'the end screen comes up with your symbiotic share', share.slice(0, 40));
  await page.tap('#again');
  const again = await st();
  check(!(await page.isVisible('#over')) && !again.over && again.hosts.length === 13, '"New pond" starts a fresh run', `${again.hosts.length} hosts`);
}

check(outside.length === 0, 'nothing was requested from outside the page', '', outside);
check(errors.length === 0, 'nothing threw and nothing was logged as an error', '', errors);

await browser.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
