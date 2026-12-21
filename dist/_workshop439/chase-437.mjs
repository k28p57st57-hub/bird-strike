// Stage one only: a bounded normal-boost fuel discount for a stretched field.
// No change to either racer input or any speed, force, wake and item formulas.
export const CHASE_CAPS437=Object.freeze([0,0,.02,.04,.06,.08,.10,.12]);
const smooth=(lo,hi,v)=>{const x=Math.max(0,Math.min(1,(v-lo)/(hi-lo)));return x*x*(3-2*x);};
const eligible=p=>p.started&&p.finishTime==null&&!p.dnf&&!p.combat?.ejectUntil&&
 p.recovery?.mode!=='outside'&&Number.isFinite(p.progress)&&Number.isFinite(p.lap);
export function applyChase437(r,dt){
 const pos=p=>p.lap*r.length+p.progress;
 const eligibleRacers=r.pilots.filter(eligible);
 // rank() ran after the last tick. Use its checkpoint-aware progress in
 // metres, not world coordinates or the next racer across a crossover.
 eligibleRacers.sort((a,b)=>a.rank-b.rank);
 const lead=eligibleRacers[0];
 let ahead=null;
 const start=smooth(7,9,r.elapsed);
 for(const p of eligibleRacers){
  const cap=CHASE_CAPS437[p.rank-1]??0;
  const t=cap&&ahead?start*cap*smooth(8,45,pos(ahead)-pos(p))*smooth(24,105,pos(lead)-pos(p)):0;
  p.chase437=Math.min(cap,(p.chase437??0)+(t-(p.chase437??0))*(-Math.expm1(-dt/(t>(p.chase437??0)?.55:.30))));
  ahead=p;
 }
 for(const p of r.pilots)if(!eligible(p))p.chase437=0;
}
export function normalBoostCost437(cost,discount){
 return discount>0?cost*(1-Math.min(.12,discount)):cost;
}
