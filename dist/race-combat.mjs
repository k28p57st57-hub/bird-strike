import {F440,frame440,pulseFrame440} from './frame-ability-440.mjs';
import {PLATE42,frontShield42,shieldLoad42} from './shield-42.mjs';
import {hullParts42,sweptContact42,contactResponse42,applyContact42,rollingStrike43} from './race-contact-42.mjs';
import {mainSpec39,weaponContact39} from './balance-39.mjs';
import {maneuverCPU38} from './maneuver-38.mjs';
import {feel36,hitCharacter36} from './weapon-feel-36.mjs';
import {hullParts36,sweptContact36,contactResponse36,applyContact36} from './race-contact-36.mjs';
import {hasHazards36, planHazard36, placeHazard36, settleHazards36, watchedHazards36, HAZARD36} from './race-hazards-36.mjs';
import {liveCombat34,sameVirtualLane34,handling34,softPressure34,intent34} from './circuit-combat-34.mjs';
import {aim35,evade35,rear35,rearGuided35,memory35,arcadeIntent35} from './circuit-combat-35.mjs';
import {rivalStyle34} from './race-cpu-34.mjs';
import {MAIN32,SUB32,subCooldown32} from './combat-spec-32.mjs';
import {boostProfile} from './attack-boost-31.mjs';

import {clearArcadeHeat} from './flight-core.mjs';
const D=1/60, R=2.35;
const CORE25 = {machine:{range:34,arc:.31,damage:12},needle:{range:38,arc:.40,damage:14},gattling:{range:23,arc:.47,damage:12}};
const steadySlow=[0,.2,.4,.7], steadyPush=[0,.15,.30,.50];
const enabled25=r=>!!r.config?.combat25&&!r.config?.combatLegacy;
const settings=p=>p?.loadout??{};
const weapon=p=>mainSpec39(p.combat?.mainKind,p.loadout?.weapon39)??CORE25[p.combat?.mainKind]??CORE25.machine;
const weaponKey=w=>MAIN32[w]?w:['gatling','gattling'].includes(w)?'gattling':w==='needle'?'needle':'machine';
const toughness=p=>Math.max(1,Number(settings(p).toughness??settings(p).maxLoad??800));
const atlas=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);

export const STAGGER=Object.freeze({window:1.2,threshold:8,hitSpeed:.92,thrust:.8,duration:.7,immunity:3,chase:3});
const ARCADE_SUB=Object.freeze({startup:.18,glide:10,run:58,courseAdjust:.91,courseLimit:.62});
const v=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z}), mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z, mag=a=>Math.sqrt(dot(a,a)), copy=({x,y,z})=>({x,y,z});
const unit=a=>mix({x:0,y:0,z:0},a,1/(mag(a)||1));
const fwd=p=>({x:Math.sin(p.yaw)*Math.cos(p.pitch),y:Math.sin(p.pitch),z:-Math.cos(p.yaw)*Math.cos(p.pitch)});
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function range(a,b,pa,pb,radius=R){
 const q=v(a,pa), d=v(v(b,pb),q), k=dot(d,d), n=dot(q,d), c=dot(q,q)-radius*radius;
 const disc=n*n-k*c, t=c<=0?0:disc>=0&&k>0?(-n-Math.sqrt(disc))/k:Infinity;
 return {hit:t>=0&&t<=1?t:Infinity,miss:mag(mix(q,v(b,pb),k?clamp(-n/k,0,1):0))};
}
const stats=()=>({fired:0,mainFired:0,subFired:0,hits:0,mainHits:0,subHits:0,knockouts:0,ejections:0,dodges:0,overheats:0,contacts:0,staggers:0,overtakes:0,targetedMain:0,freeMain:0,targetedHits:0});
export const contactLoad=(kg,boost)=>{const x=clamp((kg-75)/50,0,3), i=Math.min(2,Math.floor(x)),a=boost?[60,100,150,200]:[5,10,15,20];return a[i]+(a[i+1]-a[i])*(x-i);};
export function initCombat(r,obstacles,mount){
 r.combat={enabled:true,active:false,shots:[],traps:[],stats:stats(),visuals:[],dodgeLog:[],subAudit:r.config?.combatDiagnostics?[]:null,next:1,zones32:[],decoys32:[],obstacles,contacts:new Map(),chases:new Map()};
 for(const p of r.pilots){
  p.flight.arcadePush={x:0,y:0,z:0};
  p.combat={load:0,subReadyAt:0,target:null,subTarget:null,incoming:[],warnings:[],damage:null,lockThreat:null,ejectUntil:0,shieldUntil:0,hitAt:-Infinity,impactUntil:0,stats:stats(),lastAttack32:-Infinity,resumedAt32:0,mainAt32:0,lastRelease32:-Infinity,lockDelay32:0,contactRecent32:new Map(),mount:p.id===0&&mount==='left'?'left':'right',manual:-Infinity,pursuitEpoch:0};
  if(enabled25(r)){
   const kit=settings(p);
   Object.assign(p.combat,{maxLoad:toughness(p),aimQuality:0,mainKind:weaponKey(kit.mainKind),subKind:kit.subKind??'missile',subReady:false,subNearby:0,deflectUntil:0,deflectReady:0});
  }
  resetStagger(p);
 }
}
export function resetStagger(p){
 const s=p.combat;if(!s)return;
 Object.assign(s,{staggerAt:-Infinity,staggerUntil:0,staggerImmuneUntil:0,staggerPoints:0,staggerHits:[],staggerBy:null,blockBoostHold:false,staggerTilt:0,staggerThrust34:null,aimThreat34:null,mainIntent34:null,lock35:null,subFacing35:'none',subFrontAt35:-Infinity,pressure34:0,pressureAt34:-Infinity,pursuitEpoch:(s.pursuitEpoch||0)+1});
}
export const staggerThrust=(p,t)=>{
 const s=p.combat;if(!(s?.staggerUntil>t))return 1;
 if(s.staggerThrust34==null)return STAGGER.thrust;
 const k=clamp((t-s.staggerAt)/Math.max(.01,s.staggerUntil-s.staggerAt),0,1);
 return 1-(1-s.staggerThrust34)*(1-k*.83);
};
const pointsNow=(s,t)=>{
 const hits=s.staggerHits;
 while(hits.length&&hits[0].time<t-STAGGER.window-1e-8)hits.shift();
 s.staggerPoints=hits.reduce((n,h)=>n+h.points,0);
};
function addStagger(r,p,source,t,kind,shot){
 const s=p.combat,cfg=STAGGER;
 if(r.config?.combatLegacy||r.config?.stagger===false||t<s.staggerImmuneUntil||!source||(!['sub','main'].includes(kind)&&!(shot?.points>0)))return;
 let pts=shot?.points??(kind==='sub'?3:enabled25(r)&&source.combat.mainKind==='gattling'?.5:1);
 if(source.loadout?.packId==='eagle'&&source.projection&&p.projection&&source.projection.vertical-p.projection.vertical>(frame440(source)?2.6:3)){
  pts*=frame440(source)?1.25:1.2;
  pulseFrame440(source,t);
  if(r.config.identity36&&t-(source.combat.highCue36??-Infinity)>.86){
   source.combat.highCue36=t;event(r,'ability32',source,{ability:'highground',time:t,target:p.id});
  }
 }
 const own=source.combat;
 if(source.loadout?.packId==='woodpecker'){
  const old=own.drumming32, n=old?.id===p.id&&old.at+(frame440(source)?1.18:1)>=t?(old.volley===shot?.volley?old.n:old.n+1):1;
  own.drumming32={id:p.id,at:t,n,volley:shot?.volley};pts*=1+Math.min(frame440(source)?.25:.2,(n-1)*(frame440(source)?.05:.04));
 }
 // Gatling's fast stream contributes half a point per spark so it cannot
 // force a BREAK in half the baseline time; raw load still accumulates.
 s.staggerHits.push({time:t,points:pts});
 pointsNow(s,t);
 const trial=r.config?.race34&&r.config?.impact34!==false;
 const h=trial?handling34(p.loadout,p.flight.steadyLevel??0):null;
 if(h&&r.config.combat35&&r.config.pressure35!==false&&kind!=='contact'){
  // A successful break opens space without handing the attacker any speed or energy.
  const scale=typeof r.config.pressure35==='number'?r.config.pressure35:1;
  h.startSlow+=.024*scale;
  h.duration+=.08*scale;
 }
 if(s.staggerPoints<(h?.threshold??cfg.threshold))return;
 Object.assign(s,{staggerAt:t,staggerUntil:t+(h?.duration??cfg.duration),staggerImmuneUntil:t+(h?.duration??cfg.duration)+cfg.immunity,staggerThrust34:h?.thrust??null,staggerPoints:0,staggerHits:[],staggerBy:source.id,
  blockBoostHold:!trial&&!!p.flight.boostRequest,staggerTilt:Math.sign(Math.cos(p.yaw)*(p.x-source.x)+Math.sin(p.yaw)*(p.z-source.z))||1});
 const defense=enabled25(r)?(steadySlow[p.flight.steadyLevel??0]??0):0;
 p.flight.kph*=1-(h?.startSlow??1-cfg.hitSpeed)*(1-defense*(trial?.48:1));p.kph=p.flight.kph;
 if(!trial){p.flight.boosting=p.flight.boostRequest=false;if(!p.id)r.boostLatch=false;}
 event(r,'stagger',p,{source:source.id,target:p.id,time:t,kind,until:s.staggerUntil});
 add(r,source,'staggers');
 const a=r.combat.progressBefore?.[source.id],b=r.combat.progressBefore?.[p.id];
 if(a&&b&&a.lap===b.lap&&a.s+.12<b.s&&b.s-a.s<=72&&mag(v(source,p))<=76){
  r.combat.chases.set(p.id,{source:source.id,until:t+cfg.chase,aEpoch:a.epoch,bEpoch:b.epoch,lastGap:b.s-a.s,armed:false});
 }
}
const progressSnapshot=p=>p.started&&p.finishTime===null&&!p.dnf&&!p.combat.ejectUntil&&p.recovery?.mode!=='outside'
 ?{s:p.progress,lap:p.lap,epoch:p.combat.pursuitEpoch}:null;
