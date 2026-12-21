import {avoidHazard36} from './race-hazards-36.mjs';
// Fictional rivals make different tactical choices from local observable events.
import {findWake34} from './wake-34.mjs';
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const NAMES=['axel','sena','bruno','rave','mint','glenn','dorothy','victor','kai','luca','rocca','noel'];
export const competitive34=r=>!!r.config.race34&&r.config.cpu34!==false;
const STYLES=[
 [.80,.65,.66],[.42,.88,.76],[.82,.30,.45],[.90,.45,.83],[.37,.88,.59],[.49,.58,.92],
 [.30,.68,.68],[.80,.56,.60],[.66,.81,.69],[.35,.76,.49],[.85,.43,.60],[.67,.65,.85]];
export function rivalStyle34(p){
 const a=STYLES[NAMES.indexOf(p.loadout.pilotId)]??STYLES[0];
 return {attack:a[0],evade:a[1],draft:a[2]};
}
function visible(r,p,q,{rear=false}={}){
 if(!q?.started||q===p||q.finishTime!=null||q.dnf||q.lap!==p.lap||q.recovery.mode==='outside'||q.combat?.ejectUntil
 ||p.routeLock&&q.routeLock&&p.routeLock!==q.routeLock)return false;
 const x=q.x-p.x,y=q.y-p.y,z=q.z-p.z,d=Math.hypot(x,y,z);
 const face=x*Math.sin(p.yaw)-z*Math.cos(p.yaw);
 if(d>(rear?40:60)||Math.abs(y)>12||(!rear&&face<d*.32)||(!rear&&q.combat?.stealth32&&d>9))return false;
 const wall=(r.obstacles??r.combat?.obstacles)?.(p,q);
 return wall===false||wall==null;
}
// Simulated racers share the useful racing line at speed, but attempt to keep
// a visible wing's clearance while overtaking. Never seek a competitor to ram.
export function contestLane36(r,p,aim,lane,high,chase,style){
 if(r.config.stage42&&r.combat&&r.config.contact36!==false){
  const q=p.projection,mine=p.loadout?.mass??103;
  if(!q||Math.abs(q.lateral)>.69*aim.halfW)return null;
  let rival=null,gap=Infinity;
  for(const o of r.pilots){
   const dz=o.progress-p.progress,dy=(o.projection?.vertical??999)-q.vertical,dx=(o.projection?.lateral??999)-q.lateral;
   if(dz< -1.5||dz>11.5||Math.abs(dy)>2.7||Math.abs(dx)>5.4||!visible(r,p,o,{rear:dz<3.4}))continue;
   if(o.kph>p.kph+13&&dz>3)continue;
   const value=Math.abs(dz)+.36*Math.abs(dx);
   if(value<gap){rival=o;gap=value;}
  }
  if(rival){
   const m=rival.projection,rel=rival.progress-p.progress;
   const close=Math.abs(rel)<2.9, heavy=clamp((mine-94)/59,0,1);
   const side=Math.abs(q.lateral-m.lateral)>.56?Math.sign(q.lateral-m.lateral)
    :Math.abs(lane-m.lateral)>.50?Math.sign(lane-m.lateral):(p.id%2?1:-1);
   const clearance=1.54+.96*style.evade-.27*style.attack-.24*heavy;
   const margin=aim.halfW*.67, open=clamp(m.lateral+side*clearance,-margin,margin);
   // Hold your line if the alternative is an edge. A cautious light frame
   // yields extra height near contact while a heavy brawler holds altitude.
   const vertical=close&&style.evade>.70&&Math.abs(open-m.lateral)<clearance*.89?
    clamp(m.vertical+(p.id%2?1:-1)*1.55,-aim.halfH*.58,aim.halfH*.58):high;
   const blend=(close?.48:.22+(1-clamp(rel/11.5,0,1))*.13)*(1-.16*heavy*style.attack);
   if(Math.abs(open-m.lateral)>1.20)return {lane:mix(lane,open,blend),high:mix(high,vertical,.35)};
  }
 }
 if(!r.config.race36||r.config.contact36===false||!chase||chase.mode!=='pass')return null;
 const rival=r.pilots[chase.id],rel=rival?.progress-p.progress,q=p.projection,m=rival?.projection;
 if(!m||rel<.6||rel>15||!visible(r,p,rival)||Math.abs(q.lateral)>.62*aim.halfW||
  Math.abs(m.vertical-q.vertical)>4.0||rival.kph>p.kph+12)return null;
 const side=Math.sign(lane-m.lateral)||Math.sign(q.lateral-m.lateral)||(p.id%2?1:-1);
 const slim=Math.min(2.8,1.75+(p.loadout?.mass??103)/185+.36*style.evade);
 const open=clamp(m.lateral+side*slim,-aim.halfW*.65,aim.halfW*.65);
 if(Math.abs(open-m.lateral)<1.68)return null;
 const ht=clamp(m.vertical+(p.id%2?1:-1)*(.48+.63*style.evade),-aim.halfH*.62,aim.halfH*.62);
 const blend=.10+(1-clamp(rel/15,0,1))*.27;
 return {lane:mix(lane,open,blend),high:mix(high,ht,blend*.75)};
}
export function tacticalLine34(r,p,aim,lane,high,chase){
 if(p.recovery.mode!=='ok'||!p.started)return {lane,high};
 const q=p.projection,t=r.elapsed,style=rivalStyle34(p),lite=r.config.cpu34==='racecraft-lite';
 // Evaluate local sensor/tactics on a short interval, not rival future inputs.
 const plan=p.plan34??=(Object.create(null));
 if(!(t<plan.next)){
  plan.next=t+.13+(1-style.evade)*.13;
  plan.hazard36=avoidHazard36(r,p,aim,lane,high,style);
  plan.wake=p.slipstream?.trail34??findWake34(r,p,{guide:true});
  if(plan.wake&&!visible(r,p,r.pilots[plan.wake.id]))plan.wake=null;
  let alert=p.combat?.incoming?.find(e=>e.eta<.75);
  const warning=p.combat?.aimThreat34;
  if(!alert&&warning&&t-warning.time<.16)alert=warning;
  if(alert&&!(t<plan.coolUntil)){
   if(plan.threat!==alert.source){plan.threat=alert.source;plan.seenAt=t;}
   const from=Number.isFinite(alert.x)?alert:r.pilots[alert.source];
   const axis=q.right??{x:Math.cos(p.yaw),y:0,z:Math.sin(p.yaw)};
   const bias=from?(p.x-from.x)*axis.x+(p.y-from.y)*axis.y+(p.z-from.z)*axis.z:0;
   // Brief wait, imperfect reading and style-dependent reaction. No snap.
   if(t-plan.seenAt>.11+(1-style.evade)*.28&&Math.sin(t*.81+p.index*2.93)>-.55-style.evade*.27&&Math.abs(q.lateral)<aim.halfW*.57){
    const sign=Math.abs(bias)>1.2?Math.sign(bias):(p.index%2?1:-1);
    const shift=sign*Math.min(7.6,aim.halfW*.30);
    plan.dodgeLane=clamp(q.lateral+shift,-aim.halfW*.62,aim.halfW*.62);
    plan.dodgeUntil=t+.52+style.evade*.16;plan.coolUntil=t+2.7-style.evade*.9;
   }
  }else if(!alert)plan.threat=null;
 }
 if(t<plan.dodgeUntil)return {lane:mix(lane,plan.dodgeLane,lite?.28:r.config.cpu34==='racecraft'?.38:.68),high};
 if(plan.hazard36)return plan.hazard36;
 const contest=contestLane36(r,p,aim,lane,high,chase,style);
 if(contest)return contest;
 if(plan.wake&&(!lite||plan.wake.quality>.34)&&(r.config.cpu34==='racecraft'||lite?(!chase||chase.mode==='follow'):chase?.mode!=='pass')&&Math.abs(q.lateral/aim.halfW)<.62){
  const weight=(.31+style.draft*.35)*(lite?.24:r.config.cpu34==='racecraft'?.47:1), x=clamp(plan.wake.lane,-aim.halfW*.60,aim.halfW*.60);
  return {lane:mix(lane,x,weight),high:mix(high,plan.wake.high,weight*.72)};
 }
 return {lane,high};
}
export function contestBoost34(r,p,course,ordinary){
 if(!p.started||p.recovery.mode!=='ok')return ordinary;
 const s=p.flight,q=p.projection,style=rivalStyle34(p);
 if(course.curve>.26||Math.abs(course.heading)>.24||Math.abs(q.lateral)>q.halfW*.72)return false;
 const endLap=p.lap===1&&p.progress>r.length-128;
 const recentlyLost=r.elapsed-(p.lastLost34?.time??-Infinity)<1.65&&visible(r,p,r.pilots[p.lastLost34?.source]);
 const alongside=r.pilots.some(o=>Math.abs(o.progress-p.progress)<10&&visible(r,p,o,{rear:true}));
 if(r.config.cpu34==='racecraft'||r.config.cpu34==='racecraft-lite'){
  const lite=r.config.cpu34==='racecraft-lite';
  if(endLap)return s.boost>.04&&(ordinary||p.progress>r.length-(lite?34:59)||recentlyLost&&!lite);
  if(recentlyLost&&alongside&&s.boost>(lite?.59:.49)&&(p.index%2||style.attack>.8)){
   if(!(r.elapsed<(p.burstCool34??0))){p.burstUntil34=r.elapsed+(lite?.33:.54);p.burstCool34=r.elapsed+4.2;}
   return ordinary||r.elapsed<p.burstUntil34;
  }
  return ordinary;
 }
 if(endLap)return s.boost>.025;
 if(r.config.cpu34==='reserve'&&!recentlyLost&&!alongside&&s.boost<.48+(.82-style.attack)*.13&&q.sector!==4)return false;
 const plan=p.plan34??=(Object.create(null)),t=r.elapsed;
 if(recentlyLost||alongside){
  if(!(t<plan.burstReady)&&s.boost>.20+(1-style.attack)*.34&&!(t<plan.dodgeUntil)){
   plan.burstUntil=t+.46+style.attack*.42;
   plan.burstReady=t+1.9+(1-style.attack)*1.4;
  }
  if(t<plan.burstUntil&&s.boost>.08&&!(t<plan.dodgeUntil))return true;
 }
 if(p.slipstream?.strength>.28&&s.boost<.53&&p.pursuit?.mode!=='pass'&&style.draft>.60)return false;
 return ordinary;
}
