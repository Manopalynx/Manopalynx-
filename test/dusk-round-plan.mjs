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
  CH_BOSS: ['dread', 'wall', 'walker', 'carrier'],
  samPractice: false, count: 0, remaining() { return this.count; },
  round: 0, roundLive: true, nextT: 0, hull: 0, shield: 0, heat: 1, best: 0,
  maxHull: () => 100, maxShield: () => 25, showHull() {}, showShield() {}, icLeave() {},
  sfx() {}, banner() {}, localStorage: { setItem() {} }, moves: [], roundBanner() {},
  up: { engine: 0 }, picking: true, pickEl: { style: {} }, shownHull: 0
});
function evaluate(code) { return runInContext(code, context); }
evaluate(['var activeRoundPlan = null;', 'function remaining() { return count; }',
  ...['DUSK_OPENING_MIX','ICE_OPENING_MIX','LAVA_OPENING_MIX','WRECK_OPENING_MIX'].map(name=>html.match(new RegExp('^  var '+name+'[ ]*=.*;$','m'))[0]),
  'function startRound(n) { moves.push(n); }', 'function isBossRound(n) { return n % 5 === 0; }',
  ...['campaignRoundPlan', 'arenaForRound', 'checkRound', 'nextRound', 'choose'].map(fn)].join('\n'));

assert.equal(evaluate('arenaForRound(16, 0, false)'),3);
assert.equal(evaluate('arenaForRound(16, 1, true)'),1);
assert.equal(evaluate('arenaForRound(17, 0, false)'),3);
assert.equal(evaluate('arenaForRound(18, 0, false)'),3);
assert.equal(evaluate('arenaForRound(19, 0, false)'),3);
assert.equal(evaluate('arenaForRound(20, 0, false)'),3);
assert.equal(evaluate('arenaForRound(21, 0, false)'),0);
assert.equal(evaluate('campaignRoundPlan(17,3,null).wreckStronghold'),true);
const salvagePlan=evaluate('campaignRoundPlan(18,3,null)');
assert.deepEqual([salvagePlan.ships,salvagePlan.drones,salvagePlan.ground,salvagePlan.wreckStronghold,salvagePlan.endWreckPreview],[5,26,32,true,false]);
const trial=evaluate('campaignRoundPlan(16,3,null)');
assert.deepEqual([trial.ships,trial.drones,trial.ground,trial.boss,trial.next,trial.wreckTrial],[5,24,28,false,17,true]);
const opening = [[1, 5, 5], [1, 8, 7], [2, 8, 8], [2, 10, 10]];
const ice = [[2,10,13],[2,12,15],[3,13,17],[3,14,19]];
const lava = [[3,16,20],[4,17,23],[4,19,26],[5,21,28]];
assert.deepEqual(lava.map(mix=>mix.reduce((a,b)=>a+b)), [39,44,49,54]);
evaluate(fn('iceBatteryCount'));
for (const [i, mix] of ice.entries()) {
  assert.equal(mix.reduce((a,b)=>a+b), [25,29,33,36][i]);
  const shots = Array.from({length:3},(_,n)=>evaluate(`iceBatteryCount(${mix[2]-9},${n},3)`));
  assert.deepEqual(shots, [[2,1,1],[2,2,2],[3,3,2],[3,3,3]][i]);
  assert.ok(mix[2] - 8 - shots.reduce((a,b)=>a+b) >= 1, 'one Lancer slot stays free');
}
for (let arena = 0; arena < 3; arena++) {
  for (let n = 1; n <= 45; n++) {
    const plan = evaluate('campaignRoundPlan(' + n + ', ' + arena + ', null)');
    const boss = n % 5 === 0;
    assert.deepEqual([plan.boss, plan.ships, plan.drones, plan.ground, plan.next, plan.bossKind],
      [boss, ...(boss ? [0, 0, 0] : arena === 0 && n <= 4 ? opening[n - 1] : arena === 1 && n >= 6 && n <= 9 ? ice[n - 6] : arena === 2 && n >= 11 && n <= 14 ? lava[n - 11] : [n, 5 * n, 5 * n]), n + 1, boss ? context.CH_BOSS[arena] : null]);
  }
}
assert.equal(evaluate('campaignRoundPlan(6, 1, null, true).iceOpening'), false);
const heldLava = evaluate('campaignRoundPlan(11, 2, null, true)');
assert.deepEqual([heldLava.ships, heldLava.drones, heldLava.ground], [11,55,55]);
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
evaluate('activeRoundPlan=campaignRoundPlan(18,3,null);nextRound();');
assert.deepEqual(context.moves,[6,99,19],'round 18 proceeds to Wreck Field round 19');
evaluate('activeRoundPlan=campaignRoundPlan(19,3,null);nextRound();');
assert.deepEqual(context.moves,[6,99,19,20],'round 19 proceeds into its own boss fight');
const carrierPlan=evaluate('campaignRoundPlan(20,3,null)');
assert.deepEqual([carrierPlan.bossKind,carrierPlan.ships,carrierPlan.drones,carrierPlan.ground,carrierPlan.wreckStronghold,carrierPlan.wreckCarrier,carrierPlan.endWreckPreview],['carrier',0,0,0,false,true,true]);
evaluate('activeRoundPlan=campaignRoundPlan(20,3,null);nextRound();');
assert.deepEqual(context.moves,[6,99,19,20],'preview does not start an unfinished chapter after round 20');
console.log('PASS: 135 wave plans, boss overrides, clear timing, reward idempotence, and bounded Wreck preview');

evaluate([fn('iceTurretSpots'), fn('isCampaignStronghold')].join('\n'));
const spots = evaluate('iceTurretSpots({half:26.25,wallT:5})');
assert.equal(spots.length,8);
assert.ok(spots.every(([x,z])=>Math.max(Math.abs(x),Math.abs(z))===28.75));
for(let n=1;n<=35;n++) for(let where=0;where<3;where++)
  assert.equal(evaluate('isCampaignStronghold('+n+','+where+',{guns:8})'),where===1&&n>=6&&n<=9 || where===2&&n>=11&&n<=14);
assert.equal(evaluate('isCampaignStronghold(6,1,{guns:3})'),false);
assert.equal(evaluate('isCampaignStronghold(11,2,{guns:3})'),false);

Object.assign(context,{chOrder:[],chapterHold:null, iceCore:null, ICE_CORE_HP:480, icePowerLinks:[], wallOn:false, drones:[], fleet:[], kills:0, points:0, loot:0, blasts:0, ground:[], height: (x,z)=>Math.abs(x)>26&&Math.abs(x)<31?16:0, wkTowerGun:()=>false,
  paintRing(){}, chainBlast(){}, boom(){}, updateReadout(){}, salvage(n){context.loot+=n}, addScore(){context.points++}});
