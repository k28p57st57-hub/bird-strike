import assert from 'node:assert/strict';
import * as T from './dist/vendor/three.module.js';
import {makeRig,makeGhost} from './dist/rig.js';
import {makeFlight} from './dist/flight.js';
import {advance,createFlightState} from './dist/flight-core.mjs';
import {REPLAY_SECONDS,replayFrame} from './dist/flight-replay.mjs';

// Mesh projection only: no browser renderer or frame-rate claim.
globalThis.document={createElement(){return {
 width:0,height:0,getContext(){return new Proxy({},{ get(o,k){return o[k]??(()=>{});}});}
};}};
const rad=Math.PI/180;
const frames=[69,168,255,465,720,1008,1098,1450];
const expectedStates=[];
let truth=createFlightState();
for(let i=1;i<REPLAY_SECONDS*60;i++){
 advance(truth,1/60,replayFrame(truth.clock));
 if(frames.includes(i))expectedStates.push([Math.round(truth.kph),Math.round(truth.y),truth.boosting,truth.dive]);
}
const results=[];
for(const [w,h] of [[844,390],[667,375]])for(const mode of ['chase','side']){
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(43,w/h,.07,4500),rig=makeRig();
 scene.add(rig.root);
 const flight=makeFlight({scene,camera,rig,ghostFactory:makeGhost});
 flight.enter();flight.setReplay(true);flight.setCamera(mode);flight.setGhosts(7);
 const v=new T.Vector3(), m=new T.Vector3(),b=new T.Vector3();
 let index=0;
 for(let i=1;i<=REPLAY_SECONDS*60+3;i++){
  flight.tick(1/60); const s=flight.state();
  if(!frames.includes(i))continue;
  assert.deepEqual([s.speed,s.altitude,s.boosting,s.dive],expectedStates[index++]);
  scene.updateMatrixWorld(true);camera.updateMatrixWorld();
  let bounds=[1,1,-1,-1], count=0;
  rig.root.traverseVisible(part=>{
   if(!part.isMesh||part.material.transparent)return;
   const p=part.geometry.getAttribute('position');
   for(let j=0;j<p.count;j++){
    v.fromBufferAttribute(p,j).applyMatrix4(part.matrixWorld).project(camera);
    bounds=[Math.min(bounds[0],v.x),Math.min(bounds[1],v.y),Math.max(bounds[2],v.x),Math.max(bounds[3],v.y)]; count++;
   }
  });
  assert.ok(count>5000);
  assert.ok(bounds[0]>-.95&&bounds[2]<.95&&bounds[1]>-.82&&bounds[3]<.95, String(bounds));
  assert.ok(Math.abs(v.set(1,0,0).applyQuaternion(camera.quaternion).y)<1e-7,'horizontal horizon');
  assert.ok(rig.getMuzzle(m).toArray().every(Number.isFinite));
  assert.ok(Math.abs(rig.getMuzzleDirection(b).length()-1)<1e-6);
  const width=(bounds[2]-bounds[0])*50, bottom=(1-bounds[1])*50, torso=rig.getMotion().torso/rad;
  if(mode==='chase'&&i===168)assert.ok(width>=19&&width<=26,width);
  results.push({w,h,mode,s:s.beat,torso:Math.round(torso),width:+width.toFixed(1),bottom:+bottom.toFixed(1)});
 }
 assert.equal(index,frames.length);
 assert.ok(flight.state().replayTime<.2,'complete then loop');
 flight.setReplay(false);assert.equal(flight.state().camera,'chase');
 flight.exit();
}
console.table(results);
