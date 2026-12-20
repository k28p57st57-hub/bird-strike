// Tuning for an arcade air-racing game. All ranges are game-space units.
const bounded=(x,a,b)=>Math.max(a,Math.min(b,x));
export const liveCombat34=r=>!!r.config?.race34&&r.config?.aim34!==false&&!r.config?.practice26;
export const sameVirtualLane34=(a,b)=>!(a?.routeLock&&b?.routeLock&&a.routeLock!==b.routeLock);
export function handling34(loadout,steady=0){
 const weight=bounded(((loadout?.mass??104)-104)/92,-.25,.85);
 const shell=bounded(((loadout?.toughness??800)-800)/650,-.34,1);
 const balance=bounded(((loadout?.pilot?.balance??3)-3)/2,-1,1);
 const reserve=bounded(.35*weight+.35*shell+.16*balance+.12*steady,-.24,.82);
 return {threshold:8*(1+reserve*.23),duration:.72-reserve*.16,startSlow:.105-reserve*.053,thrust:.76+reserve*.14};
}
export function softPressure34(loadout,n){
 const h=handling34(loadout);
 return bounded(n/Math.max(450,loadout?.toughness??800)*.42,0,.10)*(1-bounded((h.threshold-8)/8,-.08,.15));
}
// An opponent is only warned when a CPU was actually about to press fire.
// Restart or cancel when the same visible target leaves the valid cone.
export function intent34(r,p,c,manual){
 const s=p.combat,t=r.elapsed,q=r.pilots[s.target];
 const trajectory=q&&p.flight&&q.flight&&t>=(s.rearmAfter??0)&&!p.flight.overheat&&
  !q.combat?.ejectUntil&&q.finishTime===null&&sameVirtualLane34(p,q)&&s.aimQuality>=.39;
 if(!trajectory||!c.fire){
  if(s.mainIntent34&&(!trajectory||t>(s.mainIntent34.last??0)+.12))s.mainIntent34=null;
  return;
 }
 const dx=p.x-q.x, dy=p.y-q.y, dz=p.z-q.z;
 const bearing=(dx*Math.sin(q.yaw)-dz*Math.cos(q.yaw))*Math.cos(q.pitch)+dy*Math.sin(q.pitch);
 // Close rear/flank pressure gets an authentic warning without lengthening
 // human firing inputs or delaying ordinary forward-facing exchanges.
 const fromRear=bearing<Math.hypot(dx,dy,dz)*.24;
 const i=s.mainIntent34;
 const k=i?.target===q.id?i:(s.mainIntent34={target:q.id,at:t,last:t,fired:false});
 k.last=t;
 if(!fromRear)return;
 if(k.at===t&&r.config.combatDiagnostics)r.events.push({type:'aim-warning34',pilot:q.id,source:p.id,target:q.id,time:t});
 const lead=manual?0:.27;
 const ready=k.at+lead;
 const eta=Math.max(0,ready-t)+Math.hypot(dx,dy,dz)/(76+Math.max(0,p.flight.kph-q.flight.kph)/17.55);
 const current=q.combat.aimThreat34;
 if(!current||current.source===p.id||t-current.time>.11||eta+.10<current.eta){
  q.combat.aimThreat34={source:p.id,x:p.x,y:p.y,z:p.z,time:t,quality:s.aimQuality,eta,since:k.at};
 }
 if(t+1e-8<ready)c.fire=false;
}