evaluate(['function checkRound() { count=remaining(); }', ...['chapterArena','iceTurretSpots','isCampaignStronghold','iceCoreLineClear','hideIceCore','resetIceOutpost','dimIcePower','iceCoreGunCount','iceCoreRepair','remaining','hitIceCore','hitGround'].map(fn)].join('\n'));
assert.deepEqual(Array.from(evaluate('[0,1,2,3,4,5].map(chapterArena)')),[0,1,2,0,1,2]);
assert.equal(evaluate('iceCoreLineClear({x:35,y:10,z:0},{x:0,y:10,z:0},{x:0,y:10,z:0})'),false);
assert.equal(evaluate('iceCoreLineClear({x:35,y:28,z:0},{x:0,y:10,z:0},{x:0,y:10,z:0})'),true);
const scenario = `
  ground = Array.from({length:4},()=>({alive:true,hp:5,pos:{},group:{visible:true},ring:{visible:true}}));
  iceCore={alive:true,hp:ICE_CORE_HP,maxHp:ICE_CORE_HP,pos:{},group:{visible:true},ring:{visible:true},beam:{visible:true},guns:ground.slice(0,3),mat:{color:{set(){}}}};
  icePowerLinks=ground.slice(0,3).map(gun=>({gun,mesh:{visible:true,material:{color:{value:0x68fff3,set(v){this.value=v}}}}}));
  points=0; loot=0;
`;
evaluate(scenario+'hitGround(ground[0],5,{}); hitIceCore(100,{}); iceCoreRepair(iceCore,1,iceCoreGunCount(iceCore));');
assert.equal(context.iceCore.alive,true);
assert.equal(context.points,1);
assert.equal(context.iceCore.hp,380);
assert.deepEqual(Array.from(context.icePowerLinks, l=>l.mesh.material.color.value),[0x283a48,0x68fff3,0x68fff3]);
evaluate('iceCoreRepair(iceCore,2,iceCoreGunCount(iceCore));');
assert.equal(context.iceCore.hp,384);
assert.equal(context.iceCore.alive,true);
evaluate('hitIceCore(384,{}); hitIceCore(1,{});');
assert.ok(context.icePowerLinks.every(l=>l.mesh.material.color.value===0x283a48));
assert.equal(context.iceCore.alive,false);
assert.equal(context.count,1,'unrelated enemy survives');
assert.equal(context.points,3,'no duplicate or bonus kills');
assert.equal(context.loot,12);
evaluate(scenario+'ground.slice(0,3).forEach(g=>hitGround(g,5,{}));');
assert.equal(context.iceCore.alive,true,'clearing guns leaves the separately required core');
assert.equal(context.count,2);
evaluate('hitIceCore(240,{});');
assert.equal(context.iceCore.alive,false,'exposed core takes double damage');
assert.equal(context.count,1);
assert.equal(context.points,3);
assert.equal(context.loot,12);
evaluate('resetIceOutpost();');
assert.ok(context.icePowerLinks.every(l=>!l.mesh.visible && l.gun===null));
console.log('PASS: tougher core, independent power lines, reset, and Ice outpost scope, wall sightlines, optional core, scoring/salvage and no cross-outpost damage');

class V {
  constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}
  set(x,y,z){Object.assign(this,{x,y,z});return this;}
  copy(p){return this.set(p.x,p.y,p.z);}
  sub(p){this.x-=p.x;this.y-=p.y;this.z-=p.z;return this;}
  normalize(){const d=Math.hypot(this.x,this.y,this.z)||1;this.x/=d;this.y/=d;this.z/=d;return this;}
  distanceTo(p){return Math.hypot(this.x-p.x,this.y-p.y,this.z-p.z);}
  addScaledVector(p,k){this.x+=p.x*k;this.y+=p.y*k;this.z+=p.z*k;return this;}
}
const mesh=()=>({visible:false,position:new V(),quaternion:{copy(){},setFromUnitVectors(){}},scale:{set(){},setScalar(){}},material:{color:{set(){}}}});
const freshCore=()=>({alive:true,pos:new V(0,20,0),dir:new V(),axis:new V(0,1,0),end:new V(),ring:mesh(),beam:mesh(),segs:new Array(12),timer:0,mode:0,healDelay:0,hp:480,maxHp:480,guns:[],meter:-1});
Object.assign(context,{iceCore:freshCore(),shipPos:new V(100,20,0),camera:{quaternion:{}},height:()=>0,roundLive:true,inControl:true,dead:false,damageTaken:0,damage(n){context.damageTaken+=n}});
evaluate(['segDist2','iceLanceRange','drawIceLance','updateIceStronghold'].map(fn).join('\n'));
evaluate('updateIceStronghold(0.1); updateIceStronghold(1.0);');
assert.equal(context.iceCore.mode,1);
assert.equal(context.iceCore.dir.x,1);
context.shipPos.z=15;
evaluate('updateIceStronghold(0.4);');
assert.equal(context.iceCore.mode,2);
assert.equal(context.iceCore.dir.z,0,'the lance cannot track after locking');
assert.equal(context.damageTaken,0,'moving off the locked line dodges');
Object.assign(context,{iceCore:freshCore(),shipPos:new V(100,20,0)});
evaluate('updateIceStronghold(0.1); updateIceStronghold(1); updateIceStronghold(0.4); updateIceStronghold(0.1);');
assert.equal(context.damageTaken,21,'staying on the line hits once per shot');
console.log('PASS: exposure, healing, required core and dodgeable lance');

assert.deepEqual(Array.from(html.matchAll(/data-map-round="(\d+)">([^<]+)/g),m=>[+m[1],m[2]]),[[1,'Dusk Hills'],[6,'Ice Field'],[11,'Lava Field'],[16,'Wreck Field'],[18,'Salvage Stronghold'],[19,'Wreck Sweep (R19)'],[20,'Salvage Carrier (R20)'],[21,'Storm Coast · Test Flight']]);
Object.assign(context, {shownHull:0, score:0, tally:0, chain:0, bestScore:77, best:5, picking:true,
  turretsDownTold:true, dead:true, deadT:2, sinceHit:0, chOrder:[2], chapterHold:2, arenaHold:true, bossForce:'dread',
  shipPos:{set(){}}, fwdV:{},upV:{},yaw:0,pitch:0,bank:0,speed:0,basis(){},
  camera:{position:{copy(){return this},addScaledVector(){return this}},rotation:{set(){}}},
  player:{visible:false}, crossEl:{style:{}}, noteEl:{style:{}}, CH_NAMES:['Dusk Hills','Ice Field','Lava Field','Wreck Field'],
  maxHull:()=>100,maxShield:()=>25,PAD_H:6,up:{rapid:2},paintScore(){},resetUpgrades(){context.up.rapid=0}
});
evaluate(['var arena = 0, coastPractice=false;', 'function startRound(n) { moves.push(n); round=n; arena=arenaForRound(n,chapterArena(Math.floor((n-1)/5)),false); roundLive=true; activeRoundPlan=campaignRoundPlan(round,arena,null); }', fn('respawn'),fn('bankScore')].join('\n'));
for(const [n,where] of [[1,0],[6,1],[11,2],[16,3],[19,3]]) {
  evaluate('respawn('+n+');');
  assert.equal(context.round,n);
  assert.equal(context.arena,where);
  assert.equal(context.samPractice,true);
  assert.equal(context.up.rapid,2);
  assert.equal(context.dead,false);
}
evaluate('tally=500; bankScore(); count=0; checkRound();');
assert.equal(context.bestScore,77,'practice preserves best score');
assert.equal(context.best,5,'practice preserves best round');
evaluate('respawn();');
assert.equal(context.round,1);
assert.equal(context.samPractice,false);
assert.equal(context.up.rapid,0);
console.log('PASS: Sam map entries, arena starts, retained upgrades, score isolation, campaign restart');

