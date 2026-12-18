import assert from 'node:assert/strict';
import {makeRig,makeGhost} from './dist/rig.js';
import * as T from './dist/vendor/three.module.js';

const rad=d=>d*Math.PI/180,deg=d=>d*180/Math.PI;
const aim=new T.Vector3(.11,.23,-.99).normalize(),rig=makeRig();
const state={mode:'flight',speed:.7,aimDirection:aim};
const apply=(obj,dt=1/60,duration=1.75)=>{for(let t=0;t<duration-1e-9;t+=dt) rig.tick(dt,obj);return rig.getMotion()};
const close=(a,b,d)=>assert.ok(Math.abs(a-b)<d,a+' not close to '+b);

for(let i=0;i<10;i++){
 const p=apply({mode:'idle'},1/30,.15);
 for(const f of p.feet) assert.ok(f[1]>=-.004&&f[1]<.014, f.toString());
 assert.ok(p.feet[1][0]-p.feet[0][0]>.17);
}
const crouch=apply({mode:'takeoff',takeoffProgress:.16});assert.ok(crouch.lift<.89&&deg(crouch.knees[0])<-50);
const rising=apply({mode:'takeoff',takeoffProgress:.7});assert.ok(deg(rising.torso)>30&&deg(rising.torso)<42);
const cruise=apply(state), boost=apply({...state,boost:true});
assert.ok(deg(cruise.torso)>=60&&deg(cruise.torso)<=70);
assert.ok(deg(boost.torso)>=80&&deg(boost.torso)<=85);
assert.ok(deg(cruise.knees[0]-boost.knees[0])>=15);

const climb=apply({...state,pitch:rad(23),velocityPitch:rad(23)});
const dive=apply({...state,pitch:rad(-36),velocityPitch:rad(-36),dive:true});
assert.ok(deg(climb.torso)<48&&deg(dive.torso)>95);
assert.ok(Math.abs(dive.wings[0])>.45&&Math.abs(boost.wings[0])<.13);
const recover=apply({...state,pitch:rad(21),velocityPitch:rad(-23)},1/60,.15);
assert.ok(dive.torso-recover.torso>dive.hip-recover.hip);
assert.ok(recover.torso<dive.torso-.12);
const rebuilt=apply(state,1/24);
close(rebuilt.torso,cruise.torso,.015);
const turn=apply({...state,controlX:.82,bank:.49});
assert.ok(Math.abs(turn.shoulders[0]-turn.shoulders[1])>.14);

rig.root.position.set(10,3,-17);rig.root.rotation.y=.37;
rig.root.updateMatrixWorld(true);
const behindCameraAim=aim.clone().transformDirection(rig.root.matrixWorld);
let offsets=[];
for(const side of ['left','right']){
 rig.setSide(side);
 const firing=apply({...state,controlX:.62,bank:.4,fire:true,aimDirection:behindCameraAim});
 const launch=rig.getMuzzle(),ray=rig.getMuzzleDirection();
 assert.ok(ray.dot(behindCameraAim)>.9999);
 offsets.push(rig.root.worldToLocal(launch).x);
 assert.ok(side==='left'?firing.shoulders[0]>firing.shoulders[1]:firing.shoulders[1]>firing.shoulders[0]);
}
assert.ok(offsets[0]<-.19&&offsets[1]>.19);
const idle=apply({mode:'idle'});
for (const o of [rig.root,makeGhost()]) o.traverse(obj=>{
 assert.ok(obj.position.toArray().every(Number.isFinite));
 assert.ok(obj.rotation.toArray().slice(0,3).every(Number.isFinite));
});
console.log(JSON.stringify({idleFeet:idle.feet,acuteTorsoDegrees:{rising:deg(rising.torso),cruise:deg(cruise.torso),boost:deg(boost.torso),climb:deg(climb.torso),dive:deg(dive.torso)}, boostKneeDegrees:boost.knees.map(deg),muzzleLocalSides:offsets, recoveredRadians:{chest:dive.torso-recover.torso,hips:dive.hip-recover.hip}}));