export function updateCombatOvertakes(r){
 const before=r.combat.progressBefore;
 const next=r.pilots.map(progressSnapshot);
 for(const [target, chase] of r.combat.chases){
  const p=r.pilots[chase.source],q=r.pilots[target],a=next[chase.source],b=next[target],oldA=before?.[chase.source],oldB=before?.[target];
  if(r.elapsed>chase.until||!a||!b||!oldA||!oldB||a.lap!==b.lap||a.lap!==oldA.lap||b.lap!==oldB.lap||
     a.epoch!==chase.aEpoch||b.epoch!==chase.bEpoch||r.config.race34&&!sameVirtualLane34(p,q)||mag(v(p,q))>76||
     a.s-oldA.s>4||b.s-oldB.s>4||a.s<oldA.s-.16||b.s<oldB.s-.16){
   r.combat.chases.delete(target);continue;
  }
  const gap=b.s-a.s;
  if(chase.lastGap>=0&&gap<0&&a.s>oldA.s+.02)chase.armed=true;
  if(gap>=0)chase.armed=false;
  if(chase.armed&&gap<-.40){
   event(r,'overtake',p,{source:p.id,target:q.id,time:r.elapsed});
   add(r,p,'overtakes');r.combat.chases.delete(target);
  }
  chase.lastGap=gap;
 }
 r.combat.progressBefore=next;
}
const eligible=(p,t)=>p&&p.finishTime===null&&!p.dnf&&!p.combat.ejectUntil&&p.combat.shieldUntil<=t;
const seen=(c,a,b)=>{const z=c.obstacles?.(a,b);return z!==false&&z!=null;};
function obstacleFrac(c,a,b){const z=c.obstacles?.(a,b);return z===true?0:typeof z==='number'?z:Infinity;}
function add(r,p,key,n=1){p.combat.stats[key]+=n;r.combat.stats[key]+=n;}
function event(r,type,p,extra={}){ r.events.push({type,pilot:p.id,...copy(p),...extra});}
function select(r,p,max,cone,keep,key,sticky=false){
 const dir=fwd(p);let best=null,bestGrade=-Infinity;
 let nearest=Infinity,reason='empty';
 for(const q of r.pilots){
  if(q===p||!eligible(q,r.elapsed)||liveCombat34(r)&&!sameVirtualLane34(p,q))continue;
  const d=v(q,p),n=mag(d),a=dot(d,dir)/n;
  const why=n<5?'overlap':n>max?'range':a<cone?'facing':seen(r.combat,enabled25(r)?emitOrigin(p):p,q)?'cover':'acquired';
  if(n<nearest){nearest=n;reason=why;}
  if(why!=='acquired')continue;
  if(sticky&&q.id===keep){best=q.id;break;}
  const grade=a+(q.id===keep?.018:0)-n*.0005;
  if(grade>bestGrade){best=q.id;bestGrade=grade;}
 }
 p.combat.acquisition={...p.combat.acquisition,nearest:Number.isFinite(nearest)?nearest:null,[key]:best===null?reason:'acquired'};
 return best;
}
function subLock(r,p,legacy){
 const s=p.combat,t=r.elapsed,keep=s.subTarget;
 const next=select(r,p,53,.86,keep,'subReason',!legacy);
 if(next!==null){s.subLockAt=t;return next;}
 if(!legacy&&keep!==null&&t-(s.subLockAt??-Infinity)<=.16){
  const q=r.pilots[keep];
  if(eligible(q,t)&&(!liveCombat34(r)||sameVirtualLane34(p,q))){
   const d=v(q,p),n=mag(d);
   if(n>=5&&n<=53&&dot(d,fwd(p))/n>=.82&&!seen(r.combat,enabled25(r)?emitOrigin(p):p,q)){
    s.acquisition.subReason='grace';return keep;
   }
  }
 }
 return null;
}
function turn(from,to,max){
 const d=clamp(dot(from,to),-1,1), a=Math.acos(d);
 if(a<=max||a<1e-8)return to;
 const side=unit(v(to,mix({x:0,y:0,z:0},from,d)));
 return unit({x:from.x*Math.cos(max)+side.x*Math.sin(max),y:from.y*Math.cos(max)+side.y*Math.sin(max),z:from.z*Math.cos(max)+side.z*Math.sin(max)});
}
function aim(p,foe,origin=p){
 const face=fwd(p);
 if(!foe)return face;
 const motion=foe.combat.motion||{x:0,y:0,z:0};
 const travel=clamp(mag(v(foe,origin))/65,0,.46);
 const point={x:foe.x+travel*motion.x,y:foe.y+travel*motion.y,z:foe.z+travel*motion.z};
 // Keep visible player aim meaningful instead of snapping every eligible line.
 return turn(face,unit(mix(face,unit(v(point,origin)),.76)),.42);
}
const intercept=(o,q,speed=76,read=null)=>{
 const m=read??q.combat.motion??{x:0,y:0,z:0}, d=v(q,o), a=dot(m,m)-speed**2, b=2*dot(d,m), c=dot(d,d);
 const t=(Math.abs(a)<1e-8||b*b-4*a*c<0)?Math.sqrt(c)/speed:clamp((-b-Math.sqrt(b*b-4*a*c))/(2*a),0,.62);
 return {direction:unit({x:d.x+m.x*t,y:d.y+m.y*t,z:d.z+m.z*t}),t};
};
function aimGrade(r,p,q,origin,tune,audit=null){
 if(p===q)return null;
 const reject=reason=>{if(audit)audit[reason]=(audit[reason]??0)+1;return null;};
 if(!eligible(q,r.elapsed))return reject('unavailable');
 const delta=v(q,origin), d=mag(delta), face=fwd(p);
 const modern=liveCombat34(r), improved=!!r.config?.combat32;
 const retained=improved&&q.id===p.combat.target&&r.elapsed-(p.combat.mainVisible32??-100)<=(modern?.33:.25);
 if(modern&&(!sameVirtualLane34(p,q)||aim35(r)&&p.lap!==q.lap))return reject('other-lane');
 const a0=Math.acos(clamp(dot(face,delta)/Math.max(d,.01),-1,1));
 const staged=aim35(r), memo=p.combat.lock35;
 const remembered=staged&&memo?.id===q.id&&r.elapsed-memo.last<=.8+((!frame440(p)||p.loadout?.craftId==='crane')&&(p.abilities32?.static40??0)>=(frame440(p)?F440.crane:1.2)?(frame440(p)?.60:.25):0);
 const holdExtra=modern&&r.config?.holdWiden34===true&&p.combat.userHold34?.04:0;
 if(d<2.7)return reject('overlap');
 if(d>tune.range)return reject('range');
 if(a0>Math.acos(.76)*(staged?(remembered?(r.config.hold35??1.32):1):retained?(modern?1.22:1.2):1)+holdExtra)return reject('angle');
 if(seen(r.combat,origin,q))return reject('cover');
 if(improved&&(!retained||staged&&r.elapsed<(p.combat.lockDelay32??0))&&(q.combat.stealth32||r.elapsed<(p.combat.lockDelay32??0))&&(d>13||r.elapsed<(p.combat.lockDelay32??0))){
  p.combat.detect32??=new Map();
  if(!p.combat.detect32.has(q.id))p.combat.detect32.set(q.id,r.elapsed);
  if(r.elapsed-p.combat.detect32.get(q.id)<.27||r.elapsed<(p.combat.lockDelay32??0))return reject('concealment');
 }
 const actual=q.combat.motion;
 // Read a blend of two visible motion samples during abrupt changes. Straight
 // targets have no smoothing penalty; roll does not erase a hitbox.
 const lag=evade35(r)&&actual&&q.combat.trajectory35;
 const read=lag?mix(actual,lag,clamp((mag(v(actual,lag))-1.2)*.065,0,.45)):null;
 const pred=intercept(origin,q,tune.speed??76,read), angle=Math.acos(clamp(dot(face,pred.direction),-1,1));
 if(angle>(staged?(remembered?.97:.75):retained?(modern?.92:.90):.75)+holdExtra)return reject('lead-angle');
 const m=q.combat.motion??{x:0,y:0,z:0}, n=p.combat.motion??m, rel=v(m,n), axial=dot(rel,face);
 const cross=Math.sqrt(Math.max(0,dot(rel,rel)-axial**2));
 const softened=r.config.race33&&r.config.aim33!==false;
 const quality=clamp(1-angle*(modern?.82:softened?.87:.98)-cross*(modern?.014:softened?.016:.019)-Math.max(0,d-12)*(softened?.005:.006),.11,1);
 return {id:q.id,quality,distance:d,motionRead:read,score:quality-d*.004,pred,raw:a0<Math.acos(.76)&&angle<.75};
}
// Keeps the original sight cone, distance gate and occlusion test. Assistance near
// its edge stays much weaker than after a clean turn into the rival's line.
function arcAssist33(r,grade,tune){
 const q=grade.quality;
 if(aim35(r))return tune.arc*(q+.22*q*(1-q))*(.88+.34*(grade.progress??0));
 return tune.arc*(liveCombat34(r)?q+.22*q*(1-q):r.config.race33&&r.config.aim33!==false?q+.15*q*(1-q):q);
}
// Local arcade assist for the existing main-weapon capture. The optic is
// absent from both eligibility and the launched trajectory. Before capture
// the weapon uses its 4.3 arc; a confirmed capture leads the target at launch.
function assistFor432(r,p,grade,tune,face=fwd(p)){
 const vanilla=arcAssist33(r,grade,tune);
 const lock=p.combat.lock35;
 if(!r.config.aim432||p.id!==0||r.cpuPlayer||!aim35(r)||lock?.id!==grade.id)return turn(face,grade.pred.direction,vanilla);
 const ease=clamp(((lock.progress??0)-.25)/.75,0,1);
 const confidence=ease*ease*(3-2*ease);
 const required=Math.acos(clamp(dot(face,grade.pred.direction),-1,1));
 return turn(face,grade.pred.direction,vanilla+Math.max(0,required-vanilla)*confidence);
}
export function mainSightRay432(r,p){
 if(!r.config?.aim432||!p?.combat)return null;
 return {origin:emitOrigin(p),direction:p.combat.aimDirection??fwd(p)};
}
// Local arcade balance: faster confirmation only while maintaining a good close-range aim.
const closeKinds436=new Set(['gattling','twinbee','blaster','bulkhead','breaker']);
const localAim436=(r,p)=>r.config.aim432&&r.config.aim436!==false&&p.id===0&&!r.cpuPlayer&&aim35(r);
function updateAim25(r,p){
 const s=p.combat, origin=emitOrigin(p), tune=weapon(p), modern=liveCombat34(r);
 const audit=(r.config.combatDiagnostics||feel36(r))&&!p.id?{}:null, previous=s.target;
 let best=null, keep=null, front=Infinity, cause=null;
 const staged=aim35(r),keepId=staged?s.lock35?.id:s.target, inspect=feel36(r)&&p.id===0;
 for(const q of r.pilots){
  const a=aimGrade(r,p,q,origin,tune,audit);
  if(inspect&&q!==p&&eligible(q,r.elapsed)&&sameVirtualLane34(p,q)&&p.lap===q.lap){
   const delta=v(q,origin),d=mag(delta),dotAhead=dot(delta,fwd(p));
   if(d>2.7&&d<front&&dotAhead>0){
    front=d;
    cause=a?null:dotAhead<d*.60?'angle':d>tune.range?'range':seen(r.combat,origin,q)?'cover':'angle';
   }
  }
  if(!a)continue;if(!best||a.score>best.score)best=a;if(a.id===keepId)keep=a;
 }
 if(inspect)s.aimBlock36=best?null:cause??'none';
 if(staged){
  const target=r.pilots[keepId];
  const forget=keepId!=null&&(!eligible(target,r.elapsed)||!sameVirtualLane34(p,target)||p.lap!==target.lap);
  s.static40=p.loadout?.craftId==='crane'&&(p.abilities32?.static40??0)>=(frame440(p)?F440.crane:1.2);
  if(frame440(p)){s.frameHold440=.60;s.frameSnap440=1.20;}
  s.snap40=p.loadout?.craftId==='shrike';
  s.cradle441=p.loadout?.supportKind==='aimcradle';
  const lostByEvade=s.cradle441&&target&&(target.flight.slideDuration43>0||target.flight.rollDuration>0);
  const closeRate=localAim436(r,p)&&closeKinds436.has(s.mainKind)
   ?grade=>grade.quality>=.35?1+.25*clamp((.94-grade.distance/tune.range)/.34,0,1):1:null;
  const picked=memory35(r,s,keep,best,forget||lostByEvade,closeRate);
  s.target=picked?.id??null;s.aimQuality=picked?.quality??0;
  if(audit){s.aimAudit34=audit;if(previous!=null&&s.target!=null&&s.target!==previous)s.switches34=(s.switches34??0)+1;}
  s.aimDirection=picked?assistFor432(r,p,{...picked,progress:s.lock35.progress},tune):fwd(p);
  return;
 }
 let picked=keep??best;
 if(keep&&best.id!==keep.id&&best.score>keep.score+(modern?.18:.13)){
  if(s.challenger!==best.id){s.challenger=best.id;s.challengeAt=r.elapsed;}
  if(r.elapsed-s.challengeAt+.0001>=(modern?.27:.20))picked=best;
 }else s.challenger=null;
 if(picked?.id===s.challenger&&picked!==keep)s.challenger=null;
 if(picked?.raw)s.mainVisible32=r.elapsed;if(!picked&&s.target!==null)s.mainVisible32=-Infinity;
 s.target=picked?.id??null;
 s.aimQuality=picked?.quality??0;
 if(audit){s.aimAudit34=audit;if(previous!=null&&s.target!=null&&s.target!==previous)s.switches34=(s.switches34??0)+1;}
 s.aimDirection=picked?turn(fwd(p),picked.pred.direction,arcAssist33(r,picked,tune)):fwd(p);
}
function pulseTargets(r,p){
 const o=emitOrigin(p);
 return r.pilots.filter(q=>q!==p&&eligible(q,r.elapsed)&&atlas(q,o)<=12.5&&!seen(r.combat,o,q));
}
function minePosition(r,p){
 if(hasHazards36(r))return planHazard36(r,p,'mine');
 const face=fwd(p), q={x:p.x-4.2*face.x,y:p.y-4.2*face.y,z:p.z-4.2*face.z};
 return seen(r.combat,p,q)?null:q;
}
export function combatControls(r,p,c,manual,raw){
 const s=p.combat,t=r.elapsed;
 if(!eligible(p,t)&&!s.ejectUntil&&p.finishTime!==null)return c;
 if(s.ejectUntil||t<2)return c;
 const v25=enabled25(r);
 s.mainRange=v25?weapon(p).range:34;
 const legacy=r.config?.combatLegacy;
 if(v25){
  s.userHold34=!!(manual&&raw.fire);
  updateAim25(r,p);
  const kind=s.subKind;
  c.customCombatHeat=!!MAIN32[s.mainKind];
  s.subTarget=kind==='missile'?subLock(r,p,false):null;
  const part=SUB32[kind];
  s.subCandidates32=part?subTargets32(r,p,part):[];
  if(part)s.subTarget=s.subCandidates32[0]?.id??null;
  if(r.config.combat35){
   s.subFacing35='none';
   if(kind==='mine')s.subFacing35='deploy';
   else if(kind==='pulse'||['ram','smoke','decoy','disrupt','net','plate','wake','side','keel441'].includes(part?.behavior))s.subFacing35='utility';
   else if(s.subTarget!=null){s.subFacing35='front';s.subFrontAt35=t;}
   else if(rear35(r)&&rearGuided35(kind)&&t-(s.subFrontAt35??-Infinity)>.24){
    const origin=subOrigin35(p), max=(part?.range??53)*rear35(r), face=fwd(p);
    const matches=r.pilots.filter(q=>q!==p&&eligible(q,t)&&q.lap===p.lap&&sameVirtualLane34(p,q)&&
      atlas(q,origin)>19+Math.max(0,(q.kph??0)-(p.kph??0))*.040&&atlas(q,origin)<=max&&dot(face,unit(v(q,origin)))<-.50&&
      (!q.combat.stealth32||atlas(q,origin)<=13)&&!seen(r.combat,origin,q));
    const prior=matches.find(q=>q.id===s.rearTarget35);
    const rear=prior??matches.sort((a,b)=>atlas(a,origin)-atlas(b,origin))[0];
    s.rearTarget35=rear?.id??null;
    if(rear){s.subTarget=rear.id;s.subFacing35='rear';s.subCandidates32=[rear];}
   }
  }
  s.relayActive40=false;
  if(s.subTarget!==null&&s.subTarget!==undefined){s.relayId40=s.subTarget;s.relayAt40=t;}
  else if(p.loadout?.supportKind==='targetrelay'&&t-(s.relayAt40??-Infinity)<=.15){
   const q=r.pilots[s.relayId40], max=part?.range??53;
   if(q&&eligible(q,t)&&sameVirtualLane34(p,q)&&atlas(q,p)<=max&&dot(fwd(p),unit(v(q,p)))>=.72&&!seen(r.combat,p,q)){
    s.subTarget=q.id;s.relayActive40=true;if(part)s.subCandidates32=[q];
   }
  }
  const target=r.pilots[s.subTarget];
  if(s.subTarget!==s.buildLock32){s.buildLock32=s.subTarget;s.buildSince32=t;}
  const jammer=target?.loadout?.supportKind==='jammer'?.2:0, stealth=target?.combat?.stealth32?.22:0;
  const lockDelay=(kind==='jackal'?(target&&target.combat.load/toughness(target)>=.7?.4:.8):0)+Math.min(.35,jammer+stealth);
  s.lockReady32=t-(s.buildSince32??t)+1e-8>=lockDelay;
  s.subNearby=kind==='pulse'?pulseTargets(r,p).length:0;
  s.subReady=s.subReadyAt<=t&&(kind==='pulse'?s.subNearby>0:kind==='mine'?!!minePosition(r,p):part?subReady32(r,p,part):s.subTarget!==null&&s.lockReady32);
 }else{
  s.target=select(r,p,s.mainRange,.88,s.mainPin??s.target,'mainReason',!legacy);s.subTarget=subLock(r,p,legacy);
 }
 if(s.blockBoostHold){
  if((manual?raw.boost:c.boost)===true)c.boost=false;
  else s.blockBoostHold=false;
 }
 if(!v25)s.aimDirection=aim(p,r.pilots[s.target]);
 if(r.config.stage42&&settings(p).packId==='bee-eater')s.interceptCue42=seekIntercept42(r,p)?.id??null;
 const phase=(t+p.id*.267)%(1.66+p.pacing*.55);
 if(manual){c.fire=!!raw.fire;c.sub=!!raw.sub&&!s.wasSub;s.wasSub=!!raw.sub;}
 else{
  const temper=r.config.race34&&r.config.cpu34!==false?rivalStyle34(p).attack:.60;
  const straight=Math.abs(c.x)<(p.profile.style==='dive'?.36:.51)+(temper-.60)*.17;
  const hot=p.flight.heat>(p.profile.style==='balanced'?.57:.74)+(temper-.60)*.19;
  const foe=r.pilots[s.subTarget];
  c.fire=s.target!==null&&straight&&!hot&&phase<.38+p.pacing*.28&&!p.flight.overheat;
  c.sub=!!foe&&straight&&phase<.32&&t>=s.subReadyAt&&(foe.combat.load>155||p.pacing>.53);
  if(v25){
   const window=s.mainKind==='needle'?.82+p.pacing*.42:s.mainKind==='gattling'?.80+p.pacing*.32:.38+p.pacing*.28;
   c.fire=s.target!==null&&s.aimQuality>(s.mainKind==='needle'?.53:.42)&&straight&&!hot&&phase<window+(temper-.60)*.23&&!p.flight.overheat;
   if(s.subKind==='pulse')c.sub=s.subReady&&phase<.32;
   if(s.subKind==='mine')c.sub=s.subReady&&phase<.30&&r.pilots.some(q=>q!==p&&eligible(q,t)&&atlas(q,p)<13&&dot(fwd(p),v(q,p))<-2&&!seen(r.combat,p,q));
  }
  const trial=r.config?.race26, target=r.pilots[s.target];
  if(trial){
   const quality=s.aimQuality??0;
   if(s.mainKind==='gattling'&&s.target!==null&&quality>.55&&Math.abs(c.x)<.58&&!hot&&phase<1.17)c.fire=true;
   if(s.subKind==='missile'){
    const gap=foe?atlas(p,foe):Infinity;
    // Spend a rocket on a good lane or a damaged rival, not repeatedly into a scrum.
    c.sub=gap>13&&gap<45&&s.subReady&&phase<.28&&Math.abs(c.x)<.36&&
      (foe.combat.load>(settings(foe).toughness??800)*.35||p.pacing>.60);
   }
   if(s.subKind==='pulse'&&s.subReady&&phase<.32){
    const near=pulseTargets(r,p);
    c.sub=near.length>1||near.some(q=>dot(fwd(p),v(q,p))<0&&q.flight.kph>p.flight.kph-22)||target&&atlas(p,target)<7;
   }
   if(s.subKind==='mine'&&s.subReady&&phase<.42){
    const here=minePosition(r,p);
    c.sub=!!here&&r.pilots.some(q=>q!==p&&eligible(q,t)&&!q.combat.ejectUntil&&q.lap===p.lap&&atlas(q,here)<16&&dot(fwd(p),v(q,p))<-2&&
      Math.abs(q.projection.lateral-p.projection.lateral)<4.4&&Math.abs(q.y-here.y)<4.6&&q.flight.kph>p.flight.kph-52&&!seen(r.combat,here,q));
   }
   const mine=s.incoming.find(a=>a.kind==='mine'&&a.eta<.64&&a.eta>.12);
   if(mine&&Math.abs(c.y)<.55&&p.pacing>.32){c.y=clamp(c.y+(p.id%3===0?-.49:.61),-.92,.92);}
  }
 if(SUB32[s.subKind]&&s.subReady){
  const utility=SUB32[s.subKind].behavior;
  const behind=r.pilots.some(q=>q!==p&&eligible(q,t)&&atlas(q,p)<15&&dot(fwd(p),v(q,p))<0);
  c.sub=phase<.32&&(['disrupt','smoke','decoy'].includes(utility)?(s.incoming.length>0||s.lockThreat||behind):utility==='plate'?(r.config.stage42?defensiveIntent42(p,t):s.incoming.some(a=>a.kind==='main'&&a.eta<.45)):(utility==='wake'||utility==='keel441')?behind:utility==='ram'?s.target!==null&&atlas(p,r.pilots[s.target])<8:Math.abs(c.x)<.5);
 }
 if(hasHazards36(r)&&s.subKind==='skynet'&&c.sub){
  const candidate=r.pilots.some(q=>q!==p&&eligible(q,t)&&q.lap===p.lap&&sameVirtualLane34(p,q)&&
   atlas(q,p)<29&&atlas(q,p)>8&&Math.abs((q.projection?.lateral??0)-(p.projection?.lateral??0))<6&&!seen(r.combat,p,q));
  if(!candidate||Math.abs(c.x)>.38||s.aimQuality<=.20&&p.pacing<.58)c.sub=false;
 }
 const warning=s.incoming.find(a=>a.kind==='sub'&&a.eta<.62&&a.eta>.24);
  if(!r.config.race34&&warning&&Math.abs(c.x)<.38&&p.pacing>.35&&phase<.9){c.x=clamp(c.x+(p.id%2?.54:-.54),-1,1);c.brake=true;}
 }
 if(!manual&&s.interceptCue42!=null&&!p.flight.overheat&&p.flight.heat<.84){
  if(s.interceptLast42!==s.interceptCue42){s.interceptLast42=s.interceptCue42;s.interceptSeen42=t;}
  if(t-s.interceptSeen42>=.075+(1-p.pacing)*.165&&Math.abs(c.x)<.55)c.fire=true;
 }
 if(!manual&&(r.config?.practice26||r.config?.race26&&t<(s.rearmAfter??0)))c.fire=c.sub=false;
 if(!v25&&!legacy&&manual){
  if(!c.fire)s.mainPin=undefined;
  else if(s.mainPin===undefined&&s.target!==null)s.mainPin=s.target;
  if(s.mainPin!==undefined&&s.target!==s.mainPin)s.target=null;
  s.aimDirection=aim(p,r.pilots[s.target]);
 }
 if(!manual&&s.subFacing35==='rear'){
  const foe=r.pilots[s.subTarget],gap=foe?atlas(p,foe):Infinity;
  c.sub=!!foe&&s.subReady&&gap>11&&phase<.30&&p.pacing>.61&&
   (foe.kph>p.kph+9&&(foe.combat.load>toughness(foe)*.30||gap<17));
 }
 if(!manual&&r.config.maneuver38&&!r.config.stage43)maneuverCPU38(r,p,c);
 if(liveCombat34(r)){if(evade35(r))arcadeIntent35(r,p,c,manual,weapon(p));else intent34(r,p,c,manual);}
 const gesture=manual?[Number(raw.x)||0,Number(raw.y)||0,+!!(raw.brake||raw.climb||raw.dive),+(p.flight.quickClock>1.24||p.flight.rollDuration>0)]:[c.x,c.y,+!!c.brake,0];
 const prior=s.gesture||[0,0,0,0];
 if(gesture.some((n,i)=>Math.abs(n-prior[i])>=(i<2?.20:1)&&Math.abs(n)>.04)){s.manual=t;s.gesture=gesture;}
 else if(gesture.every(n=>Math.abs(n)<.04))s.gesture=gesture;
 if((c.fire&&!p.flight.overheat)||(c.sub&&(v25?s.subReady:s.subTarget!==null&&s.subReadyAt<=t)))s.shieldUntil=0;
 return c;
}
function emitOrigin(p){
 const dir=fwd(p),mount=p.combat.mount==='left'?-1:1;
 return {x:p.x+dir.x*.65+Math.cos(p.yaw)*.84*mount,y:p.y-.13,z:p.z+dir.z*.65+Math.sin(p.yaw)*.84*mount};
}
const subOrigin35=(p)=>{
 const side=p.combat.mount==='left'?-1:1, front=fwd(p);
 return {x:p.x+Math.cos(p.yaw)*1.24*side-front.x*.46,y:p.y-.17-front.y*.46,z:p.z+Math.sin(p.yaw)*1.24*side-front.z*.46};
};
const rearDir35=(p)=>{
 const side=p.combat.mount==='left'?-1:1,d=fwd(p);
 return unit({x:Math.cos(p.yaw)*side*.8-d.x*.57,y:.22-d.y*.57,z:Math.sin(p.yaw)*side*.8-d.z*.57});
};
const launchWindow=(p,legacy)=>legacy?.25:ARCADE_SUB.startup+(p.previewPause??0);
const subDuration=(distance,legacy)=>legacy?clamp(.72+distance/53,.88,1.72):clamp(.66+distance/34,1.06,2.32);
function seekIntercept42(r,p){
 if(r.elapsed<(p.combat.interceptReady42??0))return null;
 const face=fwd(p), cone=.93;
 let found=null, nearest=Infinity;
 for(const shot of r.combat.shots){
  if(shot.dead||!shot.launched||shot.kind!=='sub'||shot.bolt||shot.target!==p.id||shot.source===p.id||shot.age<.16||shot.duration-shot.age<.045)continue;
  const delta=v(shot,p),distance=mag(delta);
  if(distance<5||distance>20||distance>=nearest||dot(delta,face)<cone*distance||dot(delta,shot.dir)>-.60*distance||seen(r.combat,emitOrigin(p),shot))continue;
  found=shot;nearest=distance;
 }
 return found;
}
function defensiveIntent42(p,t){
 const s=p.combat,h=[...s.warnings,...s.incoming].filter(w=>w.eta<=.44&&w.eta>=.030&&w.front42).sort((a,b)=>a.eta-b.eta)[0];
 if(!h){s.plateObserve42=null;return false;}
 const key=h.kind+':'+h.source;
 if(s.plateObserve42?.key!==key)s.plateObserve42={key,at:t};
 return t-s.plateObserve42.at>=.057+(1-p.pacing)*.175;
}
function fire(r,p,kind,target,volley,delay=0,extra=null){
 const c=r.combat,dir=fwd(p),rear=kind==='sub'&&p.combat.subFacing35==='rear'&&rear35(r),origin=rear?subOrigin35(p):emitOrigin(p);
 if(extra?.side32){origin.x+=Math.cos(p.yaw)*extra.side32;origin.z+=Math.sin(p.yaw)*extra.side32;}
 if(extra?.height32)origin.y+=extra.height32;
 const foe=r.pilots[target], delta=foe?v(foe,origin):dir;
 const v25=enabled25(r), tun=weapon(p);
 const grade=v25&&kind==='main'&&foe?aimGrade(r,p,foe,extra?.converge?emitOrigin(p):origin,tun):null;
 if(grade&&aim35(r))grade.progress=p.combat.lock35?.id===foe.id?p.combat.lock35.progress:0;
 if(v25&&kind==='main'&&!grade)target=null;
 const aimed=kind==='main'?(v25?(grade?assistFor432(r,p,(r.config.race33||r.config.race34)?grade:{...grade,quality:p.combat.aimQuality,progress:undefined},tun,dir):dir):aim(p,foe,origin)):rear?rearDir35(p):unit(delta);
 const converged=extra?.converge?unit({x:aimed.x-Math.cos(p.yaw)*extra.side32/extra.converge,y:aimed.y,z:aimed.z-Math.sin(p.yaw)*extra.side32/extra.converge}):aimed;
 // The paired arcade volley still crosses at its usual distance at
 // close/medium range. Near maximum range, a fully locked volley uses its
 // individual muzzle positions at launch so both shots do not cross too early.
 const fullScissor436=kind==='main'&&p.combat.mainKind==='scissor'&&extra?.converge&&grade&&localAim436(r,p)
   &&p.combat.lock35?.id===grade.id&&p.combat.lock35.phase==='locked';
 const endBlend436=fullScissor436?clamp((grade.distance-37)/3,0,1):0;
 const paired=endBlend436?unit(mix(converged,intercept(origin,foe,extra.bulletSpeed,grade.motionRead).direction,endBlend436)):converged;
 const bolted=extra?.bolt?intercept(origin,foe,extra.bulletSpeed).direction:paired;
 const def42=extra?.interceptShot42;
 const heading32=def42?turn(dir,unit(v(def42,origin)),.36):extra?.spread?unit({x:aimed.x+Math.cos(p.yaw)*extra.spread,y:aimed.y+(extra.lift??0),z:aimed.z+Math.sin(p.yaw)*extra.spread}):bolted;
 const bulletSpeed=extra?.bulletSpeed??76;
 const projectile={...origin,previous:origin,origin,id:c.next++,kind,source:p.id,target,volley,age:-delay,dir:heading32,original:heading32,base:foe?copy(foe):null,heading:foe?fwd(foe):null,speed:foe?.flight.kph/17.55,birth:r.elapsed+delay,bornAt:r.elapsed,previewPause:v25&&kind==='sub'?clamp((15-mag(delta))*.013,0,.11):0,duration:kind==='sub'?subDuration(mag(delta),r.config?.combatLegacy||r.config?.arcadeSubLegacy):v25?extra?Math.min(.86,(tun.range+5)/bulletSpeed):Math.min(.63,(tun.range+7)/76):.57,...extra};
 if(rear){projectile.rear35=true;projectile.duration=Math.min(1.56,1.13+mag(delta)*.013);projectile.launchLap35=p.lap;}
 if(kind==='main'&&liveCombat34(r)&&grade&&foe?.combat.motion){
  projectile.targetMotion34=copy(foe.combat.motion);
  if(foe.combat.aimThreat34?.source===p.id&&r.elapsed-foe.combat.aimThreat34.time<.15)projectile.cueAt34=foe.combat.aimThreat34.since;
 }
 c.shots.push(projectile);
 if(kind==='main'&&projectile.launchSeq32==null){projectile.launchSeq32=(p.combat.sequence32??0)+1;p.combat.sequence32=projectile.launchSeq32;
  if(p.combat.sneak32?.ready>r.elapsed&&p.combat.sneak32.target===target){projectile.points=(p.combat.mainKind==='gattling'?.5:1)+2;p.combat.sneak32=null;p.combat.sneakAgain32=r.elapsed+5;}
 }
 if(!delay) launched(r,p,projectile);
 return projectile;
}
function noteSub(r,shot,reason,t){
 const log=r.combat.subAudit;
 if(!log||shot.kind!=='sub')return;
 const target=r.pilots[shot.target];
 if(log.length>=1024)log.shift();
 log.push({id:shot.id,source:shot.source,target:shot.target,volley:shot.volley,reason,t,
  age:shot.age,distance:target?mag(v(target,shot)):null,origin:shot.origin,birth:shot.birth,
  launchGap:shot.base?mag(v(shot.base,shot.origin)):null,warning:shot.warningAt??null});
}
function launched(r,p,shot){
 shot.launched=true;p.combat.lastAttack32=r.elapsed;p.combat.stealth32=false;add(r,p,'fired');add(r,p,shot.kind==='main'?'mainFired':'subFired');
 if(shot.kind==='main')add(r,p,shot.target!==null?'targetedMain':'freeMain');
 else noteSub(r,shot,'launch',r.elapsed);
 p.combat.muzzleUntil=r.elapsed+(shot.kind==='main'?.065:.14);
 p.combat.muzzleKind=shot.kind;if(shot.kind==='main')p.combat.lastMuzzleDirection32=shot.dir;
 event(r,'fire',p,{kind:shot.kind,id:shot.id,source:p.id,target:shot.target,weapon:shot.kind==='sub'&&r.config.combat35?p.combat.subKind:p.combat.mainKind,facing:shot.rear35?'rear':'front',dir:shot.dir,time:r.elapsed,...shot.origin});
}
function load(r,p,n,source,time,kind,shot){
 if(!eligible(p,time))return;
 const s=p.combat;
 const from=s.load, d=s.damage, v25=enabled25(r), upper=v25?toughness(p):800;
 let feel=null,weight39=null;
 if(kind==='main'&&shot&&source&&feel36(r)){
  const before=s.hitTrain36, consecutive=before&&before.id===source.id&&time-before.at<.21&&before.weapon===source.combat.mainKind;
  const count=consecutive?Math.min(8,before.count+1):1;
  s.hitTrain36={id:source.id,weapon:source.combat.mainKind,at:time,count};
  const distance=shot.origin&&shot.impact?mag(v(shot.impact,shot.origin)):atlas(p,source);
  feel=hitCharacter36(source.combat.mainKind,distance,n,{charged:shot.charged36,sequence:count});
  if(source.loadout?.weapon39){
   weight39=weaponContact39(source.combat.mainKind,distance,shot.charged36,n);
   if(weight39){
    n*=weight39.damage??1;feel.response=Math.min(2.1,feel.response*weight39.strength);
    feel.accent=weight39.accent;feel.staggerScale*=weight39.stagger;
   }
  }
  n*=feel.rangeScale;
  if(feel.staggerScale!==1)shot={...shot,points:(shot.points??1)*feel.staggerScale};
 }
 if(v25&&kind==='contact'&&!r.config.stage42&&source?.flight.boosting&&settings(source).pilotId==='bruno')event(r,'heavy-impact',source,{source:source.id,target:p.id,time,point:copy(p)});
 const raw40=n, modern42=r.config.stage42&&v25;
 if(modern42){
  if(kind==='main'&&source){
   const key=settings(source).mainKind, distance=shot?.origin?atlas(p,shot.origin):atlas(p,source);
   if(key==='bulkhead')n*=1-.42*clamp((distance-9)/11,0,1);
   if(key==='squall')n*=1-.38*clamp((distance-21)/21,0,1);
  }
  const face=fwd(p), f=frontShield42(p,face,shot);
  const guard=shieldLoad42({state:s,time,kind,shot,forward:f,raw:n,max:upper,reactive:settings(p).shield===true||settings(p).reactiveShield===true,hornbill:settings(p).craftId==='hornbill'&&(frame440(p)?.14:true)});
  if(f&&kind==='main'&&n>0&&settings(p).craftId==='hornbill')pulseFrame440(p,time);
  if(guard.started)event(r,'deflect',p,{time,target:p.id});
  const primary=n;
  n=guard.amount;
  if(guard.plate>0||guard.passive>0)event(r,'shield-hit42',p,{time,target:p.id,source:source?.id,style:guard.plate>0?'plate':'reactive',point:shot?.impact??copy(p),amount:guard.plate+guard.passive});
  if(primary>0&&n<primary&&shot)shot={...shot,points:(shot.points??(kind==='sub'?3:1))*Math.max(.4,n/primary)};
 }else{
 if(v25&&['main','sub','pulse','mine'].includes(kind)&&(settings(p).shield===true||settings(p).reactiveShield===true)){
  if(time>=s.deflectReady&&time>=s.deflectUntil){s.deflectReady=time+15;s.deflectUntil=time+2;event(r,'deflect',p,{time,target:p.id});}
  if(time<s.deflectUntil)n*=.7;
 }
 if(kind==='main'&&source){
  const forwardHit=dot(fwd(p),unit(v(shot?.origin??source,p)))>=.68;
  if(forwardHit){
   if(settings(p).craftId==='hornbill'){n*=frame440(p)?.86:.90;pulseFrame440(p,time);}
   if(s.plateUntil40>time){
    n=raw40*.55;s.plateUntil40=0;
    event(r,'sub-zone32',p,{time,kind:'deflector',point:copy(p),target:p.id});
   }
  }
  const key=settings(source).mainKind, d40=shot?.origin?atlas(p,shot.origin):atlas(p,source);
  if(key==='bulkhead')n*=1-.42*clamp((d40-9)/11,0,1);
  if(key==='squall')n*=1-.38*clamp((d40-21)/21,0,1);
 }
 }
 if(settings(p).craftId==='victoria'&&kind==='sub'&&!p.flight.boosting&&!shot?.splash40){n*=frame440(p)?.88:.92;pulseFrame440(p,time);}
 if(settings(p).supportKind==='filigree'&&kind==='main'&&time-(s.hitAt??-Infinity)>=2.5)n*=.82;
 if(shot?.splash40&&settings(p).supportKind==='lamella'){n*=.85;s.lamella40=time+.5;}
 if(shot?.anchor40)s.anchorUntil40=Math.max(s.anchorUntil40??0,time+.6);
 s.load=Math.min(upper,s.load+n);s.hitAt=time;s.impactUntil=time+(feel&&feel.response>=1.3?.205:.16);s.impactKind=kind;s.impactFeel36=feel?.response??(shot?.contact36?.90:1);
 const merge=d&&d.kind===kind&&d.source===(source?.id??null)&&time-d.time<=.25;
 s.damage={kind,source:source?.id??null,...copy(shot?.previous||source||p),from:merge?d.from:from,to:s.load,
  amount:(merge?d.amount:0)+s.load-from,count:(merge?d.count:0)+1,time:merge?d.time:time,until:time+.5};
 if(p.flight.arcadePush&&source&&!(kind==='contact'&&shot?.contact36)){
  const direction=unit(v(p,kind==='mine'?shot?.previous??source:source));const defense=v25?(steadyPush[p.flight.steadyLevel??0]??0):0;
  const pushGuard=kind==='contact'&&settings(p).supportKind==='impactguard'?.7:((kind==='contact'||s.hitTrain36?.count>1)&&settings(p).supportKind==='resonance'?.85:1);
  const force=pushGuard*(kind==='contact'?(source.flight.boosting?5:1.6):kind==='pulse'?14:kind==='mine'?6:kind==='sub'?2:.3)*(1-defense);
  p.flight.arcadePush.x+=direction.x*force;p.flight.arcadePush.y+=direction.y*force*.4;p.flight.arcadePush.z+=direction.z*force;
 }
 if(kind!=='contact'&&kind!=='obstacle'){
  event(r,'hit',p,{kind,id:shot?.id??null,source:source?.id??null,target:p.id,amount:n,time,aimCue:shot?.target===p.id?shot.cueAt34??null:null,flightCue:shot?.target===p.id?shot.warningAt??null:null,weapon:source?.combat?.[kind==='main'?'mainKind':'subKind']??null,accent:feel?.accent??null,strength:feel?.response??null,point:shot?.impact??null,fromPosition:shot?.previous??(source?copy(source):null)});if(source){add(r,source,'hits');add(r,source,kind==='main'?'mainHits':'subHits');if(kind==='main'&&shot?.target!==null)add(r,source,'targetedHits');}
 }
 if(source&&kind==='main')confirmMain32(source,shot,time);
 s.stealth32=false;
 if(r.config.race34&&r.config.impact34!==false&&kind==='main'){
  s.pressure34=clamp((s.pressure34??0)*Math.exp(-5*Math.max(0,time-(s.pressureAt34??time)))+softPressure34(p.loadout,n)*(feel?clamp(.78+.31*feel.response,.85,1.30):1),0,.17);
  s.pressureAt34=time;
  if(s.pressure34<.14&&source&&!p.flight.braking){
   const dir=shot?.dir, shift=dir?Math.cos(p.yaw)*dir.x+Math.sin(p.yaw)*dir.z:0;
   p.flight.hit=clamp((p.flight.hit??0)+Math.sign(shift)*Math.min(feel?.lean>1.15?.065:.04,.21*s.pressure34*(feel?.lean??1)),feel?-.14:-.09,feel?.14:.09);
  }
 }
 if(s.load<upper){
  addStagger(r,p,source,time,kind,shot);
  // Off-balance glancing impacts need no artificial forward reward. Respect
  // active stagger, shield and victim cooldown; a group cannot stack this nudge.
  if(weight39?.slow&&time>=s.staggerImmuneUntil&&time>=s.deflectUntil&&time>=(s.impactNudge39??-Infinity)+1.15){
   const resist=1-(steadySlow[p.flight.steadyLevel??0]??0)*.5;
   s.impactNudge39=time;p.flight.kph*=1-weight39.slow*resist;p.kph=p.flight.kph;
  }
  return;
 }
 const breakAt=r.events.findLastIndex((e,i)=>e.type==='stagger'&&e.pilot===p.id&&e.time>=r.elapsed-D-1e-8&&(!boostProfile(r)||i>=r.combat.frameEventStart));
 if(breakAt>=0){
  const earned=r.pilots[r.events[breakAt].source];
  if(earned)add(r,earned,'staggers',-1);
  r.events.splice(breakAt,1);
 }
 r.combat.chases.delete(p.id);
 resetStagger(p);
 if(r.config.stage42){
  Object.assign(s,{plateUntil40:0,plateLeft42:0,deflectUntil:0,ramUntil32:0,interceptReady42:0,interceptCue42:null,plateObserve42:null});
  Object.assign(p.flight,{reserve42:0,reserveSpend42:0,vector42:0});
 }
 s.ejectUntil=time+3;s.incoming=[];s.warnings=[];s.target=s.subTarget=null;s.lock35=null;
 Object.assign(p.flight,{fire:false,wasFire:false,boosting:false,boostRequest:false});
 if(!p.id)r.boostLatch=false;
 add(r,p,'ejections');
 if(source&&(source!==p||!r.config.race36)){add(r,source,'knockouts');if(!v25&&!boostProfile(r))source.flight.boost=Math.min(1,source.flight.boost+1/7);}
 if(source!==p&&source?.loadout?.supportKind==='reaper'&&['main','sub','pulse','mine'].includes(kind))source.combat.load=Math.max(0,source.combat.load-.15*toughness(source));
 event(r,'eject',p,{source:source?.id??null,target:p.id,time,kind});
}
function noteDodge(r,p,shot,t,reason){
 const l=r.combat.dodgeLog;
 l.push({id:shot.id,kind:shot.kind,pilot:p.id,source:shot.source,warning:shot.warningAt??null,aimCue:shot.cueAt34??null,birth:shot.birth,input:shot.pass?.manual??p.combat.manual,near:shot.pass?.time??null,decision:t,reason});
 if(l.length>80)l.shift();
}
const ghostTarget43=(p,prev,previous=false)=>{
 const f=p.flight;
 return {x:prev.x-(f.airDx43||0)+(previous?(f.airFrameDx43||0):0),y:prev.y,
  z:prev.z-(f.airDz43||0)+(previous?(f.airFrameDz43||0):0)};
};
const slideProbe43=(r,p,shot)=>r.config.stage43&&p.flight.airKind43==='slide'&&p.flight.airAge43<=.83&&
 (Math.abs(p.flight.airDx43)+Math.abs(p.flight.airDz43)>.10)&&p.flight.airAge43<shot.age-D*.1;