evaluate([fn('iceBatteryPads'),fn('markOpenBatteries'),fn('basesHeight'),fn('smooth'),fn('scaleOf')].join('\n'));
const layout = facing => ({bases:[{guns:8,wallH:16},{x:0,z:0,guns:3,half:12,wallT:3,wallH:11,gate:7,floor:4,gx:facing,gz:0},{guns:3,half:12,wallT:3,wallH:11,gx:0,gz:-1}]});
const early=layout(1),later=layout(-1);
Object.assign(context,{early,later});
evaluate('markOpenBatteries(early); markOpenBatteries(later);');
assert.equal(early.bases[0].wallH,16);
assert.equal(early.bases[2].wallH,3);
assert.ok(later.bases.slice(1).every(b=>b.openPads.length===3 && b.wallH===3));
assert.equal(later.bases[0].openPads,undefined);
assert.equal(early.bases[1].wallH,3);
assert.deepEqual(Array.from(early.bases[1].openPads,p=>Array.from(p)),[[13.5,-9],[13.5,9],[-13.5,9]]);
assert.equal(evaluate('basesHeight([early.bases[1]],13.5,9,4)'),9.5,'gun mount is raised with its terrain');
assert.equal(evaluate('basesHeight([early.bases[1]],13.5,7.2,4)'),9.5);
assert.equal(evaluate('basesHeight([early.bases[1]],0,13.5,4)'),7,'connecting wall stays low');
assert.ok(evaluate(`
  early.bases[1].openPads.every(function (p) {
    var outward = Math.sign(p[0]);
    for (var i=0; i<=40; i++) {
      var t=i/40, x=p[0]+outward*(1-t)*24, y=13.5+(11.4-13.5)*t;
      if (y<=basesHeight([early.bases[1]],x,p[1],4)) return false;
    }
    return true;
  })
`),'each gun has a clear outside shot line at modest height');
assert.deepEqual(Array.from(evaluate('iceBatteryPads({half:12,wallT:3,gx:0,gz:-1})'),p=>Array.from(p)),[[-9,-13.5],[9,-13.5],[9,13.5]]);
console.log('PASS: open small Ice batteries, raised guns, large outpost unchanged');

evaluate(fn('tuneLavaForts'));
evaluate(`
  var lavaFort = {x:0,z:0,guns:8,half:(175*scaleOf(2)-165)*.25,wallT:5,wallH:16,gate:9,floor:4,gx:0,gz:-1};
  var lavaCamp = {x:90,z:0,guns:3,half:12,wallT:3,wallH:11,gate:7,floor:4,gx:-1,gz:0};
  var lavaLater = {bases:[{guns:8,wallH:16}]};
  tuneLavaForts({bases:[lavaFort,lavaCamp]},scaleOf(2)); tuneLavaForts(lavaLater,scaleOf(5));
  height = function(x,z){return basesHeight([lavaFort,lavaCamp],x,z,4);};
`);
assert.equal(evaluate('lavaLater.bases[0].wallH'),16);
assert.equal(evaluate('lavaCamp.wallH'),3);
assert.equal(evaluate('lavaCamp.openPads.length'),3);
assert.ok(evaluate(`
  [[1,0],[-1,0],[0,1],[0,-1]].every(function(d){
    return iceCoreLineClear({x:d[0]*55,y:14,z:d[1]*55},{x:0,y:14,z:0},{x:0,y:14,z:0});
  })
`),'the core clears every wall at core height on the levelled yard');
assert.ok(evaluate(`
  iceTurretSpots(lavaFort).every(function(p){
    var alongX=Math.abs(p[0])>Math.abs(p[1]), x=p[0]+(alongX?Math.sign(p[0])*20:0), z=p[1]+(alongX?0:Math.sign(p[1])*20), y=height(p[0],p[1])+1.9;
    var target={x:p[0],y:y,z:p[1]};
    return iceCoreLineClear({x:x,y:y+3,z:z},target,target);
  })
`),'each Lava wall mount can be hit from outside the yard');
console.log('PASS: Lava core scope, core and gun sightlines, small batteries and later large fort preserved');

evaluate(['hash','smooth','vnoise','fbm'].filter(n=>new RegExp('^  function '+n+'\\(','m').test(html)).map(fn).join('\n'));
evaluate(['WRECKS','WRECK_DEBRIS','WRECK_RIDGES','WRECK_FRAME','WRECK_SPIRES','WRECK_POOLS'].map(n=>html.match(new RegExp('^  var '+n+'[ ]*=.*;$','m'))[0]).join('\n')+
  '\nvar wreckSolids=[];var wreckFortActive=false;'+['wreckPoint','wreckGround','wreckRelief','wreckTrench','wreckTerrain','wreckPoolRadius','heightWreck','wreckFuelAt','wreckSolidTop','scavengerPose'].map(fn).join('\n'));
assert.ok(evaluate('wreckRelief(WRECKS,-115,65)-wreckRelief(WRECKS,-115,105)>25'));
assert.ok(evaluate(`
  WRECKS.slice(0,3).every(function(w){
    var up=0,down=0;
    for(var i=0;i<120;i++){var p=scavengerPose(w,i*Math.PI/60);if(p[1]-heightWreck(p[0],p[2])<9)return false;if(p[3])up++;else down++;}
    return up>0 && down>0;
  })
`),'scavenger route clears terrain and has both attack and cover windows');
assert.ok(evaluate(`
  WRECKS.slice(0,3).every(function(w,i,ww){
    return ww.slice(i+1).every(function(v){
      for(var a=0;a<32;a++)for(var b=0;b<32;b++){var p=scavengerPose(w,a*Math.PI/16),q=scavengerPose(v,b*Math.PI/16);if(Math.hypot(p[0]-q[0],p[2]-q[2])<50)return false;}
      return true;
    });
  })
`),'the three specialist routes cannot bunch together');
console.log('PASS: Wreck Field terrain-following cover routes and separate scavengers');

