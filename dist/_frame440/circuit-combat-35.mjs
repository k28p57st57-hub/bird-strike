// Game-space rules for the fictional Bayfront arcade race.
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export const aim35=r=>r.config.combat35&&r.config.aim35!==false&&!r.config.practice26;
export const evade35=r=>r.config.combat35&&r.config.evade35!==false&&!r.config.practice26;
export const rear35=r=>r.config.combat35&&r.config.rear35!==false&&!r.config.practice26?(r.config.rear35===.7?.7:.5):0;
export const rearGuided35=kind=>['missile','jackal','wasp'].includes(kind);
export function memory35(r,s,keep,best,forget,closeRate=null){
 const t=r.elapsed, d=1/60, hold=s.static40?s.frameHold440??.25:0;
 let m=s.lock35;
 if(forget||m&&t-m.last>.8+hold+(s.cradle441?.20:0)+1e-6)m=null;
 let picked=(m?keep:null)??best;
 // A fleeting occlusion or bend does not jump to a weaker candidate.
 if(m&&!keep&&best&&t-m.last<.25+hold)picked=null;
 if(m&&keep&&best?.id!==keep.id&&best.score>keep.score+.18){
  if(s.challenger!==best.id){s.challenger=best.id;s.challengeAt=t;}
  if(t-s.challengeAt+.0001>=.29)picked=best;
 }else s.challenger=null;
 if(picked){
  if(m?.id!==picked.id)m={id:picked.id,age:0,last:t};
  m.age=clamp(m.age+d*(closeRate?.(picked)??1)*(s.snap40?s.frameSnap440??1/.85:1)*(s.cradle441?.83:1)*(picked.quality>=.35?1:picked.quality>=.25?.55:.22),0,.8);
  m.last=t;m.progress=m.age/.8;
  m.phase=m.age>=.8-1e-6?'locked':m.age>=.35-1e-6?'locking':'search';
 }else if(m){
  m.age=Math.max(0,m.age-d*(hold>.25?.62:.92));m.progress=m.age/.8;m.phase='lost';
 }
 s.lock35=m;
 return picked;
}
export function arcadeIntent35(r,p,c,manual,tune){
 const s=p.combat,t=r.elapsed,q=r.pilots[s.target];
 if(!q||t<(s.rearmAfter??0)||p.flight.overheat||s.aimQuality<.36){s.mainIntent34=null;return;}
 const gap=Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);
 const bx=p.x-q.x,by=p.y-q.y,bz=p.z-q.z;
 const bearing=(bx*Math.sin(q.yaw)-bz*Math.cos(q.yaw))*Math.cos(q.pitch)+by*Math.sin(q.pitch);
 // A real CPU decision starts a visible wind-up, not a fake incoming shot.
 const incoming=bearing<gap*.20;
 const prior=s.mainIntent34?.target===q.id?s.mainIntent34:null;
 const holding=prior&&!prior.fired&&t-prior.at<.64&&incoming&&s.aimQuality>=.40;
 if(!c.fire&&!(!manual&&holding)){if(prior&&t-prior.last>.14)s.mainIntent34=null;return;}
 const k=prior&&(t-prior.last<.15||holding)?prior:(s.mainIntent34={target:q.id,at:t,last:t,fired:false});
 k.last=t;
 if(!incoming){k.fired=true;return;}
 const travel=gap/Math.max(28,(tune.speed??76)-(q.kph??0)/17.55*.75);
 const wind=manual?0:clamp(.73-travel,.19,.55);
 const ready=k.at+wind;
 const eta=Math.max(0,ready-t)+travel;
 const current=q.combat.aimThreat34;
 if(!current||current.source===p.id||t-current.time>.11||eta+.10<current.eta){
  q.combat.aimThreat34={source:p.id,x:p.x,y:p.y,z:p.z,time:t,quality:s.aimQuality,eta,since:k.at};
 }
 if(k.at===t&&r.config.combatDiagnostics)r.events.push({type:'aim-warning34',pilot:q.id,source:p.id,target:q.id,time:t});
 if(t+1e-8<ready)c.fire=false;
 else if(!k.fired){c.fire=true;k.fired=true;}
}
