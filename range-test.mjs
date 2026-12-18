import assert from 'node:assert/strict';
import * as T from './dist/vendor/three.module.js';
import {makeRange,segmentHitsSphere} from './dist/range.js';

assert(segmentHitsSphere(-30,0,0,30,0,0,0,0,0,1),'large frame cannot pass through marker');
assert(!segmentHitsSphere(-30,4,0,30,4,0,0,0,0,1),'clearly off-target segment remains a miss');
assert(segmentHitsSphere(0,0,0,0,0,0,0,0,0,1),'stationary origin inside');
assert(!segmentHitsSphere(0,0,0,0,0,0,5,0,0,1),'stationary outside');
const context=(side='right')=>{
 const group=new T.Group(), camera=new T.PerspectiveCamera(48,844/390,.07,4500);
 const s={mode:'flight',x:0,y:27,z:0,yaw:0,velocityPitch:0};
 camera.position.set(0,30,4);camera.lookAt(0,28,-2.3);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 const rig={root:{userData:{side}},getMuzzle:v=>v.set(side==='left'?-.77:.77,28.2,-.38)};
 const r=makeRange({group,rig,camera});const tick=(n=1,opts={})=>{for(let i=0;i<n;i++)r.tick(1/60,s,opts);return r.status()};
 return {r,s,camera,tick};
};
for(const side of ['left','right']){
 const {r,tick}=context(side);
 let a=tick();
 assert(a.locked&&a.targetScreen?.visible);
 const t=r.aimPoint(new T.Vector3());
 assert(t.z<-40&&t.y<27);
 a=tick(1,{fire:true,shots:1});
 assert(a.fireActive&&a.shotCount===1&&a.bullets===1);
 a=tick(1);
 assert(!a.fireActive&&a.bullets===1,'already fired tracer persists on release');
 a=tick(40);
 assert.equal(a.hits,1);assert.equal(a.bullets,0);
 tick(1,{fire:true,shots:8});a=tick(46);assert.equal(a.hits,9);assert.equal(a.breaks,1);assert(a.targetName!=='水平・静止');
}
{
 const {r,tick,camera}=context();
 tick();camera.lookAt(25,28,-2.3);camera.updateMatrixWorld();
 const a=tick();assert(!a.locked);assert(!r.launch());assert.equal(r.status().subCooldown,0);
 tick(1,{fire:true,shots:1});
 const after=tick(44);assert.equal(after.hits,0);assert.equal(after.misses,1);
}
{
 const {r,tick}=context();
 tick();assert(r.launch());assert(!r.launch());assert(r.status().subCooldown>=7.99);
 const a=tick(110);assert.equal(a.subShots,3);assert.equal(a.subHits,3);assert.equal(a.breaks,1);
 assert(a.subCooldown>6&&a.subCooldown<6.3);
 tick(400);assert.equal(r.status().subCooldown,0);
 r.setEnabled(false);assert.equal(tick().targetScreen,null);
 tick(1,{fire:true,shots:1});assert.equal(r.status().shotCount,1);
 r.reset();assert(!r.status().enabled);assert(!r.status().fireActive);assert.equal(r.status().shotCount,0);assert.equal(r.status().subShots,0);
}
console.log('Range: frame sweep, both mounting sides, visible aim, one click, release, deliberate miss, 3 sub impacts, cooldown, next target and disable/reset verified.');