assert.ok(evaluate(`
  Array.from({length:70},(_,i)=>i-25).every(function(i) {
    return [-8,0,8].every(function(o){return heightWreck(i+o,i-o)<14});
  })
`),'the broken capital leaves a clear approach corridor from the practice spawn');

assert.equal(evaluate('WRECK_DEBRIS.length'),18);
assert.ok(evaluate('wreckGround(-159,145)+8<wreckGround(-98,145)'),'the off-axis basin changes the terrain silhouette');
const object = class { moveTo(){} lineTo(){} closePath(){} rotateZ(){} constructor(...args){this.args=args;this.position={set(x,y,z){Object.assign(this,{x,y,z});},copy(){return this},addScaledVector(){return this}};this.quaternion={setFromUnitVectors(){}};this.rotation={set() {}};this.scale={set() {}};this.children=[];} add(m){this.children.push(m);} };
Object.assign(context,{THREE:{Group:object,Mesh:object,MeshStandardMaterial:object,MeshBasicMaterial:object,DoubleSide:2,BoxGeometry:object,CylinderGeometry:object,CircleGeometry:object,RingGeometry:object,Shape:object,ExtrudeGeometry:object,LatheGeometry:object,Vector2:object,Vector3:object},scene:new object()});
evaluate('var wreckProps,wreckSolids=[];'+fn('makeWreckSkyline')+fn('makeWreckHorizon')+fn('showWreckProps')+fn('wreckSolidEnter')+fn('wreckSolidHit')+fn('wreckBlocked')+fn('wreckCoverClear')+fn('wreckLiftFlight')+'showWreckProps(true);');
assert.ok(evaluate('wreckProps.visible && wreckSolids.length>35'));
assert.ok(evaluate('!wreckBlocked({x:89,y:29,z:89},{x:-56,y:29,z:-56},2)'),'straight approach and full hangar exit pass a ship-sized sweep');
assert.ok(evaluate('wreckBlocked({x:-25,y:26,z:25},{x:28,y:26,z:-28},0)'),'port hull blocks a pursuer looking across the corridor');
assert.ok(evaluate('wreckBlocked({x:22,y:29,z:22},{x:22,y:70,z:22},0)'),'the overhead structure stops a projectile from above');
assert.ok(evaluate('!wreckBlocked({x:89,y:75,z:89},{x:-56,y:75,z:-56},0)'),'a high route can fly over the hull');
assert.ok(evaluate('heightWreck(128,64)>34'),'the off-axis ridge provides tall terrain cover');
assert.equal(evaluate('var meshes=wreckProps.children.length;showWreckProps(false);showWreckProps(true);wreckProps.children.length===meshes'),true);
console.log('PASS: Wreck Field practice approach, ship-sized hangar clearance, roof and flank collision, open high route, and ridge cover');
evaluate(`
  function V(x,y,z){this.x=x||0;this.y=y||0;this.z=z||0;}
  V.prototype.copy=function(v){this.x=v.x;this.y=v.y;this.z=v.z;return this;};
  V.prototype.addScaledVector=function(v,s){this.x+=v.x*s;this.y+=v.y*s;this.z+=v.z*s;return this;};
  V.prototype.add=function(v){return this.addScaledVector(v,1);};
  V.prototype.distanceToSquared=function(v){return (this.x-v.x)**2+(this.y-v.y)**2+(this.z-v.z)**2;};
  var wreckMissileFrom=new V(),gTmp=new V(),arena=3, inControl=true, dead=false, damageCount=0;
  var warnOn=false,warnEl={style:{}},lockT=0,shipPos=new V(24,29,24);
  function damage(){damageCount++;}function boom(){}function sfx(){}function height(){return 0;}
  var missiles=[{life:4,age:0,dir:new V(0,-1,0),mesh:{position:new V(24,53,24),visible:true,lookAt(){}}}];
  `+fn('updateMissiles'));
assert.ok(evaluate('updateMissiles(0.06);missiles[0].life===0 && !missiles[0].mesh.visible && damageCount===0'),
  'a real hostile missile update extinguishes the projectile on the rendered overhead metal');
assert.ok(evaluate('missiles[0].life=4;missiles[0].age=0;missiles[0].mesh.visible=true;missiles[0].mesh.position=new V(24,32,24);updateMissiles(0.03);damageCount===1'),
  'a missile with a clear path still hits normally');
console.log('PASS: actual missile update hits the wreck, not the player; clear paths still deal damage');

assert.ok(evaluate(`
  Array.from({length:213},(_,i)=>86-i*2).every(function(v){
    var u=wreckTrench(v);
    return [-9,0,9].every(function(off){
      var p=wreckPoint(WRECK_FRAME,u+off,v), a={x:p[0],y:20,z:p[1]};
      return heightWreck(p[0],p[1])<14 && !wreckBlocked(a,a,2) && !wreckFuelAt(p[0],5,p[1]);
    });
  })
`),'the trench is continuously clear at low flight height, including the hangar exit');
assert.ok(evaluate(`
  [[-95,200],[-112,210],[-129,222],[140,-163],[147,-173],[154,-179]].every(function(q){
    var p=wreckPoint(WRECK_FRAME,q[0],q[1]); return heightWreck(p[0],p[1])<20;
  })
`),'gaps remain between the tallest spires');
assert.ok(evaluate(`
  WRECKS.slice(0,6).every(function(w){
    var h=heightWreck(w[0],w[1]);
    for(var u of [-0.70,0,0.70])for(var v of [-15,0,15]){
      var p=wreckPoint(w,u*w[2],v);
      if(Math.abs(heightWreck(p[0],p[1])-h)>0.4)return false;
    }
    return true;
  })
`),'the whole low wreck footprint is level, not just its centre');
assert.ok(evaluate(`
  WRECK_POOLS.every(function(k){
    var p=wreckPoint(WRECK_FRAME,k[0],k[1]), far=wreckPoint(WRECK_FRAME,k[0]+k[2]*1.12,k[1]);
    return heightWreck(p[0],p[1])<5.3 && wreckFuelAt(p[0],6,p[1]) &&
      !wreckFuelAt(p[0],10,p[1]) && !wreckFuelAt(far[0],6,far[1]);
  })
`),'fuel only affects a near-surface crossing inside a visible pool');
console.log('PASS: continuous low trench, flyable spire gaps, seated wreck footprints, and bounded fuel hazard');
evaluate('var wreckFuelCD=0, callouts=[];function banner(x){callouts.push(x);}' + fn('updateWreckFuel'));
assert.ok(evaluate(`
  var fp=wreckPoint(WRECK_FRAME,WRECK_POOLS[0][0],WRECK_POOLS[0][1]);
  shipPos=new V(fp[0],6,fp[1]);damageCount=0;arena=3;
  updateWreckFuel(0.1);updateWreckFuel(0.5);
  var once=damageCount===1 && callouts[0]==='Fuel spill · climb';
  shipPos.y=16;updateWreckFuel(2);
  var clears=damageCount===1;
  shipPos.y=6;arena=2;updateWreckFuel(2);
  once && clears && damageCount===1
`),'actual fuel hazard warns, has a cooldown, clears on climb, and never affects other maps');
console.log('PASS: fuel damage cooldown, climb clearance, and arena isolation');

