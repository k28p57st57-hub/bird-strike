// Parameters are normalized arcade load, display units and game-clock seconds.
export const PLATE42=Object.freeze({duration:1.5,cooldown:9,maxRatio:.085,main:.42,sub:.30,front:.66,cap:.60});
const inside=(v,f)=>{const n=Math.hypot(v.x,v.y,v.z);return n>1e-6&&(v.x*f.x+v.y*f.y+v.z*f.z)/n>=PLATE42.front;};
export function frontShield42(p,f,shot){
 const d=shot?.dir;
 if(!d||!inside({x:-d.x,y:-d.y,z:-d.z},f))return false;
 const hit=shot.impact;
 if(!hit)return false;
 return (hit.x-p.x)*f.x+(hit.y-p.y)*f.y+(hit.z-p.z)*f.z>=-.38;
}
export function shieldLoad42({state,time,kind,shot,forward,raw,max,reactive,hornbill}){
 const isRay=kind==='main'||kind==='sub'&&!!shot?.launched;
 const front=isRay&&forward;
 const auto=reactive&&['main','sub','pulse','mine'].includes(kind);
 let started=false;
 if(auto&&time>=state.deflectReady&&time>=state.deflectUntil){
  state.deflectReady=time+15;state.deflectUntil=time+2;started=true;
 }
 const passive=auto&&time<state.deflectUntil?.30:0,cask=front&&kind==='main'&&hornbill?(typeof hornbill==='number'?hornbill:.10):0;
 const base=raw*(1-passive)*(1-cask);
 const potential=front&&time<state.plateUntil40?base*(kind==='main'?PLATE42.main:PLATE42.sub):0;
 const plate=Math.max(0,Math.min(potential,state.plateLeft42??0,base-raw*(1-PLATE42.cap)));
 if(plate>0){
  state.plateLeft42-=plate;
  if(state.plateLeft42<.001)state.plateUntil40=0;
 }
 return {amount:base-plate,plate,passive:raw*passive,started,max};
}
