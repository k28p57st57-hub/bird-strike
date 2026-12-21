import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {CRAFT,GEAR,PILOTS,GEAR_SLOTS,defaultGear,PRODUCTION_BALANCE40} from './dist/loadouts-25.mjs';
import {FRAMES438,IDS438} from './dist/catalog-438.mjs';
import {makeRig,makeGhost,makeShowcase40} from './dist/rig.js';
import * as T from './dist/vendor/three.module.js';
import {RACE_COURSES,createRace,advanceRace,makeTournamentRoster40} from './dist/race-engine.mjs';
import {first40,buy40,usable40,begin40,settle40} from './dist/championship-40.mjs';
const baseline=process.env.BIRD_ART438_BASE;
const source=(m)=>import(pathToFileURL(resolve(baseline,'dist',m)).href);
const frames=Object.keys(CRAFT),pilots=Object.keys(PILOTS);
const approaches=[
 {mode:'idle',showcase:true,time:1.2},
 {mode:'takeoff',takeoffProgress:.9,time:2.1,boost:true,raceDisplay:true},
 {mode:'flight',speed:30,pitch:.11,bank:.16,controlX:.4,time:3.1,boost:true,fire:true,shotEvents:1,sub:true,raceDisplay:true},
 {mode:'flight',speed:35,pitch:-.17,controlX:-.81,bank:-.33,airSlide43:true,slideSign43:-1,slideDuration43:.2,time:4.1},
 {mode:'flight',speed:35,airbrake:true,brakeAmount:.8,time:5.1},
 {mode:'flight',speed:35,hit:.9,shotEvents:1,time:6.1},
 {mode:'flight',speed:20,ejectAge:.52,time:7.1},
 {mode:'flight',speed:25,ejectAge:2.1,time:8.1},
 {mode:'flight',speed:32,time:9.1}
];
const bounds=(root)=>{root.updateMatrixWorld(true);const b=new T.Box3();let tris=0,draw=0,materials=new Set;
 root.traverseVisible(o=>{if(o.isMesh){draw++;materials.add(o.material);tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;b.union(new T.Box3().setFromObject(o));}});
 assert.equal(b.isEmpty(),false);assert.ok([...b.min,...b.max].every(Number.isFinite));
 return {b,tris,draw,mats:materials.size};
};
const anchors=(r)=>[r.getMuzzle(),r.getMuzzleDirection(),r.getPodMuzzle(),r.getPodMuzzle(undefined,'rear'),r.getExhaustAnchor(-1),r.getExhaustAnchor(1),r.getArmorPoint(-1),r.getArmorPoint(1)].map(v=>v.toArray());
const hash=(root)=>{
 const h=createHash('sha256');root.updateMatrixWorld(true);root.traverseVisible(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position.array;
 h.update(Buffer.from(p.buffer,p.byteOffset,p.byteLength));h.update(o.matrixWorld.elements.map(a=>a.toFixed(7)).join(','));
 });
 return h.digest('hex');
};
test('all 360 pilot/airframe combinations retain finite rig transforms and both rail positions',()=>{
 assert.equal(frames.length,30);assert.equal(pilots.length,12);assert.equal(Object.keys(GEAR).length,104);
 for(const frameId of frames){
  const r=makeRig({frameId,gear:defaultGear(frameId)});
  for(const pilotId of pilots){
   r.setPilot(pilotId);
   for(const side of ['right','left']){
    r.setSide(side);r.tick(.06,approaches[2]);
    assert.ok(anchors(r).flat().every(Number.isFinite));
   }
   const {b}=bounds(r.root);
   assert.ok(b.getSize(new T.Vector3()).length()<4,'rig exceeds display envelope');
  }
 }
});
test('all 3,120 part/airframe choices install in the requested slot; all 24 product details have unique geometry and balanced framing',()=>{
 for(const frameId of frames){
  const stock=defaultGear(frameId),r=makeRig({frameId,gear:stock});
  for(const [slot,ids] of Object.entries(GEAR_SLOTS))for(const id of ids){
   r.setGear({...stock,[slot]:id});assert.equal(r.getGear()[slot],id);
   r.tick(.021,approaches[2]);assert.ok(anchors(r).flat().every(Number.isFinite));
  }
 }
 const fingerprint=new Set();
 for(const [slot,ids] of Object.entries(IDS438))for(let i=0;i<ids.length;i++){
  const frameId=FRAMES438[i],gear={...defaultGear(frameId),[slot]:ids[i]};
  const v=makeShowcase40({frameId,gear,slot}),{b,draw,tris}=bounds(v.root);
  assert.ok(b.getCenter(new T.Vector3()).length()<.018);
  assert.ok(v.radius>.03&&v.radius<.5&&draw<25&&tris<730, `${slot}/${i}: ${v.radius}/${draw}/${tris}`);
  fingerprint.add(hash(v.root));
 }
 assert.equal(fingerprint.size,24);
});
test('new airframe LOD meets mobile scene budgets; the six models are centered from three directions',()=>{
 const forms=new Set();
 for(const id of FRAMES438){
  const gear=defaultGear(id),r=makeShowcase40({frameId:id,gear});
  const {b,tris}=bounds(r.root);
  assert.ok(r.radius>.35&&r.radius<1.18&&b.getCenter(new T.Vector3()).length()<.018&&tris<3500);
  forms.add(hash(r.root));
  const ghost=bounds(makeGhost(null,id,'axel',gear));
  const baselineEnvelope={tris:1120,draw:23};
  assert.ok(ghost.tris<=baselineEnvelope.tris&&ghost.draw<=baselineEnvelope.draw,`${id}: ${ghost.tris}/${ghost.draw}`);
 }
 assert.equal(forms.size,6);
});
test('saved credits, ownership, preset and GP boundary round-trip without catalogue changes',()=>{
 const s=first40();s.cr=25000;
 for(const frameId of FRAMES438){const result=buy40(s,frameId,'frame');assert.equal(result.items.length,5);}
 const preset={pilotId:'axel',packId:FRAMES438[0],gear:defaultGear(FRAMES438[0])};
 const roster=makeTournamentRoster40({...preset,seed:7});
 const {id}=begin40(s,preset,roster,7);assert.ok(id);
 settle40(s,id,0,roster.map(({pilotId},id)=>({id,rank:id+1,status:'finished',time:90+id,pilotId,name:PILOTS[pilotId].name,number:id+1})));
 const saved=JSON.parse(JSON.stringify(s));
 assert.deepEqual(saved,s);
 assert.equal(usable40(saved,preset),true);
 assert.equal(saved.gp.results.length,1);
 assert.deepEqual(saved.gp.kit,preset);
 assert.ok(buy40(saved,FRAMES438[0],'frame').error);

});
test('baseline core and data are byte-identical; all older standard kits render identically', {skip:!baseline},async()=>{
 const allowed=new Set(['index.html','rig-441.js','rig-equipment-26.js','rig-frames-438-art.js','rig-parts-438-art.js']);
 for(const f of readdirSync('dist',{withFileTypes:true}))if(f.isFile()&&!allowed.has(f.name)){
  assert.deepEqual(readFileSync('dist/'+f.name),readFileSync(resolve(baseline,'dist',f.name)),f.name);
 }
 const old=await source('rig.js');
 for(const frameId of frames.filter(x=>!FRAMES438.includes(x))){
  const gear=defaultGear(frameId);
  assert.equal(hash(makeShowcase40({frameId,gear}).root),hash(old.makeShowcase40({frameId,gear}).root));
  assert.equal(hash(makeGhost(null,frameId,'axel',gear)),hash(old.makeGhost(null,frameId,'axel',gear)));
 }
});
test('each new stock model has the same firing/exhaust/armor reference points across mirrored mounts, boost, fire, brake, and ejection',{skip:!baseline},async()=>{
 const old=await source('rig.js');
 for(const frameId of FRAMES438){
  const gear=defaultGear(frameId),a=makeRig({frameId,gear}),b=old.makeRig({frameId,gear});
  for(const side of ['right','left']){
   a.setSide(side);b.setSide(side);
   for(const state of approaches){
    a.tick(.06,state);b.tick(.06,state);
    const e=anchors(a).flat(),f=anchors(b).flat();
    assert.ok(e.every((v,k)=>Math.abs(v-f[k])<1e-7),`${frameId}: ${state.time}`);
   }
  }
 }
});
const config={stage43:true,stage42:true,shopRacers42:true,combat25:true,combat32:true,race26:true,race32:true,race33:true,race34:true,combat35:true,race36:true,combat36:true,identity36:true,maneuver38:true,flight41:true,start41:true,start39:true,chase437:true,cpu34:'racecraft',wake34:1.5,attackBoost31:'tuned',balance31:PRODUCTION_BALANCE40};
test('six frames complete both flight-only and combat race; stock rig stays finite at live speed',{timeout:160000},()=>{
 let j=0,main=0,sub=0,hits=0,ejected=0;
 for(const [courseId] of Object.entries(RACE_COURSES)){
  const frameId=FRAMES438[j++],gear=defaultGear(frameId);
  for(const combat of [false,true]){
   const r=createRace({courseId,seed:4,packId:frameId,gear,cpuPlayer:true,combat,items:true,mixed:true,config});
   const rig=makeRig({frameId,gear});
   for(let i=0;i<185*60&&!r.allFinished;i++){
    const es=advanceRace(r,1/60),p=r.pilots[0];
    if(i%30===0||es.length){
     rig.tick(.06,{time:r.elapsed,mode:r.phase==='countdown'?'idle':'flight',speed:p.kph/10,bank:p.roll,pitch:p.pitch,boost:p.flight.boosting,raceDisplay:true,fire:p.flight.firing,brakeAmount:p.flight.brakeAmount,slideDuration43:p.flight.slideDuration43,slideSign43:p.flight.slideSign43,ejectAge:p.combat?.ejectUntil?3-(p.combat.ejectUntil-r.elapsed):undefined});
     assert.ok(anchors(rig).flat().every(Number.isFinite));
    }
    main+=es.filter(e=>e.type==='fire'&&e.pilot===0&&e.kind==='main').length;
    sub+=es.filter(e=>e.type==='sub-fire'&&e.pilot===0).length;
    hits+=es.filter(e=>e.type==='hit').length;ejected+=es.filter(e=>e.type==='eject').length;
   }
   assert.ok(r.pilots[0].finishTime!=null&&r.allFinished,`${courseId}/${combat}`);
  }
 }
 assert.ok(main>0&&sub>0);
 console.log(JSON.stringify({realEngineRaces:12,playerMain:main,playerSub:sub,hitEvents:hits,ejected}));
});
