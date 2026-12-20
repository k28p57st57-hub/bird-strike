// Stage 3.9 fictional sport tuning; not physical weapons or flight models.
import {MAIN32} from './combat-spec-32.mjs';
import {FRAME_TUNING37} from './balance-37.mjs';
export const FRAME_TUNING39=Object.freeze({...FRAME_TUNING37});
const adapt=(id,patch)=>Object.freeze({...MAIN32[id],...patch});
const main=Object.freeze({
 hyena:adapt('hyena',{chargedStagger:6.8,heatPerShot:.119}),
 longbow:adapt('longbow',{range:55,arc:.382,speed:116,heatPerShot:.195}),
 blaster:adapt('blaster',{heatPerShot:.180,spread:.17}),
 harpoon:adapt('harpoon',{speed:90,heatPerShot:.129}),
});
export const mainSpec39=(id,on)=>on&&main[id]?main[id]:MAIN32[id];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export function weaponContact39(kind,distance,charge,amount){
 if(kind==='hyena'&&charge)return {slow:.038,stagger:1,accent:'heavy-tap',strength:1.23};
 if(kind==='longbow')return {slow:0,stagger:1,accent:'needle-hit',strength:1.15};
 if(kind==='blaster'){
  const close=1-clamp((distance-6)/8,0,1);
  return {damage:1+.19*close-.12*(1-close),slow:0,stagger:1+.22*close,accent:close>.25?'scatter-hit':'tap',strength:1+.25*close};
 }
 if(kind==='harpoon')return {slow:amount>=40?.018:0,stagger:1,accent:'pierce-hit',strength:1.14};
 return null;
}