function physicalSlide43(shot,p,time,point){
 (shot.slideMiss43??=new Map()).set(p.id,{time,point:copy(point),serial:p.flight.airSerial43});
}
function settleSlide43(r,shot,time,except){
 for(const [id,res] of shot.slideMiss43??[]){
  if(id===except||shot.impacted?.has(id))continue;
  const p=r.pilots[id],f=p.flight;
  if(!eligible(p,time)||f.airSerial43!==res.serial||f.airDodge43===res.serial)continue;
  f.airDodge43=res.serial;
  const edge=(settings(p).pilotId??'axel')==='axel'&&f.edgeCooldown<=0&&p.combat.lastDodge!==shot.volley;
  if(edge){f.edge=2;f.edgeCooldown=5;p.combat.lastDodge=shot.volley;}
  add(r,p,'dodges');noteDodge(r,p,shot,time,'physical-slide');
  event(r,'dodge',p,{source:shot.source,target:p.id,id:shot.id,time,kind:shot.kind,point:res.point,
   reason:'counterfactual-hit-physical-slide',maneuver:'slide',edge43:edge});
 }
}
function dodge(r,p,shot,time){
 if(r.config.stage43&&p.flight.airAge43<.87)return;
 if(enabled25(r)&&(settings(p).pilotId??'axel')!=='axel')return;
 const pass=shot.pass;
 const reason=!shot.base?'no-baseline':!eligible(p,time)||pass?.eligible===false?'ineligible':
  (pass?.manual??p.combat.manual)<Math.max((pass?.time??time)-.48,shot.cueAt34??shot.birth)?'no-recent-manual':
  p.combat.lastDodge===shot.volley?'same-volley':p.flight.edgeCooldown>0?'cooldown':null;
 noteDodge(r,p,shot,time,reason||'success');
 if(reason)return;
 p.flight.edge=2;p.flight.edgeCooldown=5;p.combat.lastDodge=shot.volley;add(r,p,'dodges');
 event(r,'dodge',p,{source:shot.source,target:p.id,id:shot.id,time,reason:'counterfactual-hit-manual-escape'});
}
function passed(r,foe,shot,t){
 event(r,'near-pass',foe,{source:shot.source,target:foe.id,id:shot.id,kind:shot.kind,time:shot.pass?.time??t,point:shot.pass?.point??copy(shot)});
 if(shot.near)dodge(r,foe,shot,t);
 if(r.config.stage43)settleSlide43(r,shot,t);
}
function mainWarning(r,p,shot,t){
 if(shot.source===p.id||!eligible(p,t))return null;
 const horizon=Math.min(.40,shot.duration-shot.age);
 if(horizon<=D)return null;
 const a=copy(shot), b={x:a.x+shot.dir.x*(shot.bulletSpeed??76)*horizon,y:a.y+shot.dir.y*(shot.bulletSpeed??76)*horizon,z:a.z+shot.dir.z*(shot.bulletSpeed??76)*horizon};
 const m=p.combat.motion||{x:0,y:0,z:0};
 const drift={x:p.x+m.x*horizon,y:p.y+m.y*horizon,z:p.z+m.z*horizon};
 const time=range(a,b,p,drift).hit;
 if(time>=obstacleFrac(r.combat,a,b))return null;
 shot.warningAt??=t;
 return {source:shot.source,id:shot.id,kind:'main',...a,time:t,eta:time*horizon,count:1,front42:dot(fwd(p),shot.dir)<=-PLATE42.front};
}
export function updateCombat(r,prev,controls,finishFractions,respawn){
 const c=r.combat,t=r.elapsed, v25=enabled25(r); if(t<2)return;
 if(!c.active){c.active=true;r.events.push({type:'combat-open',pilot:null});}
 const pending=[];
 if(boostProfile(r))c.frameEventStart=r.events.length;
 for(const p of r.pilots){
  const s=p.combat;
  s.incoming=[];
  s.warnings=[];
  if(s.staggerHits.length)pointsNow(s,t);
  s.motion=frozenMotion(p,prev[p.id]);
  if(evade35(r)){
   s.trajectory35=s.trajectory35?mix(s.trajectory35,s.motion,.13):s.motion;
  }
  const locking=r.pilots.find(o=>eligible(o,t)&&o.combat.subTarget===p.id&&o.combat.subReadyAt<=t);
  s.lockThreat=locking?{source:locking.id,...copy(locking)}:null;
  if(p.finishTime!==null||p.dnf)continue;
  if(s.ejectUntil){
   if(s.ejectUntil<=t){respawn(p);resetSystems32(p,t);s.trajectory35=null;s.ejectUntil=0;s.load=0;s.shieldUntil=t+(r.config?.race26?2.6:2);s.rearmAfter=t+(r.config?.race26?1.25:0);s.deflectUntil=0;s.deflectReady=0;clearArcadeHeat(p.flight);p.flight.hit=0;resetStagger(p);event(r,'respawn',p,{time:t});}
   continue;
  }
  if(t>s.hitAt+3)s.load=Math.max(0,s.load-40*Math.min(D,t-s.hitAt-3));
  let count=p.flight.shotSeq-(s.shotSeq??0); s.shotSeq=p.flight.shotSeq;
  const enteredOverheat=p.flight.overheat>0&&!s.overheat;
  if(enteredOverheat)add(r,p,'overheats');s.overheat=p.flight.overheat;
  if(finishFractions[p.id]!==Infinity)continue;
  if(MAIN32[s.mainKind])stepMain32(r,p,controls[p.id]);else {
  coolOld32(r,p,controls[p.id],enteredOverheat);
  while(count-->0)fire(r,p,'main',s.target,c.next);
 }
 updateStealth32(r,p);
 if(SUB32[s.subKind]&&controls[p.id]?.sub&&s.subReady&&s.subReadyAt<=t)startSub32(r,p);
  if(v25&&controls[p.id]?.sub&&s.subReadyAt<=t&&s.subKind==='pulse'){
   const q=pulseTargets(r,p), mark=c.next++;
   if(q.length){
    s.subReadyAt=t+subCooldown32('pulse',p.loadout?.supportKind);s.lastAttack32=t;s.subReady=false;
    add(r,p,'fired');add(r,p,'subFired');
    event(r,'sub-fire',p,{kind:'pulse',source:p.id,time:t,id:mark});
    for(const target of q)pending.push({at:.9,p:target,source:p,n:60,kind:'pulse',shot:{id:mark,impact:copy(target),previous:copy(p)}});
   }
  }
  if(v25&&controls[p.id]?.sub&&s.subReadyAt<=t&&s.subKind==='mine'){
   const loc=minePosition(r,p);
   if(loc){
    s.subReadyAt=t+subCooldown32('mine',p.loadout?.supportKind);s.lastAttack32=t;s.subReady=false;
    let m;
    if(hasHazards36(r))m=placeHazard36(r,p,'mine',loc);
    else{
     c.traps=c.traps.filter(q=>q.owner!==p.id);
     m={...loc,owner:p.id,id:c.next++,arm:t+.35,expires:t+5};c.traps.push(m);
    }
    add(r,p,'fired');add(r,p,'subFired');
    event(r,'sub-fire',p,{kind:'mine',source:p.id,time:t,id:m.id,x:m.x,y:m.y,z:m.z});
   }
  }
  if(controls[p.id]?.sub&&(!v25||s.subKind==='missile')&&(!r.config?.combat32||!v25||s.subReady)&&s.subTarget!==null&&eligible(r.pilots[s.subTarget],t)&&s.subReadyAt<=t){
   const wave=c.next;s.subReadyAt=t+subCooldown32('missile',p.loadout?.supportKind);s.lastAttack32=t;if(v25)s.subReady=false;
   event(r,'sub-fire',p,{kind:'missile',source:p.id,target:s.subTarget,time:t,facing:s.subFacing35??'front'});
   for(let i=0;i<3;i++)fire(r,p,'sub',s.subTarget,wave,i*.12);
  }
  if(hasHazards36(r)){
   const echo=r.config.stage42&&settings(p).packId==='kiwi';
   const closest=watchedHazards36(r,p,echo?Math.min(58,23+(frame440(p)?1.18:.90)*Math.max(5,p.kph/17.55)):23)[0];
   s.echoTrap42=echo&&closest?closest.h:null;
   if(closest){
    const {h,dist}=closest;
    s.incoming.push({kind:'mine',hazardKind:h.kind,source:h.owner,id:h.id,x:h.x,y:h.y,z:h.z,eta:Math.max(.05,Math.min(.86,dist/Math.max(4,p.kph/17.55))),time:t});
   }
  }else if(v25){
   for(const m of c.traps){
    if(m.owner===p.id||m.expires<=t||m.spent||atlas(p,m)>16||seen(c,m,p))continue;
    s.incoming.push({kind:'mine',source:m.owner,id:m.id,x:m.x,y:m.y,z:m.z,eta:Math.max(.05,Math.min(.85,atlas(p,m)/Math.max(4,p.kph/17.55))),time:t});
   }
  }
  const solid=obstacleFrac(c,prev[p.id],p);
  if(solid<Infinity&&t>=(s.wallAt||0)){
   s.wallAt=t+1;p.flight.kph*=.7;p.kph=p.flight.kph;
   pending.push({at:solid,p,source:null,n:clamp(p.kph*.18,20,95),kind:'obstacle'});
   event(r,'obstacle',p);
  }
 }
 const racingContact36=r.config.race36&&r.config.contact36!==false&&!r.config.practice26;
 const contact42=!!r.config.stage42;
 const hulls=racingContact36?r.pilots.map(contact42?hullParts42:hullParts36):null;
 for(let i=0;i<r.pilots.length;i++)for(let j=i+1;j<r.pilots.length;j++){
  const a=r.pilots[i],b=r.pilots[j],key=i*r.pilots.length+j, old=c.contacts.get(key)||{touch:false,at:-1};
  if(racingContact36){
   if(!eligible(a,t)||!eligible(b,t)||a.recovery?.mode==='outside'||b.recovery?.mode==='outside'||
    !sameVirtualLane34(a,b)){old.touch=false;c.contacts.set(key,old);continue;}
   const hit=(contact42?sweptContact42:sweptContact36)(a,b,prev[i],prev[j],hulls[i],hulls[j]);
   if(hit&&hit.hit<Math.min(finishFractions[i],finishFractions[j])&&!old.touch&&old.at+.58<=t&&
    t-(a.combat.lastBump36??-Infinity)>.14&&t-(b.combat.lastBump36??-Infinity)>.14&&!seen(c,a,b)){
    old.at=t;a.combat.lastBump36=b.combat.lastBump36=t;
    if(contact42&&r.config.stage43){
     hit.strikeA43=rollingStrike43(a,hit,1);
     hit.strikeB43=rollingStrike43(b,hit,-1);
    }
    const response=contact42?contactResponse42:contactResponse36;
    const left=response(a,b,{...hit,time:t},1),right=response(b,a,{...hit,time:t},-1);
    for(const [p,source,impulse] of [[a,b,left],[b,a,right]]){
     if(contact42)applyContact42(p,impulse,t,p.recovery?.mode!=='ok'?.68:1);else applyContact36(p,impulse);
     add(r,p,'contacts');
     if(contact42&&impulse.cask&&p.loadout?.packId==='hornbill')pulseFrame440(p,t);
     if((!contact42||impulse.grade>=2)&&r.config.identity36&&p.loadout?.packId==='kingfisher'&&(p.flight.dive||p.flight.velocityPitch<-.53)){
      if(!contact42||impulse.diveBrace440)pulseFrame440(p,t);event(r,'ability32',p,{ability:'piercedive',time:t,target:source.id});}
     const shot={impact:hit.point,previous:copy(source),contact36:true};
     pending.push({at:hit.hit,p,source,n:impulse.pressure,kind:'contact',shot});
     event(r,'contact',p,{source:source.id,target:p.id,point:hit.point,weight:impulse.pressure,severity:impulse.severity,time:t,wing:hit.wing,
      ...(contact42?{normal:impulse.n,part:impulse.part,grade42:impulse.grade,speedLoss42:impulse.slow,cask42:impulse.cask}:null)});
     if(p===a?hit.strikeB43:hit.strikeA43)
      event(r,'rolling-attack',source,{source:source.id,target:p.id,time:t,point:hit.point,normal:impulse.n,amount:impulse.pressure,grade:impulse.grade});
     if(contact42&&impulse.shieldSave>1e-5)event(r,'shield-hit42',p,{style:'ram',kind:'contact',source:source.id,target:p.id,point:hit.point,amount:impulse.shieldSave,time:t});
    }
   }
   old.touch=!!hit?.touch;c.contacts.set(key,old);continue;
  }
  if(!eligible(a,t)||!eligible(b,t)){old.touch=false;c.contacts.set(key,old);continue;}
  const hit=range(prev[i],a,prev[j],b), now=mag(v(a,b))<=R;
  if(hit.hit!==Infinity&&!old.touch&&old.at+1<=t&&!seen(c,a,b)){
   old.at=t;add(r,a,'contacts');add(r,b,'contacts');
   for(const [p,source] of [[a,b],[b,a]]){const srcBoost=source.flight.boosting, dstBoost=p.flight.boosting;
    const kf=q=>q.loadout?.packId==='kingfisher'&&(q.flight.dive||q.flight.velocityPitch<-.53);
    const ram=q=>q.combat.ramUntil32>t&&dot(fwd(q),v(q===p?source:p,q))/Math.max(.1,atlas(source,p))>.62;
    const dealt=Math.min(1.7,(v25&&srcBoost&&settings(source).pilotId==='bruno'?1.5:1)*(kf(source)?1.25:1)*(ram(source)?1.26:1));
    const taken=Math.max(.45,(v25&&dstBoost&&settings(p).pilotId==='bruno'?.5:1)*(kf(p)?.75:1)*(ram(p)?.78:1));
    pending.push({at:hit.hit,p,source,n:contactLoad(v25?(settings(source).mass??103):103,srcBoost)*dealt*taken,kind:'contact'});event(r,'contact',p,{source:source.id,target:p.id});}
  }
  old.touch=now;c.contacts.set(key,old);
 }
 if(hulls)for(let i=0;i<hulls.length;i++)r.pilots[i].combat.hullPrev36=hulls[i];
 if(hasHazards36(r)){
  for(const {h,p,source,at} of settleHazards36(r,prev,finishFractions,eligible)){
   if(h.kind==='mine')pending.push({at,p,source,n:HAZARD36.mine.load,kind:'mine',shot:{id:h.id,impact:copy(h),previous:copy(h)}});
   else{
    p.flight.kph*=1-HAZARD36.net.slow;p.kph=p.flight.kph;
    const across=dot(v(p,h),h.right), side=Math.sign(across)||(p.id%2?-1:1);
    if(Math.abs(p.flight.hit??0)<.13)p.flight.hit=clamp((p.flight.hit??0)+side*.13,-.13,.13);
    p.combat.netFlash36={until:t+.25,side,own:h.owner===0};
    event(r,'sub-zone32',p,{point:copy(p),id:h.id,kind:'skynet',source:source.id,time:t});
   }
  }
 }else if(v25){
  for(const m of c.traps){
   if(m.expires<=t||m.arm>t||m.spent)continue;
   let victim=null, found=Infinity;
   for(const p of r.pilots){
    if(p.id===m.owner||!eligible(p,t)||seen(c,m,p))continue;
    const x=range(prev[p.id],p,m,m).hit;
    if(x<found&&x<finishFractions[p.id]){found=x;victim=p;}
   }
   if(victim){m.spent=true;pending.push({at:found,p:victim,source:r.pilots[m.owner],n:200,kind:'mine',shot:{id:m.id,impact:copy(m),previous:copy(m)}});}
  }
  c.traps=c.traps.filter(m=>m.expires>t&&!m.spent);
 }
 settleZones32(r,prev,pending);
 for(const shot of c.shots){
  if(shot.dead)continue;
  const owner=r.pilots[shot.source], foe=r.pilots[shot.target];
  if(shot.kind==='sub'&&!shot.bolt&&!eligible(foe,t)||!shot.launched&&(!eligible(owner,t)||shot.kind==='sub'&&!eligible(foe,t))){
   noteSub(r,shot,shot.launched?'target-unavailable':'cancelled',t);shot.dead=true;continue;
  }
  shot.age+=D;if(shot.age<0)continue;
  const legacy=r.config?.combatLegacy||r.config?.arcadeSubLegacy;
  if(!shot.launched){
   if(!legacy&&shot.kind==='sub'){
    const origin=shot.rear35?subOrigin35(owner):emitOrigin(owner),fromWave=Math.max(0,t-shot.bornAt);
    // Later visuals leave the current model mount but share the wave's original target motion.
    const baselineAtLaunch=mix(shot.base,{x:shot.base.x+shot.heading.x,y:shot.base.y+shot.heading.y,z:shot.base.z+shot.heading.z},fromWave*shot.speed);
    const delta=v(baselineAtLaunch,origin),dir=shot.rear35?rearDir35(owner):unit(delta);
    Object.assign(shot,origin,{previous:origin,origin,dir,original:dir,base:baselineAtLaunch,
     birth:t,duration:shot.rear35?shot.duration:subDuration(mag(delta),false)});
   }
   launched(r,owner,shot);
  }
  if(shot.dead)continue;
  const before=copy(shot), age=Math.min(shot.age,shot.duration);
  const baseline=shot.base?mix(shot.base,mix(shot.base,{x:shot.base.x+shot.heading.x,y:shot.base.y+shot.heading.y,z:shot.base.z+shot.heading.z},shot.speed),age):null;
  let next;
  if(shot.kind==='main'||shot.bolt)next=mix(shot.origin,mix(shot.origin,{x:shot.origin.x+shot.dir.x,y:shot.origin.y+shot.dir.y,z:shot.origin.z+shot.dir.z},shot.bulletSpeed??76),age);
  else {
   // Fictional ribbon constrained to its original lane and a short life.
   const previousDir=shot.dir, simulated43=slideProbe43(r,foe,shot);
   if(simulated43&&shot.slideGhost43?.serial!==foe.flight.airSerial43)
    shot.slideGhost43={serial:foe.flight.airSerial43,point:copy(before),dir:previousDir};
   const cue=launchWindow(shot,legacy);
   const close=v25&&atlas(foe,before)<15;
   const obscure=c.zones32?.some(z=>z.kind==='smoke'&&z.until>t&&mag(v(before,z))<z.extent), decoy=c.decoys32?.find(d=>d.owner===shot.target&&d.until>t&&!seen(c,before,d));
   const rear=shot.rear35;
   if(rear&&(foe.lap!==shot.launchLap35||!sameVirtualLane34(owner,foe))){noteSub(r,shot,'lane-change',t);shot.dead=true;continue;}
   const adjust=(rear?(age<.43?3.85:.94):shot.follow??(legacy?.68:close?.40:v25?.82:ARCADE_SUB.courseAdjust))*(obscure?.16:1);
   const limit=rear?1.74:legacy?.53:ARCADE_SUB.courseLimit;
   if(age>(rear?.032:cue))shot.dir=turn(shot.original,turn(shot.dir,unit(v(decoy??foe,before)),adjust*D),limit);
   const stride=(shot.fossil438?.83:1)*(rear?(age<cue?13:48):age<cue?(legacy?8:ARCADE_SUB.glide):(legacy?54:ARCADE_SUB.run))*D;
   next={x:before.x+shot.dir.x*stride,y:before.y+shot.dir.y*stride,z:before.z+shot.dir.z*stride};
   if(simulated43&&!decoy){
    const g=shot.slideGhost43,gBefore=g.point;
    if(age>(rear?.032:cue))g.dir=turn(shot.original,turn(g.dir,unit(v(ghostTarget43(foe,foe),gBefore)),adjust*D),limit);
    g.point={x:gBefore.x+g.dir.x*stride,y:gBefore.y+g.dir.y*stride,z:gBefore.z+g.dir.z*stride};
    if(age>=Math.max(shot.rear35?.25:0,launchWindow(shot,legacy)+.01)){
     const would=range(gBefore,g.point,ghostTarget43(foe,prev[foe.id],true),ghostTarget43(foe,foe)).hit;
     if(Number.isFinite(would)&&would<obstacleFrac(c,gBefore,g.point))g.hit=copy(g.point);
    }
   }
   if(baseline){const ghost=shot.ghost||shot.origin, gdir=turn(shot.original,turn(shot.ghostDir||previousDir,unit(v(baseline,ghost)),age>(rear?.032:cue)?adjust*D:0),limit);
    const gp={x:ghost.x+gdir.x*stride,y:ghost.y+gdir.y*stride,z:ghost.z+gdir.z*stride};
    if(!seen(c,ghost,gp)&&mag(v(gp,baseline))<R)shot.noTurnHit=t;
    shot.ghost=gp;shot.ghostDir=gdir;
   }
  }
  shot.previous=before;Object.assign(shot,next);
  const wall=obstacleFrac(c,before,next);
  let best=wall, victim=null;
  if(shot.kind==='main'||shot.bolt){
   if(shot.targetMotion34&&wall===Infinity){
    const point=k=>({x:shot.base.x+shot.targetMotion34.x*k,y:shot.base.y+shot.targetMotion34.y*k,z:shot.base.z+shot.targetMotion34.z*k});
    if(range(before,next,point(Math.max(0,age-D)),point(age)).hit!==Infinity)shot.validMiss34=t;
   }
   for(const p of r.pilots){
    if(p===owner||shot.impacted?.has(p.id)||!eligible(p,t)||liveCombat34(r)&&(!sameVirtualLane34(owner,p)||r.config.combat35&&owner.lap!==p.lap))continue;
    const rolling=!r.config.stage43&&!r.config.maneuver38&&evade35(r)&&p.flight.rollDuration>0;
    const body=shot.target!==p.id&&shot.corvus438?R:shot.hitRadius??R;
    const radius=rolling?body*(1-.16*Math.abs(Math.sin(p.flight.roll??0))):body;
    const narrow40=(xyz,tgt=p)=>{const x=xyz.x-tgt.x,z=xyz.z-tgt.z,rx=Math.cos(owner.yaw),rz=Math.sin(owner.yaw),d=(x*rx+z*rz)*(1-radius/shot.radiusX);return {...xyz,x:xyz.x-d*rx,z:xyz.z-d*rz};};
    const h=shot.radiusX?range(narrow40(before),narrow40(next),narrow40(prev[p.id]),p,radius):range(before,next,prev[p.id],p,radius);
    if(h.hit===Infinity&&slideProbe43(r,p,shot)){
     const prior=ghostTarget43(p,prev[p.id],true),present=ghostTarget43(p,p);
     // Same radius / aspect scaling as the real point-trajectory check.
     const ghost=shot.radiusX?range(narrow40(before,present),narrow40(next,present),narrow40(prior,present),present,radius):range(before,next,prior,present,radius);
     if(Number.isFinite(ghost.hit)&&ghost.hit<wall)physicalSlide43(shot,p,t,mix(before,next,ghost.hit));
    }
    if(h.hit<best&&h.hit<finishFractions[p.id]){best=h.hit;victim=p;}
    if(p===foe&&h.miss>=(evade35(r)?radius:R)&&h.miss<R+2.5&&baseline&&dot(v(p,next),shot.dir)<0&&wall===Infinity){
     let noTurn=mag(v(next,baseline))<R;
     if(shot.targetMotion34)noTurn=t-(shot.validMiss34??-Infinity)<.080;
     if(!noTurn)continue;
     shot.near=true;
     if(!shot.pass)shot.pass={time:t,manual:p.combat.manual,eligible:eligible(p,t),point:copy(next)};
    }
   }
  }else if(age>=Math.max(shot.rear35?.25:0,launchWindow(shot,legacy)+.01)){
   const check=range(before,next,prev[foe.id],foe);
   if(check.hit<wall&&check.hit<finishFractions[foe.id]&&(!liveCombat34(r)||sameVirtualLane34(owner,foe))){best=check.hit;victim=foe;}
   else if(shot.slideGhost43?.hit&&shot.slideGhost43.serial===foe.flight.airSerial43&&wall===Infinity){
    physicalSlide43(shot,foe,t,shot.slideGhost43.hit);
   }
   if((!r.config.stage43?!victim:check.hit===Infinity)&&check.miss<R+(evade35(r)?3.8:6)&&shot.noTurnHit&&t-shot.noTurnHit<.4){
    shot.near=true;
    if(!shot.pass)shot.pass={time:t,manual:foe.combat.manual,eligible:eligible(foe,t),point:copy(next)};
   }
  }
  if(r.config.stage42&&shot.interceptId42!=null&&t>=(owner.combat.interceptReady42??0)&&eligible(owner,t)){
   const incoming=c.shots.find(x=>x.id===shot.interceptId42&&!x.dead&&x.target===owner.id);
   if(incoming){
    const swept=range(before,next,incoming,incoming,.62).hit;
    if(swept<best){
     shot.dead=incoming.dead=true;owner.combat.interceptReady42=t+(frame440(owner)?F440.intercept:6);owner.combat.interceptFx42=t+.4;pulseFrame440(owner,t,.42);
     event(r,'intercept42',owner,{point:mix(before,next,swept),time:t,id:incoming.id});continue;
    }
   }
  }
  if(shot.kind==='sub'&&!shot.bolt&&decoyCollision32(c,shot,before,next,t)){shot.dead=true;continue;}
  if(victim){shot.slideMiss43?.delete(victim.id);noteSub(r,shot,'hit',t);const impact=mix(before,next,best);
   const n=(shot.damage??(shot.kind==='main'?(v25?weapon(owner).damage:r.config?.combatLegacy||r.config?.arcadeDamageA?15:12):80))*(shot.impacted?.size?.5:1);
   pending.push({at:best,p:victim,source:owner,n,kind:shot.kind,shot:{...shot,impact,points:(shot.points??(shot.kind==='sub'?3:1))*(shot.impacted?.size?.5:1),previous:before,...(shot.points==null?{points:undefined}:{})}});
   if(shot.attach){event(r,'sub-zone32',victim,{point:impact,id:shot.id,kind:'bunker',source:owner.id,time:t});c.zones32.push({kind:'attach',owner:owner.id,who:victim.id,epoch:victim.combat.pursuitEpoch,id:c.next++,starts:t+shot.attach.effect,until:t+shot.attach.effect+.1,dmg:shot.attach.delayedDamage});}
   shot.impacted?.add(victim.id);shot.dead=!shot.impacted||shot.impacted.size>=2;
   if(!shot.dead)Object.assign(shot,impact);
   if(shot.pass)noteDodge(r,victim,shot,t,'hit');
 }
  else if(wall!==Infinity){
   noteSub(r,shot,'cover',t);shot.dead=true;
   if(v25){const point=mix(before,next,wall);event(r,'cover-hit',owner,{point,kind:shot.kind,source:owner.id,time:t,id:shot.id});}
  }
  else if(shot.kind==='sub'&&!shot.bolt&&(!shot.rear35||age>.48)&&(shot.near||v25)&&dot(v(foe,next),shot.dir)<-1){
   noteSub(r,shot,'pass',t);passed(r,foe,shot,t);shot.dead=true;
  }
  else if(shot.age>=shot.duration){
   noteSub(r,shot,'timeout',t);
   if(foe&&shot.base&&shot.near)passed(r,foe,shot,t);
   else if(r.config.stage43)settleSlide43(r,shot,t);
   shot.dead=true;
  }
  if(!shot.dead&&shot.kind==='main')for(const target of r.pilots){
   if(target.id!==0&&
      !(r.config.stage42&&target.combat.subKind==='deflector'&&atlas(target,shot)<=35)&&
      !(r.config.stage43&&target.flight.rollClock<=.01&&atlas(target,shot)<30))continue;
   const ws=target.combat.warnings, w=mainWarning(r,target,shot,t);
   if(w){const old=ws.find(x=>x.source===w.source);if(!old)ws.push(w);
    else if(old.eta>w.eta)Object.assign(old,w,{count:old.count+1});else old.count++;}
  }
  if(foe&&!shot.dead&&shot.kind==='sub'){
   const remaining=shot.duration-shot.age, closure=(legacy?54:ARCADE_SUB.run)-dot(foe.combat.motion||{x:0,y:0,z:0},shot.dir);
   const prep=v25?Math.max(0,launchWindow(shot,legacy)-shot.age):0;
   const estimate=clamp((shot.rear35?Math.max(0,.40-age):0)+prep+(mag(v(foe,shot))-R+prep*Math.max(0,dot(foe.combat.motion??{x:0,y:0,z:0},shot.dir)-ARCADE_SUB.glide))/Math.max(12,closure),0,remaining);
   shot.warningAt??=t;
   foe.combat.incoming.push({source:shot.source,id:shot.id,kind:shot.kind,x:shot.x,y:shot.y,z:shot.z,time:t,eta:legacy?remaining:estimate,front42:dot(fwd(foe),shot.dir)<=-PLATE42.front});
  }
 }
 c.shots=c.shots.filter(a=>!a.dead);
 for(const hit of pending.sort((a,b)=>a.at-b.at))if(hit.at<finishFractions[hit.p.id])load(r,hit.p,hit.n,hit.source,t-D+hit.at*D,hit.kind,hit.shot);
 const ui=r.pilots[0]?.combat;
 if(ui&&!ui.ejectUntil){
  if(v25){
   const waves=new Map;
   for(const w of ui.incoming){
    const key=w.kind+':'+w.source, old=waves.get(key);
    if(!old)waves.set(key,{...w,count:1});
    else if(w.eta<old.eta)waves.set(key,{...w,count:old.count+1});
    else old.count++;
   }
   ui.warnings.push(...waves.values());
  }else ui.warnings.push(...ui.incoming.map(x=>({...x,count:1})));
  ui.warnings.sort((a,b)=>a.eta-b.eta);
 }
}
function frozenMotion(p,old){
 const d=v(p,old);
 return mag(d)<2?{x:d.x/D,y:d.y/D,z:d.z/D}:{x:0,y:0,z:0};
}


