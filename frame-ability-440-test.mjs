import assert from 'node:assert/strict';
import test from 'node:test';
import {CRAFT,GEAR,GEAR_SLOTS,PRODUCTION_BALANCE40,PRODUCTION_BALANCE440,getLoadout,defaultGear,frameAction440} from './dist/loadouts-25.mjs';
import {FRAME_440,F440,syncFrameAbility440,clearFrame440,pulseFrame440} from './dist/frame-ability-440.mjs';
import {advanceRaceFlight,createFlightState} from './dist/flight-core.mjs';
import {flightEffects32,newFlightAbility32,clearFlightAbility32} from './dist/flight-abilities-32.mjs';
import {shieldLoad42} from './dist/shield-42.mjs';
import {memory35} from './dist/circuit-combat-35.mjs';
import {normalBoostCost437} from './dist/chase-437.mjs';
import {createRace,advanceRace} from './dist/race-engine.mjs';
const dt=1/60;
const p=(id,b=PRODUCTION_BALANCE440,gear)=>{
 const k=getLoadout('axel',id,gear,b),flight=createFlightState();
 Object.assign(flight,{mode:'flight',x:0,y:25,z:0,kph:k.speed*.7,velocityPitch:0,bank:0,boost:.65});
 return {id:0,index:0,started:true,finishTime:null,flight,loadout:k,recovery:{mode:'ok'},projection:{halfW:12,halfH:7,vertical:0},abilities32:newFlightAbility32(),combat:{hitAt:-Infinity,staggerUntil:0}};
};
const r=p=>({elapsed:20,pilots:[p],events:[],config:{stage43:true,race34:true}});
const effect=(r,q,input={})=>{const c={x:0,y:0,brake:false,boost:false,...input};return {...c,...flightEffects32(r,q,c,dt)};};
const bits=[false,true];
const round=x=>Math.round(x*1000)/1000;
test('30 covered airframes and 104 same IDs, loadout compatibility and legal limits across catalogue',()=>{
 assert.deepEqual(Object.keys(FRAME_440).sort(),Object.keys(CRAFT).sort());
 assert.equal(Object.keys(CRAFT).length,30);assert.equal(Object.keys(GEAR).length,104);
 for(const id of Object.keys(CRAFT)){
  const normal=defaultGear(id),base=getLoadout('axel',id,normal,PRODUCTION_BALANCE40),tuned=getLoadout('axel',id,normal,PRODUCTION_BALANCE440);
  assert.notEqual(base,tuned);
  assert.ok(frameAction440(id)?.length>12);
  for(const key of ['id','gearChoices','gear','gearMass','mass','payload','craft','pilot','standard','legal','mainKind','subKind','engineKind','supportKind','weapon39','valid'])
   assert.deepEqual(base[key],tuned[key],id+' '+key);
  for(const [slot,ids] of Object.entries(GEAR_SLOTS))for(const gear of ids){
   const kit={...normal,[slot]:gear};
   const a=getLoadout('axel',id,kit,PRODUCTION_BALANCE40),b=getLoadout('axel',id,kit,PRODUCTION_BALANCE440);
   assert.equal(a.valid,b.valid);
   assert.ok(b.boostSeconds<9&&b.speed/b.maxSpeed===1&&b.boostFactor>=1);
  }
 }
});
test('release acceleration gives speed only while accelerating, respects cap, cooldown, and ejection reset',()=>{
 const q=p('hummingbird'),race=r(q), a=q.abilities32;
 a.brake=.333;
 let c=effect(race,q);
 assert.equal(round(a.hoverUntil-race.elapsed),1.8);assert.equal(c.frameForward440,1.22);
 const kinetic=(base,acc,brake=false)=>{
  const s=createFlightState();Object.assign(s,{mode:'flight',x:0,y:25,z:0,kph:base,pitch:0,velocityPitch:0});
  advanceRaceFlight(s,dt,{x:0,y:0,brake,loadout:q.loadout,frameForward440:acc});return s.kph;
 };
 assert.ok(kinetic(250,1.22)>kinetic(250,1));
 assert.equal(kinetic(510,1.22),kinetic(510,1));
 assert.equal(kinetic(430,1.22,true),kinetic(430,1,true));
 syncFrameAbility440(race,q,c);assert.equal(q.frameAbility440.mode,'active');
 race.elapsed=21.81;a.brake=.4;c=effect(race,q);syncFrameAbility440(race,q,c);
 assert.equal(q.frameAbility440.mode,'cooldown');assert.equal(c.frameForward440,1);
 q.combat.ejectUntil=25;syncFrameAbility440(race,q,c);
 assert.equal(q.frameAbility440,null);
 clearFlightAbility32(q,23);assert.equal(q.abilities32.hoverUntil,0);
});
test('roll, boost release, slide and corner-release use independent transitions; no timed refresh by held input',()=>{
 const fixtures=[
  ['peacock',(q)=>{q.abilities32.roll40=true}, {}, 'fan40',F440.fan[0]],
  ['frigate',(q)=>{q.abilities32.boostTime40=1.24}, {}, 'cruise40',F440.cruise[0]],
  ['avocet',(q)=>{q.flight.slideWas441=19.91;q.flight.lastSlide441=1}, {x:.25}, 'pivotTurn441',F440.avocet],
  ['rosefinch',(q)=>{q.abilities32.slide438=true}, {}, 'frameUntil438',F440.slide[0]],
  ['ribbontail',(q)=>{q.abilities32.turn438=.67}, {}, 'frameUntil438',F440.tail[0]],
  ['archaeopteryx',(q)=>{q.abilities32.quiet438=3.1}, {boost:true}, 'frameUntil438',F440.quiet[0]]
 ];
 for(const [id,stage,input,timer,dur] of fixtures){
  const q=p(id),race=r(q);stage(q);
  const first=effect(race,q,input);assert.equal(round(q.abilities32[timer]-race.elapsed),dur,id);
  if(id==='archaeopteryx')q.flight.boosting=true;
  syncFrameAbility440(race,q,first);assert.equal(q.frameAbility440.mode,'active',id);
  const end=q.abilities32[timer];
  for(let i=1;i<30;i++){
   race.elapsed=20+i*dt;effect(race,q,input);assert.equal(q.abilities32[timer],end,id);
  }
  race.elapsed=end+.01;syncFrameAbility440(race,q,effect(race,q,input));
  assert.notEqual(q.frameAbility440.mode,'active',id);
  clearFrame440(q);assert.equal(q.frameAbility440,null);
 }
});
test('Crane-like lock grace and forward armor are bounded, never shared with unrelated frames',()=>{
 const {amount}=shieldLoad42({state:{},time:11,kind:'main',forward:true,raw:100,max:900,reactive:false,hornbill:.14});
 assert.equal(amount,86);
 assert.equal(shieldLoad42({state:{},time:11,kind:'main',forward:false,raw:100,max:900,reactive:false,hornbill:.14}).amount,100);
 for(const tuned of bits){
  const s={lock35:{id:1,last:10,age:.8,progress:1},static40:true,frameHold440:tuned?.60:undefined};
  memory35({elapsed:11.21},s,null,null,false);
  assert.equal(s.lock35!=null,tuned);
 }
});
test('efficiency remains finite with reserve, boost cost floor, pursuit support; no refill on a single uninterrupted boost',()=>{
 const q=p('archaeopteryx',PRODUCTION_BALANCE440,{...defaultGear('archaeopteryx'),engine:'amber'}),race=r(q);
 let max=0;const s=q.flight;
 s.boost=1;s.reserve42=1.35;q.abilities32.quiet438=4;
 for(let i=0;i<1100;i++){
  race.elapsed+=dt;
  const c=effect(race,q,{boost:true});
  const old=s.boost;
  assert.ok(c.boostCost32>=.78&&normalBoostCost437(c.boostCost32,.12)>0);
  advanceRaceFlight(s,dt,{...c,loadout:q.loadout,boostResolved41:true,chaseDiscount437:.12,draftEnergy34:.87});
  if(s.boost<=1e-8){max=(i+1)*dt;break;}
  assert.ok(s.boost<=old+1e-10);
 }
 assert.ok(max>2&&max<17);
});
test('flight-only and combat share real ability state, but baseline and unavailable state cannot activate HUD',()=>{
 for(const combat of bits)for(const tuned of bits){
  const race=createRace({packId:'swift',combat,cpuPlayer:true,config:{race32:true,stage42:true,stage43:true,flight41:true,balance31:tuned?PRODUCTION_BALANCE440:PRODUCTION_BALANCE40}});
  let samples=0;
  for(let i=0;i<1200;i++){
   advanceRace(race,dt);
   const a=race.pilots[0].frameAbility440;
   if(a){assert.ok(tuned);assert.ok(a.progress>=0&&a.progress<=1&&Number.isFinite(a.remaining));samples++;}
  }
  assert.equal(samples>0,tuned);
 }
 const q=p('victoria'),race=r(q);pulseFrame440(q,20);syncFrameAbility440(race,q,{});
 assert.equal(q.frameAbility440.mode,'active');race.elapsed=21;syncFrameAbility440(race,q,{});
 assert.equal(q.frameAbility440.mode,'passive');q.finishTime=21;syncFrameAbility440(race,q,{});
 assert.equal(q.frameAbility440,null);
});

test('Swallow sees real steering commands; no cue for neutral or air braking',()=>{
 const q=p('swallow'),race=r(q);
 syncFrameAbility440(race,q,{x:.36});assert.equal(q.frameAbility440.mode,'active');
 syncFrameAbility440(race,q,{x:0});assert.equal(q.frameAbility440.mode,'ready');
 q.flight.braking=true;syncFrameAbility440(race,q,{x:.36});assert.equal(q.frameAbility440.mode,'ready');
});
