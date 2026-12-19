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
  html.match(/^  var DUSK_OPENING_MIX = .*;$/m)[0],
  'function startRound(n) { moves.push(n); }', 'function isBossRound(n) { return n % 5 === 0; }',
  ...['campaignRoundPlan', 'checkRound', 'nextRound', 'choose'].map(fn)].join('\n'));

const opening = [[1, 5, 5], [1, 8, 7], [2, 8, 8], [2, 10, 10]];
for (let arena = 0; arena < 3; arena++) {
  for (let n = 1; n <= 45; n++) {
    const plan = evaluate('campaignRoundPlan(' + n + ', ' + arena + ', null)');
    const boss = n % 5 === 0;
    assert.deepEqual([plan.boss, plan.ships, plan.drones, plan.ground, plan.next, plan.bossKind],
      [boss, ...(boss ? [0, 0, 0] : arena === 0 && n <= 4 ? opening[n - 1] : [n, 5 * n, 5 * n]), n + 1, boss ? context.CH_BOSS[arena] : null]);
  }
}
const held = evaluate('campaignRoundPlan(4, 0, null, true)');
assert.deepEqual([held.ships, held.drones, held.ground], [4, 20, 20], 'held non-Dusk arena keeps its stock counts');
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
console.log('PASS: 135 wave plans, boss overrides, clear timing, reward idempotence, alternate objective and destination');