function targets32(r,p,max,minAim=.72){
 const face=fwd(p), origin=emitOrigin(p);
 return r.pilots.filter(q=>q!==p&&eligible(q,r.elapsed)&&(!liveCombat34(r)||sameVirtualLane34(p,q))&&atlas(q,origin)<=max&&atlas(q,origin)>3&&dot(face,unit(v(q,origin)))>=minAim&&!seen(r.combat,origin,q));
}
function subTargets32(r,p,part){
 if(part.behavior==='side')return r.pilots.filter(q=>q!==p&&eligible(q,r.elapsed)&&q.lap===p.lap&&sameVirtualLane34(p,q)&&atlas(p,q)<part.range&&Math.abs(dot(fwd(p),unit(v(q,p))))<.55&&!seen(r.combat,p,q)).sort((a,b)=>atlas(a,p)-atlas(b,p));
 const options=targets32(r,p,part.range,part.behavior==='splash'?.68:.79).filter(q=>!q.combat.stealth32||atlas(q,p)<=13);
 return options.sort((a,b)=>part.behavior==='hunter'&&part.follow==null?
     b.combat.load/toughness(b)-a.combat.load/toughness(a)||atlas(a,p)-atlas(b,p):atlas(a,p)-atlas(b,p));
}
function subReady32(r,p,part){
 switch(part.behavior){
 case 'ram':case 'smoke':case 'decoy':case 'disrupt':case 'plate':case 'wake':case 'keel441':return true;
 case 'net':return hasHazards36(r)?!!planHazard36(r,p,'net'):!seen(r.combat,p,mix(p,{x:p.x+fwd(p).x,y:p.y+fwd(p).y,z:p.z+fwd(p).z},12));
 default:return p.combat.subTarget!==null&&p.combat.lockReady32;
 }
}
function resetSystems32(p,t){
 const s=p.combat;s.track438=null;s.trackSince438=t;Object.assign(s,{mainAt32:t,lastRelease32:-Infinity,lastAttack32:t,resumedAt32:t,holdStart32:undefined,lastVolley32:undefined,streak32:0,drumming32:null,sneak32:null,stealth32:false,smokeUntil32:0,ramUntil32:0,detect32:null,buildLock32:null,mainVisible32:-Infinity,reloadDone32:0,plateUntil40:0,anchorUntil40:0,relayId40:null,relayAt40:-Infinity});
}
function coolingRate32(r,p){
 let more=0;
 if(p.loadout?.pilotId==='victor'&&targets32(r,p,weapon(p).range).length>=2)more+=.25;
 if(p.loadout?.supportKind==='altimeter'&&p.projection?.halfH>0&&p.projection.vertical>=p.projection.halfH/3)more+=.15;
 const colony=p.loadout?.craftId==='sociable'&&r.pilots.filter(q=>q!==p&&eligible(q,r.elapsed)&&atlas(q,p)<15).length>=2;
 const k=p.loadout?.supportKind;
 if(k==='sylphide'&&p.abilities32?.supportUntil438>r.elapsed)more+=.18;
 if(k==='satin'&&p.abilities32?.supportUntil438>r.elapsed&&!p.flight.boosting)more+=.20;
 if(k==='vertebra'&&Math.abs(p.flight.velocityPitch??0)>.35)more+=.17;
 if(colony){if(frame440(p)&&more<.35&&p.flight.heat>0)p.combat.colonyAt440=r.elapsed;more+=frame440(p)?.19:.14;}
 return Math.min(.35,more);
}
function coolOld32(r,p,control,entered=false){
 const f=p.flight,s=p.combat;
 if(f.overheat>0&&entered&&p.loadout?.supportKind==='quickcooler')f.overheat*=.8;
 if(control?.fire||f.overheat>0||f.arcadeCoolDelay>0||f.heat<=0)return;
 f.heat=Math.max(0,f.heat-D*.35*coolingRate32(r,p));
}
function confirmMain32(source,shot,time){
 const s=source.combat;
 if(source.loadout?.pilotId!=='rocca'||!shot||s.lastConfirm32===shot.volley)return;
 s.lastConfirm32=shot.volley;
 const seq=shot.launchSeq32??shot.id;
 const prev=s.confirmSeq32;
 s.streak32=(prev!=null&&seq===prev+1)?s.streak32+1:1;s.confirmSeq32=seq;
 if(s.streak32>=8&&time>=(s.ventAt32??0)){
  source.flight.heat=Math.max(0,source.flight.heat-.15);s.streak32=0;s.ventAt32=time+5;
 }
}
function stepMain32(r,p,control){
 const s=p.combat,f=p.flight,t=r.elapsed,m=weapon(p);
 const pressed=!!control?.fire&&t>=(s.rearmAfter??0);
 if(!pressed){if(s.wasFire32)s.lastRelease32=t;s.holdStart32=undefined;s.weaponStage36=0;}
 else if(!s.wasFire32)s.holdStart32=t;
 if(s.mainKind==='corvus'){
  if(!pressed||s.target==null||s.target!==s.track438){s.track438=s.target;s.trackSince438=t;}
 }
 const changed=s.wasFire32!==pressed;s.wasFire32=pressed;f.fire=pressed&&f.overheat<=0;
 if(f.overheat>0){f.overheat=Math.max(0,f.overheat-D);if(f.overheat===0)f.heat=.32;f.fire=false;return;}
 if(!pressed){if(t-(s.lastVolley32??-Infinity)>.3)f.heat=Math.max(0,f.heat-D*.35*(1+coolingRate32(r,p)));return;}
 if(t+1e-8<s.mainAt32)return;
 const hold=t-(s.holdStart32??t);
 const cd=m.interval*(1-(m.ramp??0)*Math.min(1,hold/.9));
 s.mainAt32=t+Math.max(m.floor??.05,cd);
 const charge=m.chargePause&&(!Number.isFinite(s.lastVolley32)||changed&&t-s.lastRelease32>=m.chargePause);
 const sequence=(s.sequence32??0)+1;s.sequence32=sequence;
 let n=charge?m.chargedDamage:m.damage, points=charge?m.chargedStagger:m.stagger;
 if(s.mainKind==='stratum'&&sequence%2===0){n*=.68;points*=.75;}
 if(s.sneak32?.ready>t&&s.sneak32.target===s.target){points+=2;s.sneak32=null;s.sneakAgain32=t+5;}
 const inter=r.config.stage42&&settings(p).packId==='bee-eater'?seekIntercept42(r,p):null;
 const volley=r.combat.next++, spread=m.spread??0, mCount=Math.max(1,m.shots);
 for(let i=0;i<mCount;i++){
  const x=mCount>1?(i/(mCount-1)-.5)*spread:0;
  fire(r,p,'main',inter&&i===0?null:s.target,volley,m.delays?.[i]??0,{interceptShot42:inter&&i===0?copy(inter):null,interceptId42:inter&&i===0?inter.id:null,charged36:!!charge,
   damage:m.spread?n/mCount:n,points:m.spread?points/mCount:points,bulletSpeed:m.speed,spread:x,lift:m.spread?(i%2?-.023:.026):0,launchSeq32:sequence,converge:m.converge??m.cross441,radiusX:m.radiusX,corvus438:s.mainKind==='corvus',hitRadius:s.mainKind==='corvus'&&s.target!=null&&t-(s.trackSince438??t)>=1?R*1.10:m.hitRadius,side32:m.paired441?(i?.47:-.47):m.cross441?(sequence%2?.69:-.69):m.converge?(i?1.52:-1.52):m.alternating?(sequence%2?.13:-.13):0,height32:s.mainKind==='talon'?(i?-.12:.12):0,impacted:m.pierce?new Set():null
  });
 }
 s.lastVolley32=t;
 if(feel36(r))s.weaponStage36=s.mainKind==='jackhammer'&&hold>.34?Math.min(1,hold/.9):0;
 f.heat=Math.min(1,f.heat+m.heatPerShot*(s.mainKind==='blossom'&&Math.abs(control?.x??0)>.45?.88:s.mainKind==='stratum'&&sequence%2===0?.74:1)*(p.loadout?.supportKind==='heatsink'?.88:p.loadout?.supportKind==='sealduct'&&f.boosting?.85:1));
 if(f.heat>=1-1e-8){f.overheat=m.cooldown*(p.loadout?.supportKind==='quickcooler'?.8:1);add(r,p,'overheats');s.overheat=f.overheat;}
}
function updateStealth32(r,p){
 const s=p.combat,t=r.elapsed;
 const rawDist=r.pilots.some(q=>q!==p&&eligible(q,t)&&atlas(q,p)<10);
 const lastActivity=Math.max(s.lastAttack32,s.hitAt,s.resumedAt32??0,0);
 if(settings(p).packId==='owl')s.stealth32=t-lastActivity>=(frame440(p)?F440.owl:3)&&!rawDist;
 if(settings(p).pilotId!=='noel')return;
 const face=fwd(p), target=r.pilots.find(q=>q!==p&&eligible(q,t)&&atlas(q,p)<23&&dot(face,unit(v(q,p)))>.83&&dot(fwd(q),face)>.86&&!seen(r.combat,p,q));
 if(t<(s.sneakAgain32??0))return;
 if(s.sneak32?.ready>t)return;
 if(!target){s.sneak32=null;return;}
 const last=s.sneak32;
 if(last?.target!==target.id||last.ready)s.sneak32={target:target.id,since:t};
 else if(t-last.since>=1.2)last.ready=t+2;
}
function startSub32(r,p){
 const c=r.combat,s=p.combat,t=r.elapsed, part=SUB32[s.subKind];
 const dir=fwd(p),draft=s.subCandidates32??[];
 const persistentNet=part.behavior==='net'&&hasHazards36(r);
 const placement=persistentNet?planHazard36(r,p,'net'):null;
 if(persistentNet&&!placement)return;
 const placed=persistentNet?placeHazard36(r,p,'net',placement):null;
 const id=placed?.id??c.next++;
 s.subReadyAt=t+subCooldown32(s.subKind,p.loadout?.supportKind,r.config.stage42);s.subReady=false;s.lastAttack32=t;s.stealth32=false;
 const place=(distance,y=0)=>({x:p.x+dir.x*distance,y:p.y+dir.y*distance+y,z:p.z+dir.z*distance});
 event(r,'sub-fire',p,{kind:s.subKind,source:p.id,time:t,id,facing:s.subFacing35??'front'});
 switch(part.behavior){
 case 'disrupt':
  for(const q of r.pilots)if(q!==p&&eligible(q,t)&&atlas(p,q)<=part.range&&!seen(c,p,q)&&(q.combat.target===p.id||q.combat.subTarget===p.id)){
   q.combat.target=q.combat.subTarget=null;q.combat.lock35=null;q.combat.lockDelay32=t+part.effect;q.combat.mainVisible32=-Infinity;
  }add(r,p,'fired');add(r,p,'subFired');break;
 case 'plate':
  s.plateUntil40=t+(r.config.stage42?PLATE42.duration:part.effect);
  if(r.config.stage42)s.plateLeft42=toughness(p)*PLATE42.maxRatio;
  add(r,p,'fired');add(r,p,'subFired');break;
 case 'wake':{
  c.zones32=c.zones32.filter(z=>z.kind!=='wake40'||z.owner!==p.id);
  const point=place(-5);c.zones32.push({...point,id,kind:'wake40',dir,owner:p.id,lap:p.lap,starts:t,until:t+part.effect,affected:new Set()});
  event(r,'sub-zone32',p,{point,id,kind:'wakecutter',time:t});add(r,p,'fired');add(r,p,'subFired');break;
 }
 case 'side':{
  const q=draft[0];if(!q)break;
  const dir=unit(v(q,p)), projection=q.projection;
  if(projection&&Math.abs(projection.lateral)<projection.halfW*.72&&Math.abs(projection.vertical)<projection.halfH*.74){
   q.flight.arcadePush.x+=dir.x*3.8;q.flight.arcadePush.z+=dir.z*3.8;
  }
  load(r,q,part.damage,p,t,'sub',{id,points:.3,impact:copy(q),previous:copy(p)});
  event(r,'sub-zone32',q,{point:copy(q),id,kind:'sidejet',time:t});add(r,p,'fired');add(r,p,'subFired');break;
 }
 case 'anchor':case 'bolt':{
  const q=draft[0];if(q)fire(r,p,'sub',q.id,id,0,{damage:part.damage,points:part.stagger,anchor40:part.behavior==='anchor',follow:.78,...(part.behavior==='bolt'?{bolt:true,bulletSpeed:122,duration:.43}:null)});
  break;
 }
 case 'ram':s.ramUntil32=t+(r.config.stage42?1.35:part.effect);add(r,p,'fired');add(r,p,'subFired');break;
 case 'smoke':{s.smokeUntil32=t+part.effect;const point=place(-5);c.zones32.push({...point,kind:'smoke',id,owner:p.id,starts:t,until:t+part.effect,extent:5.1});add(r,p,'fired');add(r,p,'subFired');break;}
 case 'decoy':c.decoys32.push({...place(-2),owner:p.id,dir,until:t+part.effect,id,side:p.id%2?1:-1});add(r,p,'fired');add(r,p,'subFired');break;
 case 'net':{
  if(!persistentNet){const point=place(12);c.zones32.push({...point,owner:p.id,kind:'net',starts:t+.24,until:t+2.1,extent:4.4,id,affected:new Set()});}
  add(r,p,'fired');add(r,p,'subFired');break;
 }
 case 'splash':{
  const q=draft[0];if(!q)break;
  const m=q.combat.motion??{x:0,y:0,z:0},point=mix(q,{x:q.x+m.x,y:q.y+m.y,z:q.z+m.z},part.effect);
  const adjusted={...point,y:point.y-1.5};if(seen(c,p,adjusted))break;
  c.zones32.push({...adjusted,kind:'splash',owner:p.id,starts:t+part.effect,until:t+part.effect+.10,extent:4.6,dmg:part.damage,points:part.stagger,id});
  event(r,'sub-zone32',p,{point:adjusted,id,kind:'thunderfall',source:p.id,time:t});add(r,p,'fired');add(r,p,'subFired');break;
 }
 case 'crown441':{
  const q=draft[0];if(!q)break;
  for(let i=0;i<2;i++)fire(r,p,'sub',q.id,id,i*.14,{damage:part.damage,points:part.stagger,follow:.78,height32:i?-.68:.68});
  break;
 }
 case 'sidecar441':{
  const q=draft[0];if(!q)break;const side=t-(p.flight.slideWas441??-Infinity)<.58?p.flight.lastSlide441??0:0;
  fire(r,p,'sub',q.id,id,0,{damage:part.damage,points:part.stagger,bolt:true,bulletSpeed:99,duration:.42,side32:side*.81});
  break;
 }
 case 'keel441':{
  c.zones32=c.zones32.filter(z=>z.kind!=='keel441'||z.owner!==p.id);
  const point=place(-5);c.zones32.push({...point,id,kind:'keel441',dir,owner:p.id,lap:p.lap,starts:t,until:t+part.effect,affected:new Set()});
  event(r,'sub-zone32',p,{point,id,kind:'keel',time:t});add(r,p,'fired');add(r,p,'subFired');break;
 }
 case 'courtier438':{
  const q=draft[0];if(q)for(let i=0;i<2;i++)fire(r,p,'sub',q.id,id,i*.18,{damage:part.damage,points:part.stagger,bolt:true,bulletSpeed:101,duration:.45,side32:i?.18:-.18});
  break;
 }
 case 'hunter':case 'swarm':case 'attach':
  draft.slice(0,part.behavior==='swarm'?3:1).forEach((q,i)=>{
   if(!eligible(q,t))return;
   fire(r,p,'sub',q.id,id,i*.1,{damage:part.damage,points:part.stagger,follow:part.follow!=null?part.follow*(s.subKind==='omen'&&t-(s.buildSince32??t)>=2?1.25:1):part.behavior==='hunter'?(q.combat.load/toughness(q)>=.7?1.02:.78):part.behavior==='attach'?.87:.79,...(part.duration?{duration:part.duration}:{}),fossil438:s.subKind==='fossil',attach:part.behavior==='attach'?part:null});
  });break;
 }
}
function settleZones32(r,prev,pending){
 const c=r.combat,t=r.elapsed;
 if(!c.zones32?.length&&!c.decoys32?.length)return;
 for(const d of c.decoys32){
  d.x+=D*(d.dir.x*16+Math.abs(d.dir.z)*4*d.side);d.y+=D*(d.dir.y*16+.8);d.z+=D*d.dir.z*16;
 }
 c.decoys32=c.decoys32.filter(d=>t<d.until&&eligible(r.pilots[d.owner],t));
 for(const z of c.zones32){
  const owner=r.pilots[z.owner];
  if(owner?.combat.ejectUntil&&z.kind!=='attach'){z.until=t-1;continue;}
  if(t<z.starts||t>z.until||!owner)continue;
  if(z.kind==='attach'){
   const q=r.pilots[z.who];z.until=t-1;
   if(eligible(q,t)&&q.combat.pursuitEpoch===z.epoch)pending.push({at:.9,p:q,source:owner,n:z.dmg,kind:'sub',shot:{id:z.id,points:1,splash40:true,impact:copy(q),previous:copy(owner)}});
  }else if(z.kind==='splash'){
   z.until=t-1;
   for(const q of r.pilots)if(owner!==q&&eligible(q,t)&&atlas(q,z)<=z.extent&&!seen(c,z,q))pending.push({at:.9,p:q,source:owner,n:z.dmg,kind:'sub',shot:{id:z.id,points:z.points,splash40:true,impact:copy(q),previous:copy(z)}});
  }else if(z.kind==='keel441'){
   for(const q of r.pilots){
    if(q===owner||!eligible(q,t)||q.lap!==z.lap||z.affected.has(q.id)||seen(c,z,q))continue;
    const d=v(q,z),along=dot(d,z.dir),side=d.x*z.dir.z-d.z*z.dir.x;
    if(along>1.8||along< -8||Math.abs(side)>1.9||Math.abs(d.y)>1.9)continue;
    z.affected.add(q.id);const k=(Math.sign(side)||1)*1.8;q.flight.arcadePush.x+=z.dir.z*k;q.flight.arcadePush.z-=z.dir.x*k;
    event(r,'sub-zone32',q,{point:copy(q),id:z.id,kind:'keel',source:owner.id,time:t});
   }
  }else if(z.kind==='wake40'){
   for(const q of r.pilots){
    if(q===owner||!eligible(q,t)||q.lap!==z.lap||z.affected.has(q.id)||seen(c,z,q))continue;
    const d=v(q,z),along=dot(d,z.dir);
    if(along>2.6||along<-6||mag(v(d,mix({x:0,y:0,z:0},z.dir,along)))>2.6)continue;
    z.affected.add(q.id);q.draftBlock40=t+.55;q.flight.hit+=.16;
    event(r,'sub-zone32',q,{point:copy(q),id:z.id,kind:'wakecutter',source:owner.id,time:t});
   }
  }else if(z.kind==='net'){
   for(const q of r.pilots)if(owner!==q&&eligible(q,t)&&atlas(q,z)<=z.extent&&!z.affected.has(q.id)&&!seen(c,z,q)){
    z.affected.add(q.id);q.flight.kph*=.82;q.kph=q.flight.kph;
    event(r,'sub-zone32',q,{point:copy(q),id:z.id,kind:'skynet',source:owner.id,time:t});
   }
  }
 }
 c.zones32=c.zones32.filter(z=>t<=z.until);
}
function decoyCollision32(c,shot,before,next,t){
 const d=c.decoys32?.find(d=>d.owner===shot.target&&d.until>t&&!seen(c,before,d)&&range(before,next,d,d).hit!==Infinity);
 if(!d)return false;d.until=t;return true;
}