evaluate(`function wreckVec(u,y,v){var p=wreckPoint(WRECK_FRAME,u,v);return {x:p[0],y:y,z:p[1]};}`);
assert.ok(evaluate(`
  var from=wreckVec(18,26,30), intended=wreckVec(25,26,30), x=intended.x,z=intended.z;
  wreckLiftFlight(from,intended) && intended.y>43 && intended.x===x && intended.z===z &&
    !wreckBlocked(intended,intended,1.75)
`),'a side-wall encounter lifts through any overlapping pieces instead of undoing movement');
assert.ok(evaluate(`
  var a=wreckVec(0,29,120), b=wreckVec(0,29,-76), x=b.x,z=b.z;
  !wreckLiftFlight(a,b) && b.y===29 && b.x===x && b.z===z
`),'flying through the mouth at normal height leaves the ship untouched');
assert.ok(evaluate(`
  var a=wreckVec(0,46,34), b=wreckVec(0,53,32), x=b.x,z=b.z;
  !wreckLiftFlight(a,b) && b.y<50 && b.y>45 && b.x===x && b.z===z &&
   !wreckBlocked(b,b,1.75)
`),'pitching up while inside slides below the roof without stopping');
assert.ok(evaluate(`
  var a=wreckVec(0,52,41), b=wreckVec(0,52,33);
  wreckLiftFlight(a,b) && b.y>57 && !wreckBlocked(b,b,1.75)
`),'an external approach into the leading beam lifts onto the roof');
assert.ok(evaluate(`
  var a=wreckVec(28,25,31),b=wreckVec(28,25,30);
  wreckLiftFlight(a,b) && !wreckBlocked(b,b,1.75)
`),'a ship already overlapping a hull piece can escape');
console.log('PASS: side lift, stacked cover, clear hangar, ceiling slide and recovery without horizontal rollback');

assert.ok(evaluate(`
  var sky=wreckProps.children[0], r=Math.hypot(sky.position.x,sky.position.z);
  sky.children[0].children.length>24 && r>222*Math.sqrt(19/4)+120 &&
  wreckSolids.every(w=>Math.hypot(w.x,w.z)<420)
`),'the orbital wreck fills the skyline outside the flight rim without adding collision');
assert.ok(evaluate(`
  var deck=wreckProps.children.find(m=>m.args[0]?.args[0]===46 && m.args[0]?.args[2]===124);
  var marks=wreckProps.children.filter(m=>m.args[0]?.args[0]===0.76);
  deck && marks.length===30 && marks.every(m=>{
    var u=(m.position.x-m.position.z)*WRECK_DIAG,v=(m.position.x+m.position.z)*WRECK_DIAG;
    return Math.abs(u)+0.38<=23 && Math.abs(v)+2.15<=62 && m.position.y-0.05>5.33 &&
      heightWreck(m.position.x,m.position.z)<5.33;
  })
`),'all 30 paint marks lie on the full-length steel deck, clear of the terrain');
console.log('PASS: exterior skyline remains out of collision range; all landing paint sits on steel');

assert.ok(evaluate(`
  var horizon=wreckProps.children[1];
  horizon.children.length===3 && horizon.children.every(q=>{
    var x=q.position.x,z=q.position.z;
    var opposite=(x*525-z*449)/(Math.hypot(x,z)*Math.hypot(525,449));
    return opposite<-0.83 && Math.hypot(x,z)>222*Math.sqrt(19/4)+180 && q.children.length>=4;
  }) && wreckSolids.every(w=>Math.hypot(w.x,w.z)<420)
`),'the three wreck clusters sit opposite the ring, clear of the playable perimeter and collision');
console.log('PASS: opposite horizon wreck clusters are scenery only');

assert.ok(evaluate(`
  var c=wreckProps.children[1].children[0].children;
  var cap=c[0].args[0].args[1].depth, aft=c[1].args[0].args[1].depth;
  function front(m){return m.position.z+m.args[0].args[2]/2;}
  [c[2],c[3],c[4]].every(m=>front(m)>=cap+8) &&
  front(c[5])>=front(c[4])+3 &&
  [c[6],c[7],c[8]].every(m=>front(m)>=aft+8)
`),'the carrier trim has real separation from the shell caps and bridge face');
console.log('PASS: skyline carrier surfaces no longer share the same depth');

const fortVars=['WRECK_FORT_U','WRECK_FORT_FRAME','WRECK_FORT_GUNS'].map(n=>html.match(new RegExp('^  var '+n+'[ ]*=.*;$','m'))[0]);
evaluate([...fortVars,'var wreckFortGroup,wreckFortShapes=[];',fn('showWreckStronghold'),fn('installWreckStronghold')].join('\n'));
assert.ok(evaluate(`
  var previous=wreckSolids.length;
  showWreckStronghold(true);var wired=wreckSolids.length;
  showWreckStronghold(true);
  wired>previous && wreckSolids.length===wired && wreckFortGroup.visible
`),'installing twice cannot duplicate colliders');
assert.ok(evaluate(`
  var muzzle=wreckVec(12,29,-119),tar=wreckPoint(WRECK_FORT_FRAME,2,0);
  var reactor={x:tar[0],y:WRECK_FORT_FLOOR+10,z:tar[1]};
  var direct=wreckCoverClear(muzzle,reactor);
  var gunsClear=WRECK_FORT_GUNS.every(function(g){
    var p=wreckPoint(WRECK_FORT_FRAME,g[0],g[1]);
    var aim={x:p[0],y:WRECK_FORT_FLOOR+g[2]+1.9,z:p[1]};
    var sights=[-12,0,12].filter(dx=>wreckCoverClear(wreckVec(50,32,WRECK_FORT_V+g[1]+dx),aim));
    return Math.abs(heightWreck(p[0],p[1])-WRECK_FORT_FLOOR)<0.1 && sights.length>=2;
  });
  var trench=Array.from({length:30},(_,i)=>-160+i*3).every(function(v){
    var p=wreckVec(wreckTrench(v),18,v);
    return heightWreck(p.x,p.z)<14 && !wreckBlocked(p,p,2);
  });
  direct&&gunsClear&&trench
`),'the core and all four exposed turrets have direct approaches, and the trench remains clear');
assert.ok(evaluate('showWreckStronghold(false);!wreckFortGroup.visible && wreckSolids.length===previous'));
evaluate(`
  var pcam={position:{copy(){return this}},quaternion:{copy(){return this}},scale:{setScalar(){}},visible:false};
  var cfire=0;
  ground=Array.from({length:5},()=>({alive:true,hp:3,pos:{},group:{visible:true},ring:{visible:true}}));
  iceCore={alive:true,salvage:true,hp:280,maxHp:280,pos:{distanceTo(){return 70}},
    group:{visible:true},ring:pcam,beam:{visible:true},guns:ground.slice(0,4),segs:[1,2,3],mat:{color:{set(){}}},timer:0};
  icePowerLinks=ground.slice(0,4).map(gun=>({gun,mesh:{visible:true,material:{color:{value:0xffba64,set(v){this.value=v}}}}}));
  roundLive=true;dead=false;inControl=true;
`+fn('updateIceStronghold'));
assert.ok(evaluate(`hitIceCore(40,{});updateIceStronghold(8);iceCore.ring.visible && !iceCore.beam.visible && iceCore.hp===240`),'live salvage guns do not repair the reactor or arm its lance');
assert.ok(evaluate(`hitGround(ground[0],3,{});icePowerLinks[0].mesh.material.color.value===0x283a48 && icePowerLinks[1].mesh.material.color.value===0xffba64`),'each linked turret powers down independently');
assert.ok(evaluate(`ground.slice(1,4).forEach(g=>hitGround(g,3,{}));hitIceCore(40,{});iceCore.hp===160 && iceCore.alive && ground[4].alive`),'last linked turret exposes the core for double damage only');
assert.ok(evaluate(`hitIceCore(80,{});!iceCore.alive && ground[4].alive`),'core destruction leaves unrelated targets untouched');
console.log('PASS: one salvage stronghold, exposed shots, safe trench, linked power, direct-core and turret-first routes');

