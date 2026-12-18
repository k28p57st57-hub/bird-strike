import assert from 'node:assert/strict';
import * as T from './dist/vendor/three.module.js';
import {boostLensClock, BOOST_LENS_DELAY, BOOST_LENS_WIDEN, MARKER_SPACING, speedMarkerPoints} from './dist/flight-speed.mjs';
import {makeFlight} from './dist/flight.js';
import {makeRig} from './dist/rig.js';
import {advance,createFlightState} from './dist/flight-core.mjs';
import {replayFrame} from './dist/flight-replay.mjs';
globalThis.document={createElement(){return {
 width:0,height:0,getContext(){return new Proxy({},{ get(o,k){return o[k]??(()=>{});}});}
};}};
const points=speedMarkerPoints();
assert.ok(points.length>=40);
for(let i=1;i<points.length;i++){
 assert.ok(Math.abs(points[i].z-points[i-1].z+MARKER_SPACING)<1e-8);
 assert.equal(points[i].lr,-points[i-1].lr);
}
const tween=boostLensClock();
for(let i=0;i<9;i++)assert.equal(tween.tick(true,1/60),0);
assert.ok(tween.tick(true,1/60)>0);
for(let i=0;i<60;i++)tween.tick(true,1/60);
const end=tween.tick(false,1/60);
assert.ok(end>.9&&end<1);
assert.equal(BOOST_LENS_WIDEN,5);
assert.equal(BOOST_LENS_DELAY,.16);
const nearCamera=new T.PerspectiveCamera(48,844/390,.07,4500);
const px=(v,x,z)=>{nearCamera.position.set(0,27,z);nearCamera.updateMatrixWorld();return (v.clone().setX(x).project(nearCamera).x+1)*422};
const labels=[];
const dt=.25;
for(const [tag,v] of [['巡航',418],['加速',418*1.47]]){
 const dx=v/17.55*dt;
 const level=(x,z)=>Math.abs(px(new T.Vector3(0,27,z),x,-dx)-px(new T.Vector3(0,27,z),x,0));
 const near=level(10.9,-31),mid=level(57,-130),far=level(110,-680);
 assert.ok(near>mid*3&&mid>far*10);
 labels.push({tag,'近景px':near.toFixed(1),'中景px':mid.toFixed(1),'遠景px':far.toFixed(1),dt});
}
const res=[];
let expected=createFlightState();
for(let i=0;i<270;i++)advance(expected,1/60,replayFrame(expected.clock));
for(const candidate of [1.7,5,9]){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,844/390,.07,4500),rig=makeRig();scene.add(rig.root);
 const f=makeFlight({scene,camera,rig,boostLensDegrees:candidate});f.enter();f.setReplay(true);
 for(let i=0;i<270;i++)f.tick(1/60);
 const s=f.state();
 assert.equal(s.speed,Math.round(expected.kph));assert.equal(s.altitude,Math.round(expected.y));assert.equal(s.boosting,expected.boosting);
 scene.updateMatrixWorld(true);camera.updateMatrixWorld();
 let min=1,max=-1;
 let q=new T.Vector3();
 rig.root.traverseVisible(a=>{if(!a.isMesh||a.material.transparent)return;const p=a.geometry.getAttribute('position');for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i).applyMatrix4(a.matrixWorld).project(camera);min=Math.min(min,q.x);max=Math.max(max,q.x);}});
 res.push({candidate,applied:+camera.fov.toFixed(2),width:+((max-min)/2*100).toFixed(2),speed:s.speed});
 f.exit();
}
assert.ok(res[1].width>res[2].width&&res[2].applied>res[1].applied);
console.table(labels);console.table(res);
