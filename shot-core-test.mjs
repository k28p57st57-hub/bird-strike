import assert from 'node:assert/strict';
import {createFlightState,advance,command} from './dist/flight-core.mjs';
const start=()=>{const s=createFlightState();for(let i=0;i<100;i++)advance(s,1/60,{});return s};
const s=start();advance(s,1/60,{fire:true});assert.equal(s.shotSeq,1,'first eligible frame');advance(s,1/60,{});for(let i=0;i<42;i++)advance(s,1/60,{});assert.equal(s.shotSeq,1,'release');
const b=start();command(b,'boost');for(let i=0;i<60;i++)advance(b,1/60,{fire:true,x:.75,y:.23});assert.equal(b.shotSeq,10);assert.ok(b.boosting&&b.yaw>.5);
for(let i=0;i<137;i++)advance(b,1/60,{fire:true});assert.ok(b.overheat>0);const q=b.shotSeq;
for(let i=0;i<35;i++)advance(b,1/60,{fire:true});assert.equal(b.shotSeq,q);
for(let i=0;i<210;i++)advance(b,1/60,{});assert.equal(b.overheat,0);advance(b,1/60,{fire:true});assert.equal(b.shotSeq,q+1);
console.log('初弾、離した後の停止、60フレーム10発、操舵・加速併用、過熱停止と復帰：合格');