const sweep=evaluate('campaignRoundPlan(19,3,null)');
assert.deepEqual([sweep.ships,sweep.drones,sweep.ground,sweep.wreckStronghold,sweep.wreckSweep,sweep.endWreckPreview],[5,28,30,true,true,false]);
const totals=[16,17,18,19].map(n=>{
  const plan=evaluate('campaignRoundPlan('+n+',3,null)');
  assert.equal(plan.wreckStronghold,true);
  assert.equal(plan.wreckSweep,n===19);
  return plan.ships+plan.drones+plan.ground+Number(plan.wreckStronghold);
});
assert.deepEqual(totals,[58,61,64,64],'the four mounted guns use ground slots and the core uses one existing target slot');
evaluate(html.match(/^  var WRECK_SWEEP_HULLS = .*;$/m)[0]);
assert.ok(evaluate(`
  showWreckStronghold(true);
  WRECK_SWEEP_HULLS.length===5 && new Set(WRECK_SWEEP_HULLS).size===5 &&
    WRECK_SWEEP_HULLS.every(function(index,i){
      var w=WRECKS[index],exposed=0,covered=0;
      for(var k=0;k<96;k++){
        var p=scavengerPose(w,k*Math.PI/48),v={x:p[0],y:p[1],z:p[2]};
        if(heightWreck(v.x,v.z)+8>v.y || wreckBlocked(v,v,2))return false;
        if(p[3])exposed++;else covered++;
        for(var j=i+1;j<5;j++){
          var q=scavengerPose(WRECKS[WRECK_SWEEP_HULLS[j]],(k*Math.PI/48)+(j-i)*2.1);
          if(Math.hypot(v.x-q[0],v.z-q[2])<27)return false;
        }
      }
      return exposed>0&&covered>0;
    })
`),'five specialist routes are separated and have both cover and attack windows');
assert.ok(html.includes('if(plan.wreckStronghold && wreckFortActive && arena===3)inYard=installWreckStronghold(ground)'));
console.log('PASS: 18 → 19 transition, five separate scavenger routes, and unchanged quotas including the active stronghold');

evaluate(`
  var made=0;
  function makeScavengerBody(){
    made++;return {clone(){return {visible:false,getObjectByName(){return {scale:{setScalar(v){this.v=v;}}};}};}};
  }
  var scavengerModel=null;
`+fn('setScavengerVisual')+fn('scavengerYaw'));
assert.ok(evaluate(`
  function visualRig(){return {body:{visible:true},ring:{visible:true},core:{visible:true,scale:{setScalar(){}}},
    mesh:{rotation:{z:0},parts:[],add(x){this.parts.push(x);}}};}
  var a=visualRig(),b=visualRig();
  setScavengerVisual(a,true);setScavengerVisual(a,true);setScavengerVisual(b,true);
  var separate=made===1 && a.mesh.parts.length===1 && b.mesh.parts.length===1 && a.scavengerLamp!==b.scavengerLamp;
  var hides=a.scavengerShell.visible && !a.ring.visible && !a.core.visible && !a.body.visible;
  setScavengerVisual(a,false);
  separate&&hides&&!a.scavengerShell.visible&&a.ring.visible&&a.core.visible&&a.body.visible&&b.scavengerShell.visible
`),'pooled drones restore their normal model and warning, and tug lights are independently animated');
assert.ok(evaluate(`
  WRECKS.slice(0,6).every(w=>[0,.7,1.6,2.8,4.1,5.9].every(a=>{
    var p=scavengerPose(w,a),q=scavengerPose(w,a+.001);
    var actual=Math.atan2(q[0]-p[0],q[2]-p[2]),yaw=scavengerYaw(w,a);
    return Math.cos(actual-yaw)>.9999;
  }))
`),'the tug faces the actual course without altering its route');
console.log('PASS: scavenger models remain separate from pooled ordinary drones and face the same routes');

assert.ok(evaluate(`
  var mounted=new Array(32).fill(null).map(()=>({group:{position:{y:0}},pos:{y:0}}));
  var coreInit=null; function setGround(g,x,z){g.pos.x=x;g.pos.z=z;}
  function showIceCore(o,guns){coreInit={o,guns};}
  var used=installWreckStronghold(mounted);
  used===4 && coreInit.o.salvage && coreInit.guns.length===4 &&
    coreInit.guns.every((g,i)=>g===mounted[i]&&g.pos.y>0) && mounted[4].pos.y===0
`),'the persistent stronghold consumes exactly four of each round’s existing ground slots');
console.log('PASS: one rearmed Salvage Stronghold on each regular Wreck Field round');

