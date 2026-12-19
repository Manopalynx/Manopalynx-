// Fast, rendering-free checks for the actual round-plan functions in the game.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const html = readFileSync(new URL('../docs/dusk/index.html', import.meta.url), 'utf8');
for (const [, script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(script);

const fn = name => {
  const match = html.match(new RegExp('^  function ' + name + '\\([^\\n]*?\\) \\{[\\s\\S]*?^  \\}', 'm'));
  assert.ok(match, name + ' must exist in the game');
  return match[0];
};
const context = createContext({
  CH_BOSS: ['dread', 'wall', 'walker'],
  count: 0, remaining() { return this.count; },
  round: 0, roundLive: true, nextT: 0, hull: 0, shield: 0, heat: 1, best: 0,
  maxHull: () => 100, maxShield: () => 25, showHull() {}, showShield() {}, icLeave() {},
  sfx() {}, banner() {}, localStorage: { setItem() {} }, moves: [], roundBanner() {},
  up: { engine: 0 }, picking: true, pickEl: { style: {} }, shownHull: 0
});
function evaluate(code) { return runInContext(code, context); }
evaluate(['var activeRoundPlan = null;', 'function remaining() { return count; }',
  'function startRound(n) { moves.push(n); }', 'function isBossRound(n) { return n % 5 === 0; }',
  ...['campaignRoundPlan', 'checkRound', 'nextRound', 'choose'].map(fn)].join('\n'));

for (let arena = 0; arena < 3; arena++) {
  for (let n = 1; n <= 45; n++) {
    const plan = evaluate('campaignRoundPlan(' + n + ', ' + arena + ', null)');
    const boss = n % 5 === 0;
    const escort = arena === 0 && n === 4;
    assert.deepEqual([plan.boss, plan.ships, plan.drones, plan.ground, plan.next, plan.bossKind, plan.escortScreen],
      [boss, escort ? 1 : boss ? 0 : n, escort ? 8 : boss ? 0 : 5 * n, escort || boss ? 0 : 5 * n,
        n + 1, boss ? context.CH_BOSS[arena] : null, escort]);
  }
}
assert.equal(evaluate("campaignRoundPlan(5, 0, 'walker').bossKind"), 'walker');
assert.equal(evaluate("campaignRoundPlan(4, 0, 'walker').bossKind"), null);

evaluate('round = 5; activeRoundPlan = campaignRoundPlan(round, 0, null); count = 1; checkRound();');
assert.equal(context.roundLive, true);
assert.equal(context.nextT, 0);
evaluate('count = 0; checkRound();');
assert.equal(context.roundLive, false);
assert.equal(context.nextT, 2.4);
assert.equal(context.best, 5);
evaluate("choose({id:'engine'}); choose({id:'engine'});");
assert.equal(context.up.engine, 1);
assert.deepEqual(context.moves, [6]);

evaluate('roundLive = true; activeRoundPlan = { isCleared: () => false, next: 99 }; checkRound();');
assert.equal(context.roundLive, true, 'another objective can keep a cleared wave running');
evaluate('activeRoundPlan.isCleared = () => true; count = 7; checkRound(); nextRound();');
assert.equal(context.roundLive, false, 'another objective can end a round with enemies left');
assert.deepEqual(context.moves, [6, 99]);
evaluate('round = 4; roundLive = true; activeRoundPlan = campaignRoundPlan(round, 0, null); count = 1; checkRound();');
assert.equal(context.roundLive, true, 'the last escort still counts');
evaluate("count = 0; checkRound(); picking = true; choose({id:'engine'});");
assert.equal(context.roundLive, false, 'the escort screen clears when its last counted target falls');
assert.deepEqual(context.moves, [6, 99, 5], 'round four still leads to the round-five boss');
// Drive startRound itself with render-free entities. The opening screen must not
// subsequently be reassigned to the usual terrain cluster.
Object.assign(context, {
  arena: 0, arenaHold: false, SCALE: 1, scaleHold: null, bossForce: null,
  wallDown: [0,0,0,0], walker: null, fleet: [], drones: [], ground: [],
  shots: [], missiles: [], seekers: [], spawned: [], interceptorsResetFor: [],
  chapterOf: () => 0, chapterArena: () => 0, endWall() {}, wkTowersOff() {},
  setScale: () => false, scaleOf: () => 1, todOf: () => 0, applyLook() {},
  ensureFleet(n) { while (context.fleet.length < n) context.fleet.push({
    angle: Math.PI / 2, radius: 100, flyAlt: 90, ship: {}, gone: 0, dying: 0
  }); },
  ensureDrones(n) { while (context.drones.length < n) context.drones.push({mesh:{}}); },
  ensureGround(n) { assert.equal(n,0,'no ground cleanup in the escort trial'); },
  reviveShip() {}, spawnDrone(d, area) { d.alive = true; context.spawned.push(area); },
  duskLayout: () => ({hills: {R: 999}, bases: [], mesas: []}),
  regionCount: () => 1, emberReset() {}, clearChain() {}, clearBombs() {}, wxStart() {},
  icReset(n) { context.interceptorsResetFor.push(n); }, updateReadout() {}
});
evaluate(fn('startRound') + '\nstartRound(4);');
assert.equal(context.fleet.length, 1);
assert.equal(context.spawned.length, 8);
assert.ok(context.spawned.every(area => Math.abs(area.x) < 1e-8 && area.z === 100
  && area.R === 76 && area.minY === 60), 'all eight drones use the lead ship’s airspace');
assert.deepEqual(context.interceptorsResetFor, [4], 'normal interceptor timing is still used');
console.log('PASS: 135 wave plans, boss overrides, clear timing, reward idempotence, alternate objectives, and the round-four escort setup and transition');
