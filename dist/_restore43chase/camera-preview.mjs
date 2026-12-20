// Local visual-only Bayfront loops. No AI state, race clocks, combat or saved progress.
import {SECTORS,sampleRace,COURSE_CUES} from './race-course.mjs';
export const CAMERA_LOOPS=Object.freeze([
 {name:'直線',start:SECTORS[5].start+8,distance:100},
 {name:'急旋回',start:SECTORS[1].start+32,distance:88},
 {name:'上昇',start:SECTORS[2].start+8,distance:120},
 {name:'並走',start:SECTORS[5].start+24,distance:112}
]);
export function previewFrame(which,t){
 const index=Math.min(CAMERA_LOOPS.length-1,Math.max(0,Math.trunc(which)||0)),p=CAMERA_LOOPS[index];
 const seg=(Math.max(0,t)*23)%p.distance,s=p.start+seg;
 function flyer(i,ds,side,up){
  const g=sampleRace(s+ds,'shared'),yaw=Math.atan2(g.normal.x,-g.normal.z);
  const pitch=Math.asin(g.normal.y),bank=index===1?.38*Math.sin(seg*.066):.10*Math.sin(seg*.06);
  return {id:i,index:i,rank:i+1,x:g.x+g.right.x*side+g.up.x*up,y:g.y+g.right.y*side+g.up.y*up,z:g.z+g.right.z*side+g.up.z*up,
   speed:418,kph:418,yaw,pitch,bank,projection:{...g,lateral:side,vertical:up},flight:{yaw,kph:418,velocityPitch:pitch,bank,boosting:index===0&&seg>38&&seg<65}};
 }
 const pilots=[flyer(0,0,6.3*Math.sin(seg*.068),index===2?2*Math.sin(seg*.039):0)];
 if(index===3){pilots.push(flyer(1,9,4,1),flyer(2,17,-5,3.0),flyer(3,-7,5,-1.8));}
 return {phase:'race',elapsed:t,pilots,projection:pilots[0].projection,seg};
}