evaluate(html.match(/^  var WRECK_CARRIER_PARTS=\[[\s\S]*?^  \];/m)[0]+[
  html.match(/^  var wreckCarrier=null,.*;$/m)[0],
  fn('wreckCarrierShape'),fn('wreckCarrierSolid'),fn('wreckPlateDestination'),fn('strikeWreckCarrier'),fn('hitWreckCarrierHull'),fn('hitWreckCarrierVent'),fn('beginWreckCarrierCrash'),fn('stepWreckCarrierCrash'),fn('clearWreckEscorts'),'function updateWreckCarrierHud(){}'
].join('\n'));
assert.ok(evaluate(`
  [0,1,2].every(i=>{
    var spec=WRECK_CARRIER_PARTS[i],dest=wreckPlateDestination(spec);
    return dest.every(Number.isFinite) && Math.abs(spec[9])-spec[3]>40 && spec[10]+spec[5]<-155;
  })
`),'the falling slabs land clear of the central trench and far beyond the hangar');
evaluate(`
  V.prototype.set=function(x,y,z){this.x=x;this.y=y;this.z=z;return this;};
  var hitsArmour=0,hitsHull=0,scoreHits=0,shots=[];
  function damageWreckPlate(r,p,dmg,at){p.hp=Math.max(0,p.hp-dmg);hitsArmour++;return true;}
  var finishWreckHull=hitWreckCarrierHull;
  hitWreckCarrierHull=function(dmg,at){hitsHull++;return finishWreckHull(dmg,at);};
  function wreckCarrierLocal(r,x,y,z){return new V(x,y,z);}
  function addScore(k){if(k==='boss')scoreHits++;}
  var rPos=new V(0,60,0);
  function rigCarrier(){
    hitsArmour=hitsHull=scoreHits=0;
    return {alive:true,hp:WRECK_CARRIER_HP,maxHp:WRECK_CARRIER_HP,yaw:0,beam:{visible:true},group:{visible:true,position:rPos,rotation:{x:0,z:0}},
      hulls:[wreckCarrierShape(rPos,9.2,6.1,23,0)],parts:WRECK_CARRIER_PARTS.map(q=>
      ({spec:q,hp:WRECK_PLATE_HP,ventHp:WRECK_VENT_HP,ventMat:{color:{set(){}}},
        armourPos:new V(q[0],60+q[1],q[2]),ventPos:new V(q[6],60+q[7],q[8])}))};
  }
  wreckCarrier=rigCarrier();
  ground=[];fleet=[];drones=[];iceCore=null;wallOn=false;
`);
assert.ok(evaluate('remaining()===1'),'armour panels are not counted as separate enemies');
assert.ok(evaluate(`
  function leftShot(d){return strikeWreckCarrier(new V(-35,61.5,4),new V(0,61.5,4),d);}
  function rightShot(d){return strikeWreckCarrier(new V(35,61.5,4),new V(0,61.5,4),d);}
  function sternShot(d){return strikeWreckCarrier(new V(0,61,-42),new V(0,61,-16),d);}
  leftShot(5000);
  hitsArmour===1 && hitsHull===0 && wreckCarrier.parts[0].hp===0 && wreckCarrier.hp===WRECK_CARRIER_HP
`),'the near armour intercepts the shot without spilling into the vent');
assert.ok(evaluate(`
  leftShot(100);leftShot(5000);leftShot(5000);
  wreckCarrier.parts[0].ventHp===0 && hitsHull===2 && wreckCarrier.hp===2*WRECK_VENT_HP &&
  rightShot(20) && hitsArmour===2 && wreckCarrier.hp===2*WRECK_VENT_HP
`),'overkill cannot damage a different section and a spent vent cannot absorb tracking');
assert.ok(evaluate(`
  sternShot(5000);sternShot(5000);rightShot(5000);rightShot(5000);
  !wreckCarrier.alive && wreckCarrier.crash && wreckCarrier.group.visible && !wreckCarrier.beam.visible && remaining()===1 && scoreHits===0 && wreckCarrier.parts.every(p=>p.ventHp===0)
`),'all three firing routes are real and the crash stays visible before round clear');
assert.ok(evaluate(`
  var before=wreckCarrier.group.position.z;
  stepWreckCarrierCrash(wreckCarrier,0.9);
  var moving=wreckCarrier.group.position.z>before && wreckCarrier.group.rotation.x>0;
  for(var i=0;i<4;i++)if(wreckCarrier.crash)stepWreckCarrierCrash(wreckCarrier,0.9);
  moving && !wreckCarrier.crash && remaining()===0 && scoreHits===1 && wreckCarrier.group.visible
`),'carrier drifts forward, rolls into impact and awards victory once afterwards');

const boltHullDamage=Number(html.match(/strike\(b\.prev, p, 1, (\d+)\)/)[1]);
const fire=html.match(/shoot\(\); cool = ([^;]+)/)[1];
const damage=fn('dmgMul').match(/return ([^;]+);/)[1];
const aimTime=evaluate(`
  wreckCarrier=rigCarrier();
  up.rapid=2;up.heavy=2;up.cannons=2;
  var cadence=${fire};
  var damagePerBolt=${boltHullDamage}*(${damage});
  for(var i=0;i<Math.ceil(3/cadence);i++)for(var j=0;j<=up.cannons;j++)leftShot(damagePerBolt);
  [wreckCarrier.hp,wreckCarrier.parts[0].ventHp,wreckCarrier.alive]
`);
assert.deepEqual(Array.from(aimTime),[720,0,true],'three seconds of perfect fire with a spread build wipes only one hull section');
console.log('PASS: carrier survives upgraded burst; three independent vents share one hull bar');

evaluate(fn('wreckCarrierBeamDistance')+fn('wreckCarrierPort'));
assert.ok(evaluate(`
  var rr={yaw:0,group:{position:new V(0,60,0)}};
  [wreckCarrierPort(rr,new V(-40,60,0)),wreckCarrierPort(rr,new V(40,60,0)),
   wreckCarrierPort(rr,new V(0,60,80)),wreckCarrierPort(rr,new V(0,60,-80))].join()=== '0,1,2,3'
`),'carrier can shoot from each quarter instead of having an unprotected tail');
assert.ok(evaluate(`
  var from={x:0,y:80,z:0}, dir={x:1,y:0,z:0};
  var full=wreckCarrierBeamDistance(from,dir,160);
  var c=wreckCarrierShape({x:36,y:80,z:0},6,6,6,0);
  wreckSolids.push(c);var blocked=wreckCarrierBeamDistance(from,dir,160);wreckSolids.pop();
  full===160 && blocked===30
`),'the danger beam reaches the player in the open but ends on a fallen slab');
assert.ok(evaluate(`
  var S=1.75;var h=wreckCarrierSolid({scale:S,yaw:0},{x:0,y:0,z:0},9.2,6.1,23);
  h.u>16 && h.v>40 && h.h>10
`),'boss scale expands collision as well as the model');
assert.ok(html.includes('addBar(r);r.bar.visible=false;')&&html.includes('var meter=makeRing(6);')&&!html.includes('id="carrierHud"'));
console.log('PASS: four carrier firing angles, cover-stopped beam, scaled hull, and shared world-space readouts');

evaluate(fn('updateWreckCarrierHud')+fn('wreckEscortBudget')+fn('launchWreckEscort'));
assert.ok(evaluate(`
  var r={alive:true,hp:260,maxHp:520,group:{position:new V(0,62,0)},
    bar:{visible:false,position:new V(),quaternion:{copy(){}},scale:{setScalar(){}}},
    fill:{scale:{x:0},material:{color:{set(){}}}},
    parts:[{hp:77,maxHp:135,armourPos:new V(-20,60,0),segs:Array(6),meter:-1,
      ring:{visible:false,position:new V(),quaternion:{copy(){}},scale:{setScalar(){}}}},
    {hp:0,maxHp:135,armourPos:new V(20,60,0),segs:Array(6),meter:-1,
      ring:{visible:true,position:new V(),quaternion:{copy(){}},scale:{setScalar(){}}}}]};
  camera.position=new V(-80,63,17);
  updateWreckCarrierHud(r);
  var half=r.bar.visible&&r.fill.scale.x===16.5&&r.parts[0].ring.visible&&r.parts[0].meter===4&&!r.parts[1].ring.visible;
  r.alive=false;updateWreckCarrierHud(r);
  half&&!r.bar.visible&&!r.parts[0].ring.visible
`),'the hull bar and armour wheels reflect independent damage and disappear at defeat');
assert.ok(evaluate(`
  function setScavenger(d,w,phase){d.wreck=w;d.phase=phase;}
  V.prototype.clone=function(){return new V(this.x,this.y,this.z);};
  drones=Array.from({length:4},()=>({alive:false,mesh:{position:new V(),rotation:{},visible:false}}));
  var ship={age:0,hp:520,maxHp:520,yaw:0,parts:[{hp:135},{hp:135},{hp:135}],escortLaunched:0};
  var pair=launchWreckEscort(ship)&&launchWreckEscort(ship)&&!launchWreckEscort(ship);
  ship.parts[0].hp=0;
  var second=launchWreckEscort(ship)&&launchWreckEscort(ship)&&!launchWreckEscort(ship);
  ship.hp=300;
  var fourMax=!launchWreckEscort(ship);
  drones[0].alive=false;drones[2].alive=false;
  var final=launchWreckEscort(ship)&&launchWreckEscort(ship)&&ship.escortLaunched===6;
  drones[0].alive=false;var capped=!launchWreckEscort(ship);
  clearWreckEscorts();
  pair&&second&&fourMax&&final&&capped&&drones.every(d=>!d.alive&&!d.mesh.visible&&!d.carrierEscort)
`),'escort sorties cap at four active and six total, and clean up on carrier defeat');
console.log('PASS: damage-linked in-world hull and armour gauges, bounded optional escorts and cleanup');

evaluate(fn('wreckCarrierCourse'));
assert.ok(evaluate(`
  var WRECK_LIMIT=222*Math.sqrt(19/4);
  var quarters=new Set(),n=608;
  for(var i=0;i<n;i++){
    var age=i*76/n,p=wreckCarrierCourse(age),q=wreckCarrierCourse(age+0.01);
    var speed=Math.hypot(q.x-p.x,q.z-p.z)/0.01;
    if(speed<17||speed>19||Math.cos(p.yaw-Math.atan2(q.x-p.x,q.z-p.z))<0.999)return false;
    if(Math.hypot(p.x,p.z)+62>=WRECK_LIMIT)return false;
    quarters.add((p.x>130?'E':p.x<-130?'W':'')+(p.z>130?'S':p.z<-130?'N':''));
    // Bound the full aircraft footprint, not just the centerline.
    for(var u=-45;u<=45;u+=9)for(var w=-58;w<=58;w+=8){
      var c=Math.cos(p.yaw),k=Math.sin(p.yaw),x=p.x+c*u+k*w,z=p.z-k*u+c*w;
      if(heightWreck(x,z)>p.y-15||wreckSolidTop(x,z,4)>p.y-15)return false;
    }
  }
  var start=wreckCarrierCourse(0),end=wreckCarrierCourse(76);
  return ['E','W','S','N'].every(q=>Array.from(quarters).some(x=>x.includes(q))) &&
    Math.hypot(start.x-end.x,start.y-end.y,start.z-end.z)<1e-7;
`.replace('var WRECK_LIMIT','(function(){var WRECK_LIMIT')+'})()'),'patrol covers every quarter and clears terrain, wrecks and the arena edge');
console.log('PASS: continuous carrier patrol, forward orientation and full footprint clearance');

evaluate(fn('icLaunch')+fn('updateWreckCarrierFighters')+`
  V.prototype.normalize=function(){var len=Math.hypot(this.x,this.y,this.z)||1;return this.set(this.x/len,this.y/len,this.z/len);};
  var IC_HP=3,ics=Array.from({length:3},()=>({alive:false,pos:new V(),dir:new V(),g:{position:new V(),visible:false}}));
`);
assert.ok(evaluate(`
  var r={fighterT:2.7,fightersSent:0,yaw:0};
  updateWreckCarrierFighters(r,2.6);
  var delayed=!ics[0].alive;
  updateWreckCarrierFighters(r,0.2);
  var left=ics[0].alive && ics[0].dir.x<0 && ics[0].mode===2 && !ics[1].alive;
  updateWreckCarrierFighters(r,3.4);
  var right=ics[1].alive && ics[1].dir.x>0 && ics[1].mode===2;
  ics[0].alive=false;updateWreckCarrierFighters(r,100);
  delayed&&left&&right&&!ics[0].alive&&!ics[2].alive&&r.fightersSent===2
`),'two staged escort launches on opposite sides and no endless respawns');
console.log('PASS: optional interceptor screen and one scored impact after the visible crash');

evaluate(['coastFreeFlightPlan','coastShore','heightCoast','coastExposure','coastArchParts','coastBlocked'].map(fn).join('\n'));
assert.ok(evaluate(`
  var coastSolids=coastArchParts();
  var p=coastFreeFlightPlan();
  var approach={x:39,y:19,z:20}, exits={x:-115,y:19,z:20};
  var beam={x:-110,y:19,z:49}, tip={x:39,y:19,z:49};
  !p.boss && p.ships===0 && p.drones===0 && p.ground===0 && !p.isCleared() &&
  !coastBlocked(approach,exits,3) && coastBlocked(beam,tip,2) &&
  heightCoast(39,20)<0 && heightCoast(-120,20)<0 && heightCoast(110,126)>25 &&
  coastExposure(-190,20)>3*coastExposure(39,20)
`),'the preview stays peaceful; the selected approach clears the arch, loads the coast, and shelters the harbour');
assert.ok(evaluate(`
  var a={x:-59,y:20,z:20},b={x:-60,y:50,z:20};
  wreckLiftFlight(a,b,coastSolids,heightCoast);
  var noSnag=b.x===-60 && b.y>28 && b.y<36;
  var across={x:-70,y:20,z:48},dst={x:-47,y:20,z:48};
  wreckLiftFlight(across,dst,coastSolids,heightCoast);
  noSnag && dst.x===-47 && dst.y>34
`),'the arch roof limits a climb from under it, and brushing a pier lifts the ship without reversing it');
console.log('PASS: isolated Storm Coast mode, clear ship-sized arch, physical pier and sheltered harbour');
